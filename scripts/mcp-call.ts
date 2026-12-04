#!/usr/bin/env node
// mcp-call.ts: calls the m3ui MCP server through the real protocol (in-memory transport), for agents and people
// without an MCP client (stage 6 measurement: an agent that knows M3UI only from this server).
//
//   node scripts/mcp-call.ts --list                         server instructions + tools (description, input schema)
//   node scripts/mcp-call.ts <tool> '<json arguments>'      the tool's text answer (and structuredContent with --data)
//   node scripts/mcp-call.ts check_template --code-file App.vue '{"target":"nuxt"}'   code read from a file
//
// Every call is appended to $M3UI_MCP_LOG (one JSON line) when set, so a run can be traced afterwards.
import fs from 'node:fs'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { createServer } from '../src/create-server.ts'

async function main(): Promise<number> {
  const args = process.argv.slice(2)
  const withData = args.includes('--data')
  const fileAt = args.indexOf('--code-file')
  const codeFile = fileAt >= 0 ? args[fileAt + 1] : undefined
  const rest = args.filter((a, i) => a !== '--data' && (fileAt < 0 || (i !== fileAt && i !== fileAt + 1)))
  const [a, b] = InMemoryTransport.createLinkedPair()
  const { server } = createServer()
  const client = new Client({ name: 'mcp-call', version: '1' })
  await Promise.all([server.connect(a), client.connect(b)])
  try {
    if (rest[0] === '--list' || rest.length === 0) {
      const { tools } = await client.listTools()
      const lines = [`# Server instructions\n\n${client.getInstructions() ?? ''}\n`, '# Tools\n']
      for (const t of tools) lines.push(`## ${t.name}\n\n${t.description ?? ''}\n\nInput schema: ${JSON.stringify(t.inputSchema.properties)}\nRequired: ${JSON.stringify(t.inputSchema.required ?? [])}\n`)
      process.stdout.write(lines.join('\n'))
      return 0
    }
    const [name, json] = rest
    let parsed: Record<string, unknown> = {}
    try {
      parsed = json ? JSON.parse(json) as Record<string, unknown> : {}
    } catch {
      process.stderr.write(`Arguments are not valid JSON: ${json}\n`)
      return 2
    }
    if (codeFile) parsed.code = fs.readFileSync(codeFile, 'utf8')
    const result = await client.callTool({ name: name!, arguments: parsed })
    const content = result.content as { type: string, text?: string }[]
    const text = content.map((c) => c.text ?? '').join('\n')
    if (process.env.M3UI_MCP_LOG) fs.appendFileSync(process.env.M3UI_MCP_LOG, `${JSON.stringify({ at: new Date().toISOString(), tool: name, args: codeFile ? { ...parsed, code: `<${codeFile}>` } : parsed, isError: result.isError === true, chars: text.length })}\n`)
    process.stdout.write(`${result.isError ? '[error] ' : ''}${text}\n`)
    if (withData && result.structuredContent) process.stdout.write(`\n[structuredContent]\n${JSON.stringify(result.structuredContent, null, 1)}\n`)
    return result.isError ? 1 : 0
  } finally {
    await client.close()
  }
}

main().then((code) => { process.exitCode = code }, (error) => { console.error(error); process.exitCode = 2 })
