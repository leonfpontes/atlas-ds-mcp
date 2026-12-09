#!/usr/bin/env node
// pnpm --filter atlas-evals rules-report [folder]
// For each scoreboard in the folder (default evals/results/rules-0.5.0/<set>/latest.json):
// the issues of each file as the model wrote it, before any fix, then `validate --fix --json`
// on a copy of each final file (the saved screens never change) and the render test on what
// it fixed. Writes summary.json and summary.md in the folder.

import { execFileSync } from 'node:child_process'
import {
  copyFileSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import type { Scoreboard } from './contracts.js'
import { REPO_ROOT, renderScreen } from './render.js'
import { rulesMarkdown, rulesRows, screenKey, type FixOutcome, type RulesRow } from './rules.js'

const CLI = path.join(REPO_ROOT, 'mcp/dist/cli.js')
const folder = path.resolve(process.argv[2] ?? path.join(REPO_ROOT, 'evals/results/rules-0.5.0'))

interface CliFile {
  file: string
  issues: { rule: string }[]
  fixed?: { rule: string }[]
}

async function fixAll(setDir: string, board: Scoreboard): Promise<Map<string, FixOutcome>> {
  const copies = mkdtempSync(path.join(tmpdir(), 'atlas-fix-'))
  try {
    const names = new Map<string, string>()
    for (const r of board.results) {
      if (!r.hasCode) continue
      const saved = path.join(setDir, 'screens', r.variant, `${r.caseId}.run${r.run}.tsx`)
      if (!existsSync(saved)) continue
      const name = `${r.variant}__${r.caseId}.run${r.run}.tsx`
      copyFileSync(saved, path.join(copies, name))
      names.set(name, screenKey(r.variant, r.caseId, r.run))
    }
    const files = [...names.keys()].map((n) => path.join(copies, n))
    let stdout = ''
    try {
      stdout = execFileSync(process.execPath, [CLI, 'validate', '--fix', '--json', ...files], {
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
      })
    } catch (error) {
      // Exit 1 (issues left) and 2 (a file it could not parse) still print the report.
      stdout = String((error as { stdout?: unknown }).stdout ?? '')
    }
    const report = JSON.parse(stdout) as { files: CliFile[] }
    const outcomes = new Map<string, FixOutcome>()
    for (const name of names.keys()) {
      const key = names.get(name) ?? name
      const entry = report.files.find((f) => path.basename(f.file) === name)
      if (!entry) {
        outcomes.set(key, { parsed: false, fixed: [], left: [], renderedAfter: false })
        continue
      }
      const original = board.results.find((r) => screenKey(r.variant, r.caseId, r.run) === key)
      const fixed = (entry.fixed ?? []).map((i) => i.rule)
      const renderedAfter = fixed.length
        ? (await renderScreen(readFileSync(path.join(copies, name), 'utf8'))).rendered
        : (original?.rendered ?? false)
      outcomes.set(key, { parsed: true, fixed, left: entry.issues.map((i) => i.rule), renderedAfter })
    }
    return outcomes
  } finally {
    rmSync(copies, { recursive: true, force: true })
  }
}

const SET_NAMES: Record<string, string> = {
  'haiku-official': '20 official cases · Haiku 5.5',
  'haiku-focused': '16 rule cases · Haiku 5.5',
  'opus-focused': '16 rule cases · Opus 5.5',
}

const rows: RulesRow[] = []
const boards: { set: string; board: Scoreboard }[] = []
for (const dir of readdirSync(folder, { withFileTypes: true })) {
  const file = path.join(folder, dir.name, 'latest.json')
  if (!dir.isDirectory() || !existsSync(file)) continue
  const board = JSON.parse(readFileSync(file, 'utf8')) as Scoreboard
  const set = SET_NAMES[dir.name] ?? dir.name
  boards.push({ set, board })
  rows.push(...rulesRows(set, board, await fixAll(path.join(folder, dir.name), board)))
}
if (!boards.length) {
  console.error(`no scoreboard under ${folder}`)
  process.exit(1)
}

const validator = process.env.ATLAS_VALIDATOR ?? 'the built validate_screen of this checkout'
const totalCostUsd = Math.round(boards.reduce((t, b) => t + b.board.totalCostUsd, 0) * 100) / 100
const intro = [
  `Validator: ${validator}, 12 rules (the 4 checks of 0.4.0 and 8 usage rules). Each screen is graded as the model wrote it; \`validate --fix\` then runs on a copy of each final file.`,
  ...boards.map(
    (b) =>
      `- ${b.set}: \`${b.board.model}\`, ${b.board.cases} cases × ${b.board.runsPerCase} run${b.board.runsPerCase > 1 ? 's' : ''}, prompts ${b.board.promptVersion}, $${b.board.totalCostUsd.toFixed(2)}${b.board.stoppedEarly ? ` · stopped early: ${b.board.stoppedEarly}` : ''}`,
  ),
  `- Total cost: $${totalCostUsd.toFixed(2)}`,
]
const limits = [
  'The 16 rule cases are written so that the usual way of building the screen breaks one rule, without asking for it. Their rates show what the rules catch, not how often real screens break them; the 20 official cases are the neutral sample.',
  'Opus 5.5 ran once (1 run, no spread between runs) and only on the 16 rule cases, without Atlas and with the full server: it is a second opinion, not a scoreboard.',
  'The checks read the code, not the rendered page: a rule that depends on judgment (tables for tabular data, toast or Alert) is not checked, and a static check can miss a case or flag a correct one; the calibration of 0.5.0 lists what it accepts.',
  '`--fix` only corrects a hex color equal to one token value and an internal Atlas import. Every other rule is left for a person or the agent, so "valid after --fix" is close to "valid" by design.',
  'The full server runs let the model call the same validate_screen that grades the screen; the first draft is the number that does not depend on it.',
  'On the 16 rule cases, 5 of the 8 new rules never fired: one-primary-action, status-color-icon-text, visible-labels, confirm-destructive and labels-say-what-happens (confirm-destructive fired twice, on the official cases). Read by hand (mostly the first run of each of those cases), the screens already followed the rule (one default Button beside outline ones, fields named with a label or an aria-label in a filter bar, deletes confirmed in an AlertDialog, buttons such as "Keep editing" and "Discard changes"), and one status screen set its colors through a variable, which the check skips by design. The cases did not provoke those mistakes, so this run does not say how well those 5 checks catch them; the unit tests and the calibration of 0.5.0 do.',
  '`--fix` corrected 0 issues in every set: every hard-coded color the models wrote was a Tailwind palette class (no screen had a hex value), for which `--fix` only suggests a token, and no screen imported from Atlas internals.',
  'The runs used the validate_screen tool description of that commit, which named only the 4 code checks. The released 0.5.0 description lists the usage rules too, so a model with the release may fix more on its own; the release then closed gaps in some rule exceptions, and grading the saved screens again with the released rules gives the same counts, rule by rule.',
]
writeFileSync(
  path.join(folder, 'summary.json'),
  `${JSON.stringify({ validator, totalCostUsd, rows }, null, 2)}\n`,
)
writeFileSync(path.join(folder, 'summary.md'), rulesMarkdown(rows, intro, limits))
try {
  execFileSync(
    'pnpm',
    ['exec', 'prettier', '--write', path.join(folder, 'summary.json'), path.join(folder, 'summary.md')],
    { cwd: REPO_ROOT, stdio: 'ignore' },
  )
} catch {
  console.error('prettier did not run; run pnpm format before you commit the summary.')
}
console.log(`wrote ${path.relative(REPO_ROOT, folder)}/summary.md · ${rows.length} rows · $${totalCostUsd}`)
