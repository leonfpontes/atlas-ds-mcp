import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { PassThrough } from 'node:stream'

import { describe, expect, it } from 'vitest'

import {
  claudeArgs,
  hookMarkdown,
  parseStream,
  projectSettings,
  requestFor,
  screenFile,
  sessionChecks,
  SessionBudget,
  summarizeHook,
  type HookSessionResult,
} from './claude-code.js'
import { hookFile, runLogged } from './hook-log.js'

const SCREEN = screenFile('orders-table')
const ABS = `/private/var/folders/x/atlas-cc-1/work/${SCREEN}`

const line = (event: unknown) => JSON.stringify(event)
const toolUse = (name: string, input: unknown = {}) =>
  line({ type: 'assistant', message: { content: [{ type: 'tool_use', name, input }] } })

const stream = [
  line({ type: 'system', subtype: 'init', apiKeySource: 'ANTHROPIC_API_KEY', model: 'claude-haiku-5-5' }),
  toolUse('mcp__atlas__get_component', { name: 'Table' }),
  toolUse('Write', { file_path: ABS, content: 'x' }),
  'not json',
  toolUse('mcp__atlas__validate_screen', { code: 'x' }),
  toolUse('Edit', { file_path: ABS, old_string: 'a', new_string: 'b' }),
  toolUse('Read', { file_path: '/elsewhere/notes.md' }),
  line({ type: 'result', subtype: 'success', total_cost_usd: 0.0123, num_turns: 7 }),
].join('\n')

describe('reading a session', () => {
  it('keeps the auth, the tool calls in order and the cost', () => {
    const trace = parseStream(stream)
    expect(trace.apiKeySource).toBe('ANTHROPIC_API_KEY')
    expect(trace.tools.map((t) => t.name)).toEqual([
      'mcp__atlas__get_component',
      'Write',
      'mcp__atlas__validate_screen',
      'Edit',
      'Read',
    ])
    expect(trace).toMatchObject({ costUsd: 0.0123, turns: 7, outcome: 'success' })
  })

  it('a check before the last write does not count for the shipped file', () => {
    const checks = sessionChecks(parseStream(stream), [], SCREEN)
    expect(checks).toMatchObject({
      writes: 2,
      selfChecks: 1,
      selfCheckedFinal: false,
      hookCheckedFinal: false,
    })
  })

  it('a check after the last write does', () => {
    const later = `${stream}\n${toolUse('mcp__atlas__validate_screen', { code: 'y' })}`
    expect(sessionChecks(parseStream(later), [], SCREEN).selfCheckedFinal).toBe(true)
  })

  it('the hook covers the shipped file only when it ran after every write', () => {
    const trace = parseStream(stream)
    const one = sessionChecks(trace, [{ file: ABS, exit: 2 }], SCREEN)
    expect(one).toMatchObject({ hookRuns: 1, hookBlocks: 1, hookCheckedFinal: false, endedBlocked: true })
    const both = sessionChecks(
      trace,
      [
        { file: ABS, exit: 2 },
        { file: ABS, exit: 0 },
        { file: '/elsewhere/notes.md', exit: 0 },
      ],
      SCREEN,
    )
    expect(both).toMatchObject({ hookRuns: 3, hookBlocks: 1, hookCheckedFinal: true, endedBlocked: false })
  })

  it('no file written is never "checked"', () => {
    const none = sessionChecks(parseStream(toolUse('mcp__atlas__validate_screen')), [], SCREEN)
    expect(none).toMatchObject({ writes: 0, selfCheckedFinal: false, hookCheckedFinal: false })
  })
})

describe('the session setup', () => {
  it('only the hook variant has the hook, on every file edit tool', () => {
    expect(projectSettings('mcp', 'x')).toEqual({})
    expect(projectSettings('mcp-hook', 'node cli.js validate')).toEqual({
      hooks: {
        PostToolUse: [
          {
            matcher: 'Edit|Write|MultiEdit',
            hooks: [{ type: 'command', command: 'node cli.js validate', timeout: 60 }],
          },
        ],
      },
    })
  })

  it('no shell and no web tools, no user settings, only the Atlas server', () => {
    const a = claudeArgs({
      model: 'm',
      effort: 'medium',
      mcpConfigPath: '/t/mcp.json',
      sessionBudgetUsd: 0.25,
    })
    expect(a).toContain('--strict-mcp-config')
    expect(a.slice(a.indexOf('--setting-sources'), a.indexOf('--setting-sources') + 2)).toEqual([
      '--setting-sources',
      'project',
    ])
    const tools = a.find((x) => x.startsWith('--tools='))
    expect(tools).toBeDefined()
    expect(tools).not.toMatch(/Bash|Web/)
    expect(a.slice(a.indexOf('--max-budget-usd'), a.indexOf('--max-budget-usd') + 2)).toEqual([
      '--max-budget-usd',
      '0.25',
    ])
  })

  it('the request names the file and never asks for a check', () => {
    const template = readFileSync(path.join(import.meta.dirname, '../prompts/claude-code.md'), 'utf8')
    const request = requestFor(template, 'Build the orders page.', SCREEN)
    expect(request).toContain('Build the orders page.')
    expect(request).toContain(SCREEN)
    expect(request).not.toMatch(/validate|check/i)
    expect(() => requestFor('{{other}}', 'p', 'f')).toThrow(/other/)
  })
})

const result = (over: Partial<HookSessionResult>): HookSessionResult => ({
  caseId: 'a',
  variant: 'mcp',
  run: 1,
  hasFile: true,
  issues: [],
  rendered: true,
  valid: true,
  writes: 1,
  selfChecks: 1,
  selfCheckedFinal: true,
  hookRuns: 0,
  hookBlocks: 0,
  hookCheckedFinal: false,
  endedBlocked: false,
  costUsd: 0.01,
  turns: 5,
  outcome: 'success',
  seconds: 30,
  ...over,
})

describe('the numbers', () => {
  it('counts what nothing checked per variant, with the spread between runs', () => {
    const summary = summarizeHook([
      result({ run: 1 }),
      result({ run: 1, caseId: 'b', selfCheckedFinal: false, selfChecks: 0, valid: false }),
      result({ run: 2, selfCheckedFinal: false }),
      result({ run: 2, caseId: 'b' }),
      result({
        variant: 'mcp-hook',
        selfCheckedFinal: false,
        selfChecks: 0,
        hookCheckedFinal: true,
        hookBlocks: 1,
      }),
    ])
    const [mcp, hook] = summary
    expect(mcp).toMatchObject({
      variant: 'mcp',
      sessions: 4,
      selfCheckSkippedPercent: 50,
      neverSelfCheckedPercent: 25,
      uncheckedPercent: 50,
      validPercent: 75,
    })
    expect(mcp?.stdDev.uncheckedPercent).toBe(0)
    expect(hook).toMatchObject({ uncheckedPercent: 0, selfCheckSkippedPercent: 100, hookBlockedPercent: 100 })
    const md = hookMarkdown(summary, 'meta')
    expect(md).toContain('| Shipped file checked by nothing | 50% ± 0 | 0% ± 0 |')
    expect(md).toContain('| Hook sent issues back at least once | — | 100% |')
  })
})

describe('the budget', () => {
  it('reserves each running session and counts a session without a cost at its cap', () => {
    const b = new SessionBudget(1, 0.25, 0.4)
    b.take()
    b.take()
    expect(b.fits()).toBe(false) // 0.4 + 0.5 + 0.25 > 1
    b.settle(0.02)
    expect(b.fits()).toBe(true)
    b.settle(undefined)
    expect(b.spent).toBeCloseTo(0.67)
    expect(b.reserved).toBe(0)
  })

  it('refuses a limit that is not a positive number', () => {
    for (const bad of [NaN, 0, -1, Infinity]) expect(() => new SessionBudget(bad, 0.25)).toThrow(/budget/)
    expect(() => new SessionBudget(5, NaN)).toThrow(/session budget/)
    expect(() => new SessionBudget(5, 0.25, NaN)).toThrow(/spent/)
  })
})

describe('the logged hook', () => {
  it('passes stdin, stderr and the exit code through and logs the file', async () => {
    const log = path.join(mkdtempSync(path.join(tmpdir(), 'hook-log-')), 'hook.jsonl')
    const stdin = JSON.stringify({ tool_name: 'Write', tool_input: { file_path: ABS } })
    const stderr = new PassThrough()
    let said = ''
    stderr.on('data', (d: Buffer) => (said += d.toString()))
    const script =
      'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{process.stderr.write("got "+JSON.parse(s).tool_input.file_path);process.exit(2)})'
    const exit = await runLogged(log, process.execPath, ['-e', script], stdin, {
      stdout: new PassThrough(),
      stderr,
    })
    expect(exit).toBe(2)
    expect(said).toBe(`got ${ABS}`)
    expect(readFileSync(log, 'utf8')).toBe(`${JSON.stringify({ file: ABS, exit: 2 })}\n`)
  })

  it('reads no file from input that is not the hook JSON', () => {
    expect(hookFile('nope')).toBeUndefined()
    expect(hookFile('{"tool_input":{}}')).toBeUndefined()
  })
})
