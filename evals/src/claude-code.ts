// Claude Code itself, headless, writes each screen to a file: with the Atlas MCP server only
// (`mcp`), and with the server plus a PostToolUse hook that runs `design-system-mcp validate`
// after every Write or Edit (`mcp-hook`). The question: how often does the agent finish with a
// file that nothing checked, and does the hook change what ships? This file holds the pure
// parts (settings, reading the session, the numbers); run-claude-code.ts runs the sessions.

import { createHash } from 'node:crypto'

import type { Grade } from './contracts.js'
import { stdDev } from './scoreboard.js'

export const HOOK_VARIANTS = ['mcp', 'mcp-hook'] as const
export type HookVariant = (typeof HOOK_VARIANTS)[number]

/** The MCP server's name in the session, so its tools are `mcp__atlas__<tool>`. */
export const SERVER_NAME = 'atlas'
export const SELF_CHECK = `mcp__${SERVER_NAME}__validate_screen`
export const WRITE_TOOLS: readonly string[] = ['Write', 'Edit', 'MultiEdit']
export const HOOK_MATCHER = 'Edit|Write|MultiEdit'
/** Built-in tools of the session: files only. No shell and no web, so nothing the model writes runs here. */
export const BUILT_IN_TOOLS = ['Read', 'Glob', 'Grep', 'Write', 'Edit', 'MultiEdit', 'TodoWrite']
export const HOOK_TIMEOUT_S = 60

export const screenFile = (caseId: string) => `src/screens/${caseId}.tsx`

export function requestFor(template: string, prompt: string, file: string): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_m, key: string) => {
    if (key === 'prompt') return prompt
    if (key === 'file') return file
    throw new Error(`prompt placeholder {{${key}}} has no value`)
  })
}

export const promptVersion = (template: string) =>
  createHash('sha256').update(template.trim()).digest('hex').slice(0, 8)

/** The project's .claude/settings.json: the hook only in the hook variant, nothing else. */
export function projectSettings(variant: HookVariant, hookCommand: string): Record<string, unknown> {
  if (variant === 'mcp') return {}
  return {
    hooks: {
      PostToolUse: [
        {
          matcher: HOOK_MATCHER,
          hooks: [{ type: 'command', command: hookCommand, timeout: HOOK_TIMEOUT_S }],
        },
      ],
    },
  }
}

export function mcpConfig(node: string, serverCli: string): Record<string, unknown> {
  return { mcpServers: { [SERVER_NAME]: { command: node, args: [serverCli] } } }
}

export function claudeArgs(o: {
  model: string
  effort: string
  mcpConfigPath: string
  sessionBudgetUsd: number
}): string[] {
  return [
    '-p',
    '--model',
    o.model,
    '--effort',
    o.effort,
    '--output-format',
    'stream-json',
    '--verbose',
    '--max-budget-usd',
    String(o.sessionBudgetUsd),
    '--strict-mcp-config',
    '--mcp-config',
    o.mcpConfigPath,
    '--setting-sources',
    'project',
    '--no-session-persistence',
    '--permission-mode',
    'acceptEdits',
    `--tools=${BUILT_IN_TOOLS.join(',')}`,
    `--allowedTools=mcp__${SERVER_NAME}`,
  ]
}

// -- reading a session ---------------------------------------------------------------------

export interface ToolUse {
  name: string
  file?: string
}

export interface SessionTrace {
  apiKeySource?: string
  model?: string
  tools: ToolUse[]
  costUsd?: number
  turns?: number
  /** The result event's subtype: success, error_max_turns, error_max_budget_usd… */
  outcome?: string
}

interface StreamEvent {
  type?: string
  subtype?: string
  apiKeySource?: string
  model?: string
  message?: { content?: unknown }
  total_cost_usd?: number
  num_turns?: number
}

/** The stream-json output of `claude -p`, one event per line; lines that aren't JSON are skipped. */
export function parseStream(text: string): SessionTrace {
  const trace: SessionTrace = { tools: [] }
  for (const line of text.split('\n')) {
    if (!line.trim()) continue
    let event: StreamEvent
    try {
      event = JSON.parse(line) as StreamEvent
    } catch {
      continue
    }
    if (event.type === 'system' && event.subtype === 'init') {
      if (event.apiKeySource) trace.apiKeySource = event.apiKeySource
      if (event.model) trace.model = event.model
    } else if (event.type === 'assistant' && Array.isArray(event.message?.content)) {
      for (const block of event.message.content as { type?: string; name?: string; input?: unknown }[]) {
        if (block.type !== 'tool_use' || !block.name) continue
        const input = (block.input ?? {}) as { file_path?: unknown }
        trace.tools.push(
          typeof input.file_path === 'string'
            ? { name: block.name, file: input.file_path }
            : { name: block.name },
        )
      }
    } else if (event.type === 'result') {
      if (typeof event.total_cost_usd === 'number') trace.costUsd = event.total_cost_usd
      if (typeof event.num_turns === 'number') trace.turns = event.num_turns
      if (event.subtype) trace.outcome = event.subtype
    }
  }
  return trace
}

/** One run of the hook, logged by hook-log.ts. */
export interface HookEntry {
  file?: string
  exit: number
}

export interface SessionChecks {
  /** Write, Edit and MultiEdit calls on the screen's file. */
  writes: number
  /** validate_screen calls the agent made, anywhere in the session. */
  selfChecks: number
  /** A validate_screen call came after the last write: the agent checked what it shipped. */
  selfCheckedFinal: boolean
  hookRuns: number
  /** Hook runs that exited 2: issues sent back to the agent. */
  hookBlocks: number
  /** The hook ran after every write of the screen, so also after the last one. */
  hookCheckedFinal: boolean
  /** The last hook run on the screen exited 2 and the agent stopped anyway. */
  endedBlocked: boolean
}

const isScreen = (file: string | undefined, screen: string) =>
  !!file && (file === screen || file.endsWith(`/${screen}`))

export function sessionChecks(trace: SessionTrace, hookLog: HookEntry[], screen: string): SessionChecks {
  let writes = 0
  let selfChecks = 0
  let lastWrite = -1
  let lastSelfCheck = -1
  trace.tools.forEach((t, i) => {
    if (WRITE_TOOLS.includes(t.name) && isScreen(t.file, screen)) {
      writes++
      lastWrite = i
    }
    if (t.name === SELF_CHECK) {
      selfChecks++
      lastSelfCheck = i
    }
  })
  const onScreen = hookLog.filter((h) => isScreen(h.file, screen))
  return {
    writes,
    selfChecks,
    selfCheckedFinal: writes > 0 && lastSelfCheck > lastWrite,
    hookRuns: hookLog.length,
    hookBlocks: hookLog.filter((h) => h.exit === 2).length,
    hookCheckedFinal: writes > 0 && onScreen.length >= writes,
    endedBlocked: onScreen.at(-1)?.exit === 2,
  }
}

// -- the results ---------------------------------------------------------------------------

export interface HookSessionResult extends Grade, SessionChecks {
  caseId: string
  variant: HookVariant
  run: number
  hasFile: boolean
  costUsd: number
  turns: number
  outcome: string
  seconds: number
}

export interface HookVariantSummary {
  variant: HookVariant
  sessions: number
  /** The agent never called validate_screen on the file it shipped. */
  selfCheckSkippedPercent: number
  /** The agent never called validate_screen at all. */
  neverSelfCheckedPercent: number
  /** Nothing checked the shipped file: no validate_screen after the last write, no hook. */
  uncheckedPercent: number
  hookBlockedPercent: number
  endedBlockedPercent: number
  validPercent: number
  issuesPerScreen: number
  selfChecksPerSession: number
  costPerSessionUsd: number
  turnsPerSession: number
  /** Sample standard deviation between runs. */
  stdDev: { validPercent: number; uncheckedPercent: number; selfCheckSkippedPercent: number }
}

const round = (n: number, digits: number) => Math.round(n * 10 ** digits) / 10 ** digits
const mean = (values: number[]) => (values.length ? values.reduce((t, v) => t + v, 0) / values.length : 0)
const percent = (rs: HookSessionResult[], test: (r: HookSessionResult) => boolean) =>
  rs.length ? (100 * rs.filter(test).length) / rs.length : 0

const unchecked = (r: HookSessionResult) => !r.selfCheckedFinal && !r.hookCheckedFinal

export function summarizeHook(results: HookSessionResult[]): HookVariantSummary[] {
  return HOOK_VARIANTS.flatMap((variant) => {
    const rs = results.filter((r) => r.variant === variant)
    if (!rs.length) return []
    const runs = [...new Set(rs.map((r) => r.run))].map((n) => rs.filter((r) => r.run === n))
    const spread = (test: (r: HookSessionResult) => boolean) =>
      round(stdDev(runs.map((run) => percent(run, test))), 1)
    return [
      {
        variant,
        sessions: rs.length,
        selfCheckSkippedPercent: round(
          percent(rs, (r) => !r.selfCheckedFinal),
          1,
        ),
        neverSelfCheckedPercent: round(
          percent(rs, (r) => r.selfChecks === 0),
          1,
        ),
        uncheckedPercent: round(percent(rs, unchecked), 1),
        hookBlockedPercent: round(
          percent(rs, (r) => r.hookBlocks > 0),
          1,
        ),
        endedBlockedPercent: round(
          percent(rs, (r) => r.endedBlocked),
          1,
        ),
        validPercent: round(
          percent(rs, (r) => r.valid),
          1,
        ),
        issuesPerScreen: round(mean(rs.map((r) => r.issues.length)), 2),
        selfChecksPerSession: round(mean(rs.map((r) => r.selfChecks)), 2),
        costPerSessionUsd: round(mean(rs.map((r) => r.costUsd)), 4),
        turnsPerSession: round(mean(rs.map((r) => r.turns)), 1),
        stdDev: {
          validPercent: spread((r) => r.valid),
          uncheckedPercent: spread(unchecked),
          selfCheckSkippedPercent: spread((r) => !r.selfCheckedFinal),
        },
      },
    ]
  })
}

export function hookMarkdown(summary: HookVariantSummary[], meta: string): string {
  const cell = (s: HookVariantSummary, value: number, spread?: number, unit = '%') =>
    `${value}${unit}${spread !== undefined ? ` ± ${spread}` : ''}`
  const rows: [string, (s: HookVariantSummary) => string][] = [
    ['Sessions', (s) => String(s.sessions)],
    [
      'Shipped file never checked by validate_screen',
      (s) => cell(s, s.selfCheckSkippedPercent, s.stdDev.selfCheckSkippedPercent),
    ],
    ['No validate_screen call at all', (s) => cell(s, s.neverSelfCheckedPercent)],
    ['Shipped file checked by nothing', (s) => cell(s, s.uncheckedPercent, s.stdDev.uncheckedPercent)],
    [
      'Hook sent issues back at least once',
      (s) => (s.variant === 'mcp' ? '—' : cell(s, s.hookBlockedPercent)),
    ],
    [
      'Stopped with the hook still reporting issues',
      (s) => (s.variant === 'mcp' ? '—' : cell(s, s.endedBlockedPercent)),
    ],
    ['Valid screens (0 issues and rendered)', (s) => cell(s, s.validPercent, s.stdDev.validPercent)],
    ['Issues per screen', (s) => String(s.issuesPerScreen)],
    ['validate_screen calls per session', (s) => String(s.selfChecksPerSession)],
    ['Turns per session', (s) => String(s.turnsPerSession)],
    ['Cost per session', (s) => `$${s.costPerSessionUsd.toFixed(4)}`],
  ]
  return [
    '# Claude Code with the Atlas server, with and without the validate hook',
    '',
    meta,
    '',
    `| Metric | ${summary.map((s) => (s.variant === 'mcp' ? 'MCP only' : 'MCP + hook')).join(' | ')} |`,
    `| --- | ${summary.map(() => '---').join(' | ')} |`,
    ...rows.map(([label, value]) => `| ${label} | ${summary.map(value).join(' | ')} |`),
    '',
  ].join('\n')
}

// -- the budget ----------------------------------------------------------------------------

/** The whole command's limit. Each running session reserves its own cap (--max-budget-usd)
 * before it starts, so sessions in parallel can never pass the limit together. */
export class SessionBudget {
  reserved = 0
  constructor(
    readonly limitUsd: number,
    readonly perSessionUsd: number,
    public spent = 0,
  ) {
    for (const [name, value] of [
      ['budget', limitUsd],
      ['session budget', perSessionUsd],
    ] as const)
      if (!Number.isFinite(value) || value <= 0) throw new Error(`the ${name} must be a positive number`)
    if (!Number.isFinite(spent) || spent < 0) throw new Error('the amount already spent must be 0 or more')
  }

  fits(): boolean {
    return this.spent + this.reserved + this.perSessionUsd <= this.limitUsd + 1e-9
  }

  take(): void {
    if (!this.fits()) throw new Error('the next session could pass the budget')
    this.reserved += this.perSessionUsd
  }

  /** A session ended; without a cost (killed before its result) it counts its whole cap. */
  settle(costUsd: number | undefined): void {
    this.reserved -= this.perSessionUsd
    this.spent += costUsd ?? this.perSessionUsd
  }
}
