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
  const byName = new Map(allTools.map(t => [t.name, t]))
  // Text for the model, and for tools with an outputSchema structuredContent that matches it (a client rejects one that does not)
  const check = (name: string, args: Record<string, unknown>) => {
    const tool = byName.get(name)!
    const result = call(tool, args, ctx)
    expect(result.isError, `${name}: ${result.text}`).toBe(false)
    expect(result.text.length, name).toBeGreaterThan(20)
    if (tool.outputSchema) {
      const parsed = tool.outputSchema.safeParse(result.data)
      expect(parsed.success, `${name} ${JSON.stringify(args)}: ${parsed.error?.message}`).toBe(true)
    } else expect(result.data, name).toBeUndefined()
  }

  for (const tool of allTools) {
    it(`${tool.name}: tekst i dane`, () => {
      const args: Record<string, unknown> = { ...argsByTool[tool.name] }
      if (tool.name === 'get_recipe') args.id = ctx.store.recipes().find(r => r.id === args.id)?.id ?? ctx.store.recipes()[0]!.id
      check(tool.name, args)
    })
  }

  // Each public tool also reaches the internal tools it delegates to (listings, other kinds)
  const variants: [string, Record<string, unknown>][] = [
    ['search', { kind: 'component', category: 'buttons' }], ['search', {}], ['search', { kind: 'composable' }], ['search', { kind: 'guideline' }],
    ['search', { kind: 'recipe' }], ['search', { kind: 'example' }], ['search', { kind: 'token' }], ['search', { kind: 'nuxt' }],
    ['search', { query: 'delete', kind: 'icon', limit: 2 }], ['get_api', { name: 'useTheme' }], ['get_api', { name: 'vRipple' }],
    ['get_api', { name: 'Placement' }], ['tokens', { intent: 'card background on a surface' }], ['tokens', {}], ['get_guideline', { group: 'foundations' }],
    ['get_recipe', {}], ['get_example', {}], ['get_setup', { topic: 'locale-keys', prefix: 'search' }],
  ]
  it.each(variants)('%s %j: tekst i dane', (name, args) => check(name, args))

  it('get_api sekcja demo-source: kod strony demo albo brak lokalnej kopii', () => {
    const result = call(byName.get('get_api')!, { name: 'MButton', sections: ['demo-source'] }, ctx)
    if (!hasDocs) {
      expect(result.isError).toBe(true)
      expect(result.code).toBe('cache_missing')
      return
    }
    expect(result.isError, result.text).toBe(false)
    expect(byName.get('get_api')!.outputSchema!.safeParse(result.data).success).toBe(true)
  })
})
