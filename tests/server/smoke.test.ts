import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { allTools } from '../../src/tools/index.ts'
import { call, ctxFor, datasets } from './helpers.ts'

const argsByTool: Record<string, Record<string, unknown>> = {
  search: { query: 'MButton', limit: 2 }, list_components: { category: 'buttons' },
  get_component: { name: 'MButton' }, list_composables: { kind: 'composable' },
  get_composable: { name: 'useTheme' }, get_directive: { name: 'vRipple' },
  get_type: { name: 'Placement' }, get_tokens: { group: 'color' },
  find_token: { intent: 'tło karty na powierzchni' }, list_guidelines: { group: 'foundations' },
  get_guideline: { topic: 'color' }, list_recipes: {}, get_recipe: { id: 'confirm-destructive-action' },
  list_examples: {}, get_example: { id: 'dashboard' }, get_demo_source: { component: 'MButton' },
  search_icons: { query: 'delete', limit: 2 }, get_setup: { target: 'vue', topic: 'plugin' },
  get_locale_keys: { prefix: 'search' }, check_template: { code: '<MButton variant="filled">Save</MButton>' },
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
        if (tool.name === 'get_demo_source' && !hasDocs) {
          expect(result.isError).toBe(true)
          if (format === 'json') expect(JSON.parse(result.text).error?.code).toBe('cache_missing')
          continue
        }
        expect(result.isError, `${tool.name}/${format}: ${result.text}`).toBe(false)
        if (format === 'json') expect(JSON.parse(result.text).ok, tool.name).toBe(true)
      }
    })
  }
})
