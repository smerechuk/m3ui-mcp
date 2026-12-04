import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { afterAll, describe, expect, it } from 'vitest'
import { createServer } from '../../src/create-server.ts'
import { allTools } from '../../src/tools/index.ts'
import { FIXTURE_CACHE, FIXTURE_DATA, ROOT } from './helpers.ts'

const text = (r: unknown) => ((r as { content: { text: string }[] }).content ?? []).map(c => c.text).join('\n')

describe('serwer MCP przez InMemoryTransport', async () => {
  const { server } = createServer({ dataDir: FIXTURE_DATA, cacheDir: FIXTURE_CACHE })
  const client = new Client({ name: 'test', version: '0' })
  const [a, b] = InMemoryTransport.createLinkedPair()
  await Promise.all([server.connect(a), client.connect(b)])
  afterAll(async () => {
    await client.close()
  })

  it('tools/list zwraca wszystkie narzędzia ze schematami i adnotacją tylko-do-odczytu', async () => {
    const { tools } = await client.listTools()
    expect(tools.map(t => t.name).sort()).toEqual(allTools.map(t => t.name).sort())
    for (const t of tools) {
      expect(t.inputSchema.type).toBe('object')
      expect(t.annotations?.readOnlyHint, t.name).toBe(true)
    }
    const check = tools.find(t => t.name === 'check_template')
    expect(Object.keys(check?.inputSchema.properties ?? {})).toEqual(['code', 'target', 'page'])
    // Tools with structured answers declare their schema; the rest return text only
    expect(tools.filter(t => t.outputSchema).map(t => t.name).sort()).toEqual(['check_template', 'get_api', 'search', 'tokens'])
  })

  it('tools/call: wynik, błąd danych wejściowych i błąd walidacji argumentów', async () => {
    const ok = await client.callTool({ name: 'get_api', arguments: { name: 'MButton', sections: ['api'] } })
    expect(ok.isError).toBeFalsy()
    expect(text(ok)).toContain('variant')
    const miss = await client.callTool({ name: 'get_api', arguments: { name: 'MNieMa' } })
    expect(miss.isError).toBe(true)
    const bad = await client.callTool({ name: 'get_api', arguments: { sections: ['nonsense'] } })
    expect(bad.isError).toBe(true)
    // A section the component card does not have: reported by the internal tool's schema, not silently ignored
    const wrongSection = await client.callTool({ name: 'get_api', arguments: { name: 'MButton', sections: ['nonsense'] } })
    expect(wrongSection.isError).toBe(true)
    expect(text(wrongSection)).toMatch(/sections/)
  })

  it('zasoby: lista, odczyt komponentu i zasady, nieznany zasób', async () => {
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
    await expect(client.readResource({ uri: 'm3ui://component/MNieMa' })).rejects.toThrow(/Unknown component/)
  })

  it('prompt m3ui_build_screen prowadzi: zasady, komponenty, przepis, check_template', async () => {
    const list = await client.listPrompts()
    expect(list.prompts.map(p => p.name)).toContain('m3ui_build_screen')
    const p = await client.getPrompt({ name: 'm3ui_build_screen', arguments: { description: 'ekran skanowania towaru', device: 'phone' } })
    const body = (p.messages[0]!.content as { text: string }).text
    for (const must of ['ekran skanowania towaru', 'get_guideline', 'get_recipe', 'get_api', 'check_template', '48dp']) expect(body).toContain(must)
    const tablet = await client.getPrompt({ name: 'm3ui_build_screen', arguments: { description: 'lista', device: 'tablet' } })
    expect((tablet.messages[0]!.content as { text: string }).text).toContain('Navigation rail')
  })
})

describe('serwer MCP przez stdio (proces potomny)', () => {
  it('startuje poniżej 2 s, odpowiada na initialize, tools/list i tools/call', async () => {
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
