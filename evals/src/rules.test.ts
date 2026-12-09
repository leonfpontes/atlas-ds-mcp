import { describe, expect, it } from 'vitest'

import { ISSUE_KINDS, type Grade, type Scoreboard, type ScreenResult } from './contracts.js'
import { NEW_RULES, ORIGINAL_RULES, rulesMarkdown, rulesRows, screenKey, type FixOutcome } from './rules.js'

const issue = (kind: string) => ({ kind, line: 1, message: 'm' }) as Grade['issues'][number]

const screen = (over: Partial<ScreenResult>): ScreenResult => ({
  caseId: 'a',
  variant: 'without-mcp',
  run: 1,
  hasCode: true,
  issues: [],
  rendered: true,
  valid: true,
  toolCalls: 0,
  selfChecks: 0,
  requests: 1,
  inputTokens: 1,
  outputTokens: 1,
  costUsd: 0.01,
  ...over,
})

const board = (results: ScreenResult[]): Scoreboard =>
  ({
    model: 'claude-haiku-5-5',
    runAt: 'x',
    atlasVersion: '0.5.0',
    promptVersion: 'p',
    cases: 2,
    runsPerCase: 1,
    renderMode: 'components',
    budgetUsd: 3,
    totalCostUsd: 0.04,
    variants: {},
    results,
  }) as unknown as Scoreboard

describe('the rule lists', () => {
  it('the 8 new rules are the 12 ids less the 4 checks of 0.4.0', () => {
    expect(NEW_RULES).toHaveLength(8)
    expect([...ORIGINAL_RULES, ...NEW_RULES].sort()).toEqual([...ISSUE_KINDS].sort())
  })
})

describe('counting before --fix', () => {
  const results = [
    screen({
      caseId: 'a',
      valid: false,
      issues: [issue('hard-coded-color'), issue('no-pills'), issue('no-pills')],
    }),
    screen({ caseId: 'b' }),
    screen({
      caseId: 'a',
      variant: 'with-mcp',
      selfChecks: 1,
      firstDraft: { valid: false, rendered: true, issues: [issue('visible-labels')] },
    }),
    screen({ caseId: 'b', variant: 'with-mcp', error: 'API failed' }),
  ]
  const fixes = new Map<string, FixOutcome>([
    [
      screenKey('without-mcp', 'a', 1),
      { parsed: true, fixed: ['hard-coded-color'], left: ['no-pills', 'no-pills'], renderedAfter: true },
    ],
    [screenKey('without-mcp', 'b', 1), { parsed: true, fixed: [], left: [], renderedAfter: true }],
  ])
  const rows = rulesRows('set', board(results), fixes)

  it('counts the issues of the files as written, per rule, and the new rules apart', () => {
    const without = rows.find((r) => r.variant === 'without-mcp')
    expect(without).toMatchObject({
      screens: 2,
      validPercent: 50,
      issuesPerScreen: 1.5,
      newRuleIssuesPerScreen: 1,
      breakingNewRulePercent: 50,
      byRule: { 'hard-coded-color': 1, 'no-pills': 2 },
      fixedByRule: { 'hard-coded-color': 1 },
      validAfterFixPercent: 50,
    })
  })

  it('keeps the first draft of the full server and leaves API failures out', () => {
    const final = rows.find((r) => r.variant === 'with-mcp' && r.stage === 'final')
    const draft = rows.find((r) => r.variant === 'with-mcp' && r.stage === 'first draft')
    expect(final).toMatchObject({ screens: 1, validPercent: 100 })
    expect(draft).toMatchObject({ screens: 1, validPercent: 0, byRule: { 'visible-labels': 1 } })
    expect(draft?.fixedByRule).toBeUndefined()
    expect(rows.some((r) => r.variant === 'docs-mcp')).toBe(false)
  })

  it('a file --fix could not parse is never valid after it', () => {
    const broken = new Map<string, FixOutcome>([
      [screenKey('without-mcp', 'b', 1), { parsed: false, fixed: [], left: [], renderedAfter: false }],
    ])
    const row = rulesRows('set', board([screen({ caseId: 'b' })]), broken)[0]
    expect(row?.validAfterFixPercent).toBe(0)
  })

  it('writes the tables and the limits', () => {
    const md = rulesMarkdown(rows, ['intro'], ['a limit'])
    expect(md).toContain('| set | Without Atlas | 2 | 50% | 1.5 | 1 | 50% | 50% |')
    expect(md).toContain('| set | Full server: first draft | 1 | 0% | 1 | 1 | 100% | — |')
    expect(md).toContain('| hard-coded-color | 1 (1 fixed) | 0 | 0 |')
    expect(md).toContain('| no-pills (new) | 2 | 0 | 0 |')
    expect(md).toContain('## Limits\n\n- a limit')
  })
})
