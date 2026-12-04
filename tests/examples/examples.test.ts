import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { extractExampleBlocks, checkVueTemplates, typecheckExamples, ssrRenderExamples, nuxtAsPlain } from '../../scripts/check-examples.ts'
import { TOOL_ROOT } from '../../src/data.ts'

// Typecheck and SSR tests require a cloned .cache/m3ui-vue-docs (npm run fetch-sources).
// Without the cache they are skipped — identical to the generator tests (describe.skipIf(!hasCache)).
const hasCache = fs.existsSync(path.join(TOOL_ROOT, '.cache', 'm3ui-vue-docs'))

describe('C3: weryfikacja przykładów z content/**/*.md', () => {
  const extracted = extractExampleBlocks(path.join(TOOL_ROOT, 'content'))

  it('wyciąga wszystkie bloki vue i ts z content/**/*.md', () => {
    expect(extracted.vueBlocks.length).toBeGreaterThan(1000)
    expect(extracted.tsBlocks.length).toBeGreaterThan(50)
    expect(extracted.totalBlocks).toBe(extracted.vueBlocks.length + extracted.tsBlocks.length)
  })

  it('wszystkie bloki vue parsują się w @vue/compiler-sfc i przechodzą checkTemplate bez błędów', () => {
    const res = checkVueTemplates(extracted.vueBlocks, {
      dataDir: path.join(TOOL_ROOT, 'data'),
      cacheDir: path.join(TOOL_ROOT, '.cache'),
    })
    expect(res.checked).toBe(extracted.vueBlocks.length)
    expect(res.sfcErrors).toEqual([])
    expect(res.errors).toEqual([])
  })

  it.skipIf(!hasCache)('wszystkie bloki vue i ts przechodzą typecheck (vue-tsc / tsc) w .cache/examples-tmp/', { timeout: 60000 }, () => {
    const tmpDir = path.join(TOOL_ROOT, '.cache', 'examples-tmp')
    const res = typecheckExamples(extracted.blocks, { tmpDir })
    expect(fs.existsSync(path.join(tmpDir, 'tsconfig.vue.json'))).toBe(true)
    expect(fs.existsSync(path.join(tmpDir, 'tsconfig.nuxt.json'))).toBe(true)
    expect(res.generatedFiles).toBe(extracted.totalBlocks)
    expect(res.diagnostics).toEqual([])
  })

  it.skipIf(!hasCache)('renderuje SSR (renderToString + createM3UI) >= 25 przykładów komponentów/przepisów bez błędów i ostrzeżeń Vue', { timeout: 30000 }, async () => {
    const tmpDir = path.join(TOOL_ROOT, '.cache', 'examples-tmp')
    const res = await ssrRenderExamples(extracted.blocks, { tmpDir })
    expect(res.renderedCount).toBeGreaterThanOrEqual(25)
    expect(res.errors).toEqual([])
  })
})

describe('nuxtAsPlain: przykład Nuxt jako zwykły SFC', () => {
  const api = {
    components: [{ name: 'MButton', import: '@m3ui-vue/m3ui-vue' }, { name: 'MCodeEditor', import: '@m3ui-vue/m3ui-vue/code-editor' }],
    values: [{ name: 'useToast', import: '@m3ui-vue/m3ui-vue' }],
  }

  it('dodaje importy Vue, komponentów, useM3* i zaślepek Nuxt', () => {
    const out = nuxtAsPlain(
      '<!-- nuxt -->\n<script setup lang="ts">\nconst n = ref(0)\nconst toast = useM3Toast()\nconst s = useState(\'k\', () => 1)\n</script>\n<template><MButton /><client-only><m-code-editor /></client-only></template>',
      api,
      'file:///stubs.mjs',
    )
    expect(out).not.toContain('<!-- nuxt -->')
    expect(out).toContain("import { ref } from 'vue'")
    expect(out).toContain("import { useState, ClientOnly } from 'file:///stubs.mjs'")
    expect(out).toContain("import { MButton, useToast as useM3Toast } from '@m3ui-vue/m3ui-vue'")
    expect(out).toContain("import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'")
  })

  it('nie dubluje nazw już zaimportowanych lub zadeklarowanych i tworzy script setup, gdy go brak', () => {
    expect(nuxtAsPlain('<script setup lang="ts">\nimport { ref } from \'vue\'\nconst x = ref(1)\n</script>\n<template>{{ x }}</template>', api, 'file:///s.mjs')).not.toMatch(/import \{ ref \} from 'vue'\nimport \{ ref \}/)
    expect(nuxtAsPlain('<template><MButton /></template>', api, 'file:///s.mjs')).toMatch(/^<script setup lang="ts">\nimport \{ MButton \} from '@m3ui-vue\/m3ui-vue'\n<\/script>/)
  })
})
