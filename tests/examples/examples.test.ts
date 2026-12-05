import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { extractExampleBlocks, checkVueTemplates, typecheckExamples, ssrRenderExamples, nuxtAsPlain } from '../../scripts/check-examples.ts'
import { TOOL_ROOT } from '../../src/data.ts'

// Typecheck and SSR tests require a cloned .cache/m3ui-vue-docs (npm run fetch-sources).
// Without the cache they are skipped — identical to the generator tests (describe.skipIf(!hasCache)).
const hasCache = fs.existsSync(path.join(TOOL_ROOT, '.cache', 'm3ui-vue-docs'))

describe('C3: verifying examples from content/**/*.md', () => {
  const extracted = extractExampleBlocks(path.join(TOOL_ROOT, 'content'))

  it('extracts all vue and ts blocks from content/**/*.md', () => {
    expect(extracted.vueBlocks.length).toBeGreaterThan(1000)
    expect(extracted.tsBlocks.length).toBeGreaterThan(50)
    expect(extracted.totalBlocks).toBe(extracted.vueBlocks.length + extracted.tsBlocks.length)
  })

  it('all vue blocks parse in @vue/compiler-sfc and pass checkTemplate without errors', () => {
    const res = checkVueTemplates(extracted.vueBlocks, {
      dataDir: path.join(TOOL_ROOT, 'data'),
      cacheDir: path.join(TOOL_ROOT, '.cache'),
    })
    expect(res.checked).toBe(extracted.vueBlocks.length)
    expect(res.sfcErrors).toEqual([])
    expect(res.errors).toEqual([])
  })

  it.skipIf(!hasCache)('all vue and ts blocks pass typecheck (vue-tsc / tsc) in .cache/examples-tmp/', { timeout: 60000 }, () => {
    const tmpDir = path.join(TOOL_ROOT, '.cache', 'examples-tmp')
    const res = typecheckExamples(extracted.blocks, { tmpDir })
    expect(fs.existsSync(path.join(tmpDir, 'tsconfig.vue.json'))).toBe(true)
    expect(fs.existsSync(path.join(tmpDir, 'tsconfig.nuxt.json'))).toBe(true)
    expect(res.generatedFiles).toBe(extracted.totalBlocks)
    expect(res.diagnostics).toEqual([])
  })

  it.skipIf(!hasCache)('SSR-renders (renderToString + createM3UI) >= 25 component/recipe examples without Vue errors or warnings', { timeout: 30000 }, async () => {
    const tmpDir = path.join(TOOL_ROOT, '.cache', 'examples-tmp')
    const res = await ssrRenderExamples(extracted.blocks, { tmpDir })
    expect(res.renderedCount).toBeGreaterThanOrEqual(25)
    expect(res.errors).toEqual([])
  })
})

describe('nuxtAsPlain: a Nuxt example as a plain SFC', () => {
  const api = {
    components: [{ name: 'MButton', import: '@m3ui-vue/m3ui-vue' }, { name: 'MCodeEditor', import: '@m3ui-vue/m3ui-vue/code-editor' }],
    values: [{ name: 'useToast', import: '@m3ui-vue/m3ui-vue' }],
  }

  it('adds imports for Vue, components, useM3* and Nuxt stubs', () => {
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

  it('does not duplicate names already imported or declared, and creates script setup when missing', () => {
    expect(nuxtAsPlain('<script setup lang="ts">\nimport { ref } from \'vue\'\nconst x = ref(1)\n</script>\n<template>{{ x }}</template>', api, 'file:///s.mjs')).not.toMatch(/import \{ ref \} from 'vue'\nimport \{ ref \}/)
    expect(nuxtAsPlain('<template><MButton /></template>', api, 'file:///s.mjs')).toMatch(/^<script setup lang="ts">\nimport \{ MButton \} from '@m3ui-vue\/m3ui-vue'\n<\/script>/)
  })
})
