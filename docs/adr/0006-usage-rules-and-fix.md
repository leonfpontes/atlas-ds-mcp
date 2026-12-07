# 0006 · validate_screen checks 10 of the 12 usage rules, and --fix changes only what has one answer

- **Date:** 2026-12-07 · **Status:** accepted

## Context

The manifest has 12 usage rules. Up to 0.4.0, `validate_screen` covered two of them
(`color-tokens-only` as `hard-coded-color`, `public-imports` as `internal-import`), plus
`unknown-component` and `invalid-prop`. The others were taught by `search_usage` and never
checked, so a screen could pass with two primary buttons, a pill badge or a delete that acts on
one click. The tool is also the grader of the evaluation and the step agents loop on: a false
positive costs a wrong score and a wasted round ([ADR 0003](0003-validate-screen.md)).

0.5.0 also adds `validate --fix`. A fix the tool writes into the file has to be right every time,
or the agent and the person stop trusting the command.

## Decision

- Eight usage rules become checks, under the manifest's own ids: `one-primary-action`,
  `status-color-icon-text`, `visible-labels`, `confirm-destructive`, `borders-not-shadows`,
  `no-pills`, `amber-means-example` and `labels-say-what-happens`. They read the same syntax tree
  as the other four (`mcp/src/usage-rules.ts`).
- Each rule reports only what the code shows for sure. A dynamic value (`variant={v}`, a spread,
  a branch of a condition, a `.map` callback) makes it stay silent.
- Where the rule and real screens disagreed, the rule got narrower, not the screens:
  - `visible-labels` accepts a non-empty `aria-label`, because the manifest's own Select example
    uses it, and a field wrapper of the file (`FormField`, `Field`, `FormItem`) with a non-empty
    `label` prop.
  - `confirm-destructive` accepts a button outside the Dialog when its `onClick` sets the state
    that opens the file's confirm Dialog (`setOpen(true)` with `<Dialog open={open}>`).
  - `status-color-icon-text` asks a Badge for words only; the Atlas examples are
    `<Badge variant="success">Paid</Badge>`. An Alert needs its icon and its words.
  - `borders-not-shadows` skips `shadow-xs` on controls (Atlas puts it there; a Badge has none),
    overlays and `shadow-overlay`.
  - `no-pills` skips fixed squares (avatars, icon buttons), and `amber-means-example` skips the
    example dot, a square up to 16 px. `size-full` or `size-fit` is not a square.
  - `amber-means-example` checks two things only: example data not marked in amber, and the
    warning color as a background, border or gradient outside a Badge, an Alert or an icon.
  - `labels-say-what-happens` uses a short fixed list (OK, Okay, Submit, Yes, No, Click here,
    Click, Here) and the button's whole text.
- `tables-for-data` and `toast-confirms-alert-explains` stay unchecked. Whether a list of cards
  holds tabular data, or whether a message needs action, depends on what the content means. A
  rule would guess, and a guess is a false positive. `search_usage` still returns both.
- Calibration is a test (`mcp/src/calibration.test.ts`): the reference screens pass with 0
  issues, and of the 195 evaluation screens valid under 0.4.0 only one is flagged, a hand-made
  card with `shadow-sm`, confirmed by reading it.
- `--fix` applies a change only when it has a single answer:
  - a hex equal to the light value of exactly one token (aliases such as `ring`, `chart-*`,
    `sidebar-*` and the docs' `code-*` don't count), written as the token class or `var(--token)`;
  - an import from Atlas internals whose names are all Atlas exports, replaced by the public line.
    Everything else (a palette class, a hex two tokens share, a dark-only value, `rgb()`, every
    usage rule) stays a suggestion. The hook mode never writes.

## Alternatives discarded

- Checking all 12 rules with heuristics: for the two left out, a check would have to read what
  the content means (is this list tabular? does this error need action?), and a guess there
  flags valid screens.
- Severity levels (warning versus error): the agent loops on any issue, so a "warning" is
  still a round; a rule we can't make precise is better left out.
- A `--fix` that applies every suggestion: `#0b5cad` is both `primary` and `info`, and white is
  six tokens; picking one would be a guess written into the user's file.
- Fixing in the hook: the hook runs after the agent's edit, so a silent rewrite would change
  the file under the agent; it only reports.

## Consequences

- `RULE_IDS` has 12 ids. A screen valid in 0.4.0 can get issues in 0.5.0; the evaluation of
  0.1.0 (`evals/results/latest.json`) keeps its four-rule grade, and the 0.5.0 results live in
  `evals/results/rules-0.5.0/`.
- Each rule has failing and passing cases and is guarded by mutants; a new rule follows the
  same path, with the calibration test as the gate.
- What the rules miss is written in the README (Limits) and on the Storybook rules page.
