#!/usr/bin/env node
// diff-api.ts: compare two API versions (api.json) and list curated cards that need re-review
// after a library update. API tables in data/ are refreshed automatically by build-index.ts; this is for manual descriptions.
//
// Usage:
//   node scripts/diff-api.ts [--old <source>] [--new <source>] [--json] [--exit-code]
//
//   <source> is one of:
//     data            previous build output (tools/m3ui-mcp/data/*.json): default --old
//     installed       installed @m3ui-vue/m3ui-vue package (tools/m3ui-mcp/node_modules, then app): default --new
//     <file>.json     an api.json file (e.g. from `npm pack` of a new version unpacked to a temp dir)
//     <dir>           a package directory (with dist/api.json) or a data/ directory
//   --json        result as JSON       --exit-code   exit 1 when there are changes (default 0)
//
// Typical update flow: bump version in package.json → npm install → `diff-api` (compares data/ with new
// package) → review indicated cards → `build-index` → `check-coverage` → tests.
// No network, no file writes.

import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import {
  defaultPaths, parseArgs, readJson, exists, cmp, sortBy, uniqSorted, computeTypeUsage, valueKind, toPosix, TOOL_ROOT, exposedType, fillMissingSignatures, normalizeApi } from './build-index.ts'

// ─── Unified API model ───────────────────────────────────────────────────────────────────────────

const byName = (list: any[]): Map<string, any> => new Map(list.map((x: any) => [x.name, x]))

/** Model from api.json; exposed types are normalized like build-index does (pkgDir: source of the instance-ref declarations). */
export function modelFromApi(raw: any, pkgDir: string = defaultPaths().pkg): any {
  const api = normalizeApi(structuredClone(raw), pkgDir)
  // A copy: build-index fills the same signatures, and the caller's api object stays as it was read
  const values = (api.values ?? []).map((v: any) => ({ ...v }))
  fillMissingSignatures(values, pkgDir)
  return {
    version: api.version ?? null,
    entries: uniqSorted((api.entries ?? []).map((e: any) => (typeof e === 'string' ? e : e.name ?? e.import ?? JSON.stringify(e)))),
    components: byName((api.components ?? []).map((c: any) => ({
      name: c.name,
      entry: c.import,
      description: c.description ?? '',
      props: byName((c.props ?? []).map((p: any) => ({ name: p.name, type: p.type, required: !!p.required, default: p.default ?? null, model: !!p.model, description: p.description ?? '' }))),
      events: byName((c.events ?? []).map((e: any) => ({ name: e.name, args: e.args ?? '', description: e.description ?? '' }))),
      slots: byName((c.slots ?? []).map((s: any) => ({ name: s.name, bindings: s.bindings ?? null, description: s.description ?? '' }))),
      exposed: byName((c.exposed ?? []).map((x: any) => ({ name: x.name, type: exposedType(pkgDir, c.name, x.name, x.type ?? ''), description: x.description ?? '' })))
    }))),
    values: byName(values.map((v: any) => ({ name: v.name, entry: v.import, signature: v.signature, kind: valueKind(v), description: v.description ?? '' }))),
    types: byName((api.types ?? []).map((t: any) => ({ name: t.name, entry: t.import, source: t.source }))),
    theme: Object.fromEntries(Object.entries(api.theme ?? {}).map(([k, v]) => [k, uniqSorted(Array.isArray(v) ? v.map(String) : [])])),
    localeKeys: uniqSorted(api.locale?.keys ?? []),
    localePresets: uniqSorted(api.locale?.presets ?? []),
    typeUsage: null,
    raw: api
  }
}

/** Model from the previous build output (data/*.json), shaped like api.json where possible. */
export function modelFromData(dir: string): any {
  const read = (n: string) => readJson(path.join(dir, n))
  const components = read('components.json').items.map((c: any) => ({
    name: c.name,
    import: c.entry,
    description: c.description,
    props: c.api.props,
    events: c.api.events,
    slots: c.api.slots,
    exposed: c.api.exposed
  }))
  const values = read('values.json').items.map((v: any) => ({ name: v.name, import: v.entry, signature: v.signature, description: v.description }))
  const types = read('types.json').items.map((t: any) => ({ name: t.name, import: t.entry, source: t.source }))
  const tokens = read('tokens.json').groups
  const locale = read('locale.json')
  const manifest = exists(path.join(dir, 'manifest.json')) ? read('manifest.json') : null
  const nuxt = exists(path.join(dir, 'nuxt.json')) ? read('nuxt.json') : null
  const theme = {
    colors: tokens.color?.map((t: any) => t.name) ?? [],
    text: tokens.typescale?.map((t: any) => t.name) ?? [],
    radius: tokens.radius?.map((t: any) => t.name) ?? [],
    shadow: tokens.elevation?.map((t: any) => t.name) ?? [],
    ease: tokens.easing?.map((t: any) => t.name) ?? [],
    duration: tokens.duration?.map((t: any) => t.name) ?? [],
    utilities: tokens.utilities?.map((t: any) => t.name) ?? [],
    palettes: tokens.palettes?.map((t: any) => t.name) ?? []
  }
  const entries = uniqSorted([...components.map((c: any) => c.import), ...values.map((v: any) => v.import)])
  const api = { version: manifest?.packages?.['@m3ui-vue/m3ui-vue'] ?? null, entries, components, values, types, theme, locale: { keys: locale.keys.map((k: any) => k.key), presets: locale.presets.map((p: any) => p.name) } }
  void nuxt
  return modelFromApi(api)
}

/** Resolves the source from the command line. */
export function loadSource(spec: string, paths: any): any {
  if (spec === 'data') return modelFromData(paths.out)
  if (spec === 'installed') return modelFromApi(readJson(path.join(paths.pkg, 'dist', 'api.json')))
  const abs = path.resolve(spec)
  if (!exists(abs)) throw new Error(`Source not found: ${spec}`)
  if (fs.statSync(abs).isFile()) return modelFromApi(readJson(abs))
  if (exists(path.join(abs, 'components.json'))) return modelFromData(abs)
  for (const rel of ['dist/api.json', 'package/dist/api.json', 'api.json']) {
    if (exists(path.join(abs, rel))) return modelFromApi(readJson(path.join(abs, rel)))
  }
  throw new Error(`Directory ${spec} contains neither dist/api.json nor data/components.json`)
}

// ─── Comparison ──────────────────────────────────────────────────────────────────────────────────

function diffMaps(oldMap: Map<string, any>, newMap: Map<string, any>, fields: string[]): any {
  const added: string[] = []
  const removed: string[] = []
  const changed: any[] = []
  for (const [name, n] of newMap) {
    const o = oldMap.get(name)
    if (!o) { added.push(name); continue }
    const diffs = fields.filter(f => JSON.stringify(o[f] ?? null) !== JSON.stringify(n[f] ?? null)).map(f => ({ field: f, from: o[f] ?? null, to: n[f] ?? null }))
    if (diffs.length) changed.push({ name, diffs })
  }
  for (const name of oldMap.keys()) if (!newMap.has(name)) removed.push(name)
  return { added: added.sort(cmp), removed: removed.sort(cmp), changed: sortBy(changed, (c: any) => c.name) }
}

const diffLists = (a: string[], b: string[]): any => ({ added: b.filter(x => !a.includes(x)).sort(cmp), removed: a.filter(x => !b.includes(x)).sort(cmp) })

export function diffModels(oldM: any, newM: any): any {
  const comp = diffMaps(oldM.components, newM.components, ['entry', 'description'])
  const componentChanges: any[] = []
  for (const [name, n] of newM.components) {
    const o = oldM.components.get(name)
    if (!o) continue
    const parts: Record<string, any> = {}
    for (const key of ['props', 'events', 'slots', 'exposed']) {
      const fields = key === 'props' ? ['type', 'required', 'default', 'model', 'description'] : key === 'events' ? ['args', 'description'] : key === 'slots' ? ['bindings', 'description'] : ['type', 'description']
      const d = diffMaps(o[key], n[key], fields)
      if (d.added.length || d.removed.length || d.changed.length) parts[key] = d
    }
    const entry = o.entry !== n.entry ? { from: o.entry, to: n.entry } : null
    const description = o.description !== n.description ? { from: o.description, to: n.description } : null
    if (Object.keys(parts).length || entry || description) componentChanges.push({ name, entry, description, ...parts })
  }
  const values = diffMaps(oldM.values, newM.values, ['entry', 'signature', 'kind', 'description'])
  const types = diffMaps(oldM.types, newM.types, ['entry', 'source'])
  const theme: Record<string, any> = {}
  for (const group of uniqSorted([...Object.keys(oldM.theme), ...Object.keys(newM.theme)])) {
    const d = diffLists(oldM.theme[group] ?? [], newM.theme[group] ?? [])
    if (d.added.length || d.removed.length) theme[group] = d
  }
  const locale = diffLists(oldM.localeKeys, newM.localeKeys)
  const presets = diffLists(oldM.localePresets, newM.localePresets)
  const entries = diffLists(oldM.entries, newM.entries)
  return {
    versions: { from: oldM.version, to: newM.version },
    entries,
    components: { added: comp.added, removed: comp.removed, changed: sortBy(componentChanges, (c: any) => c.name) },
    values,
    types,
    theme,
    locale: { keys: locale, presets }
  }
}

// ─── Cards to review ─────────────────────────────────────────────────────────────────────────────

/**
 * Which content files to review: card of a component/composable/directive with a change, cards of components using
 * a changed type, cards referencing removed names, and missing cards for new entries.
 */
export function reviewList(diff: any, newModel: any, paths: any, oldModel: any = null): any[] {
  const cardExists = (rel: string) => exists(path.join(paths.content, ...rel.split('/')))
  const out = new Map<string, any>()
  const add = (file: string, reason: string) => {
    if (!out.has(file)) out.set(file, { file: `content/${file}`, exists: cardExists(file), reasons: [] })
    out.get(file)!.reasons.push(reason)
  }
  const valueFile = (name: string, kind: string) => (kind === 'directive' ? `directives/${name}.md` : `composables/${name}.md`)
  for (const c of diff.components.changed) add(`components/${c.name}.md`, 'API changed (' + ['props', 'events', 'slots', 'exposed'].filter((k: string) => c[k]).join(', ') + (c.entry ? ', entry point' : '') + (c.description ? ', description' : '') + ')')
  for (const n of diff.components.added) add(`components/${n}.md`, 'new component: card required')
  for (const n of diff.components.removed) add(`components/${n}.md`, 'component removed: delete the card and fix references')
  const kindOf = (name: string) => newModel.values.get(name)?.kind ?? oldModel?.values.get(name)?.kind ?? (/^v[A-Z]/.test(name) ? 'directive' : 'composable')
  for (const v of diff.values.changed) add(valueFile(v.name, kindOf(v.name)), `signature, description or entry point changed (${v.diffs.map((d: any) => d.field).join(', ')})`)
  for (const n of diff.values.added) add(valueFile(n, kindOf(n)), 'new value: card (or "covers" in another card) required')
  for (const n of diff.values.removed) add(valueFile(n, kindOf(n)), 'value removed: delete the card or the "covers" entry')
  // When a type is removed its usages still exist in the old model.
  const oldUsage: Map<string, any[]> = oldModel?.raw ? computeTypeUsage(oldModel.raw) : new Map()
  const newUsage: Map<string, any[]> = newModel.raw ? computeTypeUsage(newModel.raw) : new Map()
  const changedTypes = new Set([...diff.types.changed.map((t: any) => t.name), ...diff.types.removed])
  for (const t of changedTypes) {
    const usage = new Map([...(oldUsage.get(t as string) ?? []), ...(newUsage.get(t as string) ?? [])].map((u: any) => [`${u.kind}\0${u.name}\0${u.where}`, u]))
    for (const u of usage.values()) {
      if (u.kind === 'component') add(`components/${u.name}.md`, `type ${t} changed (${u.where})`)
      else if (u.kind === 'value') add(valueFile(u.name, kindOf(u.name)), `type ${t} changed (${u.where})`)
    }
  }
  // guidelines and recipes referencing removed or changed names
  const gone = new Set([...diff.components.removed, ...diff.values.removed, ...diff.types.removed])
  const tokenGone: string[] = Object.entries(diff.theme).flatMap(([, d]: [string, any]) => d.removed)
  if (gone.size || tokenGone.length) {
    for (const dir of ['components', 'composables', 'directives', 'foundations', 'expressive', 'nuxt', 'recipes', 'examples']) {
      const base = path.join(paths.content, dir)
      if (!exists(base)) continue
      for (const f of fs.readdirSync(base).filter(n => n.endsWith('.md') || n.endsWith('.json')).sort(cmp)) {
        const text = fs.readFileSync(path.join(base, f), 'utf8')
        for (const n of [...gone, ...tokenGone]) {
          if (new RegExp(`(?<![\\w$-])${(n as string).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w$-])`).test(text)) add(`${dir}/${f}`, `mentions removed name "${n}"`)
        }
      }
    }
  }
  // token changes: guidelines for the relevant group
  const themeGuideline: Record<string, string[]> = { colors: ['color', 'dark-mode-and-contrast'], text: ['typography'], radius: ['shape'], shadow: ['elevation'], ease: ['motion'], duration: ['motion'], palettes: ['dynamic-color-and-palettes'], utilities: ['interaction-states'] }
  for (const group of Object.keys(diff.theme)) {
    for (const f of themeGuideline[group] ?? []) if (cardExists(`foundations/${f}.md`)) add(`foundations/${f}.md`, `theme ${group} changed`)
  }
  if (diff.locale.keys.added.length || diff.locale.keys.removed.length || diff.locale.presets.added.length || diff.locale.presets.removed.length) {
    if (cardExists('foundations/i18n.md')) add('foundations/i18n.md', 'locale keys or presets changed')
    if (cardExists('recipes/app-locale.md')) add('recipes/app-locale.md', 'locale keys changed')
  }
  return sortBy([...out.values()].map((r: any) => ({ ...r, reasons: uniqSorted(r.reasons) })), (r: any) => r.file)
}

export function hasChanges(diff: any): boolean {
  const nonEmpty = (d: any) => d.added.length > 0 || d.removed.length > 0 || (d.changed?.length ?? 0) > 0
  return nonEmpty(diff.entries) || nonEmpty(diff.components) || nonEmpty(diff.values) || nonEmpty(diff.types) ||
    Object.keys(diff.theme).length > 0 || nonEmpty(diff.locale.keys) || nonEmpty(diff.locale.presets)
}

// ─── Output ──────────────────────────────────────────────────────────────────────────────────────

const cut = (s: any, n = 90): string => { const t = String(s ?? '').replace(/\s+/g, ' '); return t.length > n ? `${t.slice(0, n - 1)}…` : t }
const fmt = (v: any): string => (v === null || v === undefined ? '∅' : cut(typeof v === 'string' ? v : JSON.stringify(v)))

export function formatMarkdown(diff: any, review: any[]): string {
  const out: string[] = []
  out.push(`# API diff: ${diff.versions.from ?? '?'} → ${diff.versions.to ?? '?'}`)
  const list = (title: string, items: string[]) => { if (items.length) out.push(`\n**${title}** (${items.length}): ${items.join(', ')}`) }
  out.push('')
  list('Entry points added', diff.entries.added)
  list('Entry points removed', diff.entries.removed)
  list('Components added', diff.components.added)
  list('Components removed', diff.components.removed)
  for (const c of diff.components.changed) {
    out.push(`\n### ${c.name}`)
    if (c.entry) out.push(`- entry point: ${c.entry.from} → ${c.entry.to}`)
    if (c.description) out.push(`- description: ${fmt(c.description.from)} → ${fmt(c.description.to)}`)
    for (const key of ['props', 'events', 'slots', 'exposed']) {
      const d = c[key]
      if (!d) continue
      if (d.added.length) out.push(`- ${key} added: ${d.added.join(', ')}`)
      if (d.removed.length) out.push(`- ${key} removed: ${d.removed.join(', ')}`)
      for (const ch of d.changed) out.push(`- ${key} ${ch.name}: ${ch.diffs.map((x: any) => `${x.field} ${fmt(x.from)} → ${fmt(x.to)}`).join('; ')}`)
    }
  }
  list('Values added', diff.values.added)
  list('Values removed', diff.values.removed)
  for (const v of diff.values.changed) out.push(`- value ${v.name}: ${v.diffs.map((x: any) => `${x.field} ${fmt(x.from)} → ${fmt(x.to)}`).join('; ')}`)
  list('Types added', diff.types.added)
  list('Types removed', diff.types.removed)
  for (const t of diff.types.changed) out.push(`- type ${t.name}: ${t.diffs.map((x: any) => x.field).join(', ')} changed`)
  for (const [group, d] of Object.entries(diff.theme)) {
    if ((d as any).added.length) out.push(`\n**Theme ${group} added**: ${(d as any).added.join(', ')}`)
    if ((d as any).removed.length) out.push(`\n**Theme ${group} removed**: ${(d as any).removed.join(', ')}`)
  }
  list('Locale keys added', diff.locale.keys.added)
  list('Locale keys removed', diff.locale.keys.removed)
  list('Locale presets added', diff.locale.presets.added)
  list('Locale presets removed', diff.locale.presets.removed)
  out.push('\n## Cards to review')
  if (!review.length) out.push('\nNo curated card is affected.')
  for (const r of review) out.push(`- ${r.file}${r.exists ? '' : ' (missing)'}: ${r.reasons.join('; ')}`)
  return out.join('\n') + '\n'
}

function main(): number {
  const args = parseArgs(process.argv.slice(2), { 'old': 'string', 'new': 'string', 'json': 'boolean', 'exit-code': 'boolean', 'help': 'boolean' })
  if (args.help) {
    console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 17).map((l: string) => l.replace(/^\/\/ ?/, '')).join('\n'))
    return 0
  }
  const paths = defaultPaths()
  const oldModel = loadSource(args.old ?? 'data', paths)
  const newModel = loadSource(args.new ?? 'installed', paths)
  const diff = diffModels(oldModel, newModel)
  const review = reviewList(diff, newModel, paths, oldModel)
  const changed = hasChanges(diff)
  if (args.json) process.stdout.write(JSON.stringify({ changed, diff, review }, null, 1) + '\n')
  else if (!changed) console.log(`No API changes (${diff.versions.from ?? '?'} → ${diff.versions.to ?? '?'}). Source: ${toPosix(path.relative(TOOL_ROOT, path.resolve(args.old ?? 'data')))}`)
  else process.stdout.write(formatMarkdown(diff, review))
  return args['exit-code'] && changed ? 1 : 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { process.exitCode = main() } catch (e) { console.error(`diff-api: ${(e as Error).message}`); process.exitCode = 2 }
}
