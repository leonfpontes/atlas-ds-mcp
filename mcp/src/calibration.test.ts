// Calibration of the usage rules (0.5.0): they may not flag a screen that follows Atlas. The
// reference screens of the repository pass with 0 issues, and every evaluation screen that was
// valid under the 0.4.0 checks raises no usage issue, except the ones listed here after a person
// read them and found the rule right.
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { themeColors } from '@leonfpontes/atlas-tokens'
import { describe, expect, it } from 'vitest'

import { CANONICAL_AFTER, data } from './test/fixtures.js'
import { USAGE_RULE_IDS } from './usage-rules.js'
import { validateScreen } from './validate.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const read = (file: string) => readFileSync(path.join(root, file), 'utf8')
const colors = themeColors(data.tokens)
const check = (code: string) => validateScreen(code, data.manifest, colors)

/** A template literal exported by a source file, e.g. ORDERS_SOURCE in the Storybook pattern. */
function exported(file: string, name: string): string {
  const match = new RegExp(`export const ${name} = \`([\\s\\S]*?)\``).exec(read(file))
  if (!match) throw new Error(`${file} has no ${name}`)
  return match[1]!.replace(/\\`/g, '`').replace(/\\\$/g, '$')
}

// Evaluation screens that were valid under 0.4.0 and that a usage rule flags, read one by one.
const CONFIRMED: Record<string, string> = {
  // A hand-made card (rounded-xl border bg-card) with shadow-sm: Atlas cards have a border only.
  'without-mcp/loading-orders.run3.tsx:92': 'borders-not-shadows',
}

describe('calibration of the usage rules', () => {
  it.each([
    ['the canonical "after" file (site, README, demo)', CANONICAL_AFTER],
    ['the demo fixed file', exported('site/src/pages/demo-script.ts', 'FIXED_FILE')],
    [
      'the Storybook orders pattern',
      exported('packages/ui/stories/patterns/OrdersPattern.tsx', 'ORDERS_SOURCE'),
    ],
  ])('%s passes with 0 issues', (_, code) => {
    expect(check(code).issues).toEqual([])
  })

  it('no evaluation screen that was valid in 0.4.0 falls, except the confirmed ones', () => {
    // Valid in 0.4.0: no issue from the four checks of 0.4.0 (the usage rules did not exist).
    const usage = new Set<string>(USAGE_RULE_IDS)
    const screens = readdirSync(path.join(root, 'evals/results/screens'), { recursive: true })
      .map(String)
      .filter((f) => f.endsWith('.tsx'))
    expect(screens.length).toBe(240)
    let valid = 0
    const found: Record<string, string> = {}
    for (const file of screens) {
      const { issues } = check(read(`evals/results/screens/${file}`))
      if (issues.some((i) => !usage.has(i.rule))) continue
      valid++
      for (const i of issues) found[`${file}:${i.line}`] = i.rule
    }
    expect(valid).toBe(195)
    expect(found).toEqual(CONFIRMED)
  })
})
