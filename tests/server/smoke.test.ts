import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { allTools } from '../../src/tools/index.ts'
import { call, ctxFor, datasets } from './helpers.ts'

const argsByTool: Record<string, Record<string, unknown>> = {
  search: { query: 'MButton', limit: 2 }, get_api: { name: 'MButton' }, tokens: { group: 'color' },
  get_guideline: { topic: 'color' }, get_recipe: { id: 'confirm-destructive-action' }, get_example: { id: 'dashboard' },
  get_setup: { target: 'vue', topic: 'plugin' }, check_template: { code: '<MButton variant="filled">Save</MButton>' },
}

describe.each(datasets)('wykonanie każdego narzędzia na $label', ds => {
  const ctx = ctxFor(ds)
  const hasDocs = fs.existsSync(path.join(ds.cacheDir, 'm3ui-vue-docs', 'src', 'pages'))
  for (const tool of allTools) {
    it(`${tool.name}: Markdown i JSON`, () => {
      for (const format of ['markdown', 'json'] as const) {
        const args: Record<string, unknown> = { ...argsByTool[tool.name], format }
        if (tool.name === 'get_recipe') args.id = ctx.store.recipes().find(r => r.id === args.id)?.id ?? ctx.store.recipes()[0]!.id
        const result = call(tool, args, ctx)
        expect(result.isError, `${tool.name}/${format}: ${result.text}`).toBe(false)
        if (format === 'json') expect(JSON.parse(result.text).ok, tool.name).toBe(true)
      }
    })
  }

  // Each public tool also reaches the internal tools it delegates to (listings, other kinds, demo source)
  const variants: [string, Record<string, unknown>][] = [
    ['search', { kind: 'component', category: 'buttons' }], ['search', { kind: 'composable' }], ['search', { kind: 'guideline' }],
    ['search', { query: 'delete', kind: 'icon', limit: 2 }], ['get_api', { name: 'useTheme' }], ['get_api', { name: 'vRipple' }],
    ['get_api', { name: 'Placement' }], ['tokens', { intent: 'card background on a surface' }], ['get_guideline', { group: 'foundations' }],
    ['get_recipe', {}], ['get_example', {}], ['get_setup', { topic: 'locale-keys', prefix: 'search' }],
  ]
  const byName = new Map(allTools.map(t => [t.name, t]))
  it.each(variants)('%s %j: Markdown i JSON', (name, base) => {
    for (const format of ['markdown', 'json'] as const) {
      const result = call(byName.get(name)!, { ...base, format }, ctx)
      expect(result.isError, `${name}/${format}: ${result.text}`).toBe(false)
      if (format === 'json') expect(JSON.parse(result.text).ok, name).toBe(true)
    }
  })

  it('get_api sekcja demo-source: kod strony demo albo brak lokalnej kopii', () => {
    for (const format of ['markdown', 'json'] as const) {
      const result = call(byName.get('get_api')!, { name: 'MButton', sections: ['demo-source'], format }, ctx)
      if (!hasDocs) {
        expect(result.isError).toBe(true)
        if (format === 'json') expect(JSON.parse(result.text).error?.code).toBe('cache_missing')
        continue
      }
      expect(result.isError, result.text).toBe(false)
    }
  })
})
