import { describe, expect, it, vi } from 'vitest'
import { allTools } from '../../src/tools/index.ts'
import checkTemplate from '../../src/tools/check-template.ts'
import getComponent from '../../src/tools/get-component.ts'
import getLocaleKeys from '../../src/tools/get-locale-keys.ts'
import getSetup from '../../src/tools/get-setup.ts'
import getGuideline from '../../src/tools/get-guideline.ts'
import listGuidelines from '../../src/tools/list-guidelines.ts'
import search from '../../src/tools/search.ts'
import { call, ctxFor, datasets, readJson, tempData, writeJson } from './helpers.ts'
import { createContext } from '../../src/create-server.ts'
import { defineTool } from '../../src/tool.ts'
import { DataError } from '../../src/data.ts'
import type { SearchDocument, GuidelineRecord, ListFile } from '../../src/types.ts'

describe('tool registry', () => {
  it('has all tools from the spec, without duplicates and with descriptions', () => {
    const names = allTools.map(t => t.name)
    expect(new Set(names).size).toBe(names.length)
    expect(names).toEqual(['search', 'get_api', 'get_guideline', 'get_recipe', 'get_example', 'tokens', 'get_setup', 'check_template'])
    for (const t of allTools) {
      expect(t.description.length, t.name).toBeGreaterThan(80)
      expect(Object.keys(t.shape), t.name).not.toContain('format')
      expect(Object.keys(t.shape), t.name).not.toContain('maxChars')
      expect(Object.keys(t.shape), t.name).toContain('page')
    }
  })

  it('tool descriptions do not refer to removed names (list_*, get_component, find_token…)', () => {
    const old = /\b(list_components|list_composables|list_guidelines|list_recipes|list_examples|get_component|get_composable|get_directive|get_type|get_tokens|find_token|get_demo_source|search_icons|get_locale_keys)\b/
    for (const t of allTools) {
      expect(t.description, t.name).not.toMatch(old)
      for (const [k, v] of Object.entries(t.shape)) expect(String((v as { description?: string }).description ?? ''), `${t.name}.${k}`).not.toMatch(old)
    }
  })
})

describe.each(datasets)('tools on $label', (ds) => {
  const ctx = ctxFor(ds)

  it('search: the exact name comes first (also alias and letter case)', () => {
    for (const q of ['MButton', 'mbutton', '<MButton>', 'm-button', 'MDialog']) {
      const first = /1\. \*\*(\w+)\*\*/.exec(call(search, { query: q }, ctx).text)?.[1]
      expect(first, q).toBe(q === 'MDialog' ? 'MDialog' : 'MButton')
    }
  })

  it('search: synonyms and typos', () => {
    const dialog = call(search, { query: 'popup window', kind: 'component' }, ctx).text
    expect(dialog).toMatch(/MDialog|MConfirmDialog/)
    const typo = call(search, { query: 'buton', kind: 'component' }, ctx).text
    expect(typo).toContain('MButton')
  })

  it('search: kind filter and data (structuredContent)', () => {
    const r = call(search, { query: 'color', kind: 'guideline' }, ctx)
    expect(r.isError).toBe(false)
    expect(r.data.items.length).toBeGreaterThan(0)
    expect(r.data.items.every((x: { kind: string }) => x.kind === 'guideline')).toBe(true)
  })

  it('get_component: card, sections, API data and a missing component with a hint', () => {
    const full = call(getComponent, { name: 'MButton' }, ctx)
    expect(full.isError).toBe(false)
    expect(full.text).toContain('variant')
    expect(full.data.api.props.some((p: { name: string }) => p.name === 'variant')).toBe(true)
    const props = call(getComponent, { name: 'MButton', sections: ['props'] }, ctx)
    expect(props.text).toContain('### Props')
    expect(props.text).not.toContain('## Pitfalls')
    const miss = call(getComponent, { name: 'MButon' }, ctx)
    expect(miss.isError).toBe(true)
    expect(miss.text).toContain('MButton')
  })

  it('get_setup: overview, vue and nuxt, topics and a topic error', () => {
    const overview = call(getSetup, {}, ctx).text
    expect(overview).toContain('target: "vue"')
    expect(overview).toContain('target: "nuxt"')
    const nuxt = call(getSetup, { target: 'nuxt' }, ctx).text
    expect(nuxt).toContain('@m3ui-vue/nuxt')
    expect(nuxt).toContain('@import')
    expect(nuxt).toMatch(/useM3Theme/)
    const vue = call(getSetup, { target: 'vue' }, ctx).text
    expect(vue).toContain('createM3UI')
    expect(vue).toContain('palettes-contrast')
    expect(call(getSetup, { target: 'vue', topic: 'fonts' }, ctx).text).toContain('material-symbols')
    expect(call(getSetup, { target: 'vue', topic: 'nope' }, ctx).isError).toBe(true)
    const opt = call(getSetup, { target: 'nuxt', topic: 'cookies' }, ctx)
    expect(opt.isError).toBe(false)
    expect(call(getSetup, { target: 'nuxt', topic: 'zzzz-missing' }, ctx).isError).toBe(true)
  })

  it('get_locale_keys: prefix, component, query', () => {
    const all = call(getLocaleKeys, {}, ctx)
    expect(all.text.split('\n').filter((l) => l.startsWith('| `')).length).toBeGreaterThan(5)
    expect(call(getLocaleKeys, { prefix: 'search' }, ctx).text).toContain('`search`')
    expect(call(getLocaleKeys, { component: 'MSelect' }, ctx).isError).toBe(false)
    expect(call(getLocaleKeys, { prefix: 'zzz-none' }, ctx).text).toContain('No keys match')
  })

  it('list_guidelines and get_guideline: id and words', () => {
    expect(call(listGuidelines, {}, ctx).text).toContain('color')
    expect(call(getGuideline, { topic: 'color' }, ctx).isError).toBe(false)
    expect(call(getGuideline, { topic: 'colors' }, ctx).text.length).toBeGreaterThan(50)
  })

  it('check_template: valid code gives no errors', () => {
    const r = call(checkTemplate, { code: '<MButton variant="filled" @click="save">Save</MButton>' }, ctx)
    expect(r.data.valid).toBe(true)
  })
})

describe('check_template on fixtures', () => {
  const ctx = ctxFor(datasets[0]!)
  const run = (code: string, extra: Record<string, unknown> = {}) => call(checkTemplate, { code, ...extra }, ctx).data as {
    valid: boolean
    mode: string
    components: string[]
    entriesNeeded: string[]
    issues: { severity: string, code: string, line: number, message: string, suggestion: string | null }[]
  }
  const codes = (code: string, extra: Record<string, unknown> = {}) => run(code, extra).issues.map(i => `${i.severity}:${i.code}`)

  it('knows kebab-case and letter case in tags', () => {
    expect(run('<m-button>x</m-button>').components).toEqual(['MButton'])
  })

  it('reports an unknown component with a hint', () => {
    const r = run('<MButon>x</MButon>')
    expect(r.issues[0]).toMatchObject({ severity: 'error', code: 'unknown-component' })
    expect(r.issues[0]!.suggestion).toContain('MButton')
  })

  it('does not report an M* component imported from another package or file', () => {
    const sfc = (imp: string) => `<script setup lang="ts">\n${imp}\n</script>\n<template><MTitleBar title="Notes" /></template>`
    expect(codes(sfc(`import { MTitleBar } from '@m3ui-vue/electron'`))).toEqual([])
    expect(codes(sfc(`import MTitleBar from './MTitleBar.vue'`))).toEqual([])
    expect(codes(sfc(`import { MTitleBar } from '@m3ui-vue/m3ui-vue'`))).toContain('error:unknown-component')
  })

  it('reports a value outside the union (static and from a literal)', () => {
    expect(codes('<MButton variant="solid">x</MButton>')).toContain('error:bad-value')
    expect(codes(`<MButton :variant="'solid'">x</MButton>`)).toContain('error:bad-value')
    expect(codes(`<MButton :variant="v">x</MButton>`)).not.toContain('error:bad-value')
    expect(codes('<MButton size="md">x</MButton>')).toEqual([])
  })

  it('reports an unknown prop, but not data-/aria-/class', () => {
    expect(codes('<MButton foo="1">x</MButton>')).toContain('warning:unknown-prop')
    expect(codes('<MButton class="a" data-x="1" aria-label="Save" id="b">x</MButton>')).toEqual([])
    expect(codes('<MButton v-bind="obj">x</MButton>')).toEqual([])
  })

  it('reports an unknown event, and a native event only as info', () => {
    expect(codes('<MTextField v-model="a" label="x" @nope="f" />')).toContain('warning:unknown-event')
    expect(codes('<MButton @click="f">x</MButton>')).toEqual(['info:native-event'])
    expect(codes('<MTextField v-model="a" label="x" @debounced="f" @update:model-value="g" />')).toEqual([])
  })

  it('checks v-model and required props (including ones clashing with GLOBAL_ATTRS such as title)', () => {
    expect(codes('<MTextField v-model="a" label="x" />')).toEqual([])
    expect(codes('<MTextField label="x" />')).toContain('error:missing-required')
    expect(codes('<MConfirmDialog v-model="open" title="Delete" message="Are you sure?" />')).toEqual([])
    expect(codes('<MConfirmDialog v-model="open" :title="msg" message="Are you sure?" />')).toEqual([])
    expect(codes('<MConfirmDialog v-model="open" message="Are you sure?" />')).toContain('error:missing-required')
    expect(codes('<MButton v-model="a">x</MButton>')).toContain('error:bad-model')
    expect(codes('<MTextField v-model:foo="a" label="x" />')).toContain('error:bad-model')
  })

  it('checks slots', () => {
    expect(codes('<MTextField v-model="a" label="x"><template #trailing>i</template></MTextField>')).toEqual([])
    expect(codes('<MTextField v-model="a" label="x"><template #nope>i</template></MTextField>')).toContain('warning:unknown-slot')
  })

  it('in vue mode requires a named import, rejects a default one and a useM3* alias', () => {
    const missing = codes(`<script setup lang="ts">\nimport { MCard } from '@m3ui-vue/m3ui-vue'\n</script>\n<template><MButton>x</MButton></template>`)
    expect(missing).toContain('error:missing-import')
    const defImp = codes(`<script setup lang="ts">\nimport MButton from '@m3ui-vue/m3ui-vue'\n</script>\n<template><MButton>x</MButton></template>`)
    expect(defImp).toContain('error:invalid-default-import')
    const nuxtAlias = run(`<script setup lang="ts">\nconst t = useM3Theme()\n</script>\n<template><MButton>x</MButton></template>`, { target: 'vue' })
    expect(nuxtAlias.issues.map(i => i.code)).toContain('vue-nuxt-composable')
    expect(nuxtAlias.issues.find(i => i.code === 'vue-nuxt-composable')?.suggestion).toContain('useTheme')
    const wrong = run(`<script setup lang="ts">\nimport { MChart } from '@m3ui-vue/m3ui-vue'\n</script>\n<template><MChart /></template>`)
    expect(wrong.issues.map(i => i.code)).toContain('wrong-entry')
    expect(wrong.issues.find(i => i.code === 'wrong-entry')?.suggestion).toContain('@m3ui-vue/m3ui-vue/chart')
    const ok = codes(`<script setup lang="ts">\nimport { MButton } from '@m3ui-vue/m3ui-vue'\n</script>\n<template><MButton>x</MButton></template>`)
    expect(ok).toEqual([])
  })

  it('in auto mode detects vue for snippets without Nuxt and nuxt by useM3* or <!-- nuxt -->', () => {
    expect(run('<MButton>x</MButton>').mode).toBe('vue')
    expect(run('<!-- nuxt -->\n<template><MButton>x</MButton></template>').mode).toBe('nuxt')
    expect(run(`<script setup lang="ts">\nconst t = useM3Theme()\n</script>\n<template><MButton>x</MButton></template>`).mode).toBe('nuxt')
  })

  it('in nuxt mode imports are not required, and composable names have the useM3 prefix', () => {
    const nuxt = codes(`<script setup lang="ts">\nconst t = useTheme()\n</script>\n<template><MButton>x</MButton></template>`, { target: 'nuxt' })
    expect(nuxt).toContain('warning:nuxt-composable-name')
    expect(nuxt).not.toContain('error:missing-import')
    expect(codes(`<script setup lang="ts">\nconst t = useM3Theme()\n</script>\n<template><MButton>x</MButton></template>`, { target: 'nuxt' })).toEqual([])
  })

  it('gives line numbers in an SFC file', () => {
    const r = run(`<script setup lang="ts">\nconst a = 1\n</script>\n\n<template>\n  <div>\n    <MButton variant="solid">x</MButton>\n  </div>\n</template>`, { target: 'nuxt' })
    expect(r.issues[0]!.line).toBe(7)
  })

  it('reports a template syntax error', () => {
    expect(codes('<template><MButton></template>')).toContain('error:syntax')
  })

  it('warns about content in a component without a default slot', () => {
    expect(codes('<MTextField v-model="a" label="x">text</MTextField>')).toContain('warning:no-default-slot')
    expect(codes('<MIconButton>text</MIconButton>')).toContain('warning:no-slots')
  })

  it('warns about an optional entry point (MChart)', () => {
    expect(run('<MChart />').entriesNeeded).toEqual(['@m3ui-vue/m3ui-vue/chart'])
  })
})

describe('spec kind (Material Web)', () => {
  const dir = tempData((d) => {
    const index = readJson<{ documents: SearchDocument[] }>(d, 'search-index.json')
    index.documents.push({
      id: 'spec:material-web-button',
      kind: 'spec',
      name: 'material-web-button',
      title: 'Buttons: md-filled-button and md-gb-button',
      summary: 'Common buttons in five variants with a 48dp touch target.',
      category: null,
      entry: null,
      keywords: ['md-filled-button', 'filled push button'],
      text: 'md filled button touch target Material Web reference'
    })
    writeJson(d, 'search-index.json', index)
    const g = readJson<ListFile<GuidelineRecord>>(d, 'guidelines.json')
    g.items.push({
      id: 'material-web-button',
      kind: 'spec',
      group: 'material-web',
      title: 'Buttons: md-filled-button and md-gb-button',
      summary: 'Common buttons in five variants with a 48dp touch target.',
      mdElements: ['md-filled-button', 'md-gb-button'],
      mdStatus: 'stable',
      m3ui: ['MButton'],
      keywords: ['md-filled-button'],
      principles: [],
      sections: { summary: 'Common buttons in five variants with a 48dp touch target.' },
      sources: [{ ref: 'material-web@875a8b6:docs/components/button.md:65-260' }]
    })
    writeJson(d, 'guidelines.json', g)
  })
  const ctx = createContext({ dataDir: dir })

  it('search finds spec cards and filters by kind=spec', () => {
    const r = call(search, { query: 'md-filled-button', kind: 'spec' }, ctx)
    expect(r.data.items[0]).toMatchObject({ kind: 'spec', name: 'material-web-button' })
    expect(r.data.items[0].next).toEqual({ tool: 'get_guideline', args: { topic: 'material-web-button' } })
  })

  it('get_guideline reads a spec card and notes that it is not the M3UI API', () => {
    const r = call(getGuideline, { topic: 'material-web-button' }, ctx)
    expect(r.isError).toBe(false)
    expect(r.text).toContain('NOT the M3UI API')
    expect(r.text).toContain('md-gb-button')
    expect(r.text).toContain('MButton')
    expect(call(getGuideline, { topic: 'md-filled-button' }, ctx).text).toContain('material-web-button')
  })

  it('list_guidelines shows the material-web group and filters', () => {
    expect(call(listGuidelines, { group: 'material-web' }, ctx).text).toContain('material-web-button')
    expect(call(listGuidelines, { group: 'foundations' }, ctx).text).not.toContain('material-web-button')
  })
})

describe('tool errors', () => {
  const ctx = createContext()
  it('an unexpected exception is internal_error with a stderr entry, missing data is cache_missing', () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {})
    const broken = defineTool({ name: 'broken', title: 'Broken', description: 'Test.', shape: {}, handler() { throw new Error('boom') } })
    const r = call(broken, {}, ctx)
    expect(r).toMatchObject({ isError: true, code: 'internal_error', data: undefined })
    expect(r.text).toContain('boom')
    expect(logged).toHaveBeenCalled()
    logged.mockRestore()
    const missing = defineTool({ name: 'missing', title: 'Missing', description: 'Test.', shape: {}, handler() { throw new DataError('x.json', 'no data') } })
    expect(call(missing, {}, ctx).code).toBe('cache_missing')
  })
})
