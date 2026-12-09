import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { CANONICAL_AFTER, CANONICAL_BEFORE, data } from './test/fixtures.js'
import { MAX_CODE_LENGTH, runValidateScreen } from './tools.js'
import { runValidateCli, type CliIo } from './validate-cli.js'

// Screens where a rule of its own (a regular expression for colors, a list of component names)
// would answer differently from validate_screen: text with "#1042", a hex in a comment, a token
// color, a component defined in the file, an Atlas import with a wrong variant.
const SCREENS: Record<string, string> = {
  'before.tsx': CANONICAL_BEFORE,
  'after.tsx': CANONICAL_AFTER,
  'order-number.tsx': `import { Badge } from "@/components/ui/badge"
// Brand color was #ff0000 in the old app.
export function Order() {
  return <p>Order #1042 · <Badge variant="success">Paid</Badge> <span className="text-[#0b5cad]">late</span></p>
}
`,
  'local-component.tsx': `import { Button } from "@/components/ui/button"
function Row({ label }) { return <li>{label}</li> }
export function List() {
  return <ul><Row label="a" /><Button variant="primary" style={{ color: "rgb(1, 2, 3)" }}>Go</Button></ul>
}
`,
  'radix.jsx': `import * as Dialog from "@radix-ui/react-dialog"
export const Screen = () => <Dialog.Root><Fancy color="tomato" /></Dialog.Root>
`,
}

// Made at load time: it.each tables below are built before beforeAll runs.
const dir = mkdtempSync(path.join(tmpdir(), 'atlas-validate-'))
const stdinCalls = vi.fn<() => string | null>()
const io = (stdin: string | null = null, cwd = dir): CliIo => ({
  readStdin: () => {
    stdinCalls()
    return stdin
  },
  cwd,
  readFile: (file) => readFileSync(file, 'utf8'),
  writeFile: (file, code) => writeFileSync(file, code),
})
const run = (args: string[], stdin: string | null = null, cwd?: string) =>
  runValidateCli(args, data, io(stdin, cwd))
const hook = (file: unknown, extra: Record<string, unknown> = {}) =>
  JSON.stringify({
    session_id: 'test',
    cwd: dir,
    hook_event_name: 'PostToolUse',
    tool_name: 'Write',
    tool_input: { file_path: file, content: '…' },
    ...extra,
  })

beforeAll(() => {
  for (const [name, code] of Object.entries(SCREENS)) writeFileSync(path.join(dir, name), code)
  writeFileSync(path.join(dir, 'empty.tsx'), '')
  writeFileSync(
    path.join(dir, 'too-long.tsx'),
    `export const A = () => <p>${'a'.repeat(MAX_CODE_LENGTH)}</p>\n`,
  )
  writeFileSync(path.join(dir, 'broken.tsx'), 'export const A = () => <div>\n')
  writeFileSync(path.join(dir, 'notes.md'), '# #ff0000\n')
  writeFileSync(path.join(dir, 'util.ts'), 'export const red = "#ff0000"\n')
  mkdirSync(path.join(dir, 'folder.tsx'))
  writeFileSync(path.join(dir, 'com espaço é.tsx'), SCREENS['before.tsx']!)
})
afterAll(() => rmSync(dir, { recursive: true, force: true }))

describe('validate · the same check as validate_screen', () => {
  it.each(Object.keys(SCREENS))('%s: the same issues, field by field', (name) => {
    const result = run(['--json', name])
    const report = JSON.parse(result.stdout) as { files: Record<string, unknown>[] }
    expect(report.files).toEqual([{ file: name, ...runValidateScreen(data, SCREENS[name]!) }])
    expect(result.code).toBe(runValidateScreen(data, SCREENS[name]!).valid ? 0 : 1)
  })

  it('prints file:line:column, the rule, the message and the fix', () => {
    const result = run(['before.tsx'])
    expect(result.code).toBe(1)
    expect(result.stdout.split('\n').filter((l) => l.startsWith('before.tsx:'))).toEqual([
      expect.stringMatching(/^before\.tsx:3:1 {2}internal-import {2}/),
      expect.stringMatching(/^before\.tsx:7:\d+ {2}hard-coded-color {2}/),
      expect.stringMatching(/^before\.tsx:8:\d+ {2}unknown-component {2}/),
      expect.stringMatching(/^before\.tsx:9:\d+ {2}invalid-prop {2}/),
    ])
    expect(result.stdout).toContain('    fix: variant="success"')
    expect(result.stdout).toContain('4 issues in 1 file. Fix them and run the check again.')
    expect(result.stderr).toBe('')
  })

  it('a clean file exits 0', () => {
    expect(run(['after.tsx'])).toEqual({ code: 0, stdout: 'No issues in 1 file.\n', stderr: '' })
  })

  it('checks several files and counts them', () => {
    const result = run(['after.tsx', 'before.tsx', path.join(dir, 'radix.jsx')])
    expect(result.code).toBe(1)
    expect(result.stdout).toMatch(/\d+ issues in 2 files of 3 files\./)
  })

  it('finds a path with spaces and accents, relative or absolute', () => {
    expect(run(['com espaço é.tsx']).stdout).toContain('com espaço é.tsx:3:1  internal-import')
    expect(run([path.join(dir, 'com espaço é.tsx')], null, tmpdir()).code).toBe(1)
  })
})

describe('validate · files it does not check', () => {
  it('skips files that are not .jsx or .tsx, with a note on stderr', () => {
    const result = run(['notes.md', 'util.ts'])
    expect(result).toEqual({
      code: 0,
      stdout: 'No .jsx or .tsx files to check.\n',
      stderr: 'skipped notes.md: not a .jsx or .tsx screen\nskipped util.ts: not a .jsx or .tsx screen\n',
    })
  })

  it.each([
    ['missing.tsx', 'missing.tsx: no such file'],
    ['folder.tsx', 'folder.tsx: is a folder'],
    ['empty.tsx', 'empty.tsx: The file is empty. Send the whole JSX or TSX file, imports included.'],
    [
      'too-long.tsx',
      'too-long.tsx: The file has 100,031 characters; the limit is 100,000. Send one screen at a time.',
    ],
    ['broken.tsx', 'broken.tsx:1: does not parse, so it was not checked.'],
  ])('%s exits 2: it could not be checked', (name, message) => {
    const result = run(['after.tsx', name])
    expect(result.code).toBe(2)
    expect(result.stderr).toContain(message)
    expect(result.stderr).not.toMatch(/\n\s+at /) // no stack trace
  })

  it.each([
    ['a folder', 'src', 'src: is a folder'],
    ['the current folder', '.', '.: is a folder'],
  ])('%s exits 2, so `validate src` in CI is never a false pass', (_, arg, message) => {
    mkdirSync(path.join(dir, 'src'), { recursive: true })
    writeFileSync(path.join(dir, 'src', 'page.tsx'), CANONICAL_AFTER)
    const result = run([arg])
    expect(result.code).toBe(2)
    expect(result.stderr).toContain(message)
    expect(result.stderr).toContain("git ls-files -z '*.tsx' '*.jsx' | xargs -0")
    expect(result.stdout).not.toContain('No .jsx or .tsx files to check.')
  })

  it('a file that could not be checked wins over issues: exit 2, and the issues are still printed', () => {
    const result = run(['before.tsx', 'missing.tsx'])
    expect(result.code).toBe(2)
    expect(result.stdout).toContain('before.tsx:3:1')
  })
})

describe('validate · usage', () => {
  it('--help prints the usage and exits 0', () => {
    expect(run(['--help'])).toMatchObject({ code: 0, stdout: expect.stringContaining('validate <file...>') })
  })

  it('an unknown option exits 2', () => {
    expect(run(['--fixx', 'before.tsx'])).toMatchObject({
      code: 2,
      stderr: expect.stringContaining('Unknown option: --fixx'),
    })
  })

  it('no files from a terminal exits 2 with the usage', () => {
    expect(run([], null)).toMatchObject({ code: 2, stderr: expect.stringContaining('No files to check.') })
  })

  it('--json without files exits 2, even with something on stdin', () => {
    expect(run(['--json'], hook(path.join(dir, 'before.tsx'))).code).toBe(2)
  })

  it('with files, stdin is never read: an open pipe cannot hold the check', () => {
    stdinCalls.mockClear()
    run(['before.tsx'])
    run(['--json', 'after.tsx'])
    expect(stdinCalls).not.toHaveBeenCalled()
  })
})

describe('validate · as a Claude Code PostToolUse hook (JSON on stdin)', () => {
  it('issues: exit 2 with them on stderr, for the agent, and nothing on stdout', () => {
    const result = run([], hook(path.join(dir, 'before.tsx')), '/')
    expect(result.code).toBe(2)
    expect(result.stdout).toBe('')
    expect(result.stderr).toMatch(/^Atlas design system check: 4 issues in the file you just edited\.\n/)
    expect(result.stderr).toContain('before.tsx:9:')
    expect(result.stderr).toContain('fix: variant="success"')
    expect(result.stderr).toMatch(/The check runs again after your next edit\.\n$/)
  })

  it('names the file relative to the session folder', () => {
    expect(run([], hook(path.join(dir, 'before.tsx')), '/').stderr).toContain(
      '\nbefore.tsx:3:1  internal-import',
    )
  })

  it('a clean screen: exit 0, silent', () => {
    expect(run([], hook(path.join(dir, 'after.tsx')))).toEqual({ code: 0, stdout: '', stderr: '' })
  })

  it('checks the file on disk after Edit and MultiEdit, not the edit text', () => {
    const edit = hook(path.join(dir, 'before.tsx'), {
      tool_name: 'Edit',
      tool_input: { file_path: path.join(dir, 'before.tsx'), old_string: 'x', new_string: CANONICAL_AFTER },
    })
    expect(run([], edit).code).toBe(2)
    const multi = hook(path.join(dir, 'after.tsx'), {
      tool_name: 'MultiEdit',
      tool_input: {
        file_path: path.join(dir, 'after.tsx'),
        edits: [{ old_string: 'a', new_string: '#ff0000' }],
      },
    })
    expect(run([], multi).code).toBe(0)
  })

  it('resolves a relative path against the session folder', () => {
    expect(run([], hook('before.tsx'), '/').code).toBe(2)
  })

  it.each([
    ['a Markdown file', hook(path.join(dir, 'notes.md'))],
    ['a .ts file', hook(path.join(dir, 'util.ts'))],
    ['a missing file', hook(path.join(dir, 'gone.tsx'))],
    ['an empty file', hook(path.join(dir, 'empty.tsx'))],
    ['no file_path (Bash)', JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'ls' }, cwd: dir })],
    ['a null tool_input', JSON.stringify({ tool_name: 'Write', tool_input: null })],
    ['an empty stdin', '  \n'],
  ])('%s: exit 0, nothing sent to the agent', (_, stdin) => {
    expect(run([], stdin)).toMatchObject({ code: 0, stdout: '' })
  })

  it('a file that does not parse: exit 2, so the agent fixes the syntax', () => {
    const result = run([], hook(path.join(dir, 'broken.tsx')))
    expect(result.code).toBe(2)
    expect(result.stderr).toContain('does not parse')
    expect(result.stderr).toContain('broken.tsx:')
  })

  it('a file above the limit: exit 1, shown to the person, never to the agent as its mistake', () => {
    const result = run([], hook(path.join(dir, 'too-long.tsx')))
    expect(result.code).toBe(1)
    expect(result.stderr).toContain('not checked. The file has 100,031 characters; the limit is 100,000.')
  })

  it.each([
    ['broken JSON', '{"tool_input": '],
    ['a JSON list', '[1, 2]'],
    ['a JSON string', '"before.tsx"'],
  ])('%s: exit 1 (not 2: our error is not the agent screen)', (_, stdin) => {
    expect(run([], stdin)).toMatchObject({
      code: 1,
      stdout: '',
      stderr: expect.stringContaining('hook input'),
    })
  })
})

describe('validate --fix', () => {
  const SUCCESS = '#00745a' // the light value of one token only: success
  const fixable = `import { Table } from "atlas/src/internal"
export function Paid() {
  return <Table><span style={{ color: "${SUCCESS}" }}>Paid</span><Badge variant="green">x</Badge></Table>
}
`
  const write = (name: string, code: string) => {
    writeFileSync(path.join(dir, name), code)
    return name
  }

  it('fixes what has one answer in the file, lists it, and leaves the rest with its fix (exit 1)', () => {
    const name = write('fix-me.tsx', fixable)
    const result = run(['--fix', name])
    expect(result.code).toBe(1)
    const after = readFileSync(path.join(dir, name), 'utf8')
    expect(after).toContain('import { Table } from "@/components/ui/table"')
    expect(after).toContain('color: "var(--success)"')
    expect(after).toContain('variant="green"')
    expect(result.stdout).toContain('fix-me.tsx: fixed 2 issues (lines before the fix)')
    expect(result.stdout).toMatch(/ {4}1:1 {2}internal-import/)
    expect(result.stdout).toMatch(/fix-me\.tsx:3:\d+ {2}invalid-prop/)
    expect(result.stdout).toContain(
      'Fixed 2 issues in 1 file. 1 issue left in 1 file, each with its fix: apply them and run the check again.',
    )
  })

  it('exits 0 when nothing is left, and a second run changes nothing', () => {
    const name = write('fix-all.tsx', `export const A = () => <p style={{ color: "${SUCCESS}" }}>Paid</p>\n`)
    expect(run(['--fix', name])).toMatchObject({
      code: 0,
      stdout: expect.stringContaining('No issues left in 1 file.'),
    })
    const once = readFileSync(path.join(dir, name), 'utf8')
    expect(run(['--fix', name]).stdout).toContain('Nothing had a single fix. No issues left in 1 file.')
    expect(readFileSync(path.join(dir, name), 'utf8')).toBe(once)
  })

  it('never writes a file that has nothing to fix', () => {
    const name = write(
      'fix-none.tsx',
      CANONICAL_BEFORE.replace(/import \{ Table \} from "atlas\/src\/internal"\n/, ''),
    )
    const written = vi.fn()
    const result = runValidateCli(['--fix', name], data, { ...io(), writeFile: written })
    expect(result.code).toBe(1)
    expect(written).not.toHaveBeenCalled()
  })

  it('a file it cannot write exits 2 and says so', () => {
    const name = write('fix-locked.tsx', fixable)
    const result = runValidateCli(['--fix', name], data, {
      ...io(),
      writeFile: () => {
        throw Object.assign(new Error('EACCES'), { code: 'EACCES' })
      },
    })
    expect(result).toMatchObject({
      code: 2,
      stderr: expect.stringContaining('fix-locked.tsx: not fixed: permission denied'),
    })
  })

  it('--json adds fixedCount and each file its fixed issues', () => {
    const name = write('fix-json.tsx', fixable)
    const report = JSON.parse(run(['--fix', '--json', name]).stdout)
    expect(report).toMatchObject({ issueCount: 1, fixedCount: 2 })
    expect(report.files[0].fixed.map((i: { rule: string }) => i.rule)).toEqual([
      'internal-import',
      'hard-coded-color',
    ])
  })

  it('needs file names: the hook never fixes (exit 2, stdin not read, nothing written)', () => {
    const name = write('fix-hook.tsx', fixable)
    stdinCalls.mockClear()
    expect(run(['--fix'], hook(path.join(dir, name))).code).toBe(2)
    expect(stdinCalls).not.toHaveBeenCalled()
    expect(readFileSync(path.join(dir, name), 'utf8')).toBe(fixable)
  })
})

describe('validate --format github', () => {
  it('prints one ::error annotation per issue, with file, line, column and rule', () => {
    const result = run(['--format', 'github', 'before.tsx'])
    expect(result.code).toBe(1)
    const lines = result.stdout.trim().split('\n')
    expect(lines.filter((l) => l.startsWith('::error '))).toHaveLength(4)
    expect(lines[0]).toMatch(
      /^::error file=before\.tsx,line=3,col=1,title=internal-import::".+" is inside Atlas\. .+ Fix: import \{ Table \}/,
    )
    expect(lines.at(-1)).toBe('4 issues in 1 file. Fix them and run the check again.')
  })

  it('escapes what would break the command (%, newlines, : and , in properties)', () => {
    writeFileSync(path.join(dir, 'a,b:c%.tsx'), CANONICAL_BEFORE)
    const out = run(['--format=github', 'a,b:c%.tsx']).stdout
    expect(out).toContain('::error file=a%2Cb%3Ac%25.tsx,line=3')
    for (const line of out.trim().split('\n')) expect(line).not.toMatch(/\r/)
  })

  it('reports files it cannot check as errors, and a clean file prints only the summary', () => {
    expect(run(['--format', 'github', 'missing.tsx']).stdout).toContain(
      '::error file=missing.tsx::no such file',
    )
    expect(run(['--format', 'github', 'after.tsx'])).toEqual({
      code: 0,
      stdout: 'No issues in 1 file.\n',
      stderr: '',
    })
  })

  it('with --fix, a ::notice per fix', () => {
    writeFileSync(
      path.join(dir, 'gh-fix.tsx'),
      `export const A = () => <p style={{ color: "#00745a" }}>Paid</p>\n`,
    )
    const out = run(['--fix', '--format', 'github', 'gh-fix.tsx']).stdout
    expect(out).toMatch(/^::notice file=gh-fix\.tsx,line=1,col=\d+,title=fixed hard-coded-color::Fixed: /m)
  })

  it.each([['--format', 'xml'], ['--format'], ['--format=']])('refuses %s with exit 2', (...args) => {
    expect(run([...args, 'before.tsx'])).toMatchObject({
      code: 2,
      stderr: expect.stringContaining('Unknown format'),
    })
  })

  it('needs file names, like --json', () => {
    expect(run(['--format', 'github'], hook(path.join(dir, 'before.tsx'))).code).toBe(2)
  })
})
