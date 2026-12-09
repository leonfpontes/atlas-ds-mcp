// A second model (Claude Opus 5.5) and runs of only some variants, for the rules measurement of 0.5.0.
import { describe, expect, it } from 'vitest'

import type { ScreenResult } from './contracts.js'
import { Budget, BudgetExceeded, MAX_OUTPUT_TOKENS } from './generate.js'
import { isModel, requestCost, worstCaseCost } from './pricing.js'
import { summarize, toMarkdown } from './scoreboard.js'

describe('the prices of each model', () => {
  it('prices Claude Opus 5.5 at one rate for its whole context', () => {
    const opus = 'claude-opus-5-5'
    expect(requestCost({ input_tokens: 1_000_000, output_tokens: 0 }, opus)).toBeCloseTo(4, 6)
    expect(requestCost({ input_tokens: 0, output_tokens: 1_000_000 }, opus)).toBeCloseTo(20, 6)
    expect(
      requestCost(
        {
          input_tokens: 0,
          output_tokens: 0,
          cache_creation_input_tokens: 100_000,
          cache_read_input_tokens: 100_000,
        },
        opus,
      ),
    ).toBeCloseTo(0.52, 6)
    // no long-prompt tier: 200,000 tokens cost twice 100,000
    expect(requestCost({ input_tokens: 200_000, output_tokens: 0 }, opus)).toBeCloseTo(0.8, 6)
  })

  it('Haiku stays the default and its long-prompt tier still applies', () => {
    expect(requestCost({ input_tokens: 200_000, output_tokens: 0 })).toBeCloseTo(0.1, 6)
    expect(requestCost({ input_tokens: 200_000, output_tokens: 0 }, 'claude-haiku-5-5')).toBeCloseTo(0.1, 6)
  })

  it('refuses a model without prices instead of pricing it at 0', () => {
    expect(isModel('claude-opus-5-5')).toBe(true)
    expect(isModel('claude-sonnet-5-5')).toBe(false)
    expect(() => requestCost({ input_tokens: 1, output_tokens: 1 }, 'claude-sonnet-5-5' as never)).toThrow(
      /no prices/,
    )
  })

  it('the budget reserves the worst case at the run model prices', () => {
    expect(worstCaseCost(10_000, MAX_OUTPUT_TOKENS, 'claude-opus-5-5')).toBeCloseTo(0.04 + 0.32, 6)
    const budget = new Budget(0.3, 'claude-opus-5-5')
    expect(() => budget.reserve(10_000)).toThrow(BudgetExceeded)
    expect(() => new Budget(0.3).reserve(10_000)).not.toThrow()
  })
})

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
  inputTokens: 100,
  outputTokens: 100,
  costUsd: 0.1,
  ...over,
})

describe('a run of only some variants', () => {
  it('shows the variants left out as not run, never as zeros', () => {
    const board = summarize(
      [
        screen({}),
        screen({
          variant: 'with-mcp',
          selfChecks: 1,
          toolCalls: 2,
          firstDraft: { issues: [], rendered: true, valid: true },
        }),
      ],
      {
        model: 'claude-opus-5-5',
        runAt: '2026-12-07T00:00:00Z',
        atlasVersion: '0.5.0',
        promptVersion: 'x',
        cases: 1,
        runsPerCase: 1,
        renderMode: 'components',
        budgetUsd: 12,
      },
      ['a'],
    )
    const md = toMarkdown(board)
    expect(md).toContain('| Valid screens | 100% ± 0% | not run | 100% ± 0% | 100% ± 0% |')
    expect(md).toContain('| Cost per run (1 screens) | $0.10 | not run | — | $0.10 |')
  })
})
