// @ts-nocheck: script tests (without strict type checking)
// Generator tests: determinism, data/ vs api.json consistency, reference and content parsing, curated content merging.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it, beforeAll, afterAll } from 'vitest'
import MiniSearch from 'minisearch'
import {
  build, defaultPaths, diffFiles, writeFiles, parseRef, expandRef, extractTextRefs, splitFrontmatter, parseContentFile,
  valueKind, headingKey, sha256, TOOL_ROOT, readJson, uniqSorted, parseLiteral, parseCss, normalizeApi } from '../../scripts/build-index.ts'

const paths = defaultPaths()
const hasCache = fs.existsSync(path.join(paths.cache, 'm3ui-vue-docs', 'src', 'pages'))
const api = normalizeApi(readJson(path.join(paths.pkg, 'dist', 'api.json')), paths.pkg)
// Consistency tests read a fresh build result (not disk) so they don't depend on the momentary staleness of data/; data/ freshness is checked by a separate test
const dataFile = (name) => JSON.parse(result.files.get(name))

let result
let tmp
beforeAll(() => {
  result = build(paths, { allowMissingCache: !hasCache })
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'm3ui-gen-'))
})
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }))

describe('safe source literals', () => {
  it('reads literals without executing code', () => {
    expect(parseLiteral('{ enabled: true, retries: -2, labels: ["a", \'b\'], nested: { value: null } }')).toEqual({ enabled: true, retries: -2, labels: ['a', 'b'], nested: { value: null } })
    expect(() => parseLiteral('{ answer: globalThis.process.exit(1) }')).toThrow(/Unsupported/)
    expect(() => parseLiteral('{ answer: 1 + 2 }')).toThrow(/Unsupported/)
    expect(() => parseLiteral('{ [computedKey]: true }')).toThrow(/Unsupported/)
    const value = parseLiteral('{ __proto__: { safe: true }, constructor: "own" }')
    expect(Object.getPrototypeOf(value)).toBe(Object.prototype)
    expect(Object.hasOwn(value, '__proto__')).toBe(true)
  })
})

describe('determinism', () => {
  it('two runs produce identical bytes', () => {
    const second = build(paths, { allowMissingCache: !hasCache })
    expect([...second.files.keys()]).toEqual([...result.files.keys()])
    for (const [name, text] of result.files) expect(second.files.get(name), name).toBe(text)
  })

  it('writing to the directory is idempotent, and --check sees a match', () => {
    const out = path.join(tmp, 'out')
    const first = writeFiles(out, result.files)
    expect(first.changed.length).toBe(result.files.size)
    expect(writeFiles(out, result.files).changed).toEqual([])
    expect(diffFiles(out, result.files)).toEqual([])
    fs.appendFileSync(path.join(out, 'types.json'), ' ')
    expect(diffFiles(out, result.files)).toEqual(['types.json'])
    fs.writeFileSync(path.join(out, 'stale.json'), '{}\n')
    expect(diffFiles(out, result.files)).toEqual(['stale.json', 'types.json'])
  })

  it('data/ contains no build markers, absolute paths or CR characters', () => {
    for (const [name, text] of result.files) {
      expect(text.includes(TOOL_ROOT), `${name}: tool path`).toBe(false)
      expect(text.includes('\r'), `${name}: CR`).toBe(false)
      expect(text.endsWith('}\n'), `${name}: ends with a newline`).toBe(true)
      expect(/"(generated|built|created|updated)(At|On)":|"timestamp":/i.test(text), `${name}: build timestamp`).toBe(false)
    }
  })

  it('the manifest contains sha256 sums of all other files', () => {
    const manifest = JSON.parse(result.files.get('manifest.json'))
    const others = [...result.files.keys()].filter((n) => n !== 'manifest.json')
    expect(Object.keys(manifest.files)).toEqual([...others].sort())
    for (const n of others) expect(manifest.files[n]).toBe(sha256(result.files.get(n)))
  })

  it('input in a different directory order does not change the output (copy of content/)', () => {
    const copy = path.join(tmp, 'content-copy')
    fs.cpSync(paths.content, copy, { recursive: true })
    const other = build({ ...paths, content: copy }, { allowMissingCache: !hasCache })
    for (const [name, text] of result.files) expect(other.files.get(name), name).toBe(text)
  })
})

describe.skipIf(!hasCache)('data/ on disk', () => {
  it('is up to date with a fresh build (run npm run build-index)', () => {
    expect(diffFiles(paths.out, result.files)).toEqual([])
  })
})

describe('consistency with api.json', () => {
  it('components.json: the same components, props, events, slots and exposed in api.json order', () => {
    const items = dataFile('components.json').items
    expect(items.map((c) => c.name)).toEqual(api.components.map((c) => c.name).sort())
    const byName = new Map(items.map((c) => [c.name, c]))
    for (const c of api.components) {
      const d = byName.get(c.name)
      expect(d.entry, c.name).toBe(c.import)
      expect(d.description, c.name).toBe(c.description)
      expect(d.api.props.map((p) => p.name), c.name).toEqual(c.props.map((p) => p.name))
      expect(d.api.props.map((p) => p.type), c.name).toEqual(c.props.map((p) => p.type))
      expect(d.api.events.map((e) => e.name), c.name).toEqual(c.events.map((e) => e.name))
      expect(d.api.slots.map((s) => s.name), c.name).toEqual(c.slots.map((s) => s.name))
      expect(d.api.exposed.map((x) => x.name), c.name).toEqual(c.exposed.map((x) => x.name))
      expect(d.api.models, c.name).toEqual(c.props.filter((p) => p.model).map((p) => p.name))
      expect(d.nuxt).toEqual({ autoImport: true, name: c.name })
    }
  })

  it('every component has a category from the dictionary, and with a working .cache none is "undocumented" (except new ones without a demo)', () => {
    const items = dataFile('components.json').items
    const ids = new Set(['ai', 'commerce', 'devtools', 'education', 'games', 'math', 'floorplan', 'buttons', 'inputs', 'feedback', 'data-display', 'navigation', 'layout', 'overlays', 'tables', 'utility', 'editors', 'advanced', 'map', 'media', 'pdf', 'flow', 'gantt', 'draw', 'floorplan', 'games', 'undocumented'])
    for (const c of items) expect(ids.has(c.category), c.name).toBe(true)
    // 22 components added in 1.8.1 have no demo pages yet — legitimately undocumented
    const knownUndocumented = new Set(['MAddressField', 'MAudioRecorder', 'MCameraCapture', 'MCollapse', 'MCountrySelect', 'MCronField', 'MDashboardGrid', 'MDiffViewer', 'MFilterBuilder', 'MForm', 'MFormBuilder', 'MFormRenderer', 'MMapCluster', 'MMapDraw', 'MMapRoute', 'MMentionField', 'MNotificationCenter', 'MPdfSigner', 'MQRScanner', 'MSpreadsheet', 'MTimezoneSelect', 'MTrackingTimeline'])
    if (hasCache) {
      expect(items.filter((c) => c.category === 'undocumented' && !knownUndocumented.has(c.name)).map((c) => c.name)).toEqual([])
      expect(items.find((c) => c.name === 'MSnackbar').categorySource).toBe('leader')
      expect(items.find((c) => c.name === 'MRadio').categorySource).toBe('host')
      expect(items.find((c) => c.name === 'MButton').category).toBe('buttons')
    }
  })

  it('values.json: all values, kinds and Nuxt names', () => {
    const items = dataFile('values.json').items
    expect(items.map((v) => v.name)).toEqual(api.values.map((v) => v.name).sort())
    for (const v of items) {
      if (/^use[A-Z]/.test(v.name)) expect(v.nuxt).toEqual({ autoImport: true, name: `useM3${v.name.slice(3)}` })
      else expect(v.nuxt).toEqual({ autoImport: false, name: null })
      if (v.kind === 'directive') expect(v.directive).toMatch(/^v-[a-z][a-z-]*$/)
    }
    expect(items.filter((v) => v.kind === 'directive').length).toBe(api.values.filter((v) => /^v[A-Z]/.test(v.name) && /Directive</.test(v.signature)).length)
  })

  it('types.json: all types with sorted usedBy', () => {
    const items = dataFile('types.json').items
    expect(items.map((t) => t.name)).toEqual(api.types.map((t) => t.name).sort())
    for (const t of items) {
      const keys = t.usedBy.map((u) => `${u.kind}\u0000${u.name}\u0000${u.where}`)
      expect(keys, t.name).toEqual([...keys].sort())
    }
  })

  it('tokens.json: token counts match api.theme, in api.json order', () => {
    const g = dataFile('tokens.json').groups
    expect(g.color.map((t) => t.name)).toEqual(api.theme.colors)
    expect(g.typescale.map((t) => t.name)).toEqual(api.theme.text)
    expect(g.radius.map((t) => t.name)).toEqual(api.theme.radius)
    expect(g.elevation.map((t) => t.name)).toEqual(api.theme.shadow)
    expect(g.easing.map((t) => t.name)).toEqual(api.theme.ease)
    expect(g.duration.map((t) => t.name)).toEqual(api.theme.duration)
    expect(g.palettes.map((t) => t.name)).toEqual(api.theme.palettes)
    expect(g.utilities.map((t) => t.name)).toEqual(api.theme.utilities)
    expect(g.color.filter((t) => t.value === null).map((t) => t.name)).toEqual([])
  })

  it('locale.json: all M3Locale keys and presets', () => {
    const l = dataFile('locale.json')
    expect(l.keys.map((k) => k.key)).toEqual(api.locale.keys)
    expect(l.presets.map((p) => p.name)).toEqual(api.locale.presets)
    expect(l.keys.filter((k) => k.en === null).length).toBeLessThan(l.keys.length / 10)
  })

  it('manifest: counts match the files and package versions', () => {
    const m = dataFile('manifest.json')
    expect(m.packages['@m3ui-vue/m3ui-vue']).toBe(api.version)
    expect(m.counts.components).toBe(api.components.length)
    expect(m.counts.values + m.counts.directives).toBe(api.values.length)
    expect(m.counts.types).toBe(api.types.length)
    expect(m.counts.localeKeys).toBe(api.locale.keys.length)
  })

  it('API tables come only from api.json: curated content does not override them', () => {
    const dir = fs.mkdtempSync(path.join(tmp, 'c-'))
    fs.mkdirSync(path.join(dir, 'components'))
    fs.writeFileSync(path.join(dir, 'components', 'MButton.md'), [
      '---', 'name: MButton', 'entry: "@wrong/entry"', 'category: wrong', 'since: "1.0.0"', 'ssr: ok', 'keywords: [button, push button]',
      'sources: ["pkg:dist/api.json"]', 'verified: { by: "t", at: "2026-11-26", method: source-read }', '---', '', '## Summary', '', 'A button. Second sentence.', '',
      '## Examples', '', '### Minimal', '', '```vue', '<script setup lang="ts">', '</script>', '<template><MButton /></template>', '```', '',
    ].join('\n'))
    const r = build({ ...paths, content: dir }, { allowMissingCache: !hasCache })
    const c = JSON.parse(r.files.get('components.json')).items.find((x) => x.name === 'MButton')
    const real = api.components.find((x) => x.name === 'MButton')
    expect(c.curated).toBe(true)
    expect(c.entry).toBe(real.import)
    expect(c.api.props.length).toBe(real.props.length)
    expect(c.sections.summary).toContain('A button')
    expect(c.examples).toHaveLength(1)
    expect(c.examples[0]).toMatchObject({ title: 'Minimal', lang: 'vue', nuxt: false })
    expect(r.warnings.some((w) => w.includes('entry "@wrong/entry"'))).toBe(true)
    // with an empty content/ the build still works (incomplete curated data)
    const empty = build({ ...paths, content: path.join(tmp, 'no-content') }, { allowMissingCache: !hasCache })
    expect(JSON.parse(empty.files.get('components.json')).items.every((x) => x.curated === false)).toBe(true)
  })
})

describe('Material Web as the "spec" kind', () => {
  const mwDir = path.join(paths.content, 'material-web')
  const hasMw = fs.existsSync(mwDir)

  it.skipIf(!hasMw)('specs.json contains every .md file from content/material-web with sections by heading', () => {
    const files = []
    const visit = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.isDirectory()) visit(path.join(d, e.name)); else if (e.name.endsWith('.md')) files.push(path.join(d, e.name)) } }
    visit(mwDir)
    const specs = dataFile('specs.json')
    expect(specs.items.length).toBe(files.length)
    expect(specs.items.every((s) => s.group === 'material-web' && s.sections.summary)).toBe(true)
    const button = specs.items.find((s) => s.id === 'material-web-button')
    expect(Object.keys(button.sections)).toContain('keyboard-and-aria')
    expect(Object.keys(specs.items.find((s) => s.id === 'material-web-tokens').sections)).toContain('typescale')
  })

  it.skipIf(!hasMw)('the md-* → M* map and byComponent point to existing components', () => {
    const specs = dataFile('specs.json')
    const known = new Set([...api.components.map((c) => c.name), ...api.values.map((v) => v.name)])
    const filled = specs.mapping.find((m) => m.md === 'md-filled-button')
    expect(filled.m3ui).toContain('MButton')
    expect(specs.mapping.find((m) => m.md === 'md-gb-button').status).toBe('labs')
    for (const m of specs.mapping) for (const n of m.m3ui) expect(known.has(n), `${m.md} → ${n}`).toBe(true)
    expect(specs.byComponent.MButton).toContain('material-web-button')
    expect(specs.mapping.map((m) => m.md)).toEqual([...specs.mapping.map((m) => m.md)].sort())
  })

  it.skipIf(!hasMw)('md-tokens.json is a copy of tokens.json from content/material-web (pinned SHA)', () => {
    const t = dataFile('md-tokens.json')
    expect(t.source.sha).toMatch(/^[0-9a-f]{40}$/)
    expect(dataFile('manifest.json').repositories['material-web']).toBe(t.source.sha)
  })

  it.skipIf(!hasMw)('the search index returns a spec by md-* element name and by description', () => {
    const si = dataFile('search-index.json')
    const docs = new Map(si.documents.map((d) => [d.id, d]))
    expect(docs.get('spec:material-web-button').kind).toBe('spec')
    expect(si.index).toBeUndefined()
    const mini = new MiniSearch({ idField: si.options.idField, fields: si.options.fields, storeFields: si.options.storeFields })
    mini.addAll(si.documents.map((d) => ({ ...d, keywords: d.keywords.join(' ') })))
    const hit = (q) => mini.search(q, si.options.searchOptions).slice(0, 5).map((r) => r.id)
    expect(hit('md-filled-button')).toContain('spec:material-web-button')
    expect(hit('button touch target')).toContain('spec:material-web-button')
  })

  it('a custom content directory with a spec card goes into specs.json and the index', () => {
    const dir = fs.mkdtempSync(path.join(tmp, 'mw-'))
    fs.mkdirSync(path.join(dir, 'material-web', 'components'), { recursive: true })
    fs.writeFileSync(path.join(dir, 'material-web', 'components', 'demo.md'), [
      '---', 'id: material-web-demo', 'kind: spec', 'group: material-web', 'title: "Demo spec"', 'summary: "A demo."',
      'mdElements: [md-demo-thing]', 'mdStatus: stable', 'm3ui: [MButton, MNoSuch]', 'keywords: [demo, thing, a, b]',
      'sources: ["material-web@875a8b6:README.md:1-3,10-12"]', 'verified: { by: "t", at: "2026-11-26", method: source-read }', '---', '',
      '## Summary', '', 'Demo summary.', '', '## Keyboard: details', '', 'Space activates.', '',
    ].join('\n'))
    const r = build({ ...paths, content: dir }, { allowMissingCache: !hasCache })
    const specs = JSON.parse(r.files.get('specs.json'))
    expect(specs.items.map((s) => s.id)).toEqual(['material-web-demo'])
    expect(Object.keys(specs.items[0].sections)).toEqual(['summary', 'keyboard'])
    expect(specs.mapping).toEqual([{ md: 'md-demo-thing', spec: 'material-web-demo', status: 'stable', m3ui: ['MButton', 'MNoSuch'], note: null }])
    expect(r.warnings.some((w) => w.includes('"MNoSuch" is not in api.json'))).toBe(true)
    // Full SHA once SOURCES.lock.json pins material-web, the short one without it
    expect(specs.items[0].sources[0].url).toMatch(/^https:\/\/github\.com\/material-components\/material-web\/blob\/875a8b6[0-9a-f]*\/README\.md#L1-L3$/)
    expect(JSON.parse(r.files.get('search-index.json')).documents.some((d) => d.id === 'spec:material-web-demo')).toBe(true)
  })
})

describe('source references', () => {
  it('parseRef recognises all supported reference prefixes', () => {
    expect(parseRef('pkg:src/components/MButton.vue:120-134')).toMatchObject({ kind: 'pkg', path: 'src/components/MButton.vue', from: 120, to: 134, max: 134, bad: false })
    expect(parseRef('pkg:dist/api.json')).toMatchObject({ kind: 'pkg', from: null, to: null })
    expect(parseRef('nuxt:dist/runtime/plugin.js:12')).toMatchObject({ kind: 'nuxt', from: 12, to: 12 })
    expect(parseRef('docs@51b7fdc:src/pages/components/buttons/MButton.vue:88')).toMatchObject({ kind: 'docs', sha: '51b7fdc' })
    expect(parseRef('lib@9a05736:CHANGELOG.md:210')).toMatchObject({ kind: 'lib', sha: '9a05736' })
    expect(parseRef('nuxtrepo@df2bc63:test/basic.test.ts:40')).toMatchObject({ kind: 'nuxtrepo' })
    expect(parseRef('material-web@875a8b6:button/internal/button.ts:21-211')).toMatchObject({ kind: 'material-web', sha: '875a8b6', from: 21, to: 211 })
    expect(parseRef('issue:m3ui-vue/m3ui-vue#1')).toMatchObject({ kind: 'issue', number: 1 })
    expect(parseRef('https://m3.material.io/styles/color/roles')).toMatchObject({ kind: 'url' })
  })

  it('several line ranges: anchor = first range, check = furthest line', () => {
    expect(parseRef('material-web@875a8b6:a/b.ts:13,81-110')).toMatchObject({ from: 13, to: 13, max: 110, bad: false })
    expect(parseRef('pkg:src/x.vue:566-573,739-746')).toMatchObject({ from: 566, to: 573, max: 746 })
  })

  it('rejects invalid references and reversed ranges', () => {
    for (const bad of ['no such ref', 'pkg:', 'same file', 'docs@xyz:file.ts', 'material-web@875a8b6:<path>:<line>', '', null]) expect(parseRef(bad), String(bad)).toBeNull()
    expect(parseRef('pkg:src/a.ts:20-10').bad).toBe(true)
    expect(parseRef('pkg:src/a.ts:0').bad).toBe(true)
  })

  it('expandRef builds GitHub URLs with the SHA from the lock (without dist/)', () => {
    const lock = { repositories: { 'm3ui-vue': { sha: 'a'.repeat(40) }, 'm3ui-vue-docs': { sha: 'b'.repeat(40) }, 'material-web': { sha: 'c'.repeat(40) } } }
    expect(expandRef('pkg:src/components/MButton.vue:10-12', lock).url).toBe(`https://github.com/m3ui-vue/m3ui-vue/blob/${'a'.repeat(40)}/src/components/MButton.vue#L10-L12`)
    expect(expandRef('pkg:dist/api.json', lock).url).toBeNull()
    expect(expandRef('docs@bbbbbbb:src/x.vue:5', lock).url).toBe(`https://github.com/m3ui-vue/m3ui-vue-docs/blob/${'b'.repeat(40)}/src/x.vue#L5`)
    expect(expandRef('material-web@ccccccc:a.ts', lock).url).toBe(`https://github.com/material-components/material-web/blob/${'c'.repeat(40)}/a.ts`)
    expect(expandRef('pkg:src/a.vue:1', null).url).toBeNull()
  })

  it('extractTextRefs skips code blocks and splits multiple sources', () => {
    const body = ['Text (source: pkg:a.ts:1; pkg:b.ts:2).', '```', '(source: pkg:skip.ts:1)', '```', 'More (inferred from source: pkg:c.ts:3).'].join('\n')
    const refs = extractTextRefs(body, 10)
    expect(refs.map((r) => [r.ref, r.line, r.inferred])).toEqual([['pkg:a.ts:1', 10, false], ['pkg:b.ts:2', 10, false], ['pkg:c.ts:3', 14, true]])
  })
})

describe('content parser', () => {
  const card = ['---', 'name: MX', 'keywords: [a, b]', '---', '', '# MX', '', '## Summary', '', 'One.', '', '## Examples', '', '### First', '', '```vue', '<!-- nuxt -->', '<template><MX /></template>', '```', '', '### Second', '', '```ts', 'const a = 1', '```', '', '## Demo', '', 'Link.'].join('\n')

  it('splitFrontmatter: valid, missing and unterminated', () => {
    expect(splitFrontmatter(card).frontmatter).toEqual({ name: 'MX', keywords: ['a', 'b'] })
    expect(splitFrontmatter('# none').error).toMatch(/missing frontmatter/)
    expect(splitFrontmatter('---\nname: x\n').error).toMatch(/unterminated/)
    expect(splitFrontmatter('---\na: [\n---\n').error).toMatch(/invalid YAML/)
  })

  it('parseContentFile: sections, examples (nuxt, language, title) and line numbers', () => {
    const f = parseContentFile(card, 'component', 'content/components/MX.md')
    expect(f.sectionValues.summary).toBe('One.')
    expect(f.sectionValues.demo).toBe('Link.')
    expect(f.sectionValues.usage).toBeNull()
    expect(f.examples.map((e) => [e.title, e.lang, e.nuxt])).toEqual([['First', 'vue', true], ['Second', 'ts', false]])
    expect(f.sections.find((s) => s.key === 'examples').line).toBe(12)
  })

  it('a ## heading inside a code block does not split sections', () => {
    const f = parseContentFile('---\nname: MX\n---\n\n## Summary\n\nA\n\n```md\n## Not a section\n```\n\n## Demo\n\nB', 'component', 'x')
    expect(f.sections.map((s) => s.heading)).toEqual(['Summary', 'Demo'])
  })

  it('headingKey and valueKind', () => {
    expect(headingKey('Keyboard and ARIA')).toBe('keyboard-and-aria')
    expect(headingKey('Color')).toBe('color')
    expect(valueKind({ name: 'vRipple', signature: 'Directive<HTMLElement>' })).toBe('directive')
    expect(valueKind({ name: 'useTheme', signature: 'useTheme(): X' })).toBe('composable')
    expect(valueKind({ name: 'luhnCheck', signature: 'luhnCheck(n: string): boolean' })).toBe('function')
    expect(valueKind({ name: 'palettes', signature: 'readonly string[]' })).toBe('constant')
    expect(uniqSorted(['b', 'a', 'b'])).toEqual(['a', 'b'])
  })

  it('parseCss ignores multi-line comments with curly braces', () => {
    const css = [
      '/* comment with {',
      '   --ignored: 123;',
      '   @utility fake-util',
      '   and closing } */',
      ':root {',
      '  --real-var: 8px;',
      '}',
      '@utility real-util {',
      '  display: flex;',
      '}',
    ].join('\n')
    const parsed = parseCss(css)
    expect(parsed.blocks).toHaveLength(1)
    expect(parsed.blocks[0].selector).toBe(':root')
    expect(Array.from(parsed.blocks[0].vars.keys())).toEqual(['--real-var'])
    expect(parsed.utilities.map((u) => u.name)).toEqual(['real-util'])
  })
})
