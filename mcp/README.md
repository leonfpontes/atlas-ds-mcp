# @leonfpontes/design-system-mcp

An MCP server that gives coding agents (Claude Code, Claude Desktop, Cursor) the tokens,
components and usage rules of the Atlas design system, and checks the screens they write.

```bash
claude mcp add atlas -- npx -y @leonfpontes/design-system-mcp
npx -y @leonfpontes/design-system-mcp --check   # Atlas MCP ready · … · 5 tools · 22 components
```

Five read-only tools: `list_components`, `get_component`, `list_tokens`, `search_usage` and
`validate_screen`, which checks 12 rules (hard-coded colors, unknown components, invalid props,
internal imports and 8 usage rules, such as one primary action and visible labels), each issue
with a line, a rule id and a fix. stdio by default; `--http` serves `http://127.0.0.1:8000/mcp`.

The same check runs without MCP: `npx -y @leonfpontes/design-system-mcp validate page.tsx` prints
each issue with the line, the rule and the fix, and exits 1 when it finds any. `--fix` changes
only what has one answer (a hex equal to one token, an internal import); `--format github`
prints annotations for a CI step. As a Claude Code hook it runs after every edit, so the agent
can't skip it, and it never changes the file. Add this to `.claude/settings.json`:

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

Node 20.19 or newer. API: [docs/API.md](https://github.com/leonfpontes/atlas-ds-mcp/blob/main/docs/API.md).
Project, evaluation and design: [github.com/leonfpontes/atlas-ds-mcp](https://github.com/leonfpontes/atlas-ds-mcp). MIT.
