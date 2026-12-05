import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { z } from 'zod'
import { createContext, SERVER_VERSION } from '../../src/create-server.ts'
import { findComponent, findValue } from '../../src/tool.ts'
import { PAGE_CHARS, splitPages } from '../../src/format.ts'
import type { AnyTool } from '../../src/tools/index.ts'
import { allTools } from '../../src/tools/index.ts'
import getDemoSource from '../../src/tools/get-demo-source.ts'
import getComponent from '../../src/tools/get-component.ts'
import getComposable from '../../src/tools/get-composable.ts'
import findToken from '../../src/tools/find-token.ts'
import getGuideline from '../../src/tools/get-guideline.ts'
import getTokens from '../../src/tools/get-tokens.ts'
import { getRecipe } from '../../src/tools/recipes.ts'
import getType from '../../src/tools/get-type.ts'
import search from '../../src/tools/search.ts'
import checkTemplate from '../../src/tools/check-template.ts'
import { getApi, getRecipe as getRecipePublic, search as searchPublic, getSetup as getSetupPublic } from '../../src/tools/public.ts'
import { call, readJson, tempData, writeJson } from './helpers.ts'
import { namedPropValues } from '../../scripts/build-index.ts'
import type { ComponentRecord, ListFile } from '../../src/types.ts'

describe('check_template regressions on full data', () => {
  const ctx = createContext()
  const check = (code: string) => call(checkTemplate, { code }, ctx).data

  it('an error is not lost past the limit among many native-event notes (errors first, notes collapsed)', () => {
    const buttons = Array.from({ length: 80 }, (_, i) => `  <MText @click="go(${i})">A${i}</MText>`).join('\n')
    const code = `<script setup lang="ts">
import { MButton, MText } from '@m3ui-vue/m3ui-vue'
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
  it('detects a component imported from a foreign package', () => {
    const data = check(`<script setup lang="ts">\nimport { MButton } from 'vue'\n</script>\n<template><MButton /></template>`)
    expect(data.valid).toBe(false)
    expect(data.issues.some((i: { code: string }) => i.code === 'wrong-entry')).toBe(true)
  })
  it('checks the API of a component used under an alias', () => {
    const data = check(`<script setup lang="ts">\nimport { MButton as Button } from '@m3ui-vue/m3ui-vue'\n</script>\n<template><Button variant="solid" /></template>`)
    expect(data.components).toEqual(['MButton'])
    expect(data.issues.some((i: { code: string }) => i.code === 'bad-value')).toBe(true)
  })
  it('accepts an extra model visible only as update:*', () => {
    const data = check('<MPhoneInput v-model="phone" v-model:valid="valid" label="Phone" />')
    expect(data.valid).toBe(true)
    expect(data.issues).toEqual([])
  })
  it('accepts documented dynamic slots of tables, the stepper and flow, and global HTML attributes', () => {
    const table = check('<MDataTable :rows="rows" :columns="columns"><template #cell-name="{ row }">{{ row.name }}</template></MDataTable>')
    expect(table.issues.some((i: { code: string }) => i.code === 'unknown-slot')).toBe(false)
    const stepper = check('<MStepper :steps="steps"><template #step-0>Step 1</template></MStepper>')
    expect(stepper.issues.some((i: { code: string }) => i.code === 'unknown-slot')).toBe(false)
    const flow = check(`<script setup lang="ts">\nimport { MFlow } from '@m3ui-vue/m3ui-vue/flow'\n</script>\n<template><MFlow :nodes="nodes" :edges="edges"><template #node-task="{ node }">{{ node.id }}</template><template #edge-wire="{ edge }">{{ edge.id }}</template></MFlow></template>`)
    expect(flow.issues.some((i: { code: string }) => i.code === 'unknown-slot')).toBe(false)
    const searchField = check('<MSearchField v-model="q" label="Search" inputmode="search" enterkeyhint="search" />')
    expect(searchField.issues).toEqual([])
  })

  it('detects <template id="app"> as an SFC and reports the exact composable line in <script setup>', () => {
    const wrapped = check('<template id="app"><MButton variant="solid" /></template>')
    expect(wrapped.issues.some((i: { code: string }) => i.code === 'bad-value')).toBe(true)
    const structural = check('<template v-if="ok"><MButton variant="solid" /></template>')
    expect(structural.issues.some((i: { code: string }) => i.code === 'bad-value')).toBe(true)
    const scriptIssue = check(`<script setup lang="ts">\nconst x = 1\nconst t = useTheme()\n</script>\n<template><MButton /></template>`)
    const composable = scriptIssue.issues.find((i: { code: string }) => i.code === 'missing-import')
    expect(composable?.line).toBe(3)
  })
  it('does not report a default import of a ?raw asset as a component import', () => {
    const data = check(`<script setup lang="ts">\nimport palettesCss from '@m3ui-vue/m3ui-vue/palettes?raw'\n</script>\n<template><div /></template>`)
    expect(data.valid).toBe(true)
    expect(data.issues).toEqual([])
  })
})

describe('response pagination', () => {
  const ctx = createContext()
  // All pages of one response: follows pagination.next (data) or the "Next:" line (text only)
  const allPages = (tool: AnyTool, args: Record<string, unknown>) => {
    const pages: ReturnType<typeof call>[] = []
    let current: Record<string, unknown> | null = args
    while (current && pages.length < 20) {
      const r = call(tool, current, ctx)
      expect(r.isError, r.text).toBe(false)
      pages.push(r)
      const m = /Page \d+ of \d+\. Next: [a-z_]+\((\{.*\})\)$/.exec(r.text)
      const next = r.data ? r.data.pagination.next?.args : m ? JSON.parse(m[1]!) : undefined
      if (next) expect(() => z.object(tool.shape).strict().parse(next)).not.toThrow()
      current = next ?? null
    }
    return pages
  }

  it('long component card: pages within the limit, Next leads to the following one, the last has no Next', () => {
    const pages = allPages(getApi, { name: 'MDataTable' })
    expect(pages.length).toBeGreaterThan(1)
    for (const [i, p] of pages.entries()) {
      expect(p.text.length).toBeLessThanOrEqual(PAGE_CHARS + 300)
      expect(p.data.pagination).toMatchObject({ page: i + 1, pages: pages.length })
    }
    expect(pages.at(-1)!.data.pagination.next).toBeNull()
    const all = pages.map((p) => p.text).join('\n')
    expect(all).toContain('## Pitfalls')
    expect(all).toContain('### Props')
  })

  it('M3Locale keys (get_setup locale-keys) paginate with the same topic', () => {
    const pages = allPages(getSetupPublic, { topic: 'locale-keys' })
    expect(pages.length).toBeGreaterThan(1)
    expect(pages[0]!.text).toMatch(/Next: get_setup\(\{"topic":"locale-keys","page":2\}\)$/)
    expect(pages[1]!.text).not.toBe(pages[0]!.text)
  })

  it('type: full source in data, text split into pages', () => {
    const r = call(getType, { name: 'M3Locale' }, ctx)
    expect(r.isError).toBe(false)
    expect(r.data.source).toBe(ctx.store.typeMap().get('M3Locale')!.source)
    for (const p of allPages(getApi, { name: 'M3Locale' })) expect(p.text.length).toBeLessThanOrEqual(PAGE_CHARS + 300)
  })

  it('group tokens: all in data, no offset', () => {
    const r = call(getTokens, { group: 'color' }, ctx)
    expect(r.data.items.length).toBeGreaterThan(20)
    expect(Object.keys(getTokens.shape)).not.toContain('offset')
  })

  it('splitPages: a page ends before a heading, and a cut code block is closed and reopened', () => {
    const md = ['# T', 'a'.repeat(120), '## B', '```ts', ...Array.from({ length: 30 }, (_, i) => `const x${i} = ${i}`), '```', 'the end'].join('\n')
    const pages = splitPages(md, 200)
    expect(pages.length).toBeGreaterThan(1)
    for (const p of pages) {
      expect(p.length).toBeLessThanOrEqual(220)
      expect((p.match(/^```/gm) ?? []).length % 2).toBe(0)
    }
    expect(pages[1]!.startsWith('## B')).toBe(true)
    expect(pages.join('\n')).toContain('the end')
  })

  it('get_guideline no longer accepts the lang parameter', () => {
    const r = call(getGuideline, { topic: 'color' }, ctx)
    expect(r.isError).toBe(false)
    expect(r.text).not.toContain('"lang"')
  })

  it('SERVER_VERSION matches the package.json version', () => {
    const pkg = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../../package.json'), 'utf8'))
    expect(SERVER_VERSION).toBe(pkg.version)
  })
})

describe('search regressions', () => {
  const ctx = createContext()
  const ids = (query: string, kind?: string) =>
    call(search, { query, ...(kind ? { kind } : {}), limit: 5 }, ctx).data.items.map((r: { id: string }) => r.id)

  it('md-* does not trigger the markdown synonym or boost MMarkdown above the Material Web spec', () => {
    expect(ids('md-tabs')[0]).not.toBe('component:MMarkdown')
    expect(ids('md-gb-button-group')[0]).toBe('spec:material-web-button-group')
  })
  it('a multi-word query with kind=icon boosts the exact icon name', () => {
    expect(ids('home navigation icon', 'icon').slice(0, 3)).toContain('icon:home')
  })

  it('an exact match does not get a double bonus from the alias step', () => {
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

describe('demo directory protection', () => {
  const dirs: string[] = []
  afterAll(() => {
    for (const dir of dirs) fs.rmSync(dir, { recursive: true, force: true })
  })
  it.each(['path traversal', 'symlink'])('does not read files outside the cache via %s', kind => {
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

describe('name normalisation in findComponent and findValue', () => {
  const ctx = createContext()

  it('recognises aliases with spaces, hyphens and the useM3 prefix', () => {
    expect(findComponent(ctx.store, 'confirm dialog')?.name).toBe('MConfirmDialog')
    expect(findComponent(ctx.store, 'm button')?.name).toBe('MButton')
    expect(findValue(ctx.store, 'v ripple')?.name).toBe('vRipple')
    expect(findValue(ctx.store, 'V-Ripple')?.name).toBe('vRipple')
    expect(findValue(ctx.store, 'use-theme')?.name).toBe('useTheme')
    expect(findValue(ctx.store, 'useM3Theme')?.name).toBe('useTheme')
    expect(findValue(ctx.store, 'flag emoji')?.name).toBe('flagEmoji')
  })
})

describe('get_component: pitfalls in the default result', () => {
  const ctx = createContext()

  it('shows Pitfalls by default right after the API and summary, before Usage and on the first page', () => {
    const md = call(getComponent, { name: 'MButton' }, ctx).text
    expect(md).toContain('## Pitfalls')
    expect(md.indexOf('## Summary')).toBeLessThan(md.indexOf('## Pitfalls'))
    expect(md.indexOf('## Pitfalls')).toBeLessThan(md.indexOf('## Usage'))
    expect(call(getApi, { name: 'MButton' }, ctx).text).toContain('## Pitfalls')
  })

  it('explicit sections keep the card order', () => {
    const md = call(getComponent, { name: 'MButton', sections: ['pitfalls', 'usage'] }, ctx).text
    expect(md.indexOf('## Usage')).toBeLessThan(md.indexOf('## Pitfalls'))
  })
})

describe('get_composable: pitfalls in the default result', () => {
  it('useScrollReveal shows Pitfalls before Usage by default', () => {
    const md = call(getComposable, { name: 'useScrollReveal' }, createContext()).text
    expect(md).toContain('## Pitfalls')
    expect(md.indexOf('## Pitfalls')).toBeLessThan(md.indexOf('## Usage') === -1 ? Infinity : md.indexOf('## Usage'))
  })
})

describe('default view of recipes and guidelines', () => {
  const ctx = createContext()

  it('a recipe shows code before the component list, and a guideline shows the In M3UI section', () => {
    const recipe = call(getRecipe, { id: 'dashboard-stat-card' }, ctx).text
    expect(recipe).toContain('## Code')
    expect(recipe.indexOf('## Code')).toBeLessThan(recipe.indexOf('## Components') === -1 ? Infinity : recipe.indexOf('## Components'))
    const guide = call(getGuideline, { topic: 'elevation' }, ctx).text
    expect(guide).toContain('## In M3UI')
  })
})

describe('union type aliases and internal types', () => {
  const ctx = createContext()
  const check = (code: string) => call(checkTemplate, { code }, ctx).data

  it('check_template checks values of a prop typed with a union alias (internal types too)', () => {
    const scanner = check('<MQRScanner facing="front" />')
    expect(scanner.issues.find((i: { code: string }) => i.code === 'bad-value')?.message).toContain('user, environment')
    expect(check('<MQRScanner facing="environment" />').issues.some((i: { code: string }) => i.code === 'bad-value')).toBe(false)
  })

  it('get_type opens an internal type used in a prop (CameraFacing, TimeUnit)', () => {
    for (const name of ['CameraFacing', 'TimeUnit']) {
      const md = call(getType, { name }, ctx).text
      expect(md).toContain(`type ${name} =`)
      expect(md).toContain('internal, not exported')
    }
  })
})

describe('union aliases spread over several lines and mixed with strings', () => {
  const ctx = createContext()
  const bad = (code: string) => call(checkTemplate, { code }, ctx).data.issues.filter((i: { code: string }) => i.code === 'bad-value')

  it('checks MText variant (multi-line alias) and MNavigationSuite layout ("auto" | alias)', () => {
    expect(bad('<MText variant="huge">x</MText>')[0]?.message).toContain('title-large')
    expect(bad('<MText variant="title-large">x</MText>')).toEqual([])
    expect(bad('<MText variant="label-large-emphasized">x</MText>')).toEqual([])
    expect(bad('<MText variant="label-large-bold">x</MText>')[0]?.message).toContain('label-large-emphasized')
    expect(bad('<MNavigationSuite layout="x" />')[0]?.message).toContain('auto, bar')
    expect(bad('<MNavigationSuite layout="rail" />')).toEqual([])
  })
})

describe('the props table expands union alias values', () => {
  it('MQRScanner facing shows CameraFacing with its values', () => {
    const md = call(getComponent, { name: 'MQRScanner', sections: ['props'] }, createContext()).text
    expect(md).toMatch(/`CameraFacing`: `'user' \\| 'environment'`/)
  })
})

describe('props data with alias values', () => {
  it('MQRScanner facing has values in data (structuredContent)', () => {
    const data = call(getComponent, { name: 'MQRScanner', sections: ['props'] }, createContext()).data
    expect(data.api.props.find((p: { name: string }) => p.name === 'facing').values).toEqual(['user', 'environment'])
  })
})

describe('find_token regressions', () => {
  const ctx = createContext()
  const first = (intent: string) => call(findToken, { intent, limit: 3 }, ctx).data.items.map((r: { token: string }) => r.token)

  it('words from the query itself beat dictionary words (page background is surface)', () => {
    expect(first('page background')[0]).toBe('surface')
    expect(first('supporting text')[0]).toBe('on-surface-variant')
    expect(first('divider line')[0]).toBe('outline-variant')
  })

  it('legacy roles (background, surface-variant) do not outrank their successors', () => {
    for (const intent of ['page background', 'selected chip background', 'snackbar background']) {
      expect(first(intent)).not.toContain('background')
      expect(first(intent)).not.toContain('surface-variant')
    }
  })

  it('tokens with new usage descriptions are found', () => {
    expect(first('snackbar action')[0]).toBe('inverse-primary')
    expect(first('success color')[0]).toMatch(/^success/)
    expect(first('quick animation')[0]).toMatch(/^short-/)
  })

  it('for rounding it suggests rounded-full (not in the theme scale)', () => {
    expect(call(findToken, { intent: 'button corner rounding' }, ctx).text).toContain('`rounded-full`')
    expect(call(findToken, { intent: 'button corner radius' }, ctx).data.note).toContain('rounded-full')
    expect(call(findToken, { intent: 'page background' }, ctx).data.note).toBeUndefined()
  })
})

describe('exposed type regressions', () => {
  const exposed = (name: string) => call(getComponent, { name, sections: ['exposed'] }, createContext()).data.api.exposed as { name: string; type: string }[]
  const typeOf = (name: string, member: string) => exposed(name).find((x) => x.name === member)?.type

  it('no redundant "| undefined" on optional parameters and void results', () => {
    expect(typeOf('MTextField', 'focus')).toBe('(options?: FocusOptions) => void')
    expect(typeOf('MFlow', 'setViewport')).toBe('(v: Partial<FlowViewport>, opts?: { animate?: boolean; }) => void')
  })

  it('a returned undefined stays (it is part of the result)', () => {
    expect(typeOf('MFlow', 'getNode')).toBe('(id: string) => FlowNode<any> | undefined')
  })

  it('a ref to a child component is InstanceType, not an expanded instance', () => {
    expect(typeOf('MPdfSigner', 'viewer')).toBe('InstanceType<typeof MPdfViewer> | undefined')
  })
})

describe('MFormRenderer helper regressions', () => {
  const ctx = createContext()
  const json = (name: string) => call(getComposable, { name }, ctx).data

  it('signature and description from the .vue declaration when api.json has none', () => {
    const v = json('emptyValue')
    expect(v.signature).toBe('emptyValue(f: FormFieldSchema): unknown')
    expect(v.kind).toBe('function')
    expect(v.description).toMatch(/before anything is typed/)
  })

  it('described on the fieldVisible card, not createFilter', () => {
    for (const name of ['fieldVisible', 'isValueField', 'emptyValue', 'normalizeOptions']) expect(json(name).coveredBy).toBe('fieldVisible')
    expect(call(getComposable, { name: 'createFilter' }, ctx).text).not.toMatch(/fieldMissing/)
  })
})

describe('search regressions (synonyms)', () => {
  const ctx = createContext()
  const top = (query: string, n = 3) => call(search, { query, limit: n }, ctx).data.items.map((r: { name: string }) => r.name)

  it('the phrase "dropdown list" leads to MSelect', () => {
    expect(top('dropdown list', 2)).toContain('MSelect')
  })

  it('"hint" also means MTooltip, not only autocomplete', () => {
    expect(top('hint')).toContain('MTooltip')
  })

  it('a form from a JSON schema leads to MFormRenderer', () => {
    expect(top('form from json schema')).toContain('MFormRenderer')
  })
})

describe('suggested call regressions', () => {
  const ctx = createContext()
  const byName = new Map(allTools.map((t) => [t.name, t]))
  const suggested = (text: string) => [...text.matchAll(/\b([a-z_]+)\((\{[^()\n]*?\})\)/g)].filter((m) => byName.has(m[1]!)).map((m) => [m[1]!, JSON.parse(m[2]!)] as const)
  const works = (tool: string, args: Record<string, unknown>) => !call(byName.get(tool) as AnyTool, args, ctx).isError

  it('search: a Nuxt module option leads to get_setup with just the option name', () => {
    const results = call(search, { query: 'nuxt locale', limit: 20 }, ctx).data.items as { kind: string; next: { tool: string; args: Record<string, unknown> } }[]
    const options = results.filter((r) => r.kind === 'nuxt')
    expect(options.length).toBeGreaterThan(0)
    for (const r of options) expect(works(r.next.tool, r.next.args)).toBe(true)
  })

  it('the card of a value described on another card points to the demo of that card', () => {
    for (const name of ['fireConfetti', 'fireReaction', 'launchFireworks']) {
      const calls = suggested(call(getComposable, { name }, ctx).text).filter(([t, a]) => t === 'get_api' && (a.sections as string[] | undefined)?.includes('demo-source'))
      expect(calls.length).toBeGreaterThan(0)
      for (const [tool, args] of calls) expect(works(tool, args)).toBe(true)
    }
  })
})

describe('pagination regressions', () => {
  const ctx = createContext()

  it('the "Used by example apps" line appears in Demo only once', () => {
    const md = call(getComponent, { name: 'MButton', sections: ['demo'] }, ctx).text
    expect(md.match(/Used by example apps/g)).toHaveLength(1)
  })
})

describe('list regressions in search', () => {
  const ctx = createContext()

  it('composables list without a query: full in data, following pages of the same kind', () => {
    const first = call(searchPublic, { kind: 'composable' }, ctx)
    expect(first.data.items.length).toBeGreaterThan(10)
    const next = first.data.pagination.next
    if (next) expect(call(searchPublic, next.args, ctx).data.mode).toBe(first.data.mode)
  })
})

describe('name recognition regressions', () => {
  const ctx = createContext()

  it('call, array and type-argument suffixes are not part of the name', () => {
    expect(call(getComposable, { name: 'useToast()' }, ctx).isError).toBeFalsy()
    expect(call(getType, { name: 'M3Locale[]' }, ctx).isError).toBeFalsy()
    expect(call(getType, { name: 'FlowNode<T>' }, ctx).text).toMatch(/^# FlowNode/)
    expect(call(getComponent, { name: '<MButton>' }, ctx).text).toMatch(/^# MButton/)
  })

  it('a directive requested as a component points to get_api with the directive name', () => {
    const res = call(getComponent, { name: 'v-ripple' }, ctx)
    expect(res.isError).toBe(true)
    expect(res.text).toContain('get_api({"name":"vRipple"})')
  })

  it('get_api recognises the kind by name: component, composable, directive, type', () => {
    expect(call(getApi, { name: 'button' }, ctx).text).toMatch(/^# MButton/)
    expect(call(getApi, { name: 'useM3Toast' }, ctx).text).toMatch(/useToast/)
    expect(call(getApi, { name: 'v-ripple' }, ctx).text).toMatch(/vRipple/)
    expect(call(getApi, { name: 'SelectOption' }, ctx).text).toMatch(/^# SelectOption/)
    expect(call(getApi, { name: 'ButtonVariant' }, ctx).text).toContain('get_api({"name":"MButton","sections":["props"]})')
    const miss = call(getApi, { name: 'MNoSuchThing' }, ctx)
    expect(miss.isError).toBe(true)
    expect(miss.text).toContain('search(')
  })

  it('a material-web tag suggests the M3UI equivalent', () => {
    expect(call(getComponent, { name: 'md-filled-button' }, ctx).text).toMatch(/Did you mean: MButton/)
  })

  it('get_type: a ButtonVariant-style name points to a prop with an inline type', () => {
    expect(call(getType, { name: 'ButtonVariant' }, ctx).text).toContain('get_api({"name":"MButton","sections":["props"]})')
  })

  it('search: an empty query without random suggestions', () => {
    expect(call(search, { query: '' }, ctx).text).not.toContain('Did you mean')
  })
})

describe('recipe matching', () => {
  const ctx = createContext()

  it('without an exact match: a short candidate list instead of a whole unrelated recipe', () => {
    const md = call(getRecipe, { id: 'sign a pdf contract' }, ctx).text
    expect(md).toContain('# No recipe "sign a pdf contract"')
    expect(md).toContain('get_api({"name":"MPdfSigner"})')
    expect(md).not.toContain('## Code')
    expect(md.length).toBeLessThan(5000)
    expect(call(getRecipe, { id: 'login' }, ctx).text).toContain('id: `login-password-toggle`') // since run3 there is a login recipe
    expect(call(getRecipe, { id: 'form-validation' }, ctx).text).not.toContain('No recipe')
  })

  it('a description clearly matching one recipe opens it at once (run2: second call)', () => {
    const cases: [string, string][] = [
      ['customer detail tabs', 'detail-tabs'],
      ['text editor toolbar', 'editor-toolbar'],
      ['delete confirmation', 'confirm-destructive-action'],
      ['chat screen', 'chat-conversation'],
      ['onboarding', 'onboarding-carousel'],
      ['swipe to delete task list', 'swipe-to-delete-list'],
    ]
    for (const [query, id] of cases) {
      const md = call(getRecipe, { id: query }, ctx).text
      expect(md, query).toContain(`id: \`${id}\``)
      expect(md, query).toContain('this one matches the description')
    }
    // One generic word matches many screens: a candidate list
    expect(call(getRecipe, { id: 'dialog' }, ctx).text).toContain('# No recipe "dialog"')
  })

  it('a type card says where to import it from, or that it is internal', () => {
    for (const name of ['KanbanColumn', 'UploadFile', 'SegmentedOption', 'HotkeyBinding', 'SwipeToDismissValue']) {
      expect(call(getType, { name }, ctx).text, name).toContain(`import type { ${name} } from '@m3ui-vue/m3ui-vue'`)
    }
    expect(call(getType, { name: 'MapControlPosition' }, ctx).text).toContain("from '@m3ui-vue/m3ui-vue/map'")
    expect(call(getComponent, { name: 'MKanban', sections: ['types'] }, ctx).text).toContain("import type { KanbanCard } from '@m3ui-vue/m3ui-vue'")
  })

  it('tokens: an intent answer lists all class names (run2: 13/30 agents guessed)', () => {
    const md = call(findToken, { intent: 'error text' }, ctx).text
    expect(md).toContain('## Class names')
    expect(md).toMatch(/Color roles.*on-error-container/)
    expect(md).toMatch(/Type \(`text-`\): display-large.*label-small/)
    expect(md).not.toMatch(/Color roles[^\n]*\bbackground\b/) // replaced (legacy) roles stay off the list
  })

  it('native @click on MButton: get_api says where it goes, and check_template reports no note', () => {
    expect(call(getComponent, { name: 'MButton', sections: ['events'] }, ctx).text).toContain('fall through to the root `<button>` element')
    const code = `<script setup lang="ts">
import { MButton } from '@m3ui-vue/m3ui-vue'
function go() {}
</script>
<template><MButton @click="go">A</MButton></template>`
    expect(call(checkTemplate, { code }, ctx).data.issues).toEqual([])
  })

  it('runtime-named slots are in the get_api slots table', () => {
    expect(call(getComponent, { name: 'MDataTable', sections: ['slots'] }, ctx).text).toContain('| `cell-<key>` |')
  })
})

describe('library-prefixed names and repetition in "not found"', () => {
  const ctx = createContext()

  it('M3Button and m3-button lead to MButton', () => {
    expect(findComponent(ctx.store, 'M3Button')?.name).toBe('MButton')
    expect(findComponent(ctx.store, 'm3-button')?.name).toBe('MButton')
  })

  it('a directive requested as a component: no "Did you mean" repeating the hint', () => {
    const text = call(getComponent, { name: 'ripple' }, ctx).text
    expect(text).toContain('get_api({"name":"vRipple"})')
    expect(text).not.toContain('Did you mean')
    expect(call(getComponent, { name: 'ripple' }, ctx).code).toBe('not_found')
  })
})

describe('search: the word "list" does not outweigh a phrase', () => {
  const ctx = createContext()
  const first = (query: string) => ctx.engine.search(query, { limit: 1 })[0]?.name

  it('a synonym phrase counts as a whole, and expansions are not summed', () => {
    expect(first('dropdown select')).toBe('MSelect')
    expect(first('drag and drop list')).toBe('MDragDropList')
  })

  it('"rows" is not a synonym of list', () => {
    expect(['filterRows', 'createFilter']).toContain(first('filter rows'))
  })
})

describe('gaps from the third measurement (run3)', () => {
  const ctx = createContext()

  it('a string prop compared against a constant list shows named values (MChip tone)', () => {
    const src = "const NAMED_TONES = ['neutral', 'primary'] as const\nconst custom = () => !(NAMED_TONES as readonly string[]).includes(props.tone)"
    expect(namedPropValues(src, 'tone')).toEqual(['neutral', 'primary'])
    expect(namedPropValues(src, 'color')).toBeNull()
    const md = call(getComponent, { name: 'MChip', sections: ['props'] }, ctx).text
    expect(md).toMatch(/`tone` \| `string`: `'neutral' \\| 'primary'.*or any other string/)
  })

  it('a composable signature has library type shapes with an import line (useToast → ToastOptions)', () => {
    const md = call(getComposable, { name: 'useToast', sections: ['api'] }, ctx).text
    expect(md).toContain('### Types')
    expect(md).toContain("import type { ToastOptions } from '@m3ui-vue/m3ui-vue'")
    expect(md).toContain('interface ToastAction')
  })

  it('a function without Nuxt auto-import says so in the heading (validation rules)', () => {
    expect(call(getComposable, { name: 'required' }, ctx).text.split('\n')[1]).toContain('(Nuxt too: not auto-imported)')
  })

  it('tokens: an inline link is primary, a price is title-large', () => {
    const top = (intent: string) => (call(findToken, { intent }, ctx).data as { items: { token: string }[] }).items[0]?.token
    expect(top('text link color')).toBe('primary')
    expect(top('price emphasis')).toBe('title-large')
  })

  it('get_recipe with a description: "Next:" gives the recipe id, not the description', () => {
    const md = call(getRecipePublic, { id: 'theme palette contrast switch' }, ctx).text
    expect(md).toContain('Next: get_recipe({"id":"theme-palette-contrast","page":2})')
  })
})

describe('recipes from run3 gaps', () => {
  const ctx = createContext()

  it('a task description from the measurement opens the new recipe', () => {
    const cases: [string, string][] = [
      ['product grid with cards', 'product-grid'],
      ['login form with password visibility toggle', 'login-password-toggle'],
      ['booking form with date picker', 'booking-date-time'],
      ['edit user profile with avatar', 'profile-edit'],
      ['search page synced with url query', 'search-url-sync'],
      ['invoice form with dynamic rows', 'invoice-line-items'],
      ['store locator map with list', 'store-locator-map'],
    ]
    for (const [query, id] of cases) expect(call(getRecipe, { id: query }, ctx).text, query).toContain(`id: \`${id}\``)
  })
})
