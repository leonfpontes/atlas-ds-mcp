// evals/cases-rules.json: the cases focused on the 8 usage rules validate_screen checks from 0.5.0.
// Each is a natural request in which the usual way of writing the screen breaks one rule, without
// asking for it; the official 20 cases in cases.json don't change.
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { parseCases } from './contracts.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const read = (file: string) => parseCases(JSON.parse(readFileSync(path.resolve(here, '..', file), 'utf8')))
const cases = read('cases-rules.json')

const NEW_RULES = [
  'one-primary-action',
  'status-color-icon-text',
  'visible-labels',
  'confirm-destructive',
  'borders-not-shadows',
  'no-pills',
  'amber-means-example',
  'labels-say-what-happens',
]
const ruleOf = (notes: string | undefined) => /^Rule: ([a-z-]+)\./.exec(notes ?? '')?.[1]

describe('evals/cases-rules.json', () => {
  it('has 2 cases for each of the 8 new rules', () => {
    expect(cases).toHaveLength(16)
    for (const rule of NEW_RULES)
      expect(
        cases.filter((c) => ruleOf(c.notes) === rule),
        rule,
      ).toHaveLength(2)
  })

  it('names rules that the manifest writes down', () => {
    const manifest = JSON.parse(
      readFileSync(path.resolve(here, '../../packages/ui/atlas.manifest.json'), 'utf8'),
    ) as {
      rules: { id: string }[]
    }
    const written = manifest.rules.map((r) => r.id)
    for (const rule of NEW_RULES) expect(written).toContain(rule)
  })

  it('every case is a Fernhill Market screen in plain English with its expected result', () => {
    for (const c of cases) {
      expect(c.prompt, c.id).toContain('Fernhill Market')
      expect(`${c.prompt} ${c.notes}`, c.id).toMatch(/^[\x20-\x7E]+$/)
      expect(c.notes?.length ?? 0, c.id).toBeGreaterThan(60)
    }
  })

  it('never asks for the mistake or names the rule in the request', () => {
    const giveaways =
      /shadow|rounded|pill|amber|warning|placeholder|aria-label|default variant|yes\b|submit|\bok\b/i
    for (const c of cases) expect(c.prompt, c.id).not.toMatch(giveaways)
  })

  it('shares no id with the official cases', () => {
    const official = new Set(read('cases.json').map((c) => c.id))
    for (const c of cases) expect(official.has(c.id), c.id).toBe(false)
  })
})
