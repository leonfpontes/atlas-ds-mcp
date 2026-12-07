#!/usr/bin/env node
// Local entry point.
//   npx @leonfpontes/design-system-mcp            MCP over stdin/stdout (Claude Code, Claude Desktop, Cursor)
//   npx @leonfpontes/design-system-mcp --http     MCP over HTTP on http://127.0.0.1:8000/mcp (PORT to change)
//   npx @leonfpontes/design-system-mcp --check    prints the ready line and exits (quickstart connection check)
//   npx @leonfpontes/design-system-mcp --version  prints the version
//   npx @leonfpontes/design-system-mcp validate <file...>   the validate_screen check outside MCP;
//                                                           also a Claude Code hook (JSON on stdin)
// Each mode loads only what it uses: validate never loads the MCP server or its transports.
import { loadData } from './data.js'

const argv = process.argv.slice(2)
const args = new Set(argv)

const startHelp =
  'Check Node: node -v should print v20.19 or newer. Then reinstall: npx -y @leonfpontes/design-system-mcp'

if (argv[0] === 'validate') {
  try {
    const { nodeIo, runValidateCli } = await import('./validate-cli.js')
    const result = runValidateCli(argv.slice(1), loadData(), nodeIo())
    // `validate … | head` closes the pipe early: that is the reader's choice, not a crash.
    for (const stream of [process.stdout, process.stderr])
      stream.on('error', (error: NodeJS.ErrnoException) => {
        if (error.code !== 'EPIPE') throw error
      })
    process.stdout.write(result.stdout)
    process.stderr.write(result.stderr)
    process.exitCode = result.code
  } catch (error) {
    // Not 2: as a hook, 2 would send this to the agent as if its screen were wrong.
    console.error(`design-system-mcp validate didn't run: ${(error as Error).message}`)
    console.error(startHelp)
    process.exitCode = 1
  }
} else if (args.has('--version')) {
  const { SERVER_VERSION } = await import('./server.js')
  console.log(SERVER_VERSION)
} else {
  try {
    const data = loadData()
    const { createServer, readyLine } = await import('./server.js')
    if (args.has('--check')) {
      console.log(readyLine(data, 'stdio'))
    } else if (args.has('--http')) {
      const [{ createHttpHandler }, { serveHttp }] = await Promise.all([
        import('./http.js'),
        import('./node-http.js'),
      ])
      const port = Number(process.env.PORT ?? 8000)
      const server = serveHttp(createHttpHandler(data), { port })
      server.on('listening', () => console.error(`${readyLine(data, 'http')} · http://127.0.0.1:${port}/mcp`))
      server.on('error', (error) => {
        console.error(`Atlas didn't start: ${error.message}. Try another port: PORT=8001`)
        process.exitCode = 1
      })
    } else {
      const { StdioTransport } = await import('@tmcp/transport-stdio')
      new StdioTransport(createServer(data)).listen()
      // stdout carries the protocol; humans read stderr.
      console.error(readyLine(data, 'stdio'))
    }
  } catch (error) {
    console.error(`Atlas didn't start: ${(error as Error).message}`)
    console.error(startHelp)
    process.exitCode = 1
  }
}
