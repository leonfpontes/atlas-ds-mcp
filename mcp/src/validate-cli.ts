// `design-system-mcp validate`: the validate_screen check outside MCP, for a Claude Code hook,
// a pre-commit hook or CI. Each file goes through the tool's own input schema and the tool's own
// function (runValidateScreen), so the limits, the messages and the rules live in one place.
//
//   design-system-mcp validate [--json] <file...>   exit 0 no issues, 1 issues, 2 a file could not be
//                                                   checked (missing, empty, too long, not parsable)
//                                                   or a usage error
//   design-system-mcp validate < hook.json          as a Claude Code PostToolUse hook: reads
//                                                   tool_input.file_path; exit 0 no issues or not a
//                                                   screen, 2 issues (stderr goes to the agent)
import { readFileSync, statSync } from 'node:fs'
import path from 'node:path'

import * as v from 'valibot'

import type { DesignSystemData } from './data.js'
import { runValidateScreen, ValidateScreenInput } from './tools.js'
import { ParseError, type ValidationResult } from './validate.js'

/** The files validate_screen reads: screens written in JSX. */
export const SCREEN_FILE = /\.(jsx|tsx)$/i

export const USAGE = `Usage:
  design-system-mcp validate <file...>         check JSX/TSX screens with the validate_screen rules
  design-system-mcp validate --json <file...>  the same, as JSON on stdout
  design-system-mcp validate < hook.json       as a Claude Code PostToolUse hook (JSON on stdin)

Files that are not .jsx or .tsx are skipped.
Exit codes: 0 no issues, 1 issues found, 2 a file could not be checked, or a usage error.
As a hook: 0 no issues or not a screen, 2 issues or a file that doesn't parse (sent to the agent),
1 the hook input could not be read.`

export interface CliIo {
  /** What Claude Code writes to a hook's stdin, or null when stdin is a terminal. Read only in
   * hook mode: with files, an open pipe on stdin must not hold the check. */
  readStdin(): string | null
  cwd: string
  readFile(file: string): string
}

export interface CliResult {
  code: number
  stdout: string
  stderr: string
}

type Checked =
  | { kind: 'checked'; result: ValidationResult }
  /** The file can't be checked: missing, a folder, empty, too long. The message is the tool's own where it has one. */
  | { kind: 'refused'; reason: 'unreadable' | 'empty' | 'too-long'; message: string }
  | { kind: 'unparsable'; line: number; message: string }

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
const shown = (cwd: string, file: string) => {
  const relative = path.relative(cwd, file)
  if (relative === '') return '.'
  return relative.startsWith('..') || path.isAbsolute(relative) ? file : relative
}
const isFolder = (file: string) => {
  try {
    return statSync(file).isDirectory()
  } catch {
    return false
  }
}

/** One file through the tool's input schema, then through validate_screen. */
export function checkFile(data: DesignSystemData, io: CliIo, file: string): Checked {
  let code: string
  try {
    if (statSync(file).isDirectory()) return { kind: 'refused', reason: 'unreadable', message: 'is a folder' }
    code = io.readFile(file)
  } catch (error) {
    const e = error as NodeJS.ErrnoException
    const message =
      e.code === 'ENOENT' ? 'no such file' : e.code === 'EACCES' ? 'permission denied' : e.message
    return { kind: 'refused', reason: 'unreadable', message }
  }
  const input = v.safeParse(ValidateScreenInput, { code })
  if (!input.success) {
    const issue = input.issues[0]
    const reason = issue.type === 'min_length' ? 'empty' : 'too-long'
    return { kind: 'refused', reason, message: issue.message }
  }
  try {
    return { kind: 'checked', result: runValidateScreen(data, code) }
  } catch (error) {
    if (!(error instanceof ParseError)) throw error
    return { kind: 'unparsable', line: error.line, message: error.message.split('\n')[0] ?? error.message }
  }
}

function issueLines(name: string, result: ValidationResult): string[] {
  return result.issues.map((i) => `${name}:${i.line}:${i.column}  ${i.rule}  ${i.message}\n    fix: ${i.fix}`)
}

/** The file named by the hook's JSON, null when there is none, or why the JSON can't be read. */
function hookFile(stdin: string, cwd: string): { file: string | null; cwd: string } | { error: string } {
  let input: unknown
  try {
    input = JSON.parse(stdin)
  } catch {
    return { error: 'the hook input on stdin is not JSON' }
  }
  if (typeof input !== 'object' || input === null || Array.isArray(input))
    return { error: 'the hook input on stdin is not a JSON object' }
  const { tool_input: toolInput, cwd: hookCwd } = input as { tool_input?: unknown; cwd?: unknown }
  const file = (toolInput as { file_path?: unknown } | null | undefined)?.file_path
  const base = typeof hookCwd === 'string' && path.isAbsolute(hookCwd) ? hookCwd : cwd
  if (typeof file !== 'string' || !file) return { file: null, cwd: base }
  return { file: path.resolve(base, file), cwd: base }
}

function runHook(data: DesignSystemData, io: CliIo, stdin: string): CliResult {
  const quiet = { code: 0, stdout: '', stderr: '' }
  const hook = hookFile(stdin, io.cwd)
  // Not 2: as a hook, 2 would send our own error to the agent as if its screen were wrong.
  if ('error' in hook) return { code: 1, stdout: '', stderr: `design-system-mcp validate: ${hook.error}\n` }
  if (hook.file === null || !SCREEN_FILE.test(hook.file)) return quiet
  const name = shown(hook.cwd, hook.file)
  const checked = checkFile(data, io, hook.file)
  if (checked.kind === 'refused') {
    // A file that is gone or empty has nothing to check. A too-long one is the person's to know
    // about, not the agent's to fix: 1 shows it in the session without sending it to the agent.
    if (checked.reason !== 'too-long') return quiet
    return {
      code: 1,
      stdout: '',
      stderr: `design-system-mcp validate: ${name} not checked. ${checked.message}\n`,
    }
  }
  if (checked.kind === 'unparsable') {
    const stderr =
      `Atlas design system check: the file you just edited does not parse, so it was not checked.\n` +
      `${name}:${checked.line}  ${checked.message}\nFix the syntax. The check runs again after your next edit.\n`
    return { code: 2, stdout: '', stderr }
  }
  if (checked.result.valid) return quiet
  const stderr =
    `Atlas design system check: ${plural(checked.result.issueCount, 'issue')} in the file you just edited.\n` +
    `${issueLines(name, checked.result).join('\n')}\nFix them in the file. The check runs again after your next edit.\n`
  return { code: 2, stdout: '', stderr }
}

export function runValidateCli(args: string[], data: DesignSystemData, io: CliIo): CliResult {
  if (args.includes('--help') || args.includes('-h')) return { code: 0, stdout: `${USAGE}\n`, stderr: '' }
  const json = args.includes('--json')
  const unknown = args.find((a) => a.startsWith('-') && a !== '--json')
  if (unknown) return { code: 2, stdout: '', stderr: `Unknown option: ${unknown}\n\n${USAGE}\n` }
  const files = args.filter((a) => a !== '--json')

  if (files.length === 0) {
    const stdin = json ? null : io.readStdin()
    if (stdin === null) return { code: 2, stdout: '', stderr: `No files to check.\n\n${USAGE}\n` }
    // An empty pipe has nothing to check: xargs with no changed files, or a hook without input.
    if (!stdin.trim()) return { code: 0, stdout: '', stderr: 'No files to check.\n' }
    return runHook(data, io, stdin)
  }

  const lines: string[] = []
  const notes: string[] = []
  const report: ({ file: string } & ValidationResult)[] = []
  let failed = false
  let issues = 0
  let withIssues = 0
  for (const arg of files) {
    const file = path.resolve(io.cwd, arg)
    const name = shown(io.cwd, file)
    // Before the extension test: \`validate src\` checks nothing, and a skip would pass a CI step.
    if (isFolder(file)) {
      failed = true
      notes.push(`${name}: is a folder. Name the files: git ls-files -z '*.tsx' '*.jsx' | xargs -0 …`)
      continue
    }
    if (!SCREEN_FILE.test(file)) {
      notes.push(`skipped ${name}: not a .jsx or .tsx screen`)
      continue
    }
    const checked = checkFile(data, io, file)
    if (checked.kind === 'refused') {
      failed = true
      notes.push(`${name}: ${checked.message}`)
      continue
    }
    if (checked.kind === 'unparsable') {
      failed = true
      notes.push(`${name}:${checked.line}: does not parse, so it was not checked. ${checked.message}`)
      continue
    }
    report.push({ file: name, ...checked.result })
    issues += checked.result.issueCount
    if (!checked.result.valid) withIssues++
    lines.push(...issueLines(name, checked.result))
  }

  const code = failed ? 2 : issues ? 1 : 0
  const stderr = notes.length ? `${notes.join('\n')}\n` : ''
  if (json)
    return { code, stdout: `${JSON.stringify({ issueCount: issues, files: report }, null, 2)}\n`, stderr }
  if (report.length === 0 && !failed) return { code, stdout: 'No .jsx or .tsx files to check.\n', stderr }
  const checkedFiles = plural(report.length, 'file')
  if (issues === 0) return { code, stdout: report.length ? `No issues in ${checkedFiles}.\n` : '', stderr }
  const where =
    withIssues === report.length ? checkedFiles : `${plural(withIssues, 'file')} of ${checkedFiles}`
  lines.push('', `${plural(issues, 'issue')} in ${where}. Fix them and run the check again.`)
  return { code, stdout: `${lines.join('\n')}\n`, stderr }
}

/** stdin to the end when it is a pipe or a file; null when it is a terminal. */
export function readStdin(): string | null {
  if (process.stdin.isTTY) return null
  try {
    return readFileSync(0, 'utf8')
  } catch {
    return null
  }
}

export const nodeIo = (): CliIo => ({
  readStdin,
  cwd: process.cwd(),
  readFile: (file) => readFileSync(file, 'utf8'),
})
