#!/usr/bin/env node
// diff-api.mjs: porównanie dwóch wersji API (api.json) i lista kart kuratorowanych do ponownego przejrzenia
// po aktualizacji biblioteki. Tabele API w data/ odświeża build-index.mjs automatycznie; tutaj chodzi o opisy ręczne.
//
// Użycie:
//   node scripts/diff-api.mjs [--old <źródło>] [--new <źródło>] [--json] [--exit-code]
//
//   <źródło> to jedno z:
//     data            poprzedni wynik budowania (tools/m3ui-mcp/data/*.json): domyślne --old
//     installed       zainstalowany pakiet @m3ui-vue/m3ui-vue (tools/m3ui-mcp/node_modules, potem aplikacja): domyślne --new
//     <plik>.json     plik api.json (np. z `npm pack` nowej wersji rozpakowanej do katalogu tymczasowego)
//     <katalog>       katalog pakietu (z dist/api.json) albo katalog data/
//   --json        wynik jako JSON      --exit-code   kod 1, gdy są zmiany (domyślnie 0)
//
// Typowy przebieg aktualizacji: podbicie wersji w package.json → npm install → `diff-api` (porównuje data/ z nowym
// pakietem) → przejrzenie wskazanych kart → `build-index` → `check-coverage` → testy.
// Bez sieci i bez zapisu plików.

import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import {
  defaultPaths, parseArgs, readJson, exists, cmp, sortBy, uniqSorted, computeTypeUsage, valueKind, toPosix, TOOL_ROOT
} from './build-index.mjs'

// ─── Ujednolicony model API ───────────────────────────────────────────────────────────────────────

const byName = list => new Map(list.map(x => [x.name, x]))

/** Model z api.json. */
export function modelFromApi(api) {
  return {
    version: api.version ?? null,
    entries: uniqSorted((api.entries ?? []).map(e => (typeof e === 'string' ? e : e.name ?? e.import ?? JSON.stringify(e)))),
    components: byName((api.components ?? []).map(c => ({
      name: c.name,
      entry: c.import,
      props: byName((c.props ?? []).map(p => ({ name: p.name, type: p.type, required: !!p.required, default: p.default ?? null, model: !!p.model }))),
      events: byName((c.events ?? []).map(e => ({ name: e.name, args: e.args ?? '' }))),
      slots: byName((c.slots ?? []).map(s => ({ name: s.name, bindings: s.bindings ?? null }))),
      exposed: byName((c.exposed ?? []).map(x => ({ name: x.name, type: x.type ?? '' })))
    }))),
    values: byName((api.values ?? []).map(v => ({ name: v.name, entry: v.import, signature: v.signature, kind: valueKind(v) }))),
    types: byName((api.types ?? []).map(t => ({ name: t.name, entry: t.import, source: t.source }))),
    theme: Object.fromEntries(Object.entries(api.theme ?? {}).map(([k, v]) => [k, uniqSorted(Array.isArray(v) ? v.map(String) : [])])),
    localeKeys: uniqSorted(api.locale?.keys ?? []),
    localePresets: uniqSorted(api.locale?.presets ?? []),
    typeUsage: null,
    raw: api
  }
}

/** Model z poprzedniego wyniku budowania (data/*.json), w kształcie api.json tam, gdzie to możliwe. */
export function modelFromData(dir) {
  const read = n => readJson(path.join(dir, n))
  const components = read('components.json').items.map(c => ({
    name: c.name,
    import: c.entry,
    props: c.api.props,
    events: c.api.events,
    slots: c.api.slots,
    exposed: c.api.exposed
  }))
  const values = read('values.json').items.map(v => ({ name: v.name, import: v.entry, signature: v.signature }))
  const types = read('types.json').items.map(t => ({ name: t.name, import: t.entry, source: t.source }))
  const tokens = read('tokens.json').groups
  const locale = read('locale.json')
  const manifest = exists(path.join(dir, 'manifest.json')) ? read('manifest.json') : null
  const nuxt = exists(path.join(dir, 'nuxt.json')) ? read('nuxt.json') : null
  const theme = {
    colors: tokens.color?.map(t => t.name) ?? [],
    text: tokens.typescale?.map(t => t.name) ?? [],
    radius: tokens.radius?.map(t => t.name) ?? [],
    shadow: tokens.elevation?.map(t => t.name) ?? [],
    ease: tokens.easing?.map(t => t.name) ?? [],
    duration: tokens.duration?.map(t => t.name) ?? [],
    utilities: tokens.utilities?.map(t => t.name) ?? [],
    palettes: tokens.palettes?.map(t => t.name) ?? []
  }
  const entries = uniqSorted([...components.map(c => c.import), ...values.map(v => v.import)])
  const api = { version: manifest?.packages?.['@m3ui-vue/m3ui-vue'] ?? null, entries, components, values, types, theme, locale: { keys: locale.keys.map(k => k.key), presets: locale.presets.map(p => p.name) } }
  void nuxt
  return modelFromApi(api)
}

/** Rozpoznaje źródło z linii poleceń. */
export function loadSource(spec, paths) {
  if (spec === 'data') return modelFromData(paths.out)
  if (spec === 'installed') return modelFromApi(readJson(path.join(paths.pkg, 'dist', 'api.json')))
  const abs = path.resolve(spec)
  if (!exists(abs)) throw new Error(`Brak źródła: ${spec}`)
  if (fs.statSync(abs).isFile()) return modelFromApi(readJson(abs))
  if (exists(path.join(abs, 'components.json'))) return modelFromData(abs)
  for (const rel of ['dist/api.json', 'package/dist/api.json', 'api.json']) {
    if (exists(path.join(abs, rel))) return modelFromApi(readJson(path.join(abs, rel)))
  }
  throw new Error(`Katalog ${spec} nie zawiera dist/api.json ani data/components.json`)
}

// ─── Porównanie ───────────────────────────────────────────────────────────────────────────────────

function diffMaps(oldMap, newMap, fields) {
  const added = []
  const removed = []
  const changed = []
  for (const [name, n] of newMap) {
    const o = oldMap.get(name)
    if (!o) { added.push(name); continue }
    const diffs = fields.filter(f => JSON.stringify(o[f] ?? null) !== JSON.stringify(n[f] ?? null)).map(f => ({ field: f, from: o[f] ?? null, to: n[f] ?? null }))
    if (diffs.length) changed.push({ name, diffs })
  }
  for (const name of oldMap.keys()) if (!newMap.has(name)) removed.push(name)
  return { added: added.sort(cmp), removed: removed.sort(cmp), changed: sortBy(changed, c => c.name) }
}

const diffLists = (a, b) => ({ added: b.filter(x => !a.includes(x)).sort(cmp), removed: a.filter(x => !b.includes(x)).sort(cmp) })

export function diffModels(oldM, newM) {
  const comp = diffMaps(oldM.components, newM.components, ['entry'])
  const componentChanges = []
  for (const [name, n] of newM.components) {
    const o = oldM.components.get(name)
    if (!o) continue
    const parts = {}
    for (const key of ['props', 'events', 'slots', 'exposed']) {
      const d = diffMaps(o[key], n[key], key === 'props' ? ['type', 'required', 'default', 'model'] : key === 'events' ? ['args'] : key === 'slots' ? ['bindings'] : ['type'])
      if (d.added.length || d.removed.length || d.changed.length) parts[key] = d
    }
    const entry = o.entry !== n.entry ? { from: o.entry, to: n.entry } : null
    if (Object.keys(parts).length || entry) componentChanges.push({ name, entry, ...parts })
  }
  const values = diffMaps(oldM.values, newM.values, ['entry', 'signature', 'kind'])
  const types = diffMaps(oldM.types, newM.types, ['entry', 'source'])
  const theme = {}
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
    components: { added: comp.added, removed: comp.removed, changed: sortBy(componentChanges, c => c.name) },
    values,
    types,
    theme,
    locale: { keys: locale, presets }
  }
}

// ─── Karty do przejrzenia ─────────────────────────────────────────────────────────────────────────

/**
 * Które pliki treści przejrzeć: karta komponentu/composable/dyrektywy ze zmianą, karty komponentów używających
 * zmienionego typu, karty z odnośnikami do usuniętych nazw oraz brakujące karty dla nowych pozycji.
 */
export function reviewList(diff, newModel, paths) {
  const cardExists = rel => exists(path.join(paths.content, ...rel.split('/')))
  const out = new Map()
  const add = (file, reason) => {
    if (!out.has(file)) out.set(file, { file: `content/${file}`, exists: cardExists(file), reasons: [] })
    out.get(file).reasons.push(reason)
  }
  const valueFile = (name, kind) => (kind === 'directive' ? `directives/${name}.md` : `composables/${name}.md`)
  for (const c of diff.components.changed) add(`components/${c.name}.md`, 'API changed (' + ['props', 'events', 'slots', 'exposed'].filter(k => c[k]).join(', ') + (c.entry ? ', entry point' : '') + ')')
  for (const n of diff.components.added) add(`components/${n}.md`, 'new component: card required')
  for (const n of diff.components.removed) add(`components/${n}.md`, 'component removed: delete the card and fix references')
  const kindOf = name => newModel.values.get(name)?.kind ?? (/^v[A-Z]/.test(name) ? 'directive' : 'composable')
  for (const v of diff.values.changed) add(valueFile(v.name, kindOf(v.name)), `signature or entry point changed (${v.diffs.map(d => d.field).join(', ')})`)
  for (const n of diff.values.added) add(valueFile(n, kindOf(n)), 'new value: card (or "covers" in another card) required')
  for (const n of diff.values.removed) add(valueFile(n, kindOf(n)), 'value removed: delete the card or the "covers" entry')
  // karty komponentów i wartości używających zmienionych typów
  const changedTypes = new Set([...diff.types.changed.map(t => t.name), ...diff.types.removed])
  if (changedTypes.size && newModel.raw) {
    const usage = computeTypeUsage(newModel.raw)
    for (const t of changedTypes) {
      for (const u of usage.get(t) ?? []) {
        if (u.kind === 'component') add(`components/${u.name}.md`, `type ${t} changed (${u.where})`)
        else if (u.kind === 'value') add(valueFile(u.name, kindOf(u.name)), `type ${t} changed (${u.where})`)
      }
    }
  }
  // zasady i przepisy odwołujące się do usuniętych lub zmienionych nazw
  const gone = new Set([...diff.components.removed, ...diff.values.removed, ...diff.types.removed])
  const tokenGone = Object.entries(diff.theme).flatMap(([, d]) => d.removed)
  if (gone.size || tokenGone.length) {
    for (const dir of ['components', 'composables', 'directives', 'foundations', 'expressive', 'nuxt', 'recipes', 'examples']) {
      const base = path.join(paths.content, dir)
      if (!exists(base)) continue
      for (const f of fs.readdirSync(base).filter(n => n.endsWith('.md') || n.endsWith('.json')).sort(cmp)) {
        const text = fs.readFileSync(path.join(base, f), 'utf8')
        for (const n of [...gone, ...tokenGone]) {
          if (new RegExp(`(?<![\\w$-])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w$-])`).test(text)) add(`${dir}/${f}`, `mentions removed name "${n}"`)
        }
      }
    }
  }
  // zmiany tokenów: zasady z odpowiedniej grupy
  const themeGuideline = { colors: ['color', 'dark-mode-and-contrast'], text: ['typography'], radius: ['shape'], shadow: ['elevation'], ease: ['motion'], duration: ['motion'], palettes: ['dynamic-color-and-palettes'], utilities: ['interaction-states'] }
  for (const group of Object.keys(diff.theme)) {
    for (const f of themeGuideline[group] ?? []) if (cardExists(`foundations/${f}.md`)) add(`foundations/${f}.md`, `theme ${group} changed`)
  }
  if (diff.locale.keys.added.length || diff.locale.keys.removed.length || diff.locale.presets.added.length || diff.locale.presets.removed.length) {
    if (cardExists('foundations/i18n.md')) add('foundations/i18n.md', 'locale keys or presets changed')
    if (cardExists('recipes/polish-locale.md')) add('recipes/polish-locale.md', 'locale keys changed')
  }
  return sortBy([...out.values()].map(r => ({ ...r, reasons: uniqSorted(r.reasons) })), r => r.file)
}

export function hasChanges(diff) {
  const nonEmpty = (d) => d.added.length > 0 || d.removed.length > 0 || (d.changed?.length ?? 0) > 0
  return nonEmpty(diff.entries) || nonEmpty(diff.components) || nonEmpty(diff.values) || nonEmpty(diff.types) ||
    Object.keys(diff.theme).length > 0 || nonEmpty(diff.locale.keys) || nonEmpty(diff.locale.presets)
}

// ─── Wynik ────────────────────────────────────────────────────────────────────────────────────────

const cut = (s, n = 90) => { const t = String(s ?? '').replace(/\s+/g, ' '); return t.length > n ? `${t.slice(0, n - 1)}…` : t }
const fmt = v => (v === null || v === undefined ? '∅' : cut(typeof v === 'string' ? v : JSON.stringify(v)))

export function formatMarkdown(diff, review) {
  const out = []
  out.push(`# API diff: ${diff.versions.from ?? '?'} → ${diff.versions.to ?? '?'}`)
  const list = (title, items) => { if (items.length) out.push(`\n**${title}** (${items.length}): ${items.join(', ')}`) }
  out.push('')
  list('Entry points added', diff.entries.added)
  list('Entry points removed', diff.entries.removed)
  list('Components added', diff.components.added)
  list('Components removed', diff.components.removed)
  for (const c of diff.components.changed) {
    out.push(`\n### ${c.name}`)
    if (c.entry) out.push(`- entry point: ${c.entry.from} → ${c.entry.to}`)
    for (const key of ['props', 'events', 'slots', 'exposed']) {
      const d = c[key]
      if (!d) continue
      if (d.added.length) out.push(`- ${key} added: ${d.added.join(', ')}`)
      if (d.removed.length) out.push(`- ${key} removed: ${d.removed.join(', ')}`)
      for (const ch of d.changed) out.push(`- ${key} ${ch.name}: ${ch.diffs.map(x => `${x.field} ${fmt(x.from)} → ${fmt(x.to)}`).join('; ')}`)
    }
  }
  list('Values added', diff.values.added)
  list('Values removed', diff.values.removed)
  for (const v of diff.values.changed) out.push(`- value ${v.name}: ${v.diffs.map(x => `${x.field} ${fmt(x.from)} → ${fmt(x.to)}`).join('; ')}`)
  list('Types added', diff.types.added)
  list('Types removed', diff.types.removed)
  for (const t of diff.types.changed) out.push(`- type ${t.name}: ${t.diffs.map(x => x.field).join(', ')} changed`)
  for (const [group, d] of Object.entries(diff.theme)) {
    if (d.added.length) out.push(`\n**Theme ${group} added**: ${d.added.join(', ')}`)
    if (d.removed.length) out.push(`\n**Theme ${group} removed**: ${d.removed.join(', ')}`)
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

function main() {
  const args = parseArgs(process.argv.slice(2), { 'old': 'string', 'new': 'string', 'json': 'boolean', 'exit-code': 'boolean', 'help': 'boolean' })
  if (args.help) {
    console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 17).map(l => l.replace(/^\/\/ ?/, '')).join('\n'))
    return 0
  }
  const paths = defaultPaths()
  const oldModel = loadSource(args.old ?? 'data', paths)
  const newModel = loadSource(args.new ?? 'installed', paths)
  const diff = diffModels(oldModel, newModel)
  const review = reviewList(diff, newModel, paths)
  const changed = hasChanges(diff)
  if (args.json) process.stdout.write(JSON.stringify({ changed, diff, review }, null, 1) + '\n')
  else if (!changed) console.log(`No API changes (${diff.versions.from ?? '?'} → ${diff.versions.to ?? '?'}). Source: ${toPosix(path.relative(TOOL_ROOT, path.resolve(args.old ?? 'data')))}`)
  else process.stdout.write(formatMarkdown(diff, review))
  return args['exit-code'] && changed ? 1 : 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { process.exitCode = main() } catch (e) { console.error(`diff-api: ${e.message}`); process.exitCode = 2 }
}
