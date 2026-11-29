#!/usr/bin/env node
// MCP server entry point (stdio): `node src/server.ts`. Protocol goes exclusively to stdout, diagnostics to stderr.
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { createServer } from './create-server.ts'

async function main() {
  const { server } = createServer()
  await server.connect(new StdioServerTransport())
  console.error('m3ui-mcp: ready (stdio)')
}

main().catch((error) => {
  console.error('m3ui-mcp: failed to start:', error)
  process.exit(1)
})
