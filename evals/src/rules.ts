// The 0.5.0 usage rules measurement: what each model gets wrong, counted on the files as the
// model wrote them (before any --fix), and then what `validate --fix` corrects on a copy.
// Pure parts here; rules-report.ts reads the scoreboards and runs the CLI.

import { ISSUE_KINDS, VARIANTS, type IssueKind, type Scoreboard, type Variant } from './contracts.js'

/** The checks validate_screen had before 0.5.0. */
export const ORIGINAL_RULES: readonly IssueKind[] = [
  'hard-coded-color',
  'unknown-component',
  'invalid-prop',
  'internal-import',
]
/** The usage rules it checks from 0.5.0. */
export const NEW_RULES: readonly IssueKind[] = ISSUE_KINDS.filter((k) => !ORIGINAL_RULES.includes(k))

/** What `validate --fix` did to the copy of one final file. */
export interface FixOutcome {
  /** false: the CLI could not parse the file, so it fixed nothing. */
  parsed: boolean
  fixed: string[]
  left: string[]
  /** The render test on the file after the fix (the same as before when nothing was fixed). */
  renderedAfter: boolean
}

export type Stage = 'final' | 'first draft'

export interface RulesRow {
  set: string
  model: string
  variant: Variant
  stage: Stage
  screens: number
  validPercent: number
  issuesPerScreen: number
  newRuleIssuesPerScreen: number
  /** Screens with at least one issue from a new rule. */
  breakingNewRulePercent: number
  /** Issues per rule, counted before --fix. */
  byRule: Record<string, number>
  /** Final files only: issues --fix corrected, per rule, and the screens valid after it. */
  fixedByRule?: Record<string, number>
  validAfterFixPercent?: number
}

const round = (n: number, digits: number) => Math.round(n * 10 ** digits) / 10 ** digits
const pct = (part: number, whole: number) => (whole ? round((100 * part) / whole, 1) : 0)
const count = (rules: string[]) => {
  const out: Record<string, number> = {}
  for (const r of rules) out[r] = (out[r] ?? 0) + 1
  return out
}

export const screenKey = (variant: string, caseId: string, run: number) => `${variant}/${caseId}.run${run}`

export function rulesRows(set: string, board: Scoreboard, fixes: Map<string, FixOutcome>): RulesRow[] {
  const rows: RulesRow[] = []
  for (const variant of VARIANTS) {
    const graded = board.results.filter((r) => r.variant === variant && !r.error)
    if (!graded.length) continue
    const stages: [Stage, { valid: boolean; issues: { kind: string }[] }[]][] = [
      ['final', graded],
      ...(variant === 'with-mcp'
        ? ([['first draft', graded.map((r) => r.firstDraft ?? r)]] as [Stage, typeof graded][])
        : []),
    ]
    for (const [stage, grades] of stages) {
      const kinds = grades.map((g) => g.issues.map((i) => i.kind))
      const newKinds = kinds.map((k) => k.filter((r) => (NEW_RULES as readonly string[]).includes(r)))
      const row: RulesRow = {
        set,
        model: board.model,
        variant,
        stage,
        screens: grades.length,
        validPercent: pct(grades.filter((g) => g.valid).length, grades.length),
        issuesPerScreen: round(kinds.flat().length / grades.length, 2),
        newRuleIssuesPerScreen: round(newKinds.flat().length / grades.length, 2),
        breakingNewRulePercent: pct(newKinds.filter((k) => k.length).length, grades.length),
        byRule: count(kinds.flat()),
      }
      if (stage === 'final') {
        const outcomes = graded.map((r) => fixes.get(screenKey(r.variant, r.caseId, r.run)))
        row.fixedByRule = count(outcomes.flatMap((o) => o?.fixed ?? []))
        row.validAfterFixPercent = pct(
          outcomes.filter((o, i) =>
            o ? o.parsed && !o.left.length && o.renderedAfter : graded[i]?.valid === true,
          ).length,
          graded.length,
        )
      }
      rows.push(row)
    }
  }
  return rows
}

const VARIANT_LABEL: Record<Variant, string> = {
  'without-mcp': 'Without Atlas',
  'docs-mcp': 'Lookups only',
  'with-mcp': 'Full server',
}
const label = (r: RulesRow) =>
  `${VARIANT_LABEL[r.variant]}${r.stage === 'first draft' ? ': first draft' : ''}`

export function rulesMarkdown(rows: RulesRow[], intro: string[], limits: string[]): string {
  const sets = [...new Set(rows.map((r) => r.set))]
  const out = ['# Atlas 0.5.0 usage rules: what models get wrong, before --fix', '', ...intro, '']
  out.push(
    '| Cases · model | Variant | Screens | Valid | Issues per screen | New-rule issues per screen | Screens breaking a new rule | Valid after --fix |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
  )
  for (const r of rows)
    out.push(
      `| ${r.set} | ${label(r)} | ${r.screens} | ${r.validPercent}% | ${r.issuesPerScreen} | ${r.newRuleIssuesPerScreen} | ${r.breakingNewRulePercent}% | ${r.validAfterFixPercent === undefined ? '—' : `${r.validAfterFixPercent}%`} |`,
    )
  for (const set of sets) {
    const own = rows.filter((r) => r.set === set)
    out.push(
      '',
      `## ${set}: issues per rule, before --fix`,
      '',
      'A cell is the number of issues; "(n fixed)" is what `validate --fix` corrected on a copy of the final file.',
      '',
      `| Rule | ${own.map(label).join(' | ')} |`,
      `| --- | ${own.map(() => '---').join(' | ')} |`,
    )
    for (const rule of ISSUE_KINDS) {
      const cells = own.map((r) => {
        const n = r.byRule[rule] ?? 0
        const fixed = r.fixedByRule?.[rule] ?? 0
        return fixed ? `${n} (${fixed} fixed)` : String(n)
      })
      const isNew = (NEW_RULES as readonly string[]).includes(rule)
      out.push(`| ${isNew ? `${rule} (new)` : rule} | ${cells.join(' | ')} |`)
    }
  }
  out.push('', '## Limits', '', ...limits.map((l) => `- ${l}`), '')
  return out.join('\n')
}
