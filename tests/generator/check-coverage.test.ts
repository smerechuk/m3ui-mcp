// @ts-nocheck: script tests (without strict type checking)
// check-coverage tests: coverage, frontmatter validation, unknown props/events/slots/union values, source links, exit codes.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { describe, expect, it, beforeAll, afterAll } from 'vitest'
import { defaultPaths, TOOL_ROOT } from '../../scripts/build-index.ts'
import { runCheck, splitUnion, unionLiterals, anchorsOf } from '../../scripts/check-coverage.ts'

const paths = defaultPaths()
const hasCache = fs.existsSync(path.join(paths.cache, 'm3ui-vue-docs', 'src', 'pages'))
const VERIFIED = 'verified: { by: "t", at: "2026-11-26", method: source-read }'
let tmp
beforeAll(() => { tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'm3ui-cov-')) })
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }))

const writeContent = (files) => {
  const dir = fs.mkdtempSync(path.join(tmp, 'c-'))
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true })
    fs.writeFileSync(path.join(dir, rel), text)
  }
  return dir
}

const buttonCard = ({ example = '<MButton variant="filled" icon="check" @click="go">Go</MButton>', prose = 'The `variant` prop picks the style.', sources = ['pkg:dist/api.json'], extraFm = '' } = {}) => [
  '---', 'name: MButton', 'category: buttons', 'entry: "@m3ui-vue/m3ui-vue"', 'm3: { component: "Buttons", url: "https://m3.material.io/components/buttons", expressive: true }',
  'since: null', 'ssr: ok', 'peerDependencies: []', 'nuxt: { autoImport: true, name: MButton }', 'related: [MIconButton]',
  'keywords: [button, action, press, click]', `sources: [${sources.map((s) => `"${s}"`).join(', ')}]`, VERIFIED, extraFm, '---', '',
  '## Summary', '', 'A button.', '', '## Behavior', '', prose, '', '## Examples', '',
  '### One', '', '```vue', '<script setup lang="ts">', "import { MButton } from '@m3ui-vue/m3ui-vue'", 'const go = () => {}', '</script>', `<template>${example}</template>`, '```', '',
  '### Two', '', '```vue', '<!-- nuxt -->', '<template><MButton /></template>', '```', '',
  '### Three', '', '```vue', '<!-- nuxt -->', '<template><MButton variant="tonal" /></template>', '```', '',
  '## Demo', '', 'See the demo page.', '',
].join('\n')

const run = (content, opts = {}) => runCheck({ ...paths, content }, { checkData: false, ...opts })
const codes = (r, file) => r.issues.filter((i) => i.severity === 'error' && (!file || i.file === file)).map((i) => i.code)
const messages = (r, file) => r.issues.filter((i) => (!file || i.file === file)).map((i) => `${i.severity}:${i.code}:${i.message}`)

describe.skipIf(!hasCache)('check-coverage: component', () => {
  it('a valid card passes without errors', () => {
    const r = run(writeContent({ 'components/MButton.md': buttonCard() }), { batch: 'MButton' })
    expect(messages(r, 'content/components/MButton.md').filter((m) => m.startsWith('error'))).toEqual([])
    expect(r.ok).toBe(true)
    expect(r.coverage.components).toEqual({ total: 1, done: 1, missing: 0 })
  })

  it('recognises types re-exported from d.ts and still rejects unknown imports', () => {
    const card = buttonCard().replace(
      "import { MButton } from '@m3ui-vue/m3ui-vue'",
      "import { MButton } from '@m3ui-vue/m3ui-vue'\nimport type { FormSchema } from '@m3ui-vue/m3ui-vue'\nimport type { NoSuchType } from '@m3ui-vue/m3ui-vue'",
    )
    const r = run(writeContent({ 'components/MButton.md': card }), { batch: 'MButton' })
    const msgs = messages(r, 'content/components/MButton.md').join('\n')
    expect(msgs).not.toContain('"FormSchema" is not exported')
    expect(msgs).toContain('"NoSuchType" is not exported')
  })

  it('reports a missing prop, event, slot and an invalid union value (template)', () => {
    const bad = '<MButton variant="huge" nope="1" @explode="go"><template #leading>x</template></MButton>'
    const r = run(writeContent({ 'components/MButton.md': buttonCard({ example: bad }) }), { batch: 'MButton' })
    const msgs = messages(r, 'content/components/MButton.md').join('\n')
    expect(msgs).toContain('invalid-union-value')
    expect(msgs).toContain('MButton variant="huge"')
    expect(msgs).toContain('has no prop "nope"')
    expect(msgs).toContain('emits no "explode"')
    expect(msgs).toContain('has no slot "leading"')
    expect(r.ok).toBe(false)
  })

  it('reports missing props and union values mentioned in prose, and lets existing ones through', () => {
    const prose = 'Use `:loadingState` or `size="giant"`; fine: `size="sm"`, `:loading`, `#default`, `<MButton variant="outlined" />`, `MButton.iconPos=leading`.'
    const r = run(writeContent({ 'components/MButton.md': buttonCard({ prose }) }), { batch: 'MButton' })
    const msgs = messages(r, 'content/components/MButton.md')
    expect(msgs.some((m) => m.includes('no prop "loading-state"') || m.includes('no prop "loadingState"'))).toBe(true)
    expect(msgs.some((m) => m.includes('size="giant"'))).toBe(true)
    expect(msgs.filter((m) => m.startsWith('error') && /size="sm"|:loading\b|#default|outlined|iconPos/.test(m))).toEqual([])
  })

  it('reports an unknown M* component, a useM3* composable and a missing import in a Vue example', () => {
    const prose = 'Also see MButtonn and useM3Nothing.'
    const example = '<MButton /><MIconButton />'
    const r = run(writeContent({ 'components/MButton.md': buttonCard({ prose, example }) }), { batch: 'MButton' })
    const msgs = messages(r, 'content/components/MButton.md').join('\n')
    expect(msgs).toContain('MButtonn is not a component')
    expect(msgs).toContain('Did you mean: MButton')
    expect(msgs).toContain('useM3Nothing does not map')
    expect(msgs).toContain('<MIconButton> is used but not imported')
  })

  it('frontmatter: unknown field, wrong category, wrong entry point, missing required sections', () => {
    const card = buttonCard({ extraFm: 'bogus: 1' }).replace('category: buttons', 'category: inputs').replace('entry: "@m3ui-vue/m3ui-vue"', 'entry: "@m3ui-vue/m3ui-vue/chart"').replace('## Demo\n\nSee the demo page.\n', '')
    const r = run(writeContent({ 'components/MButton.md': card }), { batch: 'MButton' })
    const msgs = messages(r, 'content/components/MButton.md').join('\n')
    expect(msgs).toContain('unknown field "bogus"')
    expect(msgs).toContain('category "inputs" must be "buttons"')
    expect(msgs).toContain('must be "@m3ui-vue/m3ui-vue"')
    expect(msgs).toContain('required section "## Demo" is missing')
  })

  it('references: wrong SHA, line out of range, missing file, bad syntax; several ranges and a glob are valid', () => {
    const sources = [
      'pkg:src/components/MButton.vue:1-5,10-12',
      'pkg:src/components/MButton.vue:99999',
      'pkg:src/components/NoSuch.vue:1',
      'docs@0000000:src/main.ts:1',
      'not a ref',
    ]
    const r = run(writeContent({ 'components/MButton.md': buttonCard({ sources }) }), { batch: 'MButton' })
    const errs = messages(r, 'content/components/MButton.md').filter((m) => m.startsWith('error')).join('\n')
    expect(errs).toContain('line 99999 out of range')
    expect(errs).toContain('NoSuch.vue')
    expect(errs).toContain('SHA 0000000')
    expect(errs).toContain('invalid source reference "not a ref"')
    expect(errs).not.toContain('1-5,10-12')
  })

  it('--batch limits checking to the selected names; an unknown batch name is an error', () => {
    const content = writeContent({ 'components/MButton.md': buttonCard({ example: '<MButton nope="1" />' }), 'components/MAlert.md': 'broken' })
    const only = run(content, { batch: 'MAlert' })
    expect(codes(only, 'content/components/MButton.md')).toEqual([])
    expect(codes(only, 'content/components/MAlert.md')).toContain('frontmatter')
    const unknown = run(content, { batch: 'c99-nope' })
    expect(unknown.issues.some((i) => i.code === 'batch')).toBe(true)
  })

  it('empty content: coverage 0/251, an error for each missing component', () => {
    const r = run(writeContent({}))
    expect(r.coverage.components.total).toBe(251)
    expect(r.coverage.components.done).toBe(0)
    expect(r.ok).toBe(false)
    expect(r.issues.filter((i) => i.code === 'coverage' && i.file?.startsWith('content/components/')).length).toBe(251)
  })
})

// Needs the Material Web clone (.cache/material-web), which fetch-sources does not create by default.
const hasMaterialWeb = fs.existsSync(path.join(paths.cache, 'material-web'))
describe.skipIf(!hasCache || !hasMaterialWeb)('check-coverage: Material Web (spec)', () => {
  const spec = ({ id = 'material-web-demo', m3ui = '[MButton]', md = '[md-filled-button]', sources = ['material-web@875a8b6:README.md:1-3,5-6'], body = '## Summary\n\nDemo. (source: material-web@875a8b6:README.md:1)\n' } = {}) => [
    '---', `id: ${id}`, 'kind: spec', 'group: material-web', 'title: "Demo"', 'summary: "Demo spec."', `mdElements: ${md}`, 'mdStatus: stable', `m3ui: ${m3ui}`,
    'keywords: [demo, spec, a, b]', `sources: [${sources.map((s) => `"${s}"`).join(', ')}]`, VERIFIED, '---', '', body,
  ].join('\n')

  it('a valid spec card passes', () => {
    const r = run(writeContent({ 'material-web/components/demo.md': spec() }), { batch: 'material-web' })
    expect(messages(r).filter((m) => m.startsWith('error'))).toEqual([])
    expect(r.coverage.specs).toEqual({ total: 1, done: 1, missing: 0 })
  })

  it('detects a bad id, a missing M3UI component, a missing md-* element and a foreign SHA', () => {
    const r = run(writeContent({ 'material-web/components/demo.md': spec({ id: 'wrong', m3ui: '[MNoSuch]', md: '[md-no-such-thing]', sources: ['material-web@1111111:README.md:1'] }) }), { batch: 'material-web' })
    const msgs = messages(r).join('\n')
    expect(msgs).toContain('must be "material-web-demo"')
    expect(msgs).toContain('"MNoSuch" is not a component or value')
    expect(msgs).toContain('"md-no-such-thing" is not registered')
    expect(msgs).toContain('differs from the Material Web pin')
  })

  it('the same md-* element in two cards is an error', () => {
    const r = run(writeContent({ 'material-web/components/a.md': spec({ id: 'material-web-a' }), 'material-web/components/b.md': spec({ id: 'material-web-b' }) }), { batch: 'material-web' })
    expect(messages(r).join('\n')).toContain('is also described by')
  })

  it('a missing material-web directory for a selected group is a coverage error', () => {
    const r = run(writeContent({}), { batch: 'material-web' })
    expect(r.issues.some((i) => i.code === 'coverage' && i.file === 'content/material-web')).toBe(true)
  })
})

describe.skipIf(!hasCache)('check-coverage: command line', () => {
  const cli = (args) => spawnSync(process.execPath, [path.join(TOOL_ROOT, 'scripts', 'check-coverage.ts'), ...args], { encoding: 'utf8' })

  it('exit code 1 and JSON on errors, exit code 0 without errors', () => {
    const bad = cli(['--content', writeContent({ 'components/MButton.md': 'broken' }), '--batch', 'MButton', '--json'])
    expect(bad.status).toBe(1)
    const parsed = JSON.parse(bad.stdout)
    expect(parsed.ok).toBe(false)
    expect(parsed.errors).toBeGreaterThan(0)
    const good = cli(['--content', writeContent({ 'components/MButton.md': buttonCard() }), '--batch', 'MButton', '--json'])
    expect(good.status).toBe(0)
    expect(JSON.parse(good.stdout)).toMatchObject({ ok: true, mode: 'batch', batch: 'MButton' })
  })

  it('--strict treats warnings as errors', () => {
    const content = writeContent({ 'components/MButton.md': buttonCard({ sources: ['pkg:dist/api.json'], prose: 'Source cited (source: pkg:src/components/MButton.vue:1) but not listed.' }) })
    const lenient = cli(['--content', content, '--batch', 'MButton'])
    const strict = cli(['--content', content, '--batch', 'MButton', '--strict'])
    expect(lenient.status).toBe(0)
    expect(strict.status).toBe(1)
  })
})

describe('check-coverage: helper functions', () => {
  it('splitUnion and unionLiterals', () => {
    expect(splitUnion('"a" | "b" | Foo<"x" | "y">')).toEqual(['"a"', '"b"', 'Foo<"x" | "y">'])
    expect([...unionLiterals('"a" | "b" | undefined', () => null)]).toEqual(['a', 'b'])
    expect(unionLiterals('string', () => null)).toBeNull()
    expect(unionLiterals('"a" | string', () => null)).toBeNull()
    expect([...unionLiterals('Alias | "c"', (n) => (n === 'Alias' ? '"a" | "b"' : null))].sort()).toEqual(['a', 'b', 'c'])
  })

  it('anchorsOf: GitHub-style anchors', () => {
    expect([...anchorsOf('# Gaps\n\n## No window insets\n\n<a id="custom"></a>')].sort()).toEqual(['custom', 'gaps', 'no-window-insets'])
  })
})
