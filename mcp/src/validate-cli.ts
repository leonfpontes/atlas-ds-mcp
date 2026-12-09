// `design-system-mcp validate`: the validate_screen check outside MCP, for a Claude Code hook,
// a pre-commit hook or CI. Each file goes through the tool's own input schema and the tool's own
// function (runValidateScreen), so the limits, the messages and the rules live in one place.
//
//   design-system-mcp validate [--fix] [--json | --format github] <file...>
//       exit 0 no issues (left), 1 issues, 2 a file could not be checked (missing, empty, too long,
//       not parsable, not writable) or a usage error. --fix writes only the fixes with one answer.
//   design-system-mcp validate < hook.json
//       as a Claude Code PostToolUse hook: reads tool_input.file_path; exit 0 no issues or not a
//       screen, 2 issues (stderr goes to the agent). The hook reports; it never writes the file.
import { readFileSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import * as v from 'valibot'

import type { DesignSystemData } from './data.js'
import { runFixScreen, runValidateScreen, ValidateScreenInput } from './tools.js'
import { ParseError, type Issue, type ValidationResult } from './validate.js'

/** The files validate_screen reads: screens written in JSX. */
export const SCREEN_FILE = /\.(jsx|tsx)$/i

export const USAGE = `Usage:
  design-system-mcp validate <file...>                  check JSX/TSX screens with the validate_screen rules
  design-system-mcp validate --fix <file...>            also fix what has one answer, in the file
  design-system-mcp validate --json <file...>           the result as JSON on stdout
  design-system-mcp validate --format github <file...>  GitHub Actions annotations (::error file=…,line=…)
  design-system-mcp validate < hook.json                as a Claude Code PostToolUse hook (JSON on stdin)

--fix changes only a hex equal to one token and an internal Atlas import; the rest stays a suggestion.
Files that are not .jsx or .tsx are skipped.
Exit codes: 0 no issues (left), 1 issues found, 2 a file could not be checked, or a usage error.
As a hook: 0 no issues or not a screen, 2 issues or a file that doesn't parse (sent to the agent),
1 the hook input could not be read. The hook never changes the file.`

type Format = 'text' | 'json' | 'github'
interface Options {
  format: Format
  fix: boolean
  files: string[]
}

function parseArgs(args: string[]): Options | { error: string } {
  const options: Options = { format: 'text', fix: false, files: [] }
  for (let i = 0; i < args.length; i++) {
    const arg = args[i] as string
    if (arg === '--json') options.format = 'json'
    else if (arg === '--fix') options.fix = true
    else if (arg === '--format' || arg.startsWith('--format=')) {
      const value = arg === '--format' ? args[++i] : arg.slice('--format='.length)
      if (value !== 'text' && value !== 'json' && value !== 'github')
        return { error: `Unknown format: ${value ?? '(none)'}. Use text, json or github.` }
      options.format = value
    } else if (arg.startsWith('-')) return { error: `Unknown option: ${arg}` }
    else options.files.push(arg)
  }
  return options
}

/** GitHub workflow commands: https://docs.github.com/actions/reference/workflow-commands-for-github-actions */
const escapeData = (s: string) => s.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')
const escapeProperty = (s: string) => escapeData(s).replace(/:/g, '%3A').replace(/,/g, '%2C')
const annotation = (
  level: 'error' | 'notice',
  file: string,
  message: string,
  at?: { line: number; column?: number },
  title?: string,
) => {
  const props = [`file=${escapeProperty(file)}`]
  if (at) props.push(`line=${at.line}`)
  if (at?.column) props.push(`col=${at.column}`)
  if (title) props.push(`title=${escapeProperty(title)}`)
  return `::${level} ${props.join(',')}::${escapeData(message)}`
}

export interface CliIo {
  /** What Claude Code writes to a hook's stdin, or null when stdin is a terminal. Read only in
   * hook mode: with files, an open pipe on stdin must not hold the check. */
  readStdin(): string | null
  cwd: string
  readFile(file: string): string
  writeFile(file: string, code: string): void
}

export interface CliResult {
  code: number
  stdout: string
  stderr: string
}

type Checked =
  /** With --fix, `result` is what is left after the fix and `fixed` what the fix resolved. */
  | { kind: 'checked'; result: ValidationResult; fixed: Issue[] }
  /** The file can't be checked: missing, a folder, empty, too long. The message is the tool's own where it has one. */
  | { kind: 'refused'; reason: 'unreadable' | 'empty' | 'too-long' | 'unwritable'; message: string }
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

const errnoMessage = (error: unknown) => {
  const e = error as NodeJS.ErrnoException
  return e.code === 'ENOENT' ? 'no such file' : e.code === 'EACCES' ? 'permission denied' : e.message
}

/** One file through the tool's input schema, then through validate_screen (and --fix). */
export function checkFile(data: DesignSystemData, io: CliIo, file: string, fix = false): Checked {
  let code: string
  try {
    if (statSync(file).isDirectory()) return { kind: 'refused', reason: 'unreadable', message: 'is a folder' }
    code = io.readFile(file)
  } catch (error) {
    return { kind: 'refused', reason: 'unreadable', message: errnoMessage(error) }
  }
  const input = v.safeParse(ValidateScreenInput, { code })
  if (!input.success) {
    const issue = input.issues[0]
    const reason = issue.type === 'min_length' ? 'empty' : 'too-long'
    return { kind: 'refused', reason, message: issue.message }
  }
  try {
    if (!fix) return { kind: 'checked', result: runValidateScreen(data, code), fixed: [] }
    const fixedScreen = runFixScreen(data, code)
    if (fixedScreen.fixed.length) {
      try {
        io.writeFile(file, fixedScreen.code)
      } catch (error) {
        return { kind: 'refused', reason: 'unwritable', message: `not fixed: ${errnoMessage(error)}` }
      }
    }
    return { kind: 'checked', result: fixedScreen.after, fixed: fixedScreen.fixed }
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
  const options = parseArgs(args)
  if ('error' in options) return { code: 2, stdout: '', stderr: `${options.error}\n\n${USAGE}\n` }
  const { files, fix, format } = options

  if (files.length === 0) {
    // --fix, --json and --format need file names: the hook (stdin) only reports.
    const stdin = fix || format !== 'text' ? null : io.readStdin()
    if (stdin === null) return { code: 2, stdout: '', stderr: `No files to check.\n\n${USAGE}\n` }
    // An empty pipe has nothing to check: xargs with no changed files, or a hook without input.
    if (!stdin.trim()) return { code: 0, stdout: '', stderr: 'No files to check.\n' }
    return runHook(data, io, stdin)
  }

  const lines: string[] = []
  const notes: string[] = []
  const annotations: string[] = []
  const report: ({ file: string; fixed?: Issue[] } & ValidationResult)[] = []
  let failed = false
  let issues = 0
  let withIssues = 0
  let fixedCount = 0
  let fixedFiles = 0
  for (const arg of files) {
    const file = path.resolve(io.cwd, arg)
    const name = shown(io.cwd, file)
    // Before the extension test: \`validate src\` checks nothing, and a skip would pass a CI step.
    if (isFolder(file)) {
      failed = true
      notes.push(`${name}: is a folder. Name the files: git ls-files -z '*.tsx' '*.jsx' | xargs -0 …`)
      annotations.push(annotation('error', name, 'is a folder; name the .tsx and .jsx files'))
      continue
    }
    if (!SCREEN_FILE.test(file)) {
      notes.push(`skipped ${name}: not a .jsx or .tsx screen`)
      continue
    }
    const checked = checkFile(data, io, file, fix)
    if (checked.kind === 'refused') {
      failed = true
      notes.push(`${name}: ${checked.message}`)
      annotations.push(annotation('error', name, checked.message))
      continue
    }
    if (checked.kind === 'unparsable') {
      failed = true
      notes.push(`${name}:${checked.line}: does not parse, so it was not checked. ${checked.message}`)
      annotations.push(
        annotation('error', name, `does not parse, so it was not checked. ${checked.message}`, {
          line: checked.line,
        }),
      )
      continue
    }
    const { result, fixed } = checked
    report.push({ file: name, ...result, ...(fix ? { fixed } : {}) })
    issues += result.issueCount
    if (!result.valid) withIssues++
    if (fixed.length) {
      fixedCount += fixed.length
      fixedFiles++
      lines.push(`${name}: fixed ${plural(fixed.length, 'issue')} (lines before the fix)`)
      for (const i of fixed) {
        lines.push(`    ${i.line}:${i.column}  ${i.rule}  ${i.message}`)
        annotations.push(annotation('notice', name, `Fixed: ${i.message}`, i, `fixed ${i.rule}`))
      }
    }
    lines.push(...issueLines(name, result))
    for (const i of result.issues)
      annotations.push(annotation('error', name, `${i.message} Fix: ${i.fix}`, i, i.rule))
  }

  const code = failed ? 2 : issues ? 1 : 0
  const stderr = notes.length ? `${notes.join('\n')}\n` : ''
  if (format === 'json') {
    const json = { issueCount: issues, ...(fix ? { fixedCount } : {}), files: report }
    return { code, stdout: `${JSON.stringify(json, null, 2)}\n`, stderr }
  }
  const checkedFiles = plural(report.length, 'file')
  const fixedLine = fix
    ? fixedCount
      ? `Fixed ${plural(fixedCount, 'issue')} in ${plural(fixedFiles, 'file')}. `
      : 'Nothing had a single fix. '
    : ''
  let summary: string
  if (report.length === 0 && !failed) summary = 'No .jsx or .tsx files to check.'
  else if (issues === 0)
    summary = report.length ? `${fixedLine}No issues${fix ? ' left' : ''} in ${checkedFiles}.` : ''
  else {
    const where =
      withIssues === report.length ? checkedFiles : `${plural(withIssues, 'file')} of ${checkedFiles}`
    summary = fix
      ? `${fixedLine}${plural(issues, 'issue')} left in ${where}, each with its fix: apply them and run the check again.`
      : `${plural(issues, 'issue')} in ${where}. Fix them and run the check again.`
  }
  if (format === 'github') {
    const out = [...annotations, ...(summary ? [summary] : [])]
    return { code, stdout: out.length ? `${out.join('\n')}\n` : '', stderr }
  }
  if (lines.length && summary) lines.push('')
  if (summary) lines.push(summary)
  return { code, stdout: lines.length ? `${lines.join('\n')}\n` : '', stderr }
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
  writeFile: (file, code) => writeFileSync(file, code),
})
