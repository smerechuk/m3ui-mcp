import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { z } from 'zod'
import { createContext, SERVER_VERSION } from '../../src/create-server.ts'
import { findComponent, findValue } from '../../src/tool.ts'
import { fitParts, jsonList } from '../../src/format.ts'
import type { AnyTool } from '../../src/tools/index.ts'
import { allTools } from '../../src/tools/index.ts'
import getDemoSource from '../../src/tools/get-demo-source.ts'
import getComponent from '../../src/tools/get-component.ts'
import getComposable from '../../src/tools/get-composable.ts'
import findToken from '../../src/tools/find-token.ts'
import getGuideline from '../../src/tools/get-guideline.ts'
import getLocaleKeys from '../../src/tools/get-locale-keys.ts'
import getTokens from '../../src/tools/get-tokens.ts'
import listComponents from '../../src/tools/list-components.ts'
import listComposables from '../../src/tools/list-composables.ts'
import { getRecipe } from '../../src/tools/recipes.ts'
import getType from '../../src/tools/get-type.ts'
import search from '../../src/tools/search.ts'
import checkTemplate from '../../src/tools/check-template.ts'
import { getApi, getSetup as getSetupPublic } from '../../src/tools/public.ts'
import { call, readJson, tempData, writeJson } from './helpers.ts'
import type { ComponentRecord, ListFile } from '../../src/types.ts'

describe('regresje check_template na pełnych danych', () => {
  const ctx = createContext()
  const check = (code: string) => JSON.parse(call(checkTemplate, { code, format: 'json' }, ctx).text).data

  it('błąd nie ginie za limitem przy wielu notatkach native-event (najpierw błędy, notatki zwinięte)', () => {
    const buttons = Array.from({ length: 80 }, (_, i) => `  <MButton variant="text" @click="go(${i})">A${i}</MButton>`).join('\n')
    const code = `<script setup lang="ts">
import { MButton } from '@m3ui-vue/m3ui-vue'
function go(n: number) { return n }
</script>
<template>
<div>
${buttons}
  <MButton size="small">X</MButton>
</div>
</template>`
    const md = call(checkTemplate, { code }, ctx).text
    expect(md).toContain('[bad-value]')
    expect(md).toContain('80× at L7:')
    expect(md.length).toBeLessThan(2000)
    const data = check(code)
    expect(data.issues[0].code).toBe('bad-value')
  })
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
    else {
      // usedBy is either present or named as omitted (a long declaration takes the whole page)
      const body = JSON.parse(result.text)
      expect(body.data.usedBy !== undefined || body.truncated?.omitted.includes('usedBy')).toBe(true)
    }
  })
  it('get_component Next zwraca całe pominięte sekcje', () => {
    const parsed = invokeNext(getComponent, { name: 'MDataTable', format: 'json', maxChars: 3000 })
    expect(parsed.truncated.omitted.length).toBeGreaterThan(0)
  })
  it('klucze M3Locale (get_setup locale-keys) stronicują przez offset i zwracają poprawne Next zgodne ze schematem', () => {
    const first = call(getLocaleKeys, { format: 'json', maxChars: 30000 }, ctx)
    expect(first.isError).toBe(false)
    const p1 = JSON.parse(first.text)
    expect(p1.truncated?.next?.tool).toBe('get_setup')
    expect(p1.truncated.next.args.topic).toBe('locale-keys')
    const schema = z.object(getSetupPublic.shape).strict()
    expect(() => schema.parse(p1.truncated.next.args)).not.toThrow()
    const second = call(getSetupPublic, p1.truncated.next.args, ctx)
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
  it('get_guideline nie przyjmuje już parametru lang (warstwa polska usunięta)', () => {
    const r = call(getGuideline, { topic: 'color', maxChars: 1000 }, ctx)
    expect(r.isError).toBe(false)
    expect(r.text).not.toContain('"lang"')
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

describe('get_component: pułapki w domyślnym wyniku', () => {
  const ctx = createContext()

  it('domyślnie pokazuje Pitfalls zaraz po API i podsumowaniu, a resztę wskazuje w Next', () => {
    const md = call(getComponent, { name: 'MButton' }, ctx).text
    expect(md).toContain('## Pitfalls')
    expect(md.indexOf('## Summary')).toBeLessThan(md.indexOf('## Pitfalls'))
    expect(md.length).toBeLessThanOrEqual(6000)
    // Next wskazuje dokładnie te sekcje, których nie pokazano
    const next = /Next: get_api\(\{"name":"MButton","sections":(\[[^\]]*\])/.exec(md)
    expect(next).not.toBeNull()
    for (const key of JSON.parse(next![1]!) as string[]) expect(md).not.toContain(`\n## ${key[0]!.toUpperCase()}${key.slice(1)}\n`)
  })

  it('jawne sections zachowują kolejność karty', () => {
    const md = call(getComponent, { name: 'MButton', sections: ['pitfalls', 'usage'], maxChars: 30000 }, ctx).text
    expect(md.indexOf('## Usage')).toBeLessThan(md.indexOf('## Pitfalls'))
  })
})

describe('get_composable: pułapki w domyślnym wyniku', () => {
  it('useScrollReveal domyślnie pokazuje Pitfalls przed Usage', () => {
    const md = call(getComposable, { name: 'useScrollReveal' }, createContext()).text
    expect(md).toContain('## Pitfalls')
    expect(md.indexOf('## Pitfalls')).toBeLessThan(md.indexOf('## Usage') === -1 ? Infinity : md.indexOf('## Usage'))
  })
})

describe('domyślny widok przepisów i wytycznych', () => {
  const ctx = createContext()

  it('fitParts z skip pomija za długą część i bierze krótsze po niej', () => {
    const p = (key: string, n: number) => ({ key, markdown: 'x'.repeat(n), json: null })
    const fit = fitParts([p('a', 50), p('b', 500), p('c', 30)], 100, (x) => x.markdown.length, { skip: true })
    expect(fit.included.map((x) => x.key)).toEqual(['a', 'c'])
    expect(fit.omitted).toEqual(['b'])
    expect(fitParts([p('a', 50), p('b', 500), p('c', 30)], 100, (x) => x.markdown.length).omitted).toEqual(['b', 'c'])
  })

  it('przepis pokazuje kod przed listą komponentów, a wytyczna sekcję In M3UI', () => {
    const recipe = call(getRecipe, { id: 'dashboard-stat-card' }, ctx).text
    expect(recipe).toContain('## Code')
    expect(recipe.indexOf('## Code')).toBeLessThan(recipe.indexOf('## Components') === -1 ? Infinity : recipe.indexOf('## Components'))
    const guide = call(getGuideline, { topic: 'elevation' }, ctx).text
    expect(guide).toContain('## In M3UI')
  })
})

describe('typy-aliasy unii i typy wewnętrzne', () => {
  const ctx = createContext()
  const check = (code: string) => JSON.parse(call(checkTemplate, { code, format: 'json' }, ctx).text).data

  it('check_template sprawdza wartości propsa typowanego aliasem unii (także typu wewnętrznego)', () => {
    const scanner = check('<MQRScanner facing="front" />')
    expect(scanner.issues.find((i: { code: string }) => i.code === 'bad-value')?.message).toContain('user, environment')
    expect(check('<MQRScanner facing="environment" />').issues.some((i: { code: string }) => i.code === 'bad-value')).toBe(false)
  })

  it('get_type otwiera typ wewnętrzny użyty w propsie (CameraFacing, TimeUnit)', () => {
    for (const name of ['CameraFacing', 'TimeUnit']) {
      const md = call(getType, { name }, ctx).text
      expect(md).toContain(`type ${name} =`)
      expect(md).toContain('internal, not exported')
    }
  })
})

describe('aliasy unii rozpisane na kilka linii i mieszane z napisami', () => {
  const ctx = createContext()
  const bad = (code: string) => JSON.parse(call(checkTemplate, { code, format: 'json' }, ctx).text).data.issues.filter((i: { code: string }) => i.code === 'bad-value')

  it('sprawdza MText variant (alias wielolinijkowy) i MNavigationSuite layout ("auto" | alias)', () => {
    expect(bad('<MText variant="huge">x</MText>')[0]?.message).toContain('title-large')
    expect(bad('<MText variant="title-large">x</MText>')).toEqual([])
    expect(bad('<MNavigationSuite layout="x" />')[0]?.message).toContain('auto, bar')
    expect(bad('<MNavigationSuite layout="rail" />')).toEqual([])
  })
})

describe('tabela propsów rozpisuje wartości aliasu unii', () => {
  it('MQRScanner facing pokazuje CameraFacing wraz z wartościami', () => {
    const md = call(getComponent, { name: 'MQRScanner', sections: ['props'], maxChars: 30000 }, createContext()).text
    expect(md).toMatch(/`CameraFacing`: `'user' \\| 'environment'`/)
  })
})

describe('JSON propsów z wartościami aliasu', () => {
  it('MQRScanner facing ma values w formacie JSON', () => {
    const data = JSON.parse(call(getComponent, { name: 'MQRScanner', sections: ['props'], format: 'json', maxChars: 30000 }, createContext()).text).data
    expect(data.api.props.find((p: { name: string }) => p.name === 'facing').values).toEqual(['user', 'environment'])
  })
})

describe('regresje find_token', () => {
  const ctx = createContext()
  const first = (intent: string) => JSON.parse(call(findToken, { intent, format: 'json', limit: 3 }, ctx).text).data.results.map((r: { token: string }) => r.token)

  it('własne słowa zapytania wygrywają ze słowami słownika (tło strony to surface)', () => {
    expect(first('page background')[0]).toBe('surface')
    expect(first('supporting text')[0]).toBe('on-surface-variant')
    expect(first('divider line')[0]).toBe('outline-variant')
  })

  it('starsze role (background, surface-variant) nie wyprzedzają następców', () => {
    for (const intent of ['page background', 'selected chip background', 'snackbar background']) {
      expect(first(intent)).not.toContain('background')
      expect(first(intent)).not.toContain('surface-variant')
    }
  })

  it('tokeny z nowymi opisami użycia są znajdowane', () => {
    expect(first('snackbar action')[0]).toBe('inverse-primary')
    expect(first('success color')[0]).toMatch(/^success/)
    expect(first('quick animation')[0]).toMatch(/^short-/)
  })

  it('przy zaokrągleniach podpowiada rounded-full (nie ma go w skali motywu)', () => {
    expect(call(findToken, { intent: 'button corner rounding' }, ctx).text).toContain('`rounded-full`')
    expect(JSON.parse(call(findToken, { intent: 'button corner radius', format: 'json' }, ctx).text).data.note).toContain('rounded-full')
    expect(call(findToken, { intent: 'page background' }, ctx).text).not.toContain('rounded-full')
  })
})

describe('regresje typów exposed', () => {
  const exposed = (name: string) => JSON.parse(call(getComponent, { name, sections: ['exposed'], format: 'json', maxChars: 30000 }, createContext()).text).data.api.exposed as { name: string; type: string }[]
  const typeOf = (name: string, member: string) => exposed(name).find((x) => x.name === member)?.type

  it('bez zbędnego „| undefined” przy parametrach opcjonalnych i wyniku void', () => {
    expect(typeOf('MTextField', 'focus')).toBe('(options?: FocusOptions) => void')
    expect(typeOf('MFlow', 'setViewport')).toBe('(v: Partial<FlowViewport>, opts?: { animate?: boolean; }) => void')
  })

  it('zwracane undefined zostaje (to część wyniku)', () => {
    expect(typeOf('MFlow', 'getNode')).toBe('(id: string) => FlowNode<any> | undefined')
  })

  it('ref do komponentu potomnego to InstanceType, nie rozwinięta instancja', () => {
    expect(typeOf('MPdfSigner', 'viewer')).toBe('InstanceType<typeof MPdfViewer> | undefined')
  })
})

describe('regresje pomocników MFormRenderer', () => {
  const ctx = createContext()
  const json = (name: string) => JSON.parse(call(getComposable, { name, format: 'json', maxChars: 40000 }, ctx).text).data

  it('podpis i opis z deklaracji w .vue, gdy api.json ma puste', () => {
    const v = json('emptyValue')
    expect(v.signature).toBe('emptyValue(f: FormFieldSchema): unknown')
    expect(v.kind).toBe('function')
    expect(v.description).toMatch(/before anything is typed/)
  })

  it('opisane na karcie fieldVisible, nie createFilter', () => {
    for (const name of ['fieldVisible', 'isValueField', 'emptyValue', 'normalizeOptions']) expect(json(name).coveredBy).toBe('fieldVisible')
    expect(call(getComposable, { name: 'createFilter', maxChars: 40000 }, ctx).text).not.toMatch(/fieldMissing/)
  })
})

describe('regresje search (synonimy)', () => {
  const ctx = createContext()
  const top = (query: string, n = 3) => JSON.parse(call(search, { query, format: 'json', limit: n }, ctx).text).data.results.map((r: { name: string }) => r.name)

  it('fraza „dropdown list” prowadzi do MSelect', () => {
    expect(top('dropdown list', 2)).toContain('MSelect')
  })

  it('„hint” to także MTooltip, nie tylko autouzupełnianie', () => {
    expect(top('hint')).toContain('MTooltip')
  })

  it('formularz ze schematu JSON prowadzi do MFormRenderer', () => {
    expect(top('form from json schema')).toContain('MFormRenderer')
  })
})

describe('regresje podpowiadanych wywołań', () => {
  const ctx = createContext()
  const byName = new Map(allTools.map((t) => [t.name, t]))
  const suggested = (text: string) => [...text.matchAll(/\b([a-z_]+)\((\{[^()\n]*?\})\)/g)].filter((m) => byName.has(m[1]!)).map((m) => [m[1]!, JSON.parse(m[2]!)] as const)
  const works = (tool: string, args: Record<string, unknown>) => !call(byName.get(tool) as AnyTool, args, ctx).isError

  it('search: opcja modułu Nuxt prowadzi do get_setup z samą nazwą opcji', () => {
    const results = JSON.parse(call(search, { query: 'nuxt locale', format: 'json', limit: 20 }, ctx).text).data.results as { kind: string; next: { tool: string; args: Record<string, unknown> } }[]
    const options = results.filter((r) => r.kind === 'nuxt')
    expect(options.length).toBeGreaterThan(0)
    for (const r of options) expect(works(r.next.tool, r.next.args)).toBe(true)
  })

  it('karta wartości opisanej na innej karcie wskazuje demo tamtej karty', () => {
    for (const name of ['fireConfetti', 'fireReaction', 'launchFireworks']) {
      const calls = suggested(call(getComposable, { name, maxChars: 60000 }, ctx).text).filter(([t, a]) => t === 'get_api' && (a.sections as string[] | undefined)?.includes('demo-source'))
      expect(calls.length).toBeGreaterThan(0)
      for (const [tool, args] of calls) expect(works(tool, args)).toBe(true)
    }
  })
})

describe('regresje stronicowania', () => {
  const ctx = createContext()

  it('JSON przy domyślnym limicie: zamiast błędu pomija długie pola i je nazywa', () => {
    const res = call(getComponent, { name: 'MDatePicker', format: 'json' }, ctx)
    expect(res.isError).toBeFalsy()
    const body = JSON.parse(res.text)
    expect(body.data.omittedFields).toContain('sources')
    expect(res.text.length).toBeLessThanOrEqual(6000)
  })

  it('podpowiedź „cała sekcja” daje limit, przy którym sekcja się mieści (bez zapętlenia)', () => {
    const first = call(getComponent, { name: 'MButton', sections: ['demo'], maxChars: 1000 }, ctx).text
    const m = first.match(/for all of it call get_api\((\{.*?\})\)/)
    expect(m).not.toBeNull()
    const again = call(getComponent, JSON.parse(m![1]!), ctx).text
    expect(again).not.toMatch(/was cut/)
  })

  it('linia „Used by example apps” w Demo tylko raz', () => {
    const md = call(getComponent, { name: 'MButton', sections: ['demo'], maxChars: 20000 }, ctx).text
    expect(md.match(/Used by example apps/g)).toHaveLength(1)
  })
})

describe('regresje kontynuacji list i typów', () => {
  const ctx = createContext()

  it('list_composables: Next po zawężeniu nie wskazuje samego siebie', () => {
    const first = JSON.parse(call(listComposables, { format: 'json' }, ctx).text)
    const next = first.truncated.next
    expect(next.args).toMatchObject({ entry: 'main', kind: 'composable' })
    const second = JSON.parse(call(listComposables, next.args, ctx).text)
    if (second.truncated) expect(second.truncated.next?.args).not.toEqual(next.args)
  })

  it('get_type: długa deklaracja w JSON przy domyślnym limicie to początek źródła, nie błąd', () => {
    const res = call(getType, { name: 'M3Locale', format: 'json' }, ctx)
    expect(res.isError).toBeFalsy()
    const body = JSON.parse(res.text)
    expect(body.data.sourceChars.shown).toBeLessThan(body.data.sourceChars.total)
    expect(body.truncated.next.args.maxChars).toBe(30000)
    expect(call(getType, body.truncated.next.args, ctx).isError).toBeFalsy()
  })
})

describe('regresje rozpoznawania nazw', () => {
  const ctx = createContext()

  it('przyrostki wywołania, tablicy i argumentów typu nie są częścią nazwy', () => {
    expect(call(getComposable, { name: 'useToast()' }, ctx).isError).toBeFalsy()
    expect(call(getType, { name: 'M3Locale[]', maxChars: 30000 }, ctx).isError).toBeFalsy()
    expect(call(getType, { name: 'FlowNode<T>' }, ctx).text).toMatch(/^# FlowNode/)
    expect(call(getComponent, { name: '<MButton>' }, ctx).text).toMatch(/^# MButton/)
  })

  it('dyrektywa pytana jako komponent wskazuje get_api z nazwą dyrektywy', () => {
    const res = call(getComponent, { name: 'v-ripple' }, ctx)
    expect(res.isError).toBe(true)
    expect(res.text).toContain('get_api({"name":"vRipple"})')
  })

  it('get_api rozpoznaje rodzaj po nazwie: komponent, composable, dyrektywa, typ', () => {
    expect(call(getApi, { name: 'button' }, ctx).text).toMatch(/^# MButton/)
    expect(call(getApi, { name: 'useM3Toast' }, ctx).text).toMatch(/useToast/)
    expect(call(getApi, { name: 'v-ripple' }, ctx).text).toMatch(/vRipple/)
    expect(call(getApi, { name: 'SelectOption' }, ctx).text).toMatch(/^# SelectOption/)
    expect(call(getApi, { name: 'ButtonVariant' }, ctx).text).toContain('get_api({"name":"MButton","sections":["props"]})')
    const miss = call(getApi, { name: 'MNieMaTakiego' }, ctx)
    expect(miss.isError).toBe(true)
    expect(miss.text).toContain('search(')
  })

  it('znacznik material-web podpowiada odpowiednik M3UI', () => {
    expect(call(getComponent, { name: 'md-filled-button' }, ctx).text).toMatch(/Did you mean: MButton/)
  })

  it('get_type: nazwa w stylu ButtonVariant wskazuje prop z typem wpisanym wprost', () => {
    expect(call(getType, { name: 'ButtonVariant' }, ctx).text).toContain('get_api({"name":"MButton","sections":["props"]})')
  })

  it('search: pusta kwerenda bez przypadkowych podpowiedzi', () => {
    expect(call(search, { query: '' }, ctx).text).not.toContain('Did you mean')
  })
})

describe('małe limity i dopasowanie przepisu', () => {
  const ctx = createContext()

  it('wytyczna i przepis przy maxChars 1000 mają treść, nie sam nagłówek', () => {
    const guideline = call(getGuideline, { topic: 'motion', maxChars: 1000 }, ctx)
    expect(guideline.isError).toBeFalsy()
    expect(guideline.text.length).toBeLessThanOrEqual(1000)
    // Nagłówek ma dwie linie; przed stopką ma być jeszcze opis lub sekcja
    expect(guideline.text.split('\n---\n')[0]!.split('\n').slice(2).join('').trim().length).toBeGreaterThan(200)
    const recipe = call(getRecipe, { id: 'form-validation', maxChars: 1000 }, ctx)
    expect(recipe.isError).toBeFalsy()
    expect(recipe.text.length).toBeLessThanOrEqual(1000)
    expect(recipe.text).toMatch(/\n## /)
  })

  it('przepis znaleziony wyszukiwaniem mówi, że to najbliższe dopasowanie', () => {
    const md = call(getRecipe, { id: 'login' }, ctx)
    expect(md.text).toContain('No recipe with id "login"')
    const json = JSON.parse(call(getRecipe, { id: 'login', format: 'json' }, ctx).text)
    expect(json.data?.note ?? json.note).toContain('closest match')
    expect(call(getRecipe, { id: 'form-validation' }, ctx).text).not.toContain('closest match')
  })
})

describe('nazwy z przedrostkiem biblioteki i powtórzenia w „nie znaleziono”', () => {
  const ctx = createContext()

  it('M3Button i m3-button prowadzą do MButton', () => {
    expect(findComponent(ctx.store, 'M3Button')?.name).toBe('MButton')
    expect(findComponent(ctx.store, 'm3-button')?.name).toBe('MButton')
  })

  it('dyrektywa pytana jako komponent: bez „Did you mean” powtarzającego wskazówkę', () => {
    const text = call(getComponent, { name: 'ripple' }, ctx).text
    expect(text).toContain('get_api({"name":"vRipple"})')
    expect(text).not.toContain('Did you mean')
    const json = JSON.parse(call(getComponent, { name: 'ripple', format: 'json' }, ctx).text)
    expect(json.error.suggestions).toEqual(['vRipple'])
  })
})

describe('wyszukiwanie: słowo „lista” nie przeważa nad frazą', () => {
  const ctx = createContext()
  const first = (query: string) => ctx.engine.search(query, { limit: 1 })[0]?.name

  it('fraza z synonimów liczy się w całości, a rozwinięcia bez sumowania', () => {
    expect(first('dropdown select')).toBe('MSelect')
    expect(first('drag and drop list')).toBe('MDragDropList')
  })

  it('„rows” nie są synonimem listy', () => {
    expect(['filterRows', 'createFilter']).toContain(first('filter rows'))
  })
})
