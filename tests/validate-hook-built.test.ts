// QA (story B4): the commands of the README section "Run the check on every edit", run the way
// Claude Code and git run them: `sh -c <command>` with the hook JSON on stdin, against the built
// mcp/dist/cli.js. `npx` is a shim on PATH that runs the local build, so the test needs no network
// and checks this commit, not the published package. Skipped before the build.
import { spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const bin = path.join(root, 'mcp/dist/cli.js')
const built = existsSync(bin)
const PACKAGE = '@leonfpontes/design-system-mcp'

const FAILS = `import { Badge } from "@/components/ui/badge"

export function Paid() {
  return <div style={{ color: "#7c3aed" }}><Badge variant="green">Paid</Badge></div>
}
`
const PASSES = `import { Badge } from "@/components/ui/badge"

export function Paid() {
  return <div className="text-primary"><Badge variant="success">Paid</Badge></div>
}
`

/** The first fenced block of a language after a heading, from a Markdown file. */
function block(file: string, lang: string, heading?: string): string {
  let text = readFileSync(path.join(root, file), 'utf8')
  if (heading) {
    const start = text.indexOf(heading)
    expect(start, `${file} has the heading "${heading}"`).toBeGreaterThan(-1)
    text = text.slice(start)
  }
  const match = text.match(new RegExp('```' + lang + '\\n([\\s\\S]*?)\\n```'))
  expect(match, `${file} has a ${lang} block`).not.toBeNull()
  return match![1]!
}

type Hook = { matcher: string; hooks: { type: string; command: string; timeout?: number }[] }
const HEADING = '## Run the check on every edit (Claude Code hook)'
const settings = () => JSON.parse(block('README.md', 'json', HEADING)) as { hooks: { PostToolUse: Hook[] } }

let project: string
let shims: string
// Claude Code sets CLAUDE_PROJECT_DIR for every hook; the command runs from there.
const env = () => ({
  ...process.env,
  CLAUDE_PROJECT_DIR: project,
  PATH: `${shims}${path.delimiter}${process.env.PATH}`,
})
const sh = (command: string, stdin = '') =>
  spawnSync('sh', ['-c', command], {
    cwd: project,
    env: env(),
    input: stdin,
    encoding: 'utf8',
    timeout: 30_000,
  })

beforeAll(() => {
  project = mkdtempSync(path.join(tmpdir(), 'atlas-hook-'))
  shims = path.join(project, '.shims')
  mkdirSync(shims)
  // `npx -y <this package> args…` → `node mcp/dist/cli.js args…`; anything else fails loudly.
  writeFileSync(
    path.join(shims, 'npx'),
    `#!/bin/sh
[ "$1" = "-y" ] && shift
[ "$1" = "${PACKAGE}" ] || { echo "npx shim: unexpected package $1" >&2; exit 97; }
shift
exec "${process.execPath}" "${bin}" "$@"
`,
  )
  chmodSync(path.join(shims, 'npx'), 0o755)
  mkdirSync(path.join(project, 'app'))
  writeFileSync(path.join(project, 'app/fails.tsx'), FAILS)
  writeFileSync(path.join(project, 'app/passes.tsx'), PASSES)
  writeFileSync(path.join(project, 'notes.md'), 'Brand color #7c3aed\n')
})
afterAll(() => rmSync(project, { recursive: true, force: true }))

describe('the hook settings in the README', () => {
  it('one PostToolUse command hook on Edit, Write and MultiEdit, with this package', () => {
    const [hook, ...rest] = settings().hooks.PostToolUse
    expect(rest).toEqual([])
    const matcher = new RegExp(`^(?:${hook!.matcher})$`)
    for (const tool of ['Edit', 'Write', 'MultiEdit']) expect(tool).toMatch(matcher)
    for (const tool of ['Read', 'Bash', 'Grep', 'NotebookEdit']) expect(tool).not.toMatch(matcher)
    expect(hook!.hooks).toEqual([
      {
        type: 'command',
        command: `cd "$CLAUDE_PROJECT_DIR" && npx -y ${PACKAGE} validate`,
        timeout: expect.any(Number),
      },
    ])
  })

  it('the npm page shows the same settings', () => {
    expect(JSON.parse(block('mcp/README.md', 'json'))).toEqual(settings())
  })
})

describe.skipIf(!built)('the hook command, run as Claude Code runs it', () => {
  const command = () => settings().hooks.PostToolUse[0]!.hooks[0]!.command
  const event = (file: string, tool = 'Write') =>
    JSON.stringify({
      session_id: 'qa',
      transcript_path: path.join(project, 'transcript.jsonl'),
      cwd: project,
      hook_event_name: 'PostToolUse',
      tool_name: tool,
      tool_input: { file_path: path.join(project, file), content: '…' },
      tool_response: { success: true },
    })

  it('a screen with issues: exit 2 and the issues on stderr, which Claude Code gives the agent', () => {
    const result = sh(command(), event('app/fails.tsx'))
    expect(result.status).toBe(2)
    expect(result.stdout).toBe('')
    expect(result.stderr).toContain('Atlas design system check: 2 issues in the file you just edited.')
    expect(result.stderr).toMatch(/app\/fails\.tsx:4:\d+ {2}hard-coded-color/)
    expect(result.stderr).toMatch(/app\/fails\.tsx:4:\d+ {2}invalid-prop .*\n {4}fix: variant="success"/)
  })

  it('a clean screen after an Edit: exit 0 and silent', () => {
    expect(sh(command(), event('app/passes.tsx', 'Edit'))).toMatchObject({
      status: 0,
      stdout: '',
      stderr: '',
    })
  })

  it('a file that is not a screen: exit 0 and silent', () => {
    expect(sh(command(), event('notes.md'))).toMatchObject({ status: 0, stdout: '', stderr: '' })
  })
})

describe.skipIf(!built)('the pre-commit and CI lines', () => {
  const line = (tag: string) => {
    const found = block('README.md', 'bash', HEADING)
      .split('\n')
      .find((l) => l.endsWith(`# ${tag}`))
    expect(found, `the README has a "# ${tag}" line`).toBeDefined()
    return found!.replace(/\s+#[^#]*$/, '')
  }
  const git = (...args: string[]) => spawnSync('git', args, { cwd: project, encoding: 'utf8' })

  beforeAll(() => {
    git('init', '-q')
    git('add', 'app/passes.tsx', 'notes.md')
  })

  it('pre-commit: passes with a clean screen staged, fails once a screen with issues is staged', () => {
    expect(sh(line('pre-commit')).status).toBe(0)
    git('add', 'app/fails.tsx')
    const result = sh(line('pre-commit'))
    expect(result.status).not.toBe(0)
    expect(result.stdout).toContain('app/fails.tsx:4:')
    expect(result.stdout).toContain('2 issues in 1 file of 2 files.')
  })

  it('CI: checks every tracked screen and fails on issues', () => {
    git('add', 'app/fails.tsx')
    const result = sh(line('CI'))
    expect(result.status).not.toBe(0)
    expect(result.stdout).toContain('2 issues in 1 file of 2 files.')
  })

  it('a reader that closes the pipe early gets no stack trace', () => {
    for (let i = 0; i < 5; i++) {
      const result = sh(`npx -y ${PACKAGE} validate app/fails.tsx app/fails.tsx app/fails.tsx | true`)
      expect(result.stderr).toBe('')
    }
  })

  it('a commit with no screens passes', () => {
    git('rm', '-q', '--cached', 'app/fails.tsx', 'app/passes.tsx')
    expect(sh(line('pre-commit'))).toMatchObject({ status: 0 })
    git('add', 'app/fails.tsx', 'app/passes.tsx')
  })
})
