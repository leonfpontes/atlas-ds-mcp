// The validate_screen rules page shows, for every rule, a snippet the server flags with that rule
// and a fix it passes. The messages on the page come from the server, so they can't drift.
import { describe, expect, it } from 'vitest'

import { validate } from '../stories/blocks/data'
import { NOT_CHECKED, RULES, ruleScreen } from '../stories/mcp/validate-rules'
import { RULE_IDS } from '../../../mcp/src/validate'

describe('validate_screen rules page', () => {
  it('lists every public rule id once, and the two unchecked manifest rules', () => {
    expect(RULES.map((r) => r[0])).toEqual([...RULE_IDS])
    expect(NOT_CHECKED.map((r) => r[0])).toEqual(['tables-for-data', 'toast-confirms-alert-explains'])
  })

  it.each(RULES.slice(4).map((r) => [r[0], r[3], r[4]] as const))(
    '%s: the flagged snippet raises that rule only, and the fix passes',
    (id, bad, good) => {
      expect(validate(ruleScreen(bad)).issues.map((i) => i.rule)).toEqual([id])
      expect(validate(ruleScreen(good.replace(/\/\/.*$/gm, ''))).issues).toEqual([])
    },
  )
})
