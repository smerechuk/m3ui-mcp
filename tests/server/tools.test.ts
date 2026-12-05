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

describe('rejestr narzędzi', () => {
  it('ma wszystkie narzędzia ze specyfikacji, bez powtórzeń i z opisami', () => {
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

  it('opisy narzędzi nie odsyłają do usuniętych nazw (list_*, get_component, find_token…)', () => {
    const old = /\b(list_components|list_composables|list_guidelines|list_recipes|list_examples|get_component|get_composable|get_directive|get_type|get_tokens|find_token|get_demo_source|search_icons|get_locale_keys)\b/
    for (const t of allTools) {
      expect(t.description, t.name).not.toMatch(old)
      for (const [k, v] of Object.entries(t.shape)) expect(String((v as { description?: string }).description ?? ''), `${t.name}.${k}`).not.toMatch(old)
    }
  })
})

describe.each(datasets)('narzędzia na $label', (ds) => {
  const ctx = ctxFor(ds)

  it('search: nazwa dokładna na pierwszym miejscu (też alias i wielkość liter)', () => {
    for (const q of ['MButton', 'mbutton', '<MButton>', 'm-button', 'MDialog']) {
      const first = /1\. \*\*(\w+)\*\*/.exec(call(search, { query: q }, ctx).text)?.[1]
      expect(first, q).toBe(q === 'MDialog' ? 'MDialog' : 'MButton')
    }
  })

  it('search: synonimy polskie i literówki', () => {
    const dialog = call(search, { query: 'okno dialogowe', kind: 'component' }, ctx).text
    expect(dialog).toMatch(/MDialog|MConfirmDialog/)
    const typo = call(search, { query: 'buton', kind: 'component' }, ctx).text
    expect(typo).toContain('MButton')
  })

  it('search: filtr kind i dane (structuredContent)', () => {
    const r = call(search, { query: 'color', kind: 'guideline' }, ctx)
    expect(r.isError).toBe(false)
    expect(r.data.items.length).toBeGreaterThan(0)
    expect(r.data.items.every((x: { kind: string }) => x.kind === 'guideline')).toBe(true)
  })

  it('get_component: karta, sekcje, dane API i brak komponentu z podpowiedzią', () => {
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

  it('get_setup: overview, vue i nuxt, tematy i błąd tematu', () => {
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
    expect(call(getSetup, { target: 'nuxt', topic: 'zzzz-nie-ma' }, ctx).isError).toBe(true)
  })

  it('get_locale_keys: prefiks, komponent, zapytanie', () => {
    const all = call(getLocaleKeys, {}, ctx)
    expect(all.text.split('\n').filter((l) => l.startsWith('| `')).length).toBeGreaterThan(5)
    expect(call(getLocaleKeys, { prefix: 'search' }, ctx).text).toContain('`search`')
    expect(call(getLocaleKeys, { component: 'MSelect' }, ctx).isError).toBe(false)
    expect(call(getLocaleKeys, { prefix: 'zzz-brak' }, ctx).text).toContain('No keys match')
  })

  it('list_guidelines i get_guideline: id i słowa', () => {
    expect(call(listGuidelines, {}, ctx).text).toContain('color')
    expect(call(getGuideline, { topic: 'color' }, ctx).isError).toBe(false)
    expect(call(getGuideline, { topic: 'colors' }, ctx).text.length).toBeGreaterThan(50)
  })

  it('check_template: poprawny kod nie daje błędów', () => {
    const r = call(checkTemplate, { code: '<MButton variant="filled" @click="save">Zapisz</MButton>' }, ctx)
    expect(r.data.valid).toBe(true)
  })
})

describe('check_template na fixtures', () => {
  const ctx = ctxFor(datasets[0]!)
  const run = (code: string, extra: Record<string, unknown> = {}) => call(checkTemplate, { code, ...extra }, ctx).data as {
    valid: boolean
    mode: string
    components: string[]
    entriesNeeded: string[]
    issues: { severity: string, code: string, line: number, message: string, suggestion: string | null }[]
  }
  const codes = (code: string, extra: Record<string, unknown> = {}) => run(code, extra).issues.map(i => `${i.severity}:${i.code}`)

  it('zna kebab-case i wielkość liter w tagach', () => {
    expect(run('<m-button>x</m-button>').components).toEqual(['MButton'])
  })

  it('zgłasza nieznany komponent z podpowiedzią', () => {
    const r = run('<MButon>x</MButon>')
    expect(r.issues[0]).toMatchObject({ severity: 'error', code: 'unknown-component' })
    expect(r.issues[0]!.suggestion).toContain('MButton')
  })

  it('nie zgłasza komponentu M* zaimportowanego z innego pakietu lub pliku', () => {
    const sfc = (imp: string) => `<script setup lang="ts">\n${imp}\n</script>\n<template><MTitleBar title="Notatki" /></template>`
    expect(codes(sfc(`import { MTitleBar } from '@m3ui-vue/electron'`))).toEqual([])
    expect(codes(sfc(`import MTitleBar from './MTitleBar.vue'`))).toEqual([])
    expect(codes(sfc(`import { MTitleBar } from '@m3ui-vue/m3ui-vue'`))).toContain('error:unknown-component')
  })

  it('zgłasza wartość spoza unii (statyczną i z literału)', () => {
    expect(codes('<MButton variant="solid">x</MButton>')).toContain('error:bad-value')
    expect(codes(`<MButton :variant="'solid'">x</MButton>`)).toContain('error:bad-value')
    expect(codes(`<MButton :variant="v">x</MButton>`)).not.toContain('error:bad-value')
    expect(codes('<MButton size="md">x</MButton>')).toEqual([])
  })

  it('zgłasza nieznany prop, ale nie data-/aria-/class', () => {
    expect(codes('<MButton foo="1">x</MButton>')).toContain('warning:unknown-prop')
    expect(codes('<MButton class="a" data-x="1" aria-label="Zapisz" id="b">x</MButton>')).toEqual([])
    expect(codes('<MButton v-bind="obj">x</MButton>')).toEqual([])
  })

  it('zgłasza nieznane zdarzenie, a zdarzenie natywne tylko jako informację', () => {
    expect(codes('<MTextField v-model="a" label="x" @nope="f" />')).toContain('warning:unknown-event')
    expect(codes('<MButton @click="f">x</MButton>')).toEqual(['info:native-event'])
    expect(codes('<MTextField v-model="a" label="x" @debounced="f" @update:model-value="g" />')).toEqual([])
  })

  it('sprawdza v-model i wymagane propsy (w tym kolidujące z GLOBAL_ATTRS jak title)', () => {
    expect(codes('<MTextField v-model="a" label="x" />')).toEqual([])
    expect(codes('<MTextField label="x" />')).toContain('error:missing-required')
    expect(codes('<MConfirmDialog v-model="open" title="Usuń" message="Czy na pewno?" />')).toEqual([])
    expect(codes('<MConfirmDialog v-model="open" :title="msg" message="Czy na pewno?" />')).toEqual([])
    expect(codes('<MConfirmDialog v-model="open" message="Czy na pewno?" />')).toContain('error:missing-required')
    expect(codes('<MButton v-model="a">x</MButton>')).toContain('error:bad-model')
    expect(codes('<MTextField v-model:foo="a" label="x" />')).toContain('error:bad-model')
  })

  it('sprawdza sloty', () => {
    expect(codes('<MTextField v-model="a" label="x"><template #trailing>i</template></MTextField>')).toEqual([])
    expect(codes('<MTextField v-model="a" label="x"><template #nope>i</template></MTextField>')).toContain('warning:unknown-slot')
  })

  it('w trybie vue wymaga importu nazwanego, odrzuca domyślny i alias useM3*', () => {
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

  it('w trybie auto wykrywa vue dla fragmentów bez Nuxt oraz nuxt po useM3* lub <!-- nuxt -->', () => {
    expect(run('<MButton>x</MButton>').mode).toBe('vue')
    expect(run('<!-- nuxt -->\n<template><MButton>x</MButton></template>').mode).toBe('nuxt')
    expect(run(`<script setup lang="ts">\nconst t = useM3Theme()\n</script>\n<template><MButton>x</MButton></template>`).mode).toBe('nuxt')
  })

  it('w trybie nuxt importy nie są wymagane, a nazwy composables mają prefiks useM3', () => {
    const nuxt = codes(`<script setup lang="ts">\nconst t = useTheme()\n</script>\n<template><MButton>x</MButton></template>`, { target: 'nuxt' })
    expect(nuxt).toContain('warning:nuxt-composable-name')
    expect(nuxt).not.toContain('error:missing-import')
    expect(codes(`<script setup lang="ts">\nconst t = useM3Theme()\n</script>\n<template><MButton>x</MButton></template>`, { target: 'nuxt' })).toEqual([])
  })

  it('podaje numery wierszy w pliku SFC', () => {
    const r = run(`<script setup lang="ts">\nconst a = 1\n</script>\n\n<template>\n  <div>\n    <MButton variant="solid">x</MButton>\n  </div>\n</template>`, { target: 'nuxt' })
    expect(r.issues[0]!.line).toBe(7)
  })

  it('zgłasza błąd składni szablonu', () => {
    expect(codes('<template><MButton></template>')).toContain('error:syntax')
  })

  it('ostrzega o treści komponentu bez slotu domyślnego', () => {
    expect(codes('<MTextField v-model="a" label="x">tekst</MTextField>')).toContain('warning:no-default-slot')
    expect(codes('<MIconButton>tekst</MIconButton>')).toContain('warning:no-slots')
  })

  it('ostrzega o optional entry point (MChart)', () => {
    expect(run('<MChart />').entriesNeeded).toEqual(['@m3ui-vue/m3ui-vue/chart'])
  })
})

describe('rodzaj spec (Material Web)', () => {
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
      keywords: ['md-filled-button', 'przycisk wypełniony'],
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

  it('search znajduje karty spec i filtruje po kind=spec', () => {
    const r = call(search, { query: 'md-filled-button', kind: 'spec' }, ctx)
    expect(r.data.items[0]).toMatchObject({ kind: 'spec', name: 'material-web-button' })
    expect(r.data.items[0].next).toEqual({ tool: 'get_guideline', args: { topic: 'material-web-button' } })
  })

  it('get_guideline czyta kartę spec i zaznacza, że to nie API M3UI', () => {
    const r = call(getGuideline, { topic: 'material-web-button' }, ctx)
    expect(r.isError).toBe(false)
    expect(r.text).toContain('NOT the M3UI API')
    expect(r.text).toContain('md-gb-button')
    expect(r.text).toContain('MButton')
    expect(call(getGuideline, { topic: 'md-filled-button' }, ctx).text).toContain('material-web-button')
  })

  it('list_guidelines pokazuje grupę material-web i filtruje', () => {
    expect(call(listGuidelines, { group: 'material-web' }, ctx).text).toContain('material-web-button')
    expect(call(listGuidelines, { group: 'foundations' }, ctx).text).not.toContain('material-web-button')
  })
})

describe('błędy narzędzi', () => {
  const ctx = createContext()
  it('nieoczekiwany wyjątek to internal_error z wpisem na stderr, brak danych to cache_missing', () => {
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
