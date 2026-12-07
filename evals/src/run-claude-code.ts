#!/usr/bin/env node
// pnpm eval:claude-code: Claude Code itself (`claude -p`) writes each screen to a file, with the
// Atlas MCP server only and with the server plus the PostToolUse validate hook, --runs times.
// Each session runs in its own temporary folder with its own HOME, so it reads no user
// settings, memory or CLAUDE.md; the key only reaches the `claude` process. The shipped file is
// graded like the main evaluation (validate_screen and the render test).
//
//   ANTHROPIC_API_KEY=… pnpm eval:claude-code [--runs 3] [--budget 5] [--session-budget 0.25]
//       [--cases a,b] [--limit 2] [--variants mcp,mcp-hook] [--concurrency 4]
//       [--hook "node mcp/dist/cli.js validate"] [--claude claude] [--timeout 600]
//
// Writes evals/results/claude-code/sessions.jsonl (one line per session; a rerun skips what is
// there), summary.json, summary.md and each shipped file under screens/<variant>/.
// Exit code 0 when every session ran, 2 when the budget stopped it, 1 on setup errors.

import { execFileSync, spawn } from 'node:child_process'
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { parseArgs } from 'node:util'

import {
  claudeArgs,
  HOOK_VARIANTS,
  hookMarkdown,
  mcpConfig,
  parseStream,
  projectSettings,
  promptVersion,
  requestFor,
  screenFile,
  sessionChecks,
  SessionBudget,
  summarizeHook,
  type HookEntry,
  type HookSessionResult,
  type HookVariant,
} from './claude-code.js'
import { parseCases, type EvalCase } from './contracts.js'
import { gradeScreen } from './grade.js'
import { connectStdio } from './mcp-client.js'
import { MODEL } from './pricing.js'
import { REPO_ROOT, renderScreen, UI_DIST } from './render.js'

const EVALS = path.join(REPO_ROOT, 'evals')
const SERVER_CLI = path.join(REPO_ROOT, 'mcp/dist/cli.js')
const HOOK_LOG = path.join(EVALS, 'dist/hook-log.js')
const EFFORT = 'medium'

const { values: args } = parseArgs({
  options: {
    runs: { type: 'string', default: '3' },
    budget: { type: 'string', default: '5' },
    'session-budget': { type: 'string', default: '0.25' },
    cases: { type: 'string' },
    limit: { type: 'string' },
    variants: { type: 'string', default: HOOK_VARIANTS.join(',') },
    concurrency: { type: 'string', default: '4' },
    hook: { type: 'string', default: `${process.execPath} ${SERVER_CLI} validate` },
    claude: { type: 'string', default: 'claude' },
    timeout: { type: 'string', default: '600' },
    out: { type: 'string', default: path.join(EVALS, 'results/claude-code') },
  },
})

const apiKey = process.env.ANTHROPIC_API_KEY
if (!apiKey) {
  console.error(
    'ANTHROPIC_API_KEY is not set. The sessions call Claude Haiku 5.5 and cost up to the --budget.',
  )
  process.exit(1)
}
for (const needed of [SERVER_CLI, HOOK_LOG, UI_DIST])
  if (!existsSync(needed)) {
    console.error(`${path.relative(REPO_ROOT, needed)} is missing: run pnpm build first`)
    process.exit(1)
  }

const whole = (name: string, raw: string | undefined) => {
  const n = Number(raw)
  if (!Number.isInteger(n) || n < 1) {
    console.error(`--${name} must be a whole number from 1, not ${raw}`)
    process.exit(1)
  }
  return n
}
const runs = whole('runs', args.runs)
const concurrency = whole('concurrency', args.concurrency)
const timeoutMs = whole('timeout', args.timeout) * 1000
const variants = (args.variants ?? '').split(',').map((v) => v.trim()) as HookVariant[]
const unknown = variants.filter((v) => !(HOOK_VARIANTS as readonly string[]).includes(v))
if (!variants.length || unknown.length) {
  console.error(`--variants takes ${HOOK_VARIANTS.join(', ')}, not ${unknown.join(', ')}`)
  process.exit(1)
}
const hookCommand = (args.hook ?? '').split(' ').filter(Boolean)
if (!hookCommand.length) {
  console.error('--hook needs a command')
  process.exit(1)
}

let cases: EvalCase[] = parseCases(JSON.parse(readFileSync(path.join(EVALS, 'cases.json'), 'utf8')))
if (args.cases) {
  const wanted = args.cases.split(',').map((c) => c.trim())
  const missing = wanted.filter((id) => !cases.some((c) => c.id === id))
  if (missing.length) {
    console.error(`unknown cases: ${missing.join(', ')}`)
    process.exit(1)
  }
  cases = cases.filter((c) => wanted.includes(c.id))
}
if (args.limit) cases = cases.slice(0, whole('limit', args.limit))

const template = readFileSync(path.join(EVALS, 'prompts/claude-code.md'), 'utf8')
const out = path.resolve(args.out ?? '')
const sessionsFile = path.join(out, 'sessions.jsonl')
mkdirSync(out, { recursive: true })
const done: HookSessionResult[] = existsSync(sessionsFile)
  ? readFileSync(sessionsFile, 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((l) => JSON.parse(l) as HookSessionResult)
  : []
const key = (caseId: string, variant: string, run: number) => `${caseId}/${variant}/${run}`
const finished = new Set(done.map((r) => key(r.caseId, r.variant, r.run)))

let budget: SessionBudget
try {
  budget = new SessionBudget(
    Number(args.budget),
    Number(args['session-budget']),
    done.reduce((t, r) => t + r.costUsd, 0),
  )
} catch (error) {
  console.error((error as Error).message)
  process.exit(1)
}

const claudeVersion = execFileSync(args.claude ?? 'claude', ['--version'], { encoding: 'utf8' }).trim()
const quote = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`
const grader = await connectStdio(process.execPath, [SERVER_CLI])

interface Job {
  c: EvalCase
  variant: HookVariant
  run: number
}
const queue: Job[] = []
for (let run = 1; run <= runs; run++)
  for (const c of cases)
    for (const variant of variants)
      if (!finished.has(key(c.id, variant, run))) queue.push({ c, variant, run })

console.log(
  `Claude Code eval · ${claudeVersion} · ${MODEL} (${EFFORT}) · Atlas v${grader.serverVersion} · ${cases.length} cases × ${variants.join(', ')} × ${runs} runs · ${queue.length} sessions to run · prompt ${promptVersion(template)} · limit $${budget.limitUsd} ($${budget.perSessionUsd} a session) · spent $${budget.spent.toFixed(4)}`,
)

class WrongAuth extends Error {}

async function runSession({ c, variant, run }: Job): Promise<HookSessionResult> {
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), 'atlas-cc-')))
  try {
    const home = path.join(root, 'home')
    const work = path.join(root, 'work')
    const screen = screenFile(c.id)
    mkdirSync(home)
    mkdirSync(path.join(work, '.claude'), { recursive: true })
    mkdirSync(path.join(work, path.dirname(screen)), { recursive: true })
    const hookLog = path.join(root, 'hook.jsonl')
    writeFileSync(hookLog, '')
    const hook = [process.execPath, HOOK_LOG, hookLog, ...hookCommand].map(quote).join(' ')
    writeFileSync(
      path.join(work, '.claude/settings.json'),
      JSON.stringify(projectSettings(variant, hook), null, 2),
    )
    const mcpPath = path.join(root, 'mcp.json')
    writeFileSync(mcpPath, JSON.stringify(mcpConfig(process.execPath, SERVER_CLI)))

    const started = Date.now()
    const stdout = await new Promise<string>((resolve) => {
      const child = spawn(
        args.claude ?? 'claude',
        claudeArgs({
          model: MODEL,
          effort: EFFORT,
          mcpConfigPath: mcpPath,
          sessionBudgetUsd: budget.perSessionUsd,
        }),
        {
          cwd: work,
          stdio: ['pipe', 'pipe', 'ignore'],
          env: {
            PATH: process.env.PATH ?? '/usr/bin:/bin',
            HOME: home,
            ANTHROPIC_API_KEY: apiKey,
            DISABLE_AUTOUPDATER: '1',
            CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
          },
        },
      )
      let text = ''
      const timer = setTimeout(() => child.kill('SIGKILL'), timeoutMs)
      child.stdout.on('data', (d: Buffer) => (text += d.toString()))
      child.on('close', () => {
        clearTimeout(timer)
        resolve(text)
      })
      child.stdin.end(requestFor(template, c.prompt, screen))
    })
    const trace = parseStream(stdout)
    if (trace.apiKeySource && trace.apiKeySource !== 'ANTHROPIC_API_KEY')
      throw new WrongAuth(`the session used ${trace.apiKeySource}, not ANTHROPIC_API_KEY: stopping`)

    const file = path.join(work, screen)
    const code = existsSync(file) ? readFileSync(file, 'utf8') : undefined
    const grade = await gradeScreen(code || undefined, grader, (source) => renderScreen(source))
    const hookEntries = readFileSync(hookLog, 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((l) => JSON.parse(l) as HookEntry)
    if (code) {
      const kept = path.join(out, 'screens', variant, `${c.id}.run${run}.tsx`)
      mkdirSync(path.dirname(kept), { recursive: true })
      writeFileSync(kept, code)
    }
    return {
      caseId: c.id,
      variant,
      run,
      hasFile: !!code,
      ...grade,
      ...sessionChecks(trace, hookEntries, screen),
      // Killed before its result event: the whole session cap counts, the safe side.
      costUsd: trace.costUsd ?? budget.perSessionUsd,
      turns: trace.turns ?? 0,
      outcome: trace.outcome ?? 'no_result',
      seconds: Math.round((Date.now() - started) / 1000),
    }
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

let running = 0
let stoppedEarly = false
const results = [...done]
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function worker(): Promise<void> {
  for (;;) {
    if (stoppedEarly) return
    const job = queue.shift()
    if (!job) return
    while (!budget.fits()) {
      if (running === 0) {
        stoppedEarly = true
        console.log(`stopped at $${budget.spent.toFixed(4)}: the next session could pass $${budget.limitUsd}`)
        return
      }
      await sleep(1000)
    }
    budget.take()
    running++
    let result: HookSessionResult | undefined
    try {
      result = await runSession(job)
    } finally {
      running--
      budget.settle(result?.costUsd)
    }
    results.push(result)
    appendFileSync(sessionsFile, `${JSON.stringify(result)}\n`)
    console.log(
      `${job.c.id} · ${job.variant} · run ${job.run}: ${result.valid ? 'valid' : 'not valid'} · ${result.writes} writes · ${result.selfChecks} validate_screen${result.selfCheckedFinal ? ' (final checked)' : ''} · hook ${result.hookRuns} runs, ${result.hookBlocks} blocks · ${result.outcome} · $${result.costUsd.toFixed(4)} · total $${budget.spent.toFixed(4)}`,
    )
  }
}

try {
  await Promise.all(Array.from({ length: Math.min(concurrency, Math.max(queue.length, 1)) }, worker))
} catch (error) {
  stoppedEarly = true
  console.error((error as Error).message)
} finally {
  grader.close()
}

const summary = summarizeHook(results)
const totalCostUsd = Math.round(results.reduce((t, r) => t + r.costUsd, 0) * 1e4) / 1e4
const meta = {
  model: MODEL,
  effort: EFFORT,
  claudeCode: claudeVersion,
  atlasVersion: grader.serverVersion,
  promptVersion: promptVersion(template),
  cases: cases.length,
  runsPerCase: runs,
  budgetUsd: budget.limitUsd,
  totalCostUsd,
  stoppedEarly,
}
writeFileSync(path.join(out, 'summary.json'), `${JSON.stringify({ ...meta, variants: summary }, null, 2)}\n`)
writeFileSync(
  path.join(out, 'summary.md'),
  hookMarkdown(
    summary,
    `${MODEL} (effort ${EFFORT}) in ${claudeVersion}, Atlas v${meta.atlasVersion}, ${cases.length} screens × ${runs} runs, prompt ${meta.promptVersion}, $${totalCostUsd} in total${stoppedEarly ? ', stopped early' : ''}. Numbers are over every session; ± is the standard deviation between runs.`,
  ),
)
try {
  const written = ['summary.json', 'summary.md'].map((f) => path.join(out, f))
  execFileSync('pnpm', ['exec', 'prettier', '--write', ...written], { cwd: REPO_ROOT, stdio: 'ignore' })
} catch {
  console.error('prettier did not run; run pnpm format before you commit the results.')
}
console.log(`wrote ${path.relative(REPO_ROOT, out)}/summary.md · $${totalCostUsd}`)
process.exit(stoppedEarly ? 2 : 0)
