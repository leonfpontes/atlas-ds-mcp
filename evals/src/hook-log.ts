#!/usr/bin/env node
// The measured hook: runs the real hook command with the same stdin, passes its stdout, stderr
// and exit code through to Claude Code unchanged, and appends {file, exit} to a log.
//
//   node evals/dist/hook-log.js <log.jsonl> <command> [args...]

import { spawn } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export function hookFile(stdin: string): string | undefined {
  try {
    const input = JSON.parse(stdin) as { tool_input?: { file_path?: unknown } }
    return typeof input.tool_input?.file_path === 'string' ? input.tool_input.file_path : undefined
  } catch {
    return undefined
  }
}

export function runLogged(
  logFile: string,
  command: string,
  args: string[],
  stdin: string,
  out: { stdout: NodeJS.WritableStream; stderr: NodeJS.WritableStream } = process,
): Promise<number> {
  return new Promise((resolve) => {
    const child = spawn(command, args, { stdio: ['pipe', 'pipe', 'pipe'] })
    child.stdout.pipe(out.stdout)
    child.stderr.pipe(out.stderr)
    const done = (exit: number) => {
      const file = hookFile(stdin)
      appendFileSync(logFile, `${JSON.stringify(file ? { file, exit } : { exit })}\n`)
      resolve(exit)
    }
    child.on('error', () => done(1))
    child.on('close', (code) => done(code ?? 1))
    child.stdin.end(stdin)
  })
}

async function readStdin(): Promise<string> {
  let text = ''
  for await (const chunk of process.stdin) text += String(chunk)
  return text
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [logFile, command, ...args] = process.argv.slice(2)
  if (!logFile || !command) {
    console.error('usage: hook-log <log.jsonl> <command> [args...]')
    process.exit(1)
  }
  process.exitCode = await runLogged(logFile, command, args, await readStdin())
}
