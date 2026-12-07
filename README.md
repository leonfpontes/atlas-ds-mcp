<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/cover-dark.png">
  <img alt="Atlas: your coding agent gets the design system, then checks its own screen. A diff where validate_screen found 4 issues and the agent fixed them." src="docs/cover-light.png">
</picture>

# Atlas · Design System MCP Server

Your coding agent gets the design system, then checks its own screen. Atlas is a design system
built on [shadcn/ui](https://ui.shadcn.com) and an [MCP](https://modelcontextprotocol.io) server
that gives Claude Code, Claude Desktop and Cursor its tokens, components and usage rules, plus a
tool that reviews the code they write. An evaluation measures what that changes.

![The agent asks Atlas to check a screen: validate_screen finds 4 issues, the agent looks up the components, fixes the code and checks again: 0 issues.](docs/media/atlas-demo.gif)

[Watch the 1-minute video](docs/media/atlas-demo.mp4) (MP4, English captions, no narration;
[captions as WebVTT](docs/media/atlas-demo.en.vtt)).

## The problem

A coding agent that doesn't know your design system invents one: hex colors instead of tokens,
components that don't exist, variants a component doesn't accept, imports from internals. The
screen looks fine in review and drifts from the system with every prompt.

## How it works

```mermaid
flowchart LR
  agent[Coding agent] -- "MCP · stdio or HTTP" --> server[Atlas MCP server]
  server -- "list_components · get_component" --> ui["Components (shadcn/ui + Atlas theme)"]
  server -- list_tokens --> tokens["Tokens (light and dark)"]
  server -- search_usage --> rules[Usage rules]
  agent -- "validate_screen(code)" --> server
  server -- "issues: line · rule · fix" --> agent
```

| Tool              | Returns                                                            |
| ----------------- | ------------------------------------------------------------------ |
| `list_components` | Every component with a one-line summary and its import line        |
| `get_component`   | Props, variants, examples, do and don't, and the rules that apply  |
| `list_tokens`     | Tokens with the CSS variable, Tailwind classes, light and dark     |
| `search_usage`    | Usage rules that match a question                                  |
| `validate_screen` | Issues in a JSX or TSX file (12 rules), each with a line and a fix |

All five only read. The server answers from the same data as the Storybook docs. Contracts:
[docs/API.md](docs/API.md).

## Quickstart

Node 20.19 or newer. No clone needed.

```bash
claude mcp add atlas -- npx -y @leonfpontes/design-system-mcp   # 1. add the server
claude mcp list                                                  # 2. atlas: … - ✔ Connected
claude "Build an orders page with Atlas components"              # 3. ask for a screen
```

Inside Claude Code, `/mcp` lists the five tools.

### Claude Desktop and Cursor

Add the same server to `claude_desktop_config.json` (Claude Desktop: Settings → Developer →
Edit Config) or to `.cursor/mcp.json` in the project (Cursor), then restart the app:

```json
{
  "mcpServers": {
    "atlas": {
      "command": "npx",
      "args": ["-y", "@leonfpontes/design-system-mcp"]
    }
  }
}
```

To use the theme in your app, add the shadcn/ui components and the Atlas tokens to `globals.css`:

```css
@import 'tailwindcss';
@import '@leonfpontes/atlas-tokens/theme.css';
@import '@leonfpontes/atlas-tokens/tokens.css';
```

## Run the check on every edit (Claude Code hook)

The agent can forget to call `validate_screen`. A hook runs the same check after every edit, so a
screen with issues can't slip through. Add this to `.claude/settings.json` in your project:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write|MultiEdit",
        "hooks": [
          {
            "type": "command",
            "command": "cd \"$CLAUDE_PROJECT_DIR\" && npx -y @leonfpontes/design-system-mcp validate",
            "timeout": 60
          }
        ]
      }
    ]
  }
}
```

After Claude writes or edits a `.jsx` or `.tsx` file, the hook checks that file. If it finds
issues, Claude gets each one with the line, the rule and the fix, fixes the file, and the check
runs again on that edit. Other files are skipped, and a clean screen adds nothing to the chat.
The hook starts from the project folder (`$CLAUDE_PROJECT_DIR`, which Claude Code sets), so npx
uses the version the project installed even when the agent is working in a subfolder.

The same command checks files by name and exits 1 when it finds issues:

```bash
npx -y @leonfpontes/design-system-mcp validate app/orders/page.tsx    # one screen
npx -y @leonfpontes/design-system-mcp validate --fix app/orders/page.tsx    # fix what has one answer
git diff --cached --name-only -z --diff-filter=ACM -- '*.tsx' '*.jsx' | xargs -0 -r npx -y @leonfpontes/design-system-mcp validate   # pre-commit
git ls-files -z '*.tsx' '*.jsx' | xargs -0 -r npx -y @leonfpontes/design-system-mcp validate --format github   # CI
```

`--fix` changes only what has one right answer: a hex color equal to the value of one token, and an
internal Atlas import, which gets its public line. It prints what it fixed and what is left, each
with its fix, for the agent or for you. The hook only reports; it never changes the file.

`--format github` prints each issue as a GitHub Actions annotation (`::error file=…,line=…`), so it
shows on the pull request next to the line. In a workflow it is one step, with no extra action:

```yaml
- run: git ls-files -z '*.tsx' '*.jsx' | xargs -0 -r npx -y @leonfpontes/design-system-mcp validate --format github
```

## What validate_screen checks

Four rules about the code, and 8 of the 12 usage rules of the manifest. Each issue has a line, the
rule id and a fix. The file is parsed, not matched with regular expressions, and a rule stays
silent when a value is dynamic (`variant={v}`, a spread, a branch of a condition).

| Rule id                   | Flags                                                                             |
| ------------------------- | --------------------------------------------------------------------------------- |
| `hard-coded-color`        | Hex, `rgb()` or named colors, and Tailwind palette classes, instead of a token    |
| `unknown-component`       | A component Atlas doesn't have, or one from another UI library                    |
| `invalid-prop`            | A variant or size the component doesn't accept (`<Badge variant="green">`)        |
| `internal-import`         | An import from Atlas internals or straight from Radix                             |
| `one-primary-action`      | Two default (primary) buttons side by side                                        |
| `status-color-icon-text`  | A status Badge with no words; a status Alert without its icon or its words        |
| `visible-labels`          | An Input, Textarea or Select named only by its placeholder, or by nothing         |
| `confirm-destructive`     | A destructive Button that acts on one click, outside a Dialog                     |
| `borders-not-shadows`     | A shadow on a surface (`shadow-*`, `drop-shadow-*`, `boxShadow`)                  |
| `no-pills`                | `rounded-full` on a control or a badge, or on any element with horizontal padding |
| `amber-means-example`     | Example data not marked in amber, or the warning color used as decoration         |
| `labels-say-what-happens` | A button whose whole text is OK, Okay, Submit, Yes, No, Click here, Click or Here |

Not checked: `tables-for-data` and `toast-confirms-alert-explains`. Both depend on what the content
means, so a rule would guess; `search_usage` still teaches them. Why 10 of 12, and why `--fix` is
narrow: [ADR 0006](docs/adr/0006-usage-rules-and-fix.md).

**Your own design system.** The server reads two files: the component manifest
(`packages/ui/atlas.manifest.json`, format in [docs/API.md](docs/API.md#manifest)) and the tokens
(`packages/tokens/tokens.json`, W3C DTCG). Replace them with your company's in a fork and the
tools, the rules and `--fix` follow. A system built on shadcn/ui fits best: the usage rules expect
its component names and the `success`, `warning` and `info` variants. Loading them without a fork,
in the stable W3C format, is designed in [issue #16](https://github.com/leonfpontes/atlas-ds-mcp/issues/16).

## Evaluation: the lookups do the work, validate_screen is the safety net

The same model gets the same requests three ways: without Atlas, with the four lookup tools, and
with all five tools. The full server is graded twice: its first draft, before any self-check, and
its final file. A screen is valid with 0 `validate_screen` issues and a passing render test.
Method and limits: [evals/README.md](evals/README.md).

<!-- scoreboard:start (generated from evals/results/latest.json by `pnpm readme`) -->

Same model, same 20 prompts, three setups, three runs each. With the full server, 96.7% of first drafts were valid before any self-check. `validate_screen` costs about 48% more and covers what these 20 prompts don't.

| Metric                    | Without Atlas |   Lookups only | Full · first draft |   Full · final | What it means               |
| ------------------------- | ------------: | -------------: | -----------------: | -------------: | --------------------------- |
| Valid screens             |   23.3% ± 7.6 |    98.3% ± 2.9 |        96.7% ± 2.9 |       100% ± 0 | +75 pts from the lookups    |
| Render test passed        |       35% ± 0 |    98.3% ± 2.9 |        98.3% ± 2.9 |       100% ± 0 | +63.3 pts                   |
| Issues per screen         |   3.28 ± 0.67 |    0.02 ± 0.03 |        0.02 ± 0.03 |              0 | 3.26 fewer with the lookups |
| Tool calls per screen     |             0 |            8.6 |                  — |            9.7 | 1.3 of them validate_screen |
| Tokens per screen         |   5,122 ± 198 | 29,791 ± 2,865 |                  — | 58,311 ± 4,358 | +96% for the safety net     |
| Cost per run (20 screens) |        $0.049 |         $0.091 |                  — |         $0.134 | +48% for the safety net     |

Issues without Atlas, all runs: `unknown-component` 104 · `hard-coded-color` 68 · `invalid-prop` 25. With either Atlas setup: 1. Mean ± standard deviation between runs; "—": the first draft isn't measured on its own.

claude-haiku-5-5 · n = 20 prompts × 3 runs · run 2026-11-26 · Atlas v0.1.0 · total cost $0.82

<!-- scoreboard:end -->

Reproduce with `ANTHROPIC_API_KEY=… pnpm eval`, then `pnpm readme`.

### 0.5.0: the usage rules, on two models, before `--fix`

The table above is the 0.1.0 grade (4 checks). For 0.5.0 the same harness graded every screen
with all 12 rules, as the model wrote it, before `validate --fix`: the 20 official cases and 16
cases written so that the usual way of building the screen breaks a usage rule.

| Cases · model                | Without Atlas: valid | Breaks a new rule | Lookups only: valid | Full server: first draft | Full server: final |
| ---------------------------- | -------------------: | ----------------: | ------------------: | -----------------------: | -----------------: |
| 20 official · Haiku 5.5 ×3   |                23.3% |              6.7% |                 95% |                    96.7% |               100% |
| 16 rule cases · Haiku 5.5 ×3 |                10.4% |             37.5% |               95.8% |                    93.8% |               100% |
| 16 rule cases · Opus 5.5 ×1  |                   0% |             31.3% |                   — |                     100% |               100% |

- Without Atlas the new rules caught `borders-not-shadows`, `no-pills`, `amber-means-example` and
  `confirm-destructive`. With the full server no final screen broke any of the 12.
- `--fix` corrected 0 issues: every fixed color the models wrote was a Tailwind palette class, which
  has no single token, and no screen imported Atlas internals. The rest is left to the agent, with
  the fix in each message.
- Claude Code with the server and the [validate hook](#run-the-check-on-every-edit-claude-code-hook),
  Haiku 5.5, 20 screens × 3 runs: a shipped file that nothing checked in 0 of 60 sessions with the
  hook, 2 of 60 without it. Both setups shipped 100% valid screens.

Details, costs ($6.25 for the rules, $0.99 for the hook) and limits:
[rules-0.5.0/summary.md](evals/results/rules-0.5.0/summary.md),
[claude-code/summary.md](evals/results/claude-code/summary.md).

## Limits

What a check can't see, written down so nobody trusts it for more than it does:

- **2 of the 12 usage rules are not checked:** `tables-for-data` and `toast-confirms-alert-explains`
  need to know what the content means.
- **The rules read static code.** A dynamic value (`variant={v}`, a spread, a class name built in a
  variable outside `className`, a branch of a condition) makes a rule stay silent rather than
  guess. A screen can pass and still break a rule at runtime.
- **The usage rules are narrow on purpose,** so a valid screen doesn't fail:
  - `one-primary-action` compares buttons under the same parent only, not across a whole page;
  - `visible-labels` accepts a non-empty `aria-label`, which screen readers read but people don't see;
  - `confirm-destructive` ties a button to its Dialog through the state names in `onClick` and
    `open` (`setOpen`/`open`); a confirm built another way is flagged;
  - `status-color-icon-text` asks a Badge for words, not for an icon;
  - `amber-means-example` catches example data not marked in amber, and amber backgrounds,
    borders and gradients outside a Badge, an Alert or an icon; a warning Badge used as
    decoration ("New") passes;
  - `labels-say-what-happens` knows a short English list (OK, Submit, Click here…).
- **`--fix` changes two things only:** a hex equal to one token, and an internal import. A color
  two tokens share (`#0b5cad` is `primary` and `info`), palette classes and every usage rule stay
  suggestions for the agent.
- **The 0.5.0 evaluation is small:** Opus 5.5 ran once on the 16 rule cases only. On those
  cases 5 of the 8 new rules never fired, because the models already followed them, so the run
  says nothing about how well those 5 catch a mistake; the unit tests and the calibration do.
  The rule cases were written to provoke mistakes: their rates are not how often real screens
  break the rules.
- **The rules assume shadcn/ui names** (`Button`, `DialogContent`, the `success`, `warning` and
  `info` variants).

## Decisions

- **shadcn/ui as the base, themed only by variables.** Atlas adds a theme and the variants
  shadcn lacks (`success`, `warning`, `info`); it doesn't redraw components.
  [ADR 0001](docs/adr/0001-pnpm-shadcn-tmcp.md)
- **One pnpm monorepo:** tokens, components, MCP server, evaluation and site version together.
  [ADR 0001](docs/adr/0001-pnpm-shadcn-tmcp.md) · [ADR 0002](docs/adr/0002-package-names-and-layout.md)
- **tmcp for the server:** the same server object serves stdio and a Fetch `Request` on a
  serverless function. [ADR 0001](docs/adr/0001-pnpm-shadcn-tmcp.md)
- **Public rule ids for `validate_screen`**, shared by the tool and the evaluation: four about the
  code since 0.1.0, and since 0.5.0 the manifest's own ids for 8 usage rules.
  [ADR 0003](docs/adr/0003-validate-screen.md) · [ADR 0006](docs/adr/0006-usage-rules-and-fix.md)
- **`--fix` changes only what has one answer;** the rest stays a suggestion, and the hook never
  writes. [ADR 0006](docs/adr/0006-usage-rules-and-fix.md)
- **Controls are 40 px, 44 px on touch;** status is always color, icon shape and a word.
  [docs/DESIGN.md](docs/DESIGN.md)

## Repository

| Folder            | What it has                                                      |
| ----------------- | ---------------------------------------------------------------- |
| `packages/tokens` | Design tokens (W3C format) and the shadcn/ui and Tailwind themes |
| `packages/ui`     | The 22 components, their manifest and the Storybook              |
| `mcp`             | The MCP server and its five tools                                |
| `evals`           | The evaluation harness, the 20 cases and the results             |
| `site`            | The How it works page, with the Storybook under `/storybook/`    |

```bash
pnpm install && pnpm check   # types, lint, format, tests and build, as in CI
pnpm dev                     # site on http://127.0.0.1:5173
pnpm storybook               # docs on http://127.0.0.1:6006
```

Architecture: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Rules for coding agents:
[AGENTS.md](AGENTS.md). Changes: [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE). Built by [Leonardo Pontes](https://www.linkedin.com/in/leonardo-fonseca-pontes-465740103/).
