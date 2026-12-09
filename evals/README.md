# Atlas evaluation

Does the MCP server make a coding model write screens that follow the design system, and is
the gain from the documentation or from the model checking its own screen? The same model gets
the same 20 requests in three variants, three times each.

| Variant       | Tools                                                                               |
| ------------- | ----------------------------------------------------------------------------------- |
| `without-mcp` | None: the model alone                                                               |
| `docs-mcp`    | The four lookups: `list_components`, `get_component`, `list_tokens`, `search_usage` |
| `with-mcp`    | All five: the lookups plus `validate_screen`, the same check that grades the screen |

For `with-mcp` the scoreboard also grades the **first draft**: the file the model sent to its
first `validate_screen` call, before any self-check (its final file when it never called it).
Lookups only vs first draft vs final separates what the docs give from what the self-check adds.

```bash
ANTHROPIC_API_KEY=… pnpm eval                  # 20 cases × 3 variants × 3 runs, up to $3 in total
pnpm eval --runs 1 --limit 2 --budget 0.2      # a quick check
pnpm eval --cases orders-table,checkout-error
```

## Method

| Step    | What happens                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cases   | [`cases.json`](cases.json): 20 screens of a fictitious grocery store. No personal or client data reaches the model.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Model   | `claude-haiku-5-5` (`--model claude-opus-5-5` for a second opinion), effort `medium`, up to 16,000 output tokens per request.                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Prompts | [`prompts/`](prompts): the same system prompt and request for every variant. With the server the model also gets the server's instructions (for `docs-mcp`, without the line about `validate_screen`) and the variant's tools, the way an MCP client passes them on, with up to 12 requests per screen (the last one can't call tools). The prompt hash is the `promptVersion` in the scoreboard.                                                                                                                                                                                                         |
| Server  | The built server (`mcp/dist/cli.js`) over stdio, as Claude Code runs it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Issues  | `validate_screen` from the same server, on the final file: `hard-coded-color`, `unknown-component`, `invalid-prop`, `internal-import`, and from 0.5.0 the 8 usage rules below. `results/latest.json` was graded before 0.5.0, with the first 4.                                                                                                                                                                                                                                                                                                                                                           |
| Render  | The file is compiled with TypeScript and rendered with `react-dom/server` in a separate Node process under the permission model (reads the repository only, no writes), with a 20 s limit. Atlas imports resolve to the real components built in `packages/ui/dist`, with the real `lucide-react` and `sonner` (`renderMode: "components"`), so a missing file, an undefined component, an icon that doesn't exist or a component used outside its provider fails. `--render stand-ins` swaps in one stand-in per manifest export, as the runs before the components existed did. It doesn't check looks. |
| Valid   | A tsx code block, 0 issues and the render passed.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Runs    | `--runs` (default 3). Numbers are the mean over every screen of every run, ± the sample standard deviation between runs.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Cost    | From each response's `usage` at the [published prices](https://platform.claude.com/docs/en/about-claude/pricing) (checked 2026-11-25). Before every request the command checks that the worst case still fits the `--budget` (default $3, for the whole command) and stops if not, writing what it has with `stoppedEarly`. Rate limits and overloads are retried up to 4 times.                                                                                                                                                                                                                          |

Outputs: [`results/latest.json`](results/latest.json) (read by the site), [`results/latest.md`](results/latest.md)
and each generated file in `results/screens/<variant>/<case>.run<n>.tsx` (first drafts as
`.draft.tsx`), kept as the model wrote it.

## Limits

- Three runs of 20 cases per variant: read the ± before comparing two numbers.
- The render is server-side: it catches what breaks a render, not what breaks on click or in the browser.
- A file that `validate_screen` can't parse counts as not valid with 0 issues.
- The final score of `with-mcp` uses the same check the model can call; the first draft and
  `docs-mcp` are the numbers that don't.

## Usage rules of 0.5.0

0.5.0 adds 8 usage rules to `validate_screen`: `one-primary-action`, `status-color-icon-text`,
`visible-labels`, `confirm-destructive`, `borders-not-shadows`, `no-pills`,
`amber-means-example` and `labels-say-what-happens`. This measurement counts how often a model
breaks them before any fix, then what `validate --fix` corrects on a copy of each final file.

| Set              | Cases                                                  | Model     | Variants                  | Runs |
| ---------------- | ------------------------------------------------------ | --------- | ------------------------- | ---- |
| `haiku-official` | [`cases.json`](cases.json), the 20 above               | Haiku 5.5 | all three                 | 3    |
| `haiku-focused`  | [`cases-rules.json`](cases-rules.json): 2 per new rule | Haiku 5.5 | all three                 | 3    |
| `opus-focused`   | [`cases-rules.json`](cases-rules.json)                 | Opus 5.5  | `without-mcp`, `with-mcp` | 1    |

Each of the 16 rule cases asks for a screen whose usual build breaks one rule, without naming
the rule; its `notes` say which, and the model never sees them. Opus prices are from the same
page, checked 2026-12-07.

```bash
ANTHROPIC_API_KEY=… pnpm eval --out results/rules-0.5.0/haiku-official
ANTHROPIC_API_KEY=… pnpm eval --cases-file cases-rules.json --out results/rules-0.5.0/haiku-focused
ANTHROPIC_API_KEY=… pnpm eval --model claude-opus-5-5 --cases-file cases-rules.json \
  --variants without-mcp,with-mcp --runs 1 --budget 8 --out results/rules-0.5.0/opus-focused
pnpm --filter atlas-evals rules-report   # no key: summary.json and summary.md for the three sets
```

`--out` is relative to `evals/`. Results: [`results/rules-0.5.0/summary.md`](results/rules-0.5.0/summary.md),
with the issues per rule before `--fix`, what `--fix` corrected, the cost of each set and the
limits of the measurement. In short: without Atlas the new rules that fired were
`borders-not-shadows`, `no-pills`, `amber-means-example` and `confirm-destructive`; with the
full server no screen broke one; 5 of the 8 never fired on the rule cases, because the models
already followed them there; and `--fix` corrected nothing, since every hard-coded color was a
Tailwind palette class.

## Claude Code with the validate hook

The runs above call the model through the API. `pnpm eval:claude-code` runs Claude Code itself
(`claude -p`) on the 20 cases, writing each screen to a file, in two variants: `mcp` (the Atlas
server only) and `mcp-hook` (the server plus a `PostToolUse` hook that runs
`design-system-mcp validate` on every file the agent writes and sends the issues back).

```bash
ANTHROPIC_API_KEY=… pnpm eval:claude-code               # 20 cases × 2 variants × 3 runs, up to $5
pnpm eval:claude-code --runs 1 --limit 2 --budget 0.2   # a quick check
```

| Step      | What happens                                                                                                                                                                                                                                                                                                                                  |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Isolation | Each session runs in its own temporary folder with its own `HOME`, project settings only and a strict MCP config, so it reads no user settings, memory or `CLAUDE.md`. Only the file tools and the Atlas server's tools are available. The key reaches only the `claude` process, and the run stops if a session authenticates any other way. |
| Prompt    | [`prompts/claude-code.md`](prompts/claude-code.md): the case request and the file to write.                                                                                                                                                                                                                                                   |
| Hook      | Wrapped by a logger, so each session records how often the hook ran and how often it sent issues back.                                                                                                                                                                                                                                        |
| Grading   | The shipped file is graded like the main evaluation (`validate_screen` and the render test). The session log says whether `validate_screen` or the hook checked that exact file.                                                                                                                                                              |
| Budget    | `--budget` for the whole command and `--session-budget` for one session (default $0.25).                                                                                                                                                                                                                                                      |

Results: [`results/claude-code/summary.md`](results/claude-code/summary.md), one line per session
in `sessions.jsonl` and each shipped file under `screens/<variant>/`. With Haiku 5.5, 3 runs: the
shipped file was checked by nothing in 2 of 60 sessions with the server only and in 0 of 60 with
the hook; the hook sent issues back in 3 sessions, all fixed before the end; every screen was
valid in both variants, for $0.99 in total.

Limits:

- One model and three runs of 20 cases: 2 of 60 against 0 of 60 is a small difference, not a rate.
- The hook guarantees the shipped file is checked; it does not make the screens better here,
  since both variants were 100% valid.
- The Claude Code version is in the summary; another version can change how the agent uses tools.
- The sessions ran on 0.4.0, before the usage rules.
