import { themeColors } from '@leonfpontes/atlas-tokens'
import { describe, expect, it } from 'vitest'

import { CANONICAL_AFTER, CANONICAL_BEFORE, data } from './test/fixtures.js'
import { fixScreen, validateScreen } from './validate.js'

const colors = themeColors(data.tokens)
const fix = (code: string) => fixScreen(code, data.manifest, colors)
const check = (code: string) => validateScreen(code, data.manifest, colors)
const screen = (body: string, imports = '') =>
  `import { Button } from "@/components/ui/button"\n${imports}\nexport function Screen() {\n  return (\n${body}\n  )\n}\n`

/** The light value of a token, and every token (other than aliases) that shares it. */
const light = (name: string) => colors.find((c) => c.name === name)!.light
const sharing = (hex: string) =>
  colors.filter(
    (c) => c.light.toLowerCase() === hex.toLowerCase() && !/^(ring|chart-|sidebar|code-)/.test(c.name),
  )
/** A dark value that is no token's light value. */
const darkOnly = colors
  .map((c) => c.dark)
  .find((d) => !colors.some((c) => c.light.toLowerCase() === d.toLowerCase()))!

describe('fixScreen (validate --fix): only the fixes with one answer', () => {
  it('the token values the tests rely on', () => {
    expect(sharing(light('success')).map((c) => c.name)).toEqual(['success'])
    expect(sharing(light('primary')).map((c) => c.name)).toEqual(['primary', 'info'])
    expect(sharing('#ffffff').length).toBeGreaterThan(1)
    expect(darkOnly).toBeDefined()
  })

  it('replaces a hex equal to one token: classes keep variants and opacity, style gets var()', () => {
    const hex = light('success')
    const code = screen(
      `    <div className="bg-[${hex}] hover:text-[${hex}]/50 p-4" style={{ color: '${hex}', border: '1px solid ${hex}' }}>
      <svg fill="${hex}" />
    </div>`,
    )
    const result = fix(code)
    expect(result.fixed.map((i) => i.rule)).toEqual(Array(5).fill('hard-coded-color'))
    expect(result.code).toContain('className="bg-success hover:text-success/50 p-4"')
    expect(result.code).toContain(`style={{ color: 'var(--success)', border: '1px solid var(--success)' }}`)
    expect(result.code).toContain('fill="var(--success)"')
    expect(result.after.issueCount).toBe(0)
  })

  it('replaces an internal Atlas import with the public line', () => {
    const result = fix(CANONICAL_BEFORE)
    expect(result.fixed.map((i) => [i.line, i.rule])).toEqual([[3, 'internal-import']])
    expect(result.code.split('\n')[2]).toBe('import { Table } from "@/components/ui/table"')
    expect(result.before.issueCount).toBe(4)
    expect(result.after.issueCount).toBe(3)
  })

  it.each([
    ['a hex several tokens share (#ffffff)', `<div className="bg-[#ffffff]" />`],
    ['a hex two tokens share (primary and info)', `<div className="text-[#0b5cad]" />`],
    ['a hex of a token only the docs use (code-key)', `<div style={{ color: '${light('code-key')}' }} />`],
    ['a hex of no token', `<div style={{ color: '#7c3aed' }} />`],
    ['a hex equal only to a dark value', `<div style={{ color: '${darkOnly}' }} />`],
    ['a hex with alpha', `<div style={{ color: '${light('success')}80' }} />`],
    ['rgb() equal to a token', `<div style={{ color: 'rgb(11, 92, 173)' }} />`],
    ['a palette class', `<div className="bg-green-500" />`],
    ['an unknown component', `<DataGrid />`],
    ['an invalid prop', `<Button variant="primary">Save order</Button>`],
    ['a usage rule', `<Button className="rounded-full">Save order</Button>`],
  ])('leaves %s as a suggestion', (_, body) => {
    const code = screen(`    ${body}`)
    const result = fix(code)
    expect(result.fixed).toEqual([])
    expect(result.code).toBe(code)
    expect(result.after).toEqual(check(code))
    expect(result.after.issueCount).toBeGreaterThan(0)
  })

  it('keeps the local name of an aliased import, so the screen still compiles', () => {
    const code = `import { Button as SaveButton, Badge } from "@leonfpontes/atlas-ui/src/components/button"
export function Screen() {
  return <SaveButton>Save order</SaveButton>
}
`
    const result = fix(code)
    expect(result.fixed.map((i) => i.rule)).toEqual(['internal-import'])
    expect(result.code.split('\n').slice(0, 2)).toEqual([
      'import { Button as SaveButton } from "@/components/ui/button"',
      'import { Badge } from "@/components/ui/badge"',
    ])
    expect(result.after.issueCount).toBe(0)
  })

  it('leaves Radix imports and imports that mix in non-Atlas names', () => {
    for (const imports of [
      'import { Dialog } from "@radix-ui/react-dialog"',
      'import * as Dialog from "@radix-ui/react-dialog"',
      'import { Table, helper } from "atlas/src/internal"',
      'import type { Table } from "atlas/src/internal"',
    ]) {
      const code = screen('    <p>Orders</p>', imports)
      expect(fix(code).fixed).toEqual([])
    }
  })

  it('every fixed issue is gone, nothing new appears, and a second run changes nothing', () => {
    const code = `${CANONICAL_BEFORE}\nexport const Tag = () => <span className="text-[${light('success')}]">Paid</span>\n`
    const once = fix(code)
    expect(once.after.issueCount).toBe(once.before.issueCount - once.fixed.length)
    const left = new Set(once.after.issues.map((i) => i.message))
    for (const i of once.before.issues) if (!once.fixed.includes(i)) expect(left).toContain(i.message)
    const twice = fix(once.code)
    expect(twice.fixed).toEqual([])
    expect(twice.code).toBe(once.code)
  })

  it('a clean file comes back unchanged', () => {
    expect(fix(CANONICAL_AFTER)).toMatchObject({ code: CANONICAL_AFTER, fixed: [] })
  })
})
