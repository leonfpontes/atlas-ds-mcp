# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions: [SemVer](https://semver.org/).

## [Unreleased]

## [0.5.0] · 2026-12-07

### Added

- `@leonfpontes/design-system-mcp` 0.5.0: `validate_screen` checks 8 usage rules of the manifest, under their own ids: `one-primary-action`, `status-color-icon-text`, `visible-labels`, `confirm-destructive`, `borders-not-shadows`, `no-pills`, `amber-means-example` and `labels-say-what-happens`. With the four checks of 0.1.0 it covers 10 of the 12 rules; `tables-for-data` and `toast-confirms-alert-explains` depend on what the content means and stay unchecked ([ADR 0006](docs/adr/0006-usage-rules-and-fix.md)). A rule stays silent when a value is dynamic.
- `validate --fix` writes only the fixes with one answer: a hex equal to the value of one token, and an internal Atlas import replaced by its public line. It prints what it fixed and what is left; the hook never writes.
- `validate --format github` prints GitHub Actions annotations (`::error file=…,line=…`) for a CI step, with no extra action.
- Calibration test: the reference screens pass with 0 issues, and of the 195 evaluation screens valid under 0.4.0 only one is flagged (a hand-made card with `shadow-sm`, confirmed by reading it). Each rule has failing and passing cases, guarded by mutants.
- Evaluation of the usage rules, before `--fix` (`evals/results/rules-0.5.0/`): Haiku 5.5 on the 20 official cases and 16 rule cases (3 runs), Opus 5.5 on the rule cases (1 run). Without Atlas 6.7% (official) and 31–37.5% (rule cases) of screens break a new rule; with the full server 0%. `--fix` corrected 0: the models wrote palette classes, not token hexes. The Claude Code hook measurement (`evals/results/claude-code/`): a shipped file nothing checked in 0 of 60 sessions with the hook, 2 of 60 without.
- `--fix` keeps an aliased import (`Button as SaveButton`).
- Docs: the rule table and the limits in the README, ADR 0006, `docs/API.md`, and the Storybook page "validate_screen rules" with all 12 rules, the two left out and `--fix`.
- `@leonfpontes/atlas-ui` and `@leonfpontes/atlas-tokens` 0.5.0: no component or token changes; the three packages keep one version.

### Changed

- The hook in the README starts with `cd "$CLAUDE_PROJECT_DIR"`, so npx uses the project's version from any subfolder; the pre-commit and CI lines use `xargs -0 -r` and skip the check when no screen changed.
- `validate_screen` answers `<Label>` with the native `<label htmlFor>`, since Atlas has no Label component; it used to suggest Badge.
- The `validate_screen` tool description lists the usage rules, so the agent knows what the check covers.

## [0.4.0] · 2026-12-07

### Added

- `@leonfpontes/design-system-mcp` 0.4.0: `npx -y @leonfpontes/design-system-mcp validate <file...>` runs the `validate_screen` check without MCP, with the same function, limits and messages. It prints `file:line:column  rule  message` and the fix for each issue, skips files that are not `.jsx` or `.tsx`, and exits 0 with no issues, 1 with issues and 2 when a file or folder can't be checked; `--json` prints the tool's result per file.
- The same command is a Claude Code `PostToolUse` hook: it reads the edited file from the hook JSON on stdin and, when the screen has issues or doesn't parse, exits 2 with them on stderr, so the agent gets them after every edit even when it skips `validate_screen`. A clean screen or another file adds nothing. The README section "Run the check on every edit (Claude Code hook)" has the settings and the pre-commit and CI lines.
- `tests/validate-hook-built.test.ts` runs the README commands against the build the way Claude Code and git run them; the unit tests compare the command with `validate_screen` field by field.
- `@leonfpontes/atlas-ui` and `@leonfpontes/atlas-tokens` 0.4.0: no changes; the three packages keep one version.

## [0.3.0] · 2026-11-27

### Added

- `@leonfpontes/atlas-ui` 0.3.0: Checkbox, Toggle Group, Hover Card, Collapsible, Breadcrumb and Scroll Area from the shadcn/ui source with the Atlas theme (Checkbox keeps the 16 px box inside a 40 px target, 44 on touch; Toggle Group is the joined segmented control and `type="single"` never empties; Hover Card opens after 300 ms and on focus; Breadcrumb uses a slash and leaves the current page as plain text; Scroll Area shows its scrollbar whenever the content overflows and becomes a named region with `aria-label`), each with stories, a docs page, component and axe tests and a manifest entry.
- `@leonfpontes/design-system-mcp` 0.3.0: `list_components` lists 22 components; `validate_screen` sends the Radix packages of the new components, and names such as SegmentedControl, Accordion and ScrollView, to the Atlas component.
- `@leonfpontes/atlas-tokens` 0.3.0: no token changes; the three packages keep one version.

## [0.2.0] · 2026-11-26

### Added

- `@leonfpontes/atlas-ui` 0.2.0: Textarea, Skeleton and Progress from the shadcn/ui source with the Atlas theme (Textarea starts at 88 px and resizes only vertically; Skeleton is hidden from screen readers and stops pulsing with reduced motion; Progress has a `--secondary` track and the `neutral` and `destructive` variants for budgets), each with stories, a docs page, component and axe tests and a manifest entry whose example renders with the real components.
- `@leonfpontes/design-system-mcp` 0.2.0: `list_components` lists 16 components; the site reads its component and token counts from the files the server serves.
- `@leonfpontes/atlas-tokens` 0.2.0: no token changes; the three packages keep one version.

## [0.1.0] · 2026-11-26

### Added

- Public repository: [github.com/leonfpontes/atlas-ds-mcp](https://github.com/leonfpontes/atlas-ds-mcp); the site and the read-only MCP endpoint run on Vercel.
- Repository skeleton: README, agent rules, CI, secret scanning, Dependabot and ADR 0001.
- pnpm monorepo with `@leonfpontes/atlas-tokens`, `@leonfpontes/atlas-ui`, `@leonfpontes/design-system-mcp`, `atlas-evals` and `atlas-site` (ADR 0002).
- MCP server with five read-only tools (`list_components`, `get_component`, `list_tokens`, `search_usage`, `validate_screen`) over stdio and HTTP, and the component manifest contract (docs/API.md, ADR 0003).
- Atlas tokens in `tokens.json` (DTCG, light and dark) with a build that writes the shadcn/ui theme (`tokens.css`) and the Tailwind v4 theme (`theme.css`), checked for AA contrast in both themes.
- The 13 shadcn/ui components with the Atlas theme in `@leonfpontes/atlas-ui` (40 px controls, 44 px on touch; `success`, `warning` and `info` on Alert and Badge), with component and axe tests, the manifest kept equal to the exports, and the Storybook (`pnpm storybook`): Atlas manager theme, Welcome, Foundations, Components, Patterns and MCP pages.
- The How it works site (`site/`): hero with the canonical diff, the five tools, the request flow, the scoreboard read from `evals/results/latest.json` (empty and error states included), before and after, quickstart for Claude Code, Claude Desktop and Cursor, a 404 page that searches the docs, favicons, and the OG and social preview images made by `pnpm --filter atlas-site share-images`. The build ships the Storybook under `/storybook/`.
- README with the light and dark cover, the demo GIF, a 1-minute captioned video (`docs/media/`, recorded by `pnpm --filter atlas-site record-demo`) and the scoreboard block written from `evals/results/latest.json` by `pnpm readme` (a test fails when it is out of date).
- 20 evaluation cases for a fictitious grocery store in `evals/cases.json`.
- `pnpm eval`: Claude Haiku 5.5 builds each case without the MCP server, with its four lookup tools and with all five, three runs each, graded by `validate_screen` and a sandboxed render test with the real Atlas components (first draft of the full server graded too), with a $3 limit per command; writes `evals/results/latest.json` and `latest.md`.
- QA suite: `tests/mcp-built.test.ts` runs the built server over stdio and HTTP (same five tools, the four `validate_screen` rules, read-only HTTP, 256 KB limit with and without chunks, `--check`, `--version`, a taken port), and Playwright tests in `e2e/` cover the site, the 404 and the Storybook at 375, 1024 and 1440 px in light and dark, the keyboard, the scoreboard against `latest.json` and the social cards against `share.html`. `pnpm qa` runs everything.

### Fixed

- QA round 1 (front end): the OG image, the social preview and the demo video show the final scoreboard, and a test fails when the video is older than `latest.json`; the site builds and its tests run without `latest.json`; the docs Theme button keeps the keyboard focus; tab panels show the focus ring; the quickstart shows what `claude mcp list` prints and asks for Node 20.19.
- MCP server: invalid arguments come back as one short message with the path, never echoing the value (a 100,001-character file used to come back three times).
- MCP over HTTP checks `Origin`: local pages and allowed origins only, as the MCP spec asks (ADR 0005).
- One version, 0.1.0, in every package and in `--version`; each published package has a README and no test files.
- `docs/DESIGN.md`, `AGENTS.md` and `docs/ARCHITECTURE.md` no longer name the private team or depend on the design prototype folder.
- The Tooltip example in the component manifest wraps the tooltip in `TooltipProvider` (it threw without it), and a test renders every manifest example with the real components.
- `@leonfpontes/atlas-ui` declares what `styles.css` imports (`@leonfpontes/atlas-tokens`, `tw-animate-css`, and `tailwindcss` as a peer), so it installs outside this repository.
- Social cards: the site build takes the origin from `SITE_URL` or Vercel's production domain, and a production deploy without one fails.
