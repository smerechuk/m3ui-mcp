import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { afterAll, describe, expect, it } from 'vitest'
import { createServer } from '../../src/create-server.ts'
import { allTools } from '../../src/tools/index.ts'
import { FIXTURE_CACHE, FIXTURE_DATA, ROOT } from './helpers.ts'

const text = (r: unknown) => ((r as { content: { text: string }[] }).content ?? []).map(c => c.text).join('\n')

describe('MCP server over InMemoryTransport', async () => {
  const { server } = createServer({ dataDir: FIXTURE_DATA, cacheDir: FIXTURE_CACHE })
  const client = new Client({ name: 'test', version: '0' })
  const [a, b] = InMemoryTransport.createLinkedPair()
  await Promise.all([server.connect(a), client.connect(b)])
  afterAll(async () => {
    await client.close()
  })

  it('tools/list returns all tools with schemas and the read-only annotation', async () => {
    const { tools } = await client.listTools()
    expect(tools.map(t => t.name).sort()).toEqual(allTools.map(t => t.name).sort())
    for (const t of tools) {
      expect(t.inputSchema.type).toBe('object')
      expect(t.annotations?.readOnlyHint, t.name).toBe(true)
    }
    const check = tools.find(t => t.name === 'check_template')
    expect(Object.keys(check?.inputSchema.properties ?? {})).toEqual(['code', 'target', 'page'])
    // Text only on the wire: a client with structuredContent would show the model the data instead of the card
    expect(tools.filter(t => t.outputSchema).map(t => t.name)).toEqual([])
  })

  it('tools/call: result, input error and argument validation error', async () => {
    const ok = await client.callTool({ name: 'get_api', arguments: { name: 'MButton', sections: ['api'] } })
    expect(ok.isError).toBeFalsy()
    expect(text(ok)).toContain('variant')
    expect(ok.structuredContent).toBeUndefined()
    const miss = await client.callTool({ name: 'get_api', arguments: { name: 'MMissing' } })
    expect(miss.isError).toBe(true)
    const bad = await client.callTool({ name: 'get_api', arguments: { sections: ['nonsense'] } })
    expect(bad.isError).toBe(true)
    // A section the component card does not have: reported by the internal tool's schema, not silently ignored
    const wrongSection = await client.callTool({ name: 'get_api', arguments: { name: 'MButton', sections: ['nonsense'] } })
    expect(wrongSection.isError).toBe(true)
    expect(text(wrongSection)).toMatch(/sections/)
  })

  it('resources: list, reading a component and the rules, unknown resource', async () => {
    const all = await client.listResources()
    expect(all.resources.some(r => r.uri === 'm3ui://component/MButton')).toBe(true)
    expect(all.resources.some(r => r.uri === 'm3ui://guideline/color')).toBe(true)
    const c = await client.readResource({ uri: 'm3ui://component/MButton' })
    expect(c.contents[0]!.mimeType).toBe('text/markdown')
    expect(String((c.contents[0] as { text: string }).text)).toContain('# MButton')
    const g = await client.readResource({ uri: 'm3ui://guideline/color' })
    expect(String((g.contents[0] as { text: string }).text).toLowerCase()).toContain('color')
    const slugged = await client.readResource({ uri: 'm3ui://component/m-button' })
    expect(String((slugged.contents[0] as { text: string }).text)).toContain('# MButton')
    await expect(client.readResource({ uri: 'm3ui://component/MMissing' })).rejects.toThrow(/Unknown component/)
  })

  it('the m3ui_build_screen prompt guides: rules, components, recipe, check_template', async () => {
    const list = await client.listPrompts()
    expect(list.prompts.map(p => p.name)).toContain('m3ui_build_screen')
    const p = await client.getPrompt({ name: 'm3ui_build_screen', arguments: { description: 'product scanning screen', device: 'phone' } })
    const body = (p.messages[0]!.content as { text: string }).text
    for (const must of ['product scanning screen', 'get_guideline', 'get_recipe', 'get_api', 'check_template', '48dp']) expect(body).toContain(must)
    const tablet = await client.getPrompt({ name: 'm3ui_build_screen', arguments: { description: 'order list', device: 'tablet' } })
    expect((tablet.messages[0]!.content as { text: string }).text).toContain('Navigation rail')
  })
})

describe('MCP server over stdio (child process)', () => {
  it('starts in under 2 s, answers initialize, tools/list and tools/call', async () => {
    const started = Date.now()
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: [`${ROOT}/src/server.ts`],
      env: { ...(globalThis.process.env as Record<string, string>), M3UI_MCP_DATA: FIXTURE_DATA, M3UI_MCP_CACHE: FIXTURE_CACHE },
      stderr: 'pipe'
    })
    const client = new Client({ name: 'stdio-test', version: '0' })
    await client.connect(transport)
    const connectMs = Date.now() - started
    try {
      expect(connectMs).toBeLessThan(2000)
      expect(client.getServerVersion()?.name).toBe('m3ui-mcp')
      const { tools } = await client.listTools()
      expect(tools.length).toBe(allTools.length)
      const r = await client.callTool({ name: 'search', arguments: { query: 'MButton', limit: 1 } })
      expect(text(r)).toContain('MButton')
      const demo = await client.callTool({ name: 'get_api', arguments: { name: 'MButton', sections: ['demo-source'] } })
      expect(text(demo)).toMatch(/Demo: MButton|Local copy/)
    } finally {
      await client.close()
    }
  })
})
