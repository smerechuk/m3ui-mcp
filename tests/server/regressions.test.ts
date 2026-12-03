import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { z } from 'zod'
import { createContext, SERVER_VERSION } from '../../src/create-server.ts'
import { findComponent, findValue } from '../../src/tool.ts'
import { jsonList } from '../../src/format.ts'
import type { AnyTool } from '../../src/tools/index.ts'
import { allTools } from '../../src/tools/index.ts'
import getDemoSource from '../../src/tools/get-demo-source.ts'
import getComponent from '../../src/tools/get-component.ts'
import getGuideline from '../../src/tools/get-guideline.ts'
import getLocaleKeys from '../../src/tools/get-locale-keys.ts'
import getTokens from '../../src/tools/get-tokens.ts'
import listComponents from '../../src/tools/list-components.ts'
import { getRecipe } from '../../src/tools/recipes.ts'
import getType from '../../src/tools/get-type.ts'
import search from '../../src/tools/search.ts'
import checkTemplate from '../../src/tools/check-template.ts'
import { call, readJson, tempData, writeJson } from './helpers.ts'
import type { ComponentRecord, ListFile } from '../../src/types.ts'

describe('regresje check_template na pełnych danych', () => {
  const ctx = createContext()
  const check = (code: string) => JSON.parse(call(checkTemplate, { code, format: 'json' }, ctx).text).data

  it('wykrywa komponent importowany z obcego pakietu', () => {
    const data = check(`<script setup lang="ts">\nimport { MButton } from 'vue'\n</script>\n<template><MButton /></template>`)
    expect(data.valid).toBe(false)
    expect(data.issues.some((i: { code: string }) => i.code === 'wrong-entry')).toBe(true)
  })
  it('sprawdza API komponentu użytego pod aliasem', () => {
    const data = check(`<script setup lang="ts">\nimport { MButton as Button } from '@m3ui-vue/m3ui-vue'\n</script>\n<template><Button variant="solid" /></template>`)
    expect(data.components).toEqual(['MButton'])
    expect(data.issues.some((i: { code: string }) => i.code === 'bad-value')).toBe(true)
  })
  it('akceptuje dodatkowy model widoczny tylko jako update:*', () => {
    const data = check('<MPhoneInput v-model="phone" v-model:valid="valid" label="Phone" />')
    expect(data.valid).toBe(true)
    expect(data.issues).toEqual([])
  })
  it('akceptuje udokumentowane dynamiczne sloty tabel, steppera i flow oraz globalne atrybuty HTML', () => {
    const table = check('<MDataTable :rows="rows" :columns="columns"><template #cell-name="{ row }">{{ row.name }}</template></MDataTable>')
    expect(table.issues.some((i: { code: string }) => i.code === 'unknown-slot')).toBe(false)
    const stepper = check('<MStepper :steps="steps"><template #step-0>Krok 1</template></MStepper>')
    expect(stepper.issues.some((i: { code: string }) => i.code === 'unknown-slot')).toBe(false)
    const flow = check(`<script setup lang="ts">\nimport { MFlow } from '@m3ui-vue/m3ui-vue/flow'\n</script>\n<template><MFlow :nodes="nodes" :edges="edges"><template #node-task="{ node }">{{ node.id }}</template><template #edge-wire="{ edge }">{{ edge.id }}</template></MFlow></template>`)
    expect(flow.issues.some((i: { code: string }) => i.code === 'unknown-slot')).toBe(false)
    const searchField = check('<MSearchField v-model="q" label="Szukaj" inputmode="search" enterkeyhint="search" />')
    expect(searchField.issues).toEqual([])
  })

  it('wykrywa <template id="app"> jako SFC i podaje dokładną linię composable w <script setup>', () => {
    const wrapped = check('<template id="app"><MButton variant="solid" /></template>')
    expect(wrapped.issues.some((i: { code: string }) => i.code === 'bad-value')).toBe(true)
    const structural = check('<template v-if="ok"><MButton variant="solid" /></template>')
    expect(structural.issues.some((i: { code: string }) => i.code === 'bad-value')).toBe(true)
    const scriptIssue = check(`<script setup lang="ts">\nconst x = 1\nconst t = useTheme()\n</script>\n<template><MButton /></template>`)
    const composable = scriptIssue.issues.find((i: { code: string }) => i.code === 'missing-import')
    expect(composable?.line).toBe(3)
  })
  it('nie zgłasza default importu zasobu ?raw jako importu komponentu', () => {
    const data = check(`<script setup lang="ts">\nimport palettesCss from '@m3ui-vue/m3ui-vue/palettes?raw'\n</script>\n<template><div /></template>`)
    expect(data.valid).toBe(true)
    expect(data.issues).toEqual([])
  })
})

describe('limity JSON i ich kolejne wywołania', () => {
  const ctx = createContext()
  const invokeNext = (tool: AnyTool, args: Record<string, unknown>) => {
    const first = call(tool, args, ctx)
    expect(first.isError, first.text).toBe(false)
    expect(first.text.length).toBeLessThanOrEqual(Number(args.maxChars))
    const parsed = JSON.parse(first.text)
    if (!parsed.truncated?.next) return parsed
    const next = parsed.truncated.next
    const nextTool = allTools.find(t => t.name === next.tool)
    expect(nextTool, next.tool).toBeDefined()
    const resumed = call(nextTool!, next.args, ctx)
    expect(resumed.isError, resumed.text).toBe(false)
    expect(resumed.text.length).toBeLessThanOrEqual(next.args.maxChars)
    expect(JSON.parse(resumed.text).truncated).toBeNull()
    return parsed
  }

  it('get_recipe nie dołącza kodu pominiętej sekcji w examples', () => {
    const parsed = invokeNext(getRecipe, { id: 'form-validation', format: 'json', maxChars: 4000 })
    expect(parsed.data.code).toBeUndefined()
    expect(parsed.data.examples).toBeUndefined()
    expect(parsed.truncated.omitted).toContain('code')
  })
  it('get_recipe przy zbyt małym limicie zwraca jawny too_large zamiast przekroczyć limit', () => {
    const result = call(getRecipe, { id: 'form-validation', format: 'json', maxChars: 2500 }, ctx)
    expect(result.text.length).toBeLessThanOrEqual(2500)
    if (result.isError) expect(JSON.parse(result.text).error.code).toBe('too_large')
  })
  it('get_type zachowuje limit lub zwraca jawny too_large', () => {
    const result = call(getType, { name: 'M3Locale', format: 'json', maxChars: 1000 }, ctx)
    expect(result.text.length).toBeLessThanOrEqual(1000)
    if (result.isError) expect(JSON.parse(result.text).error.code).toBe('too_large')
    else expect(JSON.parse(result.text).data.usedBy).toBeDefined()
  })
  it('get_component Next zwraca całe pominięte sekcje', () => {
    const parsed = invokeNext(getComponent, { name: 'MDataTable', format: 'json', maxChars: 3000 })
    expect(parsed.truncated.omitted.length).toBeGreaterThan(0)
  })
  it('get_locale_keys stronicuje przez offset i zwraca poprawne Next zgodne ze schematem', () => {
    const first = call(getLocaleKeys, { format: 'json', maxChars: 30000 }, ctx)
    expect(first.isError).toBe(false)
    const p1 = JSON.parse(first.text)
    expect(p1.truncated?.next?.tool).toBe('get_locale_keys')
    const schema = z.object(getLocaleKeys.shape).strict()
    expect(() => schema.parse(p1.truncated.next.args)).not.toThrow()
    const second = call(getLocaleKeys, p1.truncated.next.args, ctx)
    expect(second.isError).toBe(false)
    const p2 = JSON.parse(second.text)
    expect(p2.data.offset).toBe(p1.data.keys.length)
    expect(p2.data.keys[0].key).not.toBe(p1.data.keys[0].key)
  })
  it('get_type Next przy obcięciu używa pełnego limitu bez ucinania usedByLimit=1', () => {
    const parsed = invokeNext(getType, { name: 'TimelineEvent', format: 'json', maxChars: 1500 })
    expect(parsed.truncated?.omitted).toContain('usedBy')
    expect(parsed.truncated?.next?.args.maxChars).toBe(30000)
    expect(parsed.truncated?.next?.args.usedByLimit).toBeUndefined()
  })
  it('get_guideline zachowuje lang="pl" w stopce Next przy przycięciu Markdown', () => {
    const r = call(getGuideline, { topic: 'color', lang: 'pl', maxChars: 1000 }, ctx)
    expect(r.isError).toBe(false)
    expect(r.text).toContain('"lang":"pl"')
  })

  it('get_tokens w trybie JSON paginuje po offset i zachowuje format json', () => {
    const p1 = JSON.parse(call(getTokens, { group: 'color', format: 'json', maxChars: 2000 }, ctx).text)
    expect(p1.truncated).toBeTruthy()
    expect(p1.truncated.next.args.format).toBe('json')
    expect(p1.truncated.next.args.offset).toBeGreaterThan(0)
    const p2 = JSON.parse(call(getTokens, p1.truncated.next.args, ctx).text)
    expect(p2.data.tokens.length).toBeGreaterThan(0)
    expect(p2.data.tokens[0].name).not.toBe(p1.data.tokens[0].name)
  })

  it('list_components z category w JSON proponuje wyższy maxChars zamiast null', () => {
    const r = JSON.parse(call(listComponents, { category: 'inputs', format: 'json', maxChars: 1000 }, ctx).text)
    expect(r.truncated).toBeTruthy()
    expect(r.truncated.next?.args.maxChars).toBe(30000)
  })

  it('jsonList przy too_large zwraca truncated.next === null zamiast nieskończonej pętli', () => {
    const res = jsonList('test', {}, 'items', [{ long: 'x'.repeat(200) }], 100, (n) => ({ tool: 'test', args: { offset: n } }))
    expect(res.isError).toBe(true)
    const r = JSON.parse(res.content[0]!.text)
    expect(r.error?.code).toBe('too_large')
    expect(r.truncated?.next).toBeNull()
  })

  it('SERVER_VERSION odpowiada wersji z package.json', () => {
    const pkg = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../../package.json'), 'utf8'))
    expect(SERVER_VERSION).toBe(pkg.version)
  })
})

describe('regresje wyszukiwania', () => {
  const ctx = createContext()
  const ids = (query: string, kind?: string) =>
    JSON.parse(call(search, { query, ...(kind ? { kind } : {}), format: 'json', limit: 5 }, ctx).text).data.results.map((r: { id: string }) => r.id)

  it('md-* nie wywołuje synonimu markdown i nie podbija MMarkdown przed spec Material Web', () => {
    expect(ids('md-tabs')[0]).not.toBe('component:MMarkdown')
    expect(ids('md-gb-button-group')[0]).toBe('spec:material-web-button-group')
  })
  it('zapytanie wielowyrazowe z kind=icon podbija dokładną nazwę ikony', () => {
    expect(ids('home navigation icon', 'icon').slice(0, 3)).toContain('icon:home')
  })

  it('dopasowanie exact nie dostaje podwójnej premii z kroku aliasów', () => {
    const byTitle = ctx.engine.search('v-ripple', { limit: 3 })[0]!
    const byName = ctx.engine.search('vRipple', { limit: 3 })[0]!
    expect(byTitle.id).toBe('directive:vRipple')
    expect(byName.id).toBe('directive:vRipple')
    expect(byTitle.match).toBe('exact')
    expect(byName.match).toBe('exact')
    expect(byTitle.score).toBeLessThan(14000)
    const kebab = ctx.engine.search('m-button', { limit: 3 })[0]!
    expect(kebab.id).toBe('component:MButton')
    expect(kebab.match).toBe('alias')
  })
})

describe('ochrona katalogu dema', () => {
  const dirs: string[] = []
  afterAll(() => {
    for (const dir of dirs) fs.rmSync(dir, { recursive: true, force: true })
  })
  it.each(['path traversal', 'symlink'])('nie czyta plików poza cache przez %s', kind => {
    const dir = tempData(d => {
      const data = readJson<ListFile<ComponentRecord>>(d, 'components.json')
      data.items[0]!.demo = { page: kind === 'symlink' ? 'src/pages/outside.vue' : '../outside.txt', host: null, github: null, site: null, llmsMd: null }
      writeJson(d, 'components.json', data)
    })
    dirs.push(dir)
    const cache = fs.mkdtempSync(path.join(os.tmpdir(), 'm3ui-cache-'))
    dirs.push(cache)
    const docs = path.join(cache, 'm3ui-vue-docs')
    fs.mkdirSync(path.join(docs, 'src/pages'), { recursive: true })
    const outside = path.join(cache, 'outside.txt')
    fs.writeFileSync(outside, 'secret')
    if (kind === 'symlink') {
      try {
        fs.symlinkSync(outside, path.join(docs, 'src/pages/outside.vue'))
      } catch (error) {
        // Windows without Developer Mode or admin rights cannot create symlinks (EPERM): nothing to test there.
        if ((error as NodeJS.ErrnoException).code === 'EPERM') return
        throw error
      }
    }
    const result = call(getDemoSource, { component: 'MButton' }, createContext({ dataDir: dir, cacheDir: cache }))
    expect(result.isError).toBe(true)
    expect(result.text).not.toContain('secret')
  })
})

describe('normalizacja nazw w findComponent i findValue', () => {
  const ctx = createContext()

  it('rozpoznaje aliasy ze spacjami, myślnikami i prefiksem useM3', () => {
    expect(findComponent(ctx.store, 'confirm dialog')?.name).toBe('MConfirmDialog')
    expect(findComponent(ctx.store, 'm button')?.name).toBe('MButton')
    expect(findValue(ctx.store, 'v ripple')?.name).toBe('vRipple')
    expect(findValue(ctx.store, 'V-Ripple')?.name).toBe('vRipple')
    expect(findValue(ctx.store, 'use-theme')?.name).toBe('useTheme')
    expect(findValue(ctx.store, 'useM3Theme')?.name).toBe('useTheme')
    expect(findValue(ctx.store, 'flag emoji')?.name).toBe('flagEmoji')
  })
})
