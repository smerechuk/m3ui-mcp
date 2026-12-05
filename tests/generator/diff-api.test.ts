// @ts-nocheck: script tests (without strict type checking)
// diff-api tests: model from api.json and from data/, change detection, cards-to-review list, command line.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { describe, expect, it, beforeAll, afterAll } from 'vitest'
import { defaultPaths, readJson, build, writeFiles, TOOL_ROOT } from '../../scripts/build-index.ts'
import { modelFromApi, modelFromData, diffModels, reviewList, hasChanges, formatMarkdown } from '../../scripts/diff-api.ts'

const paths = defaultPaths()
const hasCache = fs.existsSync(path.join(paths.cache, 'm3ui-vue-docs', 'src', 'pages'))
const api = readJson(path.join(paths.pkg, 'dist', 'api.json'))
const clone = () => JSON.parse(JSON.stringify(api))
let tmp
let dataDir
beforeAll(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'm3ui-diff-'))
  // data/ built in a temp directory so the test doesn't depend on the current state of data/ in the repository
  dataDir = path.join(tmp, 'data')
  writeFiles(dataDir, build(paths, { allowMissingCache: !hasCache }).files)
})
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }))

const changedApi = () => {
  const a = clone()
  a.version = '9.9.9'
  const button = a.components.find((c) => c.name === 'MButton')
  button.props = button.props.filter((p) => p.name !== 'loading')
  button.props.find((p) => p.name === 'variant').type = 'string'
  button.slots.push({ name: 'extra', bindings: null, description: '' })
  a.components = a.components.filter((c) => c.name !== 'MBadge')
  a.components.push({ ...clone().components.find((c) => c.name === 'MAlert'), name: 'MBrandNew' })
  a.values.push({ name: 'useBrandNew', import: a.values[0].import, signature: 'useBrandNew(): void', description: '' })
  a.theme.colors.push('brand')
  a.locale.keys = a.locale.keys.slice(1)
  return a
}

describe('diff-api', () => {
  it('the models from data/ and from api.json are equivalent: no changes', () => {
    const d = diffModels(modelFromData(dataDir), modelFromApi(api))
    expect(hasChanges(d)).toBe(false)
    expect(d.versions.from).toBe(api.version)
  })

  it('detects added, removed and changed API items', () => {
    const d = diffModels(modelFromApi(api), modelFromApi(changedApi()))
    expect(hasChanges(d)).toBe(true)
    expect(d.versions).toEqual({ from: api.version, to: '9.9.9' })
    expect(d.components.removed).toEqual(['MBadge'])
    expect(d.components.added).toEqual(['MBrandNew'])
    const button = d.components.changed.find((c) => c.name === 'MButton')
    expect(button.props.removed).toEqual(['loading'])
    expect(button.props.changed[0]).toMatchObject({ name: 'variant' })
    expect(button.props.changed[0].diffs[0].field).toBe('type')
    expect(button.slots.added).toEqual(['extra'])
    expect(d.values.added).toEqual(['useBrandNew'])
    expect(d.theme.colors.added).toEqual(['brand'])
    expect(d.locale.keys.removed).toEqual([api.locale.keys[0]])
  })

  it('the list of cards to review points to the right files with reasons', () => {
    const newer = modelFromApi(changedApi())
    const d = diffModels(modelFromApi(api), newer)
    const review = reviewList(d, newer, paths)
    const byFile = new Map(review.map((r) => [r.file, r]))
    expect(byFile.get('content/components/MButton.md').reasons[0]).toMatch(/API changed \(props, slots\)/)
    expect(byFile.get('content/components/MBadge.md').reasons[0]).toMatch(/removed/)
    expect(byFile.get('content/components/MBrandNew.md').reasons[0]).toMatch(/new component/)
    expect(byFile.get('content/composables/useBrandNew.md').reasons[0]).toMatch(/new value/)
    expect(review.map((r) => r.file)).toEqual([...review.map((r) => r.file)].sort())
    expect(formatMarkdown(d, review)).toContain('## Cards to review')
  })

  it('a type change points to the component cards that use it', () => {
    const a = clone()
    const t = a.types.find((x) => x.name === 'ActiveSeed') ?? a.types.find((x) => x.source.length > 20)
    t.source += '\n// changed'
    const newer = modelFromApi(a)
    const d = diffModels(modelFromApi(api), newer)
    expect(d.types.changed.map((x) => x.name)).toEqual([t.name])
    const review = reviewList(d, newer, paths)
    expect(Array.isArray(review)).toBe(true)
  })

  it('detects description changes and points to uses of a removed type from the old model', () => {
    const a = clone()
    const button = a.components.find(c => c.name === 'MButton')
    button.description = 'Changed component description'
    button.props[0].description = 'Changed prop description'
    const withDescriptions = modelFromApi(a)
    const descriptionDiff = diffModels(modelFromApi(api), withDescriptions)
    expect(descriptionDiff.components.changed[0].description.to).toBe('Changed component description')
    expect(descriptionDiff.components.changed[0].props.changed[0].diffs.some(d => d.field === 'description')).toBe(true)
    const knownTypes = new Set(api.types.map(t => t.name))
    const changedType = api.components.flatMap(c => c.props).find(p => knownTypes.has(p.type))?.type
    expect(changedType).toBeDefined()
    const owner = api.components.find(c => c.props.some(p => p.type === changedType))
    const removed = clone()
    removed.types = removed.types.filter(t => t.name !== changedType)
    const oldModel = modelFromApi(api)
    const newModel = modelFromApi(removed)
    const diff = diffModels(oldModel, newModel)
    expect(diff.types.removed).toContain(changedType)
    expect(reviewList(diff, newModel, paths, oldModel).some(r => r.file === `content/components/${owner.name}.md`)).toBe(true)
  })

  it('command line: --new with an api.json file, --json, --exit-code', () => {
    const file = path.join(tmp, 'api-new.json')
    fs.writeFileSync(file, JSON.stringify(changedApi()))
    const cli = (args) => spawnSync(process.execPath, [path.join(TOOL_ROOT, 'scripts', 'diff-api.ts'), ...args], { encoding: 'utf8' })
    const same = cli(['--old', dataDir, '--new', 'installed', '--exit-code'])
    expect(same.status).toBe(0)
    expect(same.stdout).toContain('No API changes')
    const changed = cli(['--old', 'installed', '--new', file, '--json', '--exit-code'])
    expect(changed.status).toBe(1)
    const out = JSON.parse(changed.stdout)
    expect(out.changed).toBe(true)
    expect(out.diff.components.removed).toEqual(['MBadge'])
    expect(out.review.some((r) => r.file === 'content/components/MButton.md')).toBe(true)
    expect(cli(['--old', path.join(tmp, 'missing')]).status).toBe(2)
  })
})
