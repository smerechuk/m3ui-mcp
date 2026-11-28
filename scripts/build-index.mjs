#!/usr/bin/env node
// build-index.mjs: deterministycznie łączy P1 (zainstalowany pakiet), metadane z .cache i treść content/** w data/*.json.
// Schematy: tools/m3ui-mcp/PLAN.md, sekcja 8. Ten sam stan wejściowy = te same bajty (sortowanie, JSON z wcięciem 1,
// końce wierszy \n, bez dat i ścieżek bezwzględnych). Tabele API pochodzą wyłącznie z dist/api.json.
//
// Użycie:
//   node scripts/build-index.mjs [--out <katalog>] [--content <katalog>] [--check] [--quiet] [--allow-missing-cache]
//     --check                 nic nie zapisuje; kod 1, gdy data/ różni się od wyniku budowania
//     --allow-missing-cache   buduje bez .cache (kategorie "undocumented", brak dem i skanu przykładów)
//
// Moduł eksportuje funkcje wspólne dla check-coverage.mjs i testów; przy imporcie nic nie uruchamia.

import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath, pathToFileURL } from 'node:url'
import YAML from 'yaml'
import MiniSearch from 'minisearch'

export const TOOL_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
function resolveProjectRoot() {
  if (process.env.PACKIO_ROOT) return path.resolve(process.env.PACKIO_ROOT)
  const parent = path.dirname(TOOL_ROOT)
  if (path.basename(parent) === 'tools') return path.dirname(parent)
  for (const sibling of ['packio_wms', 'wms']) {
    const cand = path.join(parent, sibling)
    if (fs.existsSync(path.join(cand, 'CLAUDE.md'))) return cand
  }
  return TOOL_ROOT
}
export const PROJECT_ROOT = resolveProjectRoot()
// Pakiety P1 z własnych zależności narzędzia (wersje przypięte w package.json), a dopiero potem z aplikacji:
// baza wiedzy nie zależy od tego, czy aplikacja Packio ma już M3UI w swoich zależnościach.
export function packageDir(name) {
  const own = path.join(TOOL_ROOT, 'node_modules', ...name.split('/'))
  return fs.existsSync(own) ? own : path.join(PROJECT_ROOT, 'node_modules', ...name.split('/'))
}
export const SCHEMA_VERSION = 1
export const MINISEARCH_VERSION = '7.2.0'
export const MW_REPO = 'https://github.com/material-components/material-web'
export const LIB = '@m3ui-vue/m3ui-vue'
export const SITE = 'https://m3ui.dev'
export const GH = {
  lib: 'https://github.com/SrWither/m3ui-vue',
  nuxtrepo: 'https://github.com/SrWither/m3ui-vue-nuxt',
  docs: 'https://github.com/SrWither/m3ui-vue-docs'
}

/** Słownik kategorii (PLAN.md, sekcja 5), w kolejności menu dokumentacji. */
export const CATEGORIES = [
  { id: 'buttons', label: 'Buttons', labelPl: 'Przyciski' },
  { id: 'inputs', label: 'Inputs', labelPl: 'Pola i kontrolki' },
  { id: 'feedback', label: 'Feedback', labelPl: 'Komunikaty i postęp' },
  { id: 'data-display', label: 'Data display', labelPl: 'Prezentacja danych' },
  { id: 'navigation', label: 'Navigation', labelPl: 'Nawigacja' },
  { id: 'layout', label: 'Layout', labelPl: 'Układ' },
  { id: 'overlays', label: 'Overlays', labelPl: 'Nakładki' },
  { id: 'tables', label: 'Tables', labelPl: 'Tabele' },
  { id: 'utility', label: 'Utility', labelPl: 'Narzędziowe' },
  { id: 'editors', label: 'Editors', labelPl: 'Edytory' },
  { id: 'advanced', label: 'Advanced', labelPl: 'Zaawansowane' },
  { id: 'map', label: 'Map', labelPl: 'Mapa' },
  { id: 'media', label: 'Media', labelPl: 'Multimedia' },
  { id: 'pdf', label: 'PDF', labelPl: 'PDF' },
  { id: 'flow', label: 'Flow', labelPl: 'Diagramy przepływu' },
  { id: 'gantt', label: 'Gantt', labelPl: 'Gantt i harmonogram' },
  { id: 'draw', label: 'Drawing', labelPl: 'Rysowanie' },
  { id: 'floorplan', label: 'Floor plan', labelPl: 'Plan pomieszczeń' },
  { id: 'undocumented', label: 'Undocumented', labelPl: 'Bez strony dema' }
]

/** Decyzje lidera dla komponentów, których strona-gospodarz nie leży w pages/components (PLAN.md 1.4). */
export const LEADER_CATEGORIES = { MSnackbar: 'feedback' }

/** Nagłówki `##` → klucze sekcji (PLAN.md, sekcja 7), w wymaganej kolejności. */
export const SECTION_SPECS = {
  component: {
    headings: [['Summary', 'summary'], ['Usage', 'usage'], ['Anatomy and variants', 'anatomy'], ['Behavior', 'behavior'],
      ['Styling', 'styling'], ['Accessibility', 'a11y'], ['SSR / Nuxt', 'ssr'], ['Examples', 'examples'],
      ['Pitfalls', 'pitfalls'], ['Demo', 'demo']],
    required: ['summary', 'examples', 'demo'], codeSection: 'examples'
  },
  composable: {
    headings: [['Summary', 'summary'], ['Usage', 'usage'], ['Returns', 'returns'], ['Lifecycle and SSR', 'lifecycle'],
      ['Behavior', 'behavior'], ['Examples', 'examples'], ['Pitfalls', 'pitfalls'], ['Demo', 'demo']],
    required: ['examples'], codeSection: 'examples'
  },
  directive: {
    headings: [['Summary', 'summary'], ['Usage', 'usage'], ['Behavior', 'behavior'], ['Accessibility', 'a11y'],
      ['SSR / Nuxt', 'ssr'], ['Examples', 'examples'], ['Pitfalls', 'pitfalls'], ['Demo', 'demo']],
    required: ['examples'], codeSection: 'examples'
  },
  guideline: {
    headings: [['Summary', 'summary'], ['Principles', 'principles'], ['In M3UI', 'm3ui'], ['In Packio', 'packio'],
      ['Pitfalls', 'pitfalls']],
    required: [], codeSection: null
  },
  nuxt: {
    headings: [['Summary', 'summary'], ['Details', 'details'], ['Examples', 'examples'], ['Pitfalls', 'pitfalls']],
    required: [], codeSection: 'examples'
  },
  recipe: {
    headings: [['When', 'when'], ['Components', 'components'], ['M3 guideline', 'guideline'], ['Code', 'code'],
      ['Phone', 'phone'], ['Wide window', 'wide'], ['Pitfalls', 'pitfalls']],
    required: ['code'], codeSection: 'code'
  },
  example: {
    headings: [['Summary', 'summary'], ['What it shows', 'shows'], ['Patterns worth reusing', 'patterns'],
      ['Relevance for Packio', 'packio'], ['Links', 'links']],
    required: [], codeSection: null
  },
  // Specyfikacja M3 z Material Web (content/material-web/**): nagłówki `##` są dowolne, klucz sekcji = nagłówek w kebab-case.
  spec: { headings: [], free: true, required: ['summary'], codeSection: null }
}

/** Klucze `sections` w data/values.json (wspólne dla composables i dyrektyw, PLAN.md 8.2). */
export const VALUE_SECTION_KEYS = ['summary', 'usage', 'returns', 'lifecycle', 'behavior', 'a11y', 'ssr', 'examples', 'pitfalls', 'demo']

/** Katalogi content/ → rodzaj treści. */
export const CONTENT_DIRS = [
  ['components', 'component'], ['composables', 'composable'], ['directives', 'directive'],
  ['foundations', 'guideline'], ['expressive', 'guideline'], ['nuxt', 'nuxt'], ['recipes', 'recipe'], ['examples', 'example'],
  ['material-web', 'spec']
]

// ─── Narzędzia ogólne ──────────────────────────────────────────────────────────────────────────────

export const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
export const sortBy = (arr, key) => [...arr].sort((a, b) => cmp(key(a), key(b)))
export const uniqSorted = arr => [...new Set(arr)].sort(cmp)
export const toPosix = p => p.split(path.sep).join('/')
export const sha256 = text => crypto.createHash('sha256').update(text).digest('hex')
export const stringify = value => JSON.stringify(value, null, 1) + '\n'
export const readText = file => fs.readFileSync(file, 'utf8').replace(/^﻿/, '').replace(/\r\n?/g, '\n')
export const readJson = file => JSON.parse(readText(file))
export const exists = file => fs.existsSync(file)

/** Pliki w katalogu (rekurencyjnie), posortowane, ścieżki względne z `/`. */
export function walk(dir, filter = () => true) {
  const out = []
  if (!exists(dir)) return out
  const visit = (rel) => {
    const abs = path.join(dir, rel)
    for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
      const childRel = rel ? `${rel}/${entry.name}` : entry.name
      if (entry.isDirectory()) visit(childRel)
      else if (filter(childRel)) out.push(childRel)
    }
  }
  visit('')
  return out.sort(cmp)
}

/** `MButtonGroup` → `m button group`, `useWindowSizeClass` → `use window size class`. */
export const splitWords = name => name
  .replace(/[_\-./:]+/g, ' ')
  .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
  .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
  .toLowerCase().replace(/\s+/g, ' ').trim()

export const kebab = name => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2').toLowerCase()
/** Nagłówek → klucz: `Keyboard and ARIA` → `keyboard-and-aria`. */
export const headingKey = h => h.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const camelize = name => name.replace(/-(\w)/g, (_, c) => c.toUpperCase())
export const pascalize = (name) => { const c = camelize(name); return c.charAt(0).toUpperCase() + c.slice(1) }

/** Pierwsze zdanie, najwyżej `max` znaków, bez znaczników Markdown. */
export function firstSentence(text, max = 200) {
  if (!text) return ''
  const plain = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^#+\s.*$/gm, ' ')
    .replace(/\(\s*(?:inferred from )?source:[^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_]{1,2}([^*_]+)[*_]{1,2}/g, '$1')
    .replace(/\s+/g, ' ').trim()
  const m = plain.match(/^.+?[.!?](?=\s|$)/)
  let s = m ? m[0] : plain
  if (s.length > max) s = s.slice(0, max - 1).replace(/\s+\S*$/, '') + '…'
  return s
}

// ─── Ścieżki ───────────────────────────────────────────────────────────────────────────────────────

export function defaultPaths(overrides = {}) {
  const clean = Object.fromEntries(Object.entries(overrides).filter(([, v]) => v != null))
  return {
    project: PROJECT_ROOT,
    pkg: packageDir('@m3ui-vue/m3ui-vue'),
    nuxt: packageDir('@m3ui-vue/nuxt'),
    cache: path.join(TOOL_ROOT, '.cache'),
    content: path.join(TOOL_ROOT, 'content'),
    lock: path.join(TOOL_ROOT, 'SOURCES.lock.json'),
    plan: path.join(TOOL_ROOT, 'PLAN.md'),
    out: path.join(TOOL_ROOT, 'data'),
    ...clean
  }
}

// ─── Odnośniki do źródeł (PLAN.md, sekcja 4) ──────────────────────────────────────────────────────

const LINES = '(?::(\\d+(?:-\\d+)?(?:,\\d+(?:-\\d+)?)*))?'
const REF_PATTERNS = [
  { kind: 'pkg', re: new RegExp(`^pkg:([^\\s:]+)${LINES}$`) },
  { kind: 'nuxt', re: new RegExp(`^nuxt:([^\\s:]+)${LINES}$`) },
  { kind: 'packio', re: new RegExp(`^packio:([^\\s:@]+)${LINES}$`) },
  { kind: 'lib', re: new RegExp(`^lib@([0-9a-f]{7}):([^\\s:]+)${LINES}$`), sha: true },
  { kind: 'nuxtrepo', re: new RegExp(`^nuxtrepo@([0-9a-f]{7}):([^\\s:]+)${LINES}$`), sha: true },
  { kind: 'docs', re: new RegExp(`^docs@([0-9a-f]{7}):([^\\s:]+)${LINES}$`), sha: true },
  { kind: 'material-web', re: new RegExp(`^material-web@([0-9a-f]{7}):([^\\s:]+)${LINES}$`), sha: true },
  { kind: 'packio-git', re: new RegExp(`^packio@([0-9a-f]{7,40}):([^\\s:]+)${LINES}$`), sha: true }
]

/** Rozbiera odnośnik; `null`, gdy składnia jest niepoprawna. */
export function parseRef(ref) {
  if (typeof ref !== 'string') return null
  const r = ref.trim()
  if (/^https?:\/\/\S+$/.test(r)) return { kind: 'url', ref: r, url: r }
  const issue = r.match(/^issue:([\w.-]+\/[\w.-]+)#(\d+)$/)
  if (issue) return { kind: 'issue', ref: r, repo: issue[1], number: Number(issue[2]) }
  for (const p of REF_PATTERNS) {
    const m = r.match(p.re)
    if (!m) continue
    const sha = p.sha ? m[1] : null
    const file = p.sha ? m[2] : m[1]
    const lines = p.sha ? m[3] : m[2]
    // `a-b` albo kilka zakresów `a-b,c-d`: `from`/`to` = pierwszy zakres (kotwica), `max` = najdalszy wiersz (kontrola zakresu)
    const ranges = lines ? lines.split(',').map((x) => x.split('-').map(Number)) : []
    const from = ranges.length ? ranges[0][0] : null
    const to = ranges.length ? ranges[0][ranges[0].length - 1] : null
    const max = ranges.length ? Math.max(...ranges.map((x) => x[x.length - 1])) : null
    const bad = ranges.some((x) => x.some((n) => n < 1) || x[x.length - 1] < x[0])
    return { kind: p.kind, ref: r, sha, path: file, from, to, max, bad }
  }
  return null
}

/** Rozwija odnośnik do URL-a (albo ścieżki lokalnej względnej / polecenia gita), zgodnie z PLAN.md 4. */
export function expandRef(ref, lock) {
  const p = parseRef(ref)
  if (!p) return { ref, url: null }
  const anchor = p.from ? (p.to && p.to !== p.from ? `#L${p.from}-L${p.to}` : `#L${p.from}`) : ''
  const sha = id => lock?.repositories?.[id]?.sha ?? null
  switch (p.kind) {
    case 'url': return { ref, url: p.url }
    case 'issue': return { ref, url: `https://github.com/${p.repo}/issues/${p.number}` }
    case 'pkg':
      if (p.path.startsWith('dist/') || !sha('m3ui-vue')) return { ref, url: null }
      return { ref, url: `${GH.lib}/blob/${sha('m3ui-vue')}/${p.path}${anchor}` }
    case 'nuxt': return { ref, url: `node_modules/@m3ui-vue/nuxt/${p.path}` }
    case 'packio': return { ref, url: p.path }
    case 'packio-git': return { ref, url: `git show ${p.sha}:${p.path}` }
    case 'lib': return { ref, url: sha('m3ui-vue') ? `${GH.lib}/blob/${sha('m3ui-vue')}/${p.path}${anchor}` : null }
    case 'nuxtrepo': return { ref, url: sha('m3ui-vue-nuxt') ? `${GH.nuxtrepo}/blob/${sha('m3ui-vue-nuxt')}/${p.path}${anchor}` : null }
    case 'material-web': return { ref, url: `${MW_REPO}/blob/${sha('material-web') ?? p.sha}/${p.path}${anchor}` }
    case 'docs': return { ref, url: sha('m3ui-vue-docs') ? `${GH.docs}/blob/${sha('m3ui-vue-docs')}/${p.path}${anchor}` : null }
    default: return { ref, url: null }
  }
}

/** Odnośniki `(source: a; b)` i `(inferred from source: …)` w treści, z numerem wiersza. */
export function extractTextRefs(body, firstLine = 1) {
  const out = []
  const lines = body.split('\n')
  let fence = null
  lines.forEach((line, i) => {
    const f = line.match(/^\s*(`{3,}|~{3,})/)
    if (f) { if (!fence) fence = f[1]; else if (line.trim().startsWith(fence)) fence = null; return }
    if (fence) return
    for (const m of line.matchAll(/\((inferred from )?source:\s*([^)]*)\)/g)) {
      for (const part of m[2].split(';')) {
        const ref = part.trim()
        if (ref) out.push({ ref, line: firstLine + i, inferred: !!m[1] })
      }
    }
  })
  return out
}

// ─── Markdown z frontmatterem ──────────────────────────────────────────────────────────────────────

/** Rozcina `---\nYAML\n---\nbody`. Zwraca frontmatter (albo błąd), treść i wiersz, od którego zaczyna się treść. */
export function splitFrontmatter(text) {
  if (!text.startsWith('---\n')) return { frontmatter: null, error: 'missing frontmatter (file must start with ---)', body: text, bodyLine: 1 }
  const end = text.indexOf('\n---', 4)
  if (end < 0) return { frontmatter: null, error: 'unterminated frontmatter', body: text, bodyLine: 1 }
  const afterEnd = text.indexOf('\n', end + 4)
  const yamlText = text.slice(4, end + 1)
  const body = afterEnd < 0 ? '' : text.slice(afterEnd + 1)
  const bodyLine = yamlText.split('\n').length + 2
  try {
    const fm = YAML.parse(yamlText)
    if (fm === null || typeof fm !== 'object' || Array.isArray(fm)) return { frontmatter: null, error: 'frontmatter is not a YAML mapping', body, bodyLine }
    return { frontmatter: fm, error: null, body, bodyLine }
  } catch (e) {
    return { frontmatter: null, error: `invalid YAML: ${String(e.message).split('\n')[0]}`, body, bodyLine }
  }
}

/** Dzieli treść na sekcje `##` (poza blokami kodu). */
export function splitSections(body, firstLine = 1) {
  const lines = body.split('\n')
  const sections = []
  const preamble = []
  let current = null
  let fence = null
  lines.forEach((line, i) => {
    const f = line.match(/^\s*(`{3,}|~{3,})/)
    if (f) { if (!fence) fence = f[1]; else if (line.trim().startsWith(fence)) fence = null }
    const h = !fence && !f && line.match(/^##\s+(.+?)\s*#*\s*$/)
    if (h && !line.startsWith('###')) {
      current = { heading: h[1], line: firstLine + i, lines: [] }
      sections.push(current)
      return
    }
    if (current) current.lines.push(line)
    else preamble.push({ text: line, line: firstLine + i })
  })
  return {
    preamble: preamble.filter(p => p.text.trim()),
    sections: sections.map(s => ({ heading: s.heading, line: s.line, text: s.lines.join('\n').trim(), bodyLine: s.line + 1, rawLines: s.lines }))
  }
}

/** Bloki kodu sekcji z tytułami `###` nad nimi. */
export function extractCodeBlocks(sectionLines, firstLine) {
  const out = []
  let title = null
  let block = null
  sectionLines.forEach((line, i) => {
    if (block) {
      if (line.trim().startsWith(block.fence) && line.trim().replace(/[`~]/g, '') === '') {
        const code = block.lines.join('\n')
        const nuxt = block.lang === 'vue' && block.lines.length > 0 && block.lines[0].trim() === '<!-- nuxt -->'
        out.push({ title: block.title, lang: block.lang, nuxt, code, line: block.line, codeLine: block.line + 1 })
        block = null
      } else block.lines.push(line)
      return
    }
    const f = line.match(/^\s*(`{3,}|~{3,})\s*([\w-]*)/)
    if (f) { block = { fence: f[1], lang: f[2] || 'text', title, lines: [], line: firstLine + i }; return }
    const h = line.match(/^###\s+(.+?)\s*#*\s*$/)
    if (h) title = h[1]
  })
  return out
}

/** Pełny rozbiór pliku treści danego rodzaju. */
export function parseContentFile(text, kind, file) {
  const { frontmatter, error, body, bodyLine } = splitFrontmatter(text)
  const { preamble, sections } = splitSections(body, bodyLine)
  const spec = SECTION_SPECS[kind]
  const headingMap = new Map(spec.free ? sections.map(s => [s.heading, headingKey(s.heading.split(':')[0])]) : spec.headings)
  const mapped = sections.map(s => ({ ...s, key: headingMap.get(s.heading) ?? null }))
  const sectionValues = Object.fromEntries((spec.free ? [...headingMap.values()] : spec.headings.map(([, key]) => key)).map(key => [key, null]))
  for (const s of mapped) if (s.key && sectionValues[s.key] == null) sectionValues[s.key] = s.text || null
  const codeSection = spec.codeSection && mapped.find(s => s.key === spec.codeSection)
  const examples = codeSection ? extractCodeBlocks(codeSection.rawLines, codeSection.bodyLine) : []
  return {
    file, kind, frontmatter, fmError: error, body, bodyLine, preamble,
    sections: mapped.map(({ rawLines, ...rest }) => rest),
    allCode: mapped.flatMap(s => extractCodeBlocks(s.rawLines, s.bodyLine).map(b => ({ ...b, section: s.key }))),
    sectionValues, examples, textRefs: extractTextRefs(body, bodyLine)
  }
}

// ─── Ładowanie P1 ─────────────────────────────────────────────────────────────────────────────────

/** Bloki CSS: selektor najwyższego poziomu → zmienne `--x` z numerem wiersza. */
export function parseCss(text) {
  const blocks = []
  const utilities = []
  let depth = 0
  let current = null
  text.split('\n').forEach((line, i) => {
    const n = i + 1
    const u = line.match(/^@utility\s+([\w-]+)/)
    if (u) utilities.push({ name: u[1], line: n })
    if (depth === 0) {
      const sel = line.match(/^([^/@][^{]*?|@theme)\s*\{\s*$/)
      if (sel) { current = { selector: sel[1].trim(), line: n, vars: new Map() }; blocks.push(current) }
    }
    const v = line.match(/^\s*(--[\w-]+)\s*:\s*(.+?)\s*;\s*(?:\/\*.*)?$/)
    if (v && current && depth >= 1 && !current.vars.has(v[1])) current.vars.set(v[1], { value: v[2], line: n })
    for (const c of line.replace(/\/\*.*?\*\//g, '')) {
      if (c === '{') depth++
      else if (c === '}') { depth--; if (depth === 0) current = null }
    }
  })
  return { blocks, utilities }
}

/** Właściwości interfejsu TS z JSDoc i wierszem (prosty parser na potrzeby ModuleOptions / M3UIOptions). */
export function parseInterface(text, name) {
  const lines = text.split('\n')
  const start = lines.findIndex(l => new RegExp(`\\binterface ${name}\\b[^{]*\\{\\s*$`).test(l))
  if (start < 0) return []
  const props = []
  let doc = []
  let inDoc = false
  let depth = 1
  for (let i = start + 1; i < lines.length && depth > 0; i++) {
    const line = lines[i]
    const t = line.trim()
    if (depth === 1 && t.startsWith('/**')) {
      inDoc = !t.endsWith('*/')
      doc = [t.replace(/^\/\*\*/, '').replace(/\*\/$/, '')]
      continue
    }
    if (inDoc) {
      if (t.endsWith('*/')) inDoc = false
      doc.push(t.replace(/\*\/$/, '').replace(/^\*\s?/, ''))
      continue
    }
    if (depth === 1) {
      const m = t.match(/^(\w+)(\?)?:\s*(.*)$/)
      if (m) {
        let type = m[3]
        let bal = (type.match(/[{(<[]/g) || []).length - (type.match(/[})>\]]/g) || []).length
        let j = i
        while (bal > 0 && j + 1 < lines.length) {
          j++
          type += ' ' + lines[j].trim()
          bal = (type.match(/[{(<[]/g) || []).length - (type.match(/[})>\]]/g) || []).length
        }
        props.push({
          name: m[1], optional: !!m[2], type: type.replace(/;\s*$/, '').replace(/\s+/g, ' ').replace(/;\s*}/g, ' }').trim(),
          description: doc.join(' ').replace(/\s+/g, ' ').trim(), line: i + 1
        })
        doc = []
        i = j
        continue
      }
    }
    for (const c of t) { if (c === '{') depth++; else if (c === '}') depth-- }
  }
  return props
}

/** Literał obiektu `{ … }` zaczynający się w `text` od indeksu `open` (z pominięciem nawiasów w napisach). */
export function objectLiteralAt(text, open) {
  let depth = 0
  let quote = null
  for (let i = open; i < text.length; i++) {
    const c = text[i]
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = null; continue }
    if (c === '"' || c === '\'' || c === '`') { quote = c; continue }
    if (c === '{') depth++
    else if (c === '}') { depth--; if (depth === 0) return text.slice(open, i + 1) }
  }
  return null
}

/** Wartość literału JS z zaufanego pliku pakietu (P1). */
const evalLiteral = src => new Function(`return (${src})`)()

export function loadP1(paths) {
  const pkgFile = rel => path.join(paths.pkg, ...rel.split('/'))
  const nuxtFile = rel => path.join(paths.nuxt, ...rel.split('/'))
  if (!exists(pkgFile('dist/api.json'))) throw new Error(`Brak ${LIB}/dist/api.json w ${paths.pkg}: zainstaluj zależności Packio (npm install).`)
  const api = readJson(pkgFile('dist/api.json'))
  const pkgJson = readJson(pkgFile('package.json'))

  // Tokeny
  const theme = parseCss(readText(pkgFile('src/styles/theme.css')))
  const palettesCss = readText(pkgFile('src/styles/palettes.css'))
  const contrastCss = readText(pkgFile('src/styles/palettes-contrast.css'))
  const paletteLines = new Map()
  palettesCss.split('\n').forEach((l, i) => {
    const m = l.match(/^\[data-palette='([\w-]+)'\]\s*\{/)
    if (m && !paletteLines.has(m[1])) paletteLines.set(m[1], i + 1)
  })
  const contrastLevels = new Map()
  for (const m of contrastCss.matchAll(/^(?:\[data-palette='([\w-]+)'\]|html:not\(\[data-palette\]\))\[data-contrast='(\w+)'\]/gm)) {
    const id = m[1] ?? 'purple'
    if (!contrastLevels.has(id)) contrastLevels.set(id, new Set())
    contrastLevels.get(id).add(m[2])
  }
  const paletteSrc = readText(pkgFile('src/composables/useColorPalette.ts'))
  const paletteLabels = new Map([...paletteSrc.matchAll(/\{\s*id:\s*'([\w-]+)',\s*label:\s*'([^']+)'/g)].map(m => [m[1], m[2]]))

  // Lokalizacja
  const localeSrc = readText(pkgFile('src/composables/useLocale.ts'))
  const dlStart = localeSrc.indexOf('export const defaultLocale')
  const defaultLocaleLine = localeSrc.slice(0, dlStart).split('\n').length
  const defaultLocale = evalLiteral(objectLiteralAt(localeSrc, localeSrc.indexOf('{', dlStart)))
  const presetFiles = new Map()
  for (const f of walk(pkgFile('src/locales'), r => r.endsWith('.ts') && r !== 'index.ts')) {
    const m = readText(path.join(pkgFile('src/locales'), f)).match(/export const (\w+)\s*[:=]/)
    if (m) presetFiles.set(m[1], f.replace(/\.ts$/, ''))
  }

  // Plugin: dyrektywy rejestrowane globalnie, M3UIOptions
  const pluginSrc = readText(pkgFile('src/plugin.ts'))
  const globalDirectives = new Map([...pluginSrc.matchAll(/app\.directive\('([\w-]+)',\s*(\w+)\)/g)].map(m => [m[2], m[1]]))
  const m3uiOptions = parseInterface(pluginSrc, 'M3UIOptions')

  // Skan useLocale w komponentach
  const componentFiles = walk(pkgFile('src/components'), r => r.endsWith('.vue') && !r.includes('/'))
  const componentSources = new Map(componentFiles.map(f => [f.replace(/\.vue$/, ''), readText(path.join(pkgFile('src/components'), f))]))

  // Moduł Nuxt
  const nuxtPkg = readJson(nuxtFile('package.json'))
  const moduleDts = readText(nuxtFile('dist/module.d.mts'))
  const moduleMjs = readText(nuxtFile('dist/module.mjs'))
  const moduleOptions = parseInterface(moduleDts, 'ModuleOptions')
  const literalAfter = (src, marker) => { const i = src.indexOf(marker); return i < 0 ? null : evalLiteral(objectLiteralAt(src, src.indexOf('{', i))) }
  const moduleDefaults = literalAfter(moduleMjs, 'defaults:') ?? {}
  const localePresets = literalAfter(moduleMjs, 'const LOCALE_PRESETS') ?? {}
  const optionalEntriesSrc = moduleMjs.slice(moduleMjs.indexOf('const OPTIONAL_ENTRIES'))
  const optionalEntries = {}
  for (const m of optionalEntriesSrc.slice(0, optionalEntriesSrc.indexOf('};') + 2).matchAll(/\[`\$\{LIB\}([^`]*)`\]:\s*"([^"]+)"/g)) optionalEntries[`${LIB}${m[1]}`] = m[2]
  const configKey = moduleMjs.match(/configKey:\s*"([^"]+)"/)?.[1] ?? null
  const moduleName = moduleMjs.match(/meta:\s*\{\s*name:\s*"([^"]+)"/)?.[1] ?? nuxtPkg.name
  const prefix = moduleDefaults?.composables?.prefix ?? 'M3'

  return {
    api, pkgJson, theme, paletteLines, contrastLevels, paletteLabels, defaultLocale, defaultLocaleLine, presetFiles,
    globalDirectives, m3uiOptions, componentSources, localeSrc,
    nuxt: { pkg: nuxtPkg, moduleOptions, moduleDefaults, localePresets, optionalEntries, configKey, moduleName, prefix, moduleDtsLines: moduleDts.split('\n').length }
  }
}

// ─── Ładowanie .cache (P2) ────────────────────────────────────────────────────────────────────────

export function loadCache(paths, api, { allowMissing = false } = {}) {
  const docs = path.join(paths.cache, 'm3ui-vue-docs')
  if (!exists(path.join(docs, 'src', 'pages'))) {
    if (!allowMissing) throw new Error(`Brak ${toPosix(path.relative(TOOL_ROOT, docs))}: uruchom "npm run fetch-sources" (albo --allow-missing-cache).`)
    return null
  }
  const names = new Set(api.components.map(c => c.name))
  const read = rel => readText(path.join(docs, ...rel.split('/')))

  const componentPages = new Map()
  for (const rel of walk(path.join(docs, 'src', 'pages', 'components'), r => /^[\w-]+\/\w+\.vue$/.test(r))) {
    const [category, file] = rel.split('/')
    componentPages.set(file.replace(/\.vue$/, ''), { category, page: `src/pages/components/${rel}` })
  }
  const hosted = new Map()
  for (const [host, info] of [...componentPages].sort((a, b) => cmp(a[0], b[0]))) {
    const text = read(info.page)
    for (const m of text.matchAll(/<h3[^>]*>(\w+) Props<\/h3>/g)) {
      if (m[1] !== host && !hosted.has(m[1])) hosted.set(m[1], host)
    }
  }
  const llmsScript = exists(path.join(docs, 'scripts', 'generate-llms.mjs')) ? read('scripts/generate-llms.mjs') : ''
  const extraSrc = llmsScript.match(/const extraHosts = (\{[^}]*\})/)
  const extraHosts = extraSrc ? evalLiteral(extraSrc[1]) : {}
  const composablePages = new Set(walk(path.join(docs, 'src', 'pages', 'composables'), r => r.endsWith('.vue')).map(r => r.replace(/\.vue$/, '')))
  const directivePages = new Set(walk(path.join(docs, 'src', 'pages', 'directives'), r => r.endsWith('.vue')).map(r => r.replace(/\.vue$/, '')))

  // Przykłady: registry.ts (id, tytuł, uses: tylko nazwy) i skan użytych nazw
  const registryFile = path.join(docs, 'src', 'examples', 'registry.ts')
  const registry = []
  if (exists(registryFile)) {
    const text = readText(registryFile)
    for (const m of text.matchAll(/\{\s*id:\s*'([\w-]+)',\s*title:\s*'((?:[^'\\]|\\.)*)'[\s\S]*?uses:\s*\[([^\]]*)\]/g)) {
      registry.push({ id: m[1], title: m[2].replace(/\\(.)/g, '$1'), uses: [...m[3].matchAll(/'(\w+)'/g)].map(x => x[1]) })
    }
  }
  const valueNames = new Set(api.values.map(v => v.name))
  const exampleScan = new Map()
  for (const ex of registry) {
    const dir = path.join(docs, 'src', 'examples', ex.id)
    const found = new Set()
    for (const rel of walk(dir, r => /\.(vue|ts)$/.test(r))) {
      const text = readText(path.join(dir, rel))
      for (const m of text.matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*'@m3ui-vue\/m3ui-vue[^']*'/g)) {
        for (const part of m[1].split(',')) {
          const n = part.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0].trim()
          if (n) found.add(n)
        }
      }
      for (const m of text.matchAll(/<(M[A-Z]\w*)/g)) found.add(m[1])
      for (const m of text.matchAll(/<(m-[a-z][\w-]*)/g)) found.add(pascalize(m[1]))
    }
    exampleScan.set(ex.id, {
      components: uniqSorted([...found].filter(n => names.has(n))),
      composables: uniqSorted([...found].filter(n => valueNames.has(n) && !/^v[A-Z]/.test(n))),
      directives: uniqSorted([...found].filter(n => valueNames.has(n) && /^v[A-Z]/.test(n)))
    })
  }

  const llmsFile = path.join(paths.cache, 'downloads', 'llms.txt')
  const llmsLinks = new Set(exists(llmsFile) ? [...readText(llmsFile).matchAll(/\]\((https:\/\/m3ui\.dev\/[^)\s]+)\)/g)].map(m => m[1]) : [])

  const iconsFile = path.join(paths.cache, 'downloads', 'material-symbols-metadata.json')
  let icons = null
  if (exists(iconsFile)) {
    const raw = readText(iconsFile).replace(/^\)\]\}'\s*/, '')
    icons = JSON.parse(raw)
  }
  return { docsRoot: docs, componentPages, hosted, extraHosts, composablePages, directivePages, registry, exampleScan, llmsLinks, icons, iconsRaw: exists(iconsFile) ? fs.readFileSync(iconsFile) : null }
}

// ─── Ładowanie content/ ───────────────────────────────────────────────────────────────────────────

export function loadContent(paths) {
  const files = []
  for (const [dir, kind] of CONTENT_DIRS) {
    for (const rel of walk(path.join(paths.content, dir), r => r.endsWith('.md') && (kind === 'spec' || !r.includes('/')))) {
      const abs = path.join(paths.content, dir, rel)
      const parsed = parseContentFile(readText(abs), kind, `content/${dir}/${rel}`)
      parsed.dir = dir
      parsed.stem = rel.replace(/\.md$/, '')
      files.push(parsed)
    }
  }
  const optionalJson = (rel) => {
    const abs = path.join(paths.content, ...rel.split('/'))
    if (!exists(abs)) return { value: null, error: null, file: `content/${rel}` }
    try { return { value: readJson(abs), error: null, file: `content/${rel}` } } catch (e) { return { value: null, error: String(e.message), file: `content/${rel}` } }
  }
  const optionalMd = (rel) => {
    const abs = path.join(paths.content, ...rel.split('/'))
    return exists(abs) ? { text: readText(abs), file: `content/${rel}` } : null
  }
  return {
    files,
    synonyms: optionalJson('synonyms.json'),
    iconsPl: optionalJson('icons-pl.json'),
    mdTokens: optionalJson('material-web/tokens.json'),
    mdMapping: optionalJson('material-web/mapping.json'),
    gaps: optionalMd('gaps.md'),
    conflicts: optionalMd('conflicts.md')
  }
}

// ─── Wyliczenia z P1 ──────────────────────────────────────────────────────────────────────────────

/** Reguła `kind` wartości (PLAN.md 8.2). */
export function valueKind(v) {
  if (/^v[A-Z]/.test(v.name) && /Directive</.test(v.signature)) return 'directive'
  if (/^use[A-Z]/.test(v.name)) return 'composable'
  if (/^\w+\s*[<(]/.test(v.signature)) return 'function'
  return 'constant'
}

/** Nazwa auto-importu w Nuxt (reguła z `dist/module.mjs`). */
export const nuxtValueName = (name, prefix = 'M3') => (/^use[A-Z]/.test(name) ? `use${prefix}${name.slice(3)}` : null)

/** `vClickOutside` → `v-click-outside`. */
export const directiveAttr = name => `v-${kebab(name.slice(1))}`

/** Kategoria, gospodarz i odnośniki dema każdego komponentu. */
export function computeDemos(api, cache, lock) {
  const out = new Map()
  const docsSha = lock?.repositories?.['m3ui-vue-docs']?.sha ?? null
  const github = page => (docsSha ? `${GH.docs}/blob/${docsSha}/${page}` : null)
  const llms = url => (cache?.llmsLinks.has(url) ? url : null)
  const usedBy = name => (cache ? [...cache.exampleScan].filter(([, s]) => s.components.includes(name)).map(([id]) => id).sort(cmp) : [])
  for (const c of api.components) {
    let category = 'undocumented'
    let categorySource = 'none'
    let demo = null
    if (cache) {
      const own = cache.componentPages.get(c.name)
      const hostName = cache.hosted.get(c.name) ?? cache.extraHosts[c.name] ?? null
      if (own) {
        category = own.category
        categorySource = 'own'
        const site = `${SITE}/components/${own.category}/${c.name.toLowerCase()}`
        demo = { page: own.page, host: null, github: github(own.page), site, llmsMd: llms(`${site}.md`) }
      } else if (hostName && cache.componentPages.has(hostName)) {
        const host = cache.componentPages.get(hostName)
        category = host.category
        categorySource = 'host'
        const site = `${SITE}/components/${host.category}/${hostName.toLowerCase()}`
        demo = { page: host.page, host: hostName, github: github(host.page), site, llmsMd: llms(`${SITE}/components/${host.category}/${c.name.toLowerCase()}.md`) }
      } else if (hostName && cache.composablePages.has(hostName)) {
        const page = `src/pages/composables/${hostName}.vue`
        category = LEADER_CATEGORIES[c.name] ?? 'undocumented'
        categorySource = LEADER_CATEGORIES[c.name] ? 'leader' : 'none'
        demo = { page, host: hostName, github: github(page), site: `${SITE}/composables/${hostName.toLowerCase()}`, llmsMd: llms(`${SITE}/composables/${c.name.toLowerCase()}.md`) }
      }
      if (demo) demo.usedByExamples = usedBy(c.name)
    }
    if (categorySource === 'none' && LEADER_CATEGORIES[c.name]) { category = LEADER_CATEGORIES[c.name]; categorySource = 'leader' }
    out.set(c.name, { category, categorySource, demo })
  }
  return out
}

/** Gdzie typ jest użyty (dopasowanie słowa w typach propów, zdarzeń, slotów, exposed, sygnaturach i innych typach). */
export function computeTypeUsage(api) {
  const usage = new Map(api.types.map(t => [t.name, []]))
  const tests = api.types.map(t => ({ name: t.name, re: new RegExp(`(?<![\\w$])${t.name.replace(/\$/g, '\\$')}(?![\\w$])`) }))
  const scan = (text, entry) => { if (text) for (const t of tests) if (t.re.test(text)) usage.get(t.name).push(entry(t.name)) }
  for (const c of api.components) {
    for (const p of c.props) scan(p.type, () => ({ kind: 'component', name: c.name, where: `prop:${p.name}` }))
    for (const e of c.events) scan(e.args, () => ({ kind: 'component', name: c.name, where: `event:${e.name}` }))
    for (const s of c.slots) scan(s.bindings, () => ({ kind: 'component', name: c.name, where: `slot:${s.name}` }))
    for (const x of c.exposed) scan(x.type, () => ({ kind: 'component', name: c.name, where: `exposed:${x.name}` }))
  }
  for (const v of api.values) scan(v.signature, () => ({ kind: 'value', name: v.name, where: 'signature' }))
  for (const t of api.types) {
    for (const o of tests) if (o.name !== t.name && o.re.test(t.source)) usage.get(o.name).push({ kind: 'type', name: t.name, where: 'source' })
  }
  for (const [name, list] of usage) {
    const seen = new Set()
    usage.set(name, list
      .filter((u) => { const k = `${u.kind}\u0000${u.name}\u0000${u.where}`; if (seen.has(k)) return false; seen.add(k); return true })
      .sort((a, b) => cmp(a.kind, b.kind) || cmp(a.name, b.name) || cmp(a.where, b.where)))
  }
  return usage
}

/** Klucze M3Locale użyte przez komponenty publiczne (wewnętrzne `_M*` przypisane komponentom, które je importują). */
export function computeLocaleUsage(p1) {
  const keys = new Set(p1.api.locale.keys)
  const publicNames = new Set(p1.api.components.map(c => c.name))
  const direct = new Map()
  const imports = new Map()
  for (const [name, src] of p1.componentSources) {
    const vars = new Set([...src.matchAll(/(?:const|let)\s+(\w+)\s*=\s*useLocale\(\)/g)].map(m => m[1]))
    const used = new Set()
    for (const v of vars) for (const m of src.matchAll(new RegExp(`(?<![\\w$.])${v}\\.(\\w+)`, 'g'))) if (keys.has(m[1])) used.add(m[1])
    for (const m of src.matchAll(/useLocale\(\)\.(\w+)/g)) if (keys.has(m[1])) used.add(m[1])
    if (vars.size) {
      // Dostęp dynamiczny (`t[key]`): literały napisów równe kluczowi i szablony `prefix${…}suffix`
      for (const m of src.matchAll(/'(\w{4,})'|"(\w{4,})"/g)) { const k = m[1] ?? m[2]; if (keys.has(k)) used.add(k) }
      for (const m of src.matchAll(/`(\w{3,})\$\{[^}`]*\}(\w*)`/g)) {
        const re = new RegExp(`^${m[1]}\\w+${m[2]}$`)
        for (const k of keys) if (re.test(k)) used.add(k)
      }
    }
    direct.set(name, used)
    imports.set(name, new Set([...src.matchAll(/from\s+'\.\/(\w+)\.vue'/g)].map(m => m[1])))
  }
  const closure = (name, seen = new Set()) => {
    if (seen.has(name)) return new Set()
    seen.add(name)
    const out = new Set(direct.get(name) ?? [])
    for (const dep of imports.get(name) ?? []) if (!publicNames.has(dep)) for (const k of closure(dep, seen)) out.add(k)
    return out
  }
  const usedBy = new Map([...keys].map(k => [k, []]))
  for (const name of [...publicNames].sort(cmp)) for (const k of closure(name)) usedBy.get(k).push(name)
  return usedBy
}

// ─── Budowanie ────────────────────────────────────────────────────────────────────────────────────

const pick = (obj, keys) => Object.fromEntries(keys.map(k => [k, obj?.[k] ?? null]))
const arr = v => (Array.isArray(v) ? v : [])
const strOrNull = v => (typeof v === 'string' ? v : null)

function curatedSources(fm, lock) {
  return arr(fm?.sources).filter(s => typeof s === 'string').map(s => expandRef(s, lock))
}

function verifiedOf(fm) {
  const v = fm?.verified
  if (!v || typeof v !== 'object') return null
  return { by: String(v.by ?? ''), at: String(v.at ?? ''), method: String(v.method ?? '') }
}

const examplesOut = examples => examples.map(e => ({ title: e.title, lang: e.lang, nuxt: e.nuxt, code: e.code }))

/**
 * Buduje wszystkie pliki data/. Zwraca { files: Map<nazwa, tekst>, warnings: string[], model }.
 * `model` zawiera obiekty pośrednie dla check-coverage.
 */
export function build(paths, { allowMissingCache = false } = {}) {
  const warnings = []
  const warn = msg => warnings.push(msg)
  const lock = exists(paths.lock) ? readJson(paths.lock) : null
  if (!lock) warn('SOURCES.lock.json missing: links to GitHub and repository SHAs are empty')
  const p1 = loadP1(paths)
  const { api } = p1
  const cache = loadCache(paths, api, { allowMissing: allowMissingCache })
  if (!cache) warn('.cache missing: categories, demos and example scans are empty (--allow-missing-cache)')
  const content = loadContent(paths)

  const valid = f => f.frontmatter && !f.fmError
  for (const f of content.files) if (f.fmError) warn(`${f.file}: ${f.fmError} (treated as not curated)`)
  const byKind = kind => content.files.filter(f => f.kind === kind && valid(f))
  const componentCards = new Map(byKind('component').map(f => [f.stem, f]))
  const composableCards = byKind('composable')
  const directiveCards = new Map(byKind('directive').map(f => [f.stem, f]))

  // ── components.json
  const demos = computeDemos(api, cache, lock)
  const peerForEntry = entry => (p1.nuxt.optionalEntries[entry] ? [p1.nuxt.optionalEntries[entry]] : [])
  const components = sortBy(api.components, c => c.name).map((c) => {
    const card = componentCards.get(c.name)
    const fm = card?.frontmatter
    const d = demos.get(c.name)
    if (fm) {
      if (fm.name !== c.name) warn(`${card.file}: name "${fm.name}" differs from file name`)
      if (fm.entry !== undefined && fm.entry !== c.import) warn(`${card.file}: entry "${fm.entry}" differs from api.json "${c.import}" (api.json used)`)
      if (fm.category !== undefined && fm.category !== d.category) warn(`${card.file}: category "${fm.category}" differs from demo path "${d.category}" (demo path used)`)
      if (fm.nuxt && (fm.nuxt.autoImport !== true || fm.nuxt.name !== c.name)) warn(`${card.file}: nuxt differs from module rule (module rule used)`)
    }
    return {
      name: c.name,
      entry: c.import,
      category: d.category,
      categorySource: d.categorySource,
      description: c.description,
      m3: fm?.m3 && typeof fm.m3 === 'object' ? { component: strOrNull(fm.m3.component), url: strOrNull(fm.m3.url), expressive: fm.m3.expressive === true } : null,
      since: fm ? strOrNull(fm.since) : null,
      ssr: fm ? strOrNull(fm.ssr) : null,
      peerDependencies: fm ? arr(fm.peerDependencies) : peerForEntry(c.import),
      nuxt: { autoImport: true, name: c.name },
      related: arr(fm?.related),
      keywords: arr(fm?.keywords),
      api: {
        props: c.props.map(p => ({ name: p.name, type: p.type, required: p.required, default: p.default, description: p.description, model: p.model })),
        events: c.events.map(e => ({ name: e.name, args: e.args, description: e.description })),
        slots: c.slots.map(s => ({ name: s.name, bindings: s.bindings, description: s.description })),
        exposed: c.exposed.map(x => ({ name: x.name, type: x.type, description: x.description })),
        types: c.types.map(t => ({ name: t.name, source: t.source })),
        models: c.props.filter(p => p.model).map(p => p.name)
      },
      sections: card ? { ...card.sectionValues } : Object.fromEntries(SECTION_SPECS.component.headings.map(([, k]) => [k, null])),
      examples: card ? examplesOut(card.examples) : [],
      demo: d.demo,
      sources: curatedSources(fm, lock),
      verified: verifiedOf(fm),
      curated: !!card
    }
  })
  for (const stem of componentCards.keys()) if (!api.components.some(c => c.name === stem)) warn(`content/components/${stem}.md: no such component in api.json (ignored)`)

  // ── values.json
  const coveredBy = new Map()
  for (const card of composableCards) {
    for (const n of [card.stem, ...arr(card.frontmatter.covers)]) {
      if (coveredBy.has(n)) warn(`${card.file}: "${n}" is already covered by content/composables/${coveredBy.get(n).stem}.md`)
      else coveredBy.set(n, card)
    }
  }
  const values = sortBy(api.values, v => v.name).map((v) => {
    const kind = valueKind(v)
    const isDirective = kind === 'directive'
    const card = isDirective ? directiveCards.get(v.name) : coveredBy.get(v.name)
    const fm = card?.frontmatter
    const attr = isDirective ? directiveAttr(v.name) : null
    let demo = null
    if (cache) {
      if (isDirective && cache.directivePages.has(attr)) {
        const site = `${SITE}/directives/${attr}`
        demo = { page: `src/pages/directives/${attr}.vue`, site, llmsMd: cache.llmsLinks.has(`${site}.md`) ? `${site}.md` : null }
      } else if (!isDirective && cache.composablePages.has(v.name)) {
        const site = `${SITE}/composables/${v.name.toLowerCase()}`
        demo = { page: `src/pages/composables/${v.name}.vue`, site, llmsMd: cache.llmsLinks.has(`${site}.md`) ? `${site}.md` : null }
      }
    }
    const sectionValues = Object.fromEntries(VALUE_SECTION_KEYS.map(k => [k, card?.sectionValues?.[k] ?? null]))
    return {
      name: v.name,
      entry: v.import,
      kind,
      signature: v.signature,
      description: v.description,
      nuxt: { autoImport: /^use[A-Z]/.test(v.name), name: nuxtValueName(v.name, p1.nuxt.prefix) },
      directive: attr,
      globallyRegistered: isDirective ? p1.globalDirectives.has(v.name) : null,
      coveredBy: card ? card.stem : null,
      ssr: fm ? strOrNull(fm.ssr) : null,
      since: fm ? strOrNull(fm.since) : null,
      related: arr(fm?.related),
      keywords: arr(fm?.keywords),
      sections: sectionValues,
      examples: card ? examplesOut(card.examples) : [],
      demo,
      sources: curatedSources(fm, lock),
      verified: verifiedOf(fm),
      curated: !!card
    }
  })

  // ── types.json
  const typeUsage = computeTypeUsage(api)
  const types = sortBy(api.types, t => t.name).map(t => ({ name: t.name, entry: t.import, source: t.source, usedBy: typeUsage.get(t.name) }))

  // ── guidelines.json (potrzebne przed tokens.json: use/usePl)
  const guidelineCards = byKind('guideline')
  const guidelines = sortBy(guidelineCards, f => String(f.frontmatter.id ?? f.stem)).map((f) => {
    const fm = f.frontmatter
    return {
      id: String(fm.id ?? f.stem),
      group: strOrNull(fm.group) ?? f.dir,
      title: strOrNull(fm.title), titlePl: strOrNull(fm.titlePl),
      summary: strOrNull(fm.summary), summaryPl: strOrNull(fm.summaryPl),
      keywords: arr(fm.keywords),
      principles: arr(fm.principles).map(p => ({
        id: strOrNull(p?.id), statement: strOrNull(p?.statement), statementPl: strOrNull(p?.statementPl), url: strOrNull(p?.url),
        mechanisms: arr(p?.mechanisms).map(m => ({ kind: strOrNull(m?.kind), ref: strOrNull(m?.ref), note: strOrNull(m?.note) })),
        gap: strOrNull(p?.gap)
      })),
      tokens: arr(fm.tokens).map(t => ({ token: strOrNull(t?.token), group: strOrNull(t?.group), use: strOrNull(t?.use), usePl: strOrNull(t?.usePl) })),
      sections: { ...f.sectionValues },
      sources: curatedSources(fm, lock),
      verified: verifiedOf(fm)
    }
  })
  const tokenUse = new Map()
  for (const g of guidelines) for (const t of g.tokens) {
    const key = `${t.group}/${t.token}`
    if (tokenUse.has(key)) warn(`content/${g.group}/${g.id}.md: token ${key} already described by ${tokenUse.get(key).from} (first kept)`)
    else tokenUse.set(key, { use: t.use, usePl: t.usePl, from: g.id })
  }

  // ── tokens.json
  const themeBlock = p1.theme.blocks.find(b => b.selector === '@theme')
  const darkBlock = p1.theme.blocks.find(b => b.selector === '.dark')
  const themeVar = name => themeBlock?.vars.get(name) ?? null
  const src = line => (line ? `pkg:src/styles/theme.css:${line}` : null)
  const use = (group, name) => tokenUse.get(`${group}/${name}`) ?? { use: null, usePl: null }
  const missingToken = (group, name) => warn(`tokens: ${group}/${name} not found in src/styles/theme.css (value null)`)
  const tokenGroups = {
    color: api.theme.colors.map((n) => {
      const light = themeVar(`--color-${n}`)
      if (!light) missingToken('color', n)
      const dark = darkBlock?.vars.get(`--color-${n}`) ?? light
      return { name: n, cssVar: `--color-${n}`, tailwind: [`bg-${n}`, `text-${n}`, `border-${n}`], value: light ? { light: light.value, dark: dark.value } : null, ...pick(use('color', n), ['use', 'usePl']), source: src(light?.line) }
    }),
    typescale: api.theme.text.map((n) => {
      const size = themeVar(`--text-${n}`)
      if (!size) missingToken('typescale', n)
      const sub = k => themeVar(`--text-${n}--${k}`)?.value ?? null
      return { name: n, cssVar: `--text-${n}`, tailwind: [`text-${n}`], value: size ? { fontSize: size.value, lineHeight: sub('line-height'), fontWeight: sub('font-weight'), letterSpacing: sub('letter-spacing') } : null, ...pick(use('typescale', n), ['use', 'usePl']), source: src(size?.line) }
    }),
    radius: api.theme.radius.map((n) => {
      const v = themeVar(`--radius-${n}`)
      if (!v) missingToken('radius', n)
      return { name: n, cssVar: `--radius-${n}`, tailwind: [`rounded-${n}`], value: v?.value ?? null, ...pick(use('radius', n), ['use', 'usePl']), source: src(v?.line) }
    }),
    elevation: api.theme.shadow.map((n) => {
      const v = themeVar(`--shadow-${n}`)
      if (!v) missingToken('elevation', n)
      return { name: n, cssVar: `--shadow-${n}`, tailwind: [`shadow-${n}`], value: v?.value ?? null, ...pick(use('elevation', n), ['use', 'usePl']), source: src(v?.line) }
    }),
    easing: api.theme.ease.map((n) => {
      const v = themeVar(`--ease-${n}`)
      if (!v) missingToken('easing', n)
      return { name: n, cssVar: `--ease-${n}`, tailwind: [`ease-${n}`], value: v?.value ?? null, ...pick(use('easing', n), ['use', 'usePl']), source: src(v?.line) }
    }),
    duration: api.theme.duration.map((n) => {
      const v = themeVar(`--duration-${n}`)
      if (!v) missingToken('duration', n)
      return { name: n, cssVar: `--duration-${n}`, tailwind: [`duration-(--duration-${n})`], value: v?.value ?? null, ...pick(use('duration', n), ['use', 'usePl']), source: src(v?.line) }
    }),
    palettes: api.theme.palettes.map((n) => {
      const line = p1.paletteLines.get(n)
      const levels = p1.contrastLevels.get(n) ?? new Set()
      const source = line ? `pkg:src/styles/palettes.css:${line}` : n === 'purple' ? `pkg:src/styles/theme.css:${themeBlock?.line ?? 1}` : null
      if (!source) warn(`tokens: palette ${n} has no CSS block`)
      return { name: n, label: p1.paletteLabels.get(n) ?? null, contrast: ['medium', 'high'].filter(l => levels.has(l)), source }
    }),
    utilities: api.theme.utilities.map((n) => {
      const u = p1.theme.utilities.find(x => x.name === n)
      return { name: n, source: u ? `pkg:src/styles/theme.css:${u.line}` : null }
    })
  }
  for (const key of tokenUse.keys()) {
    const [group, name] = key.split('/')
    if (!tokenGroups[group]?.some(t => t.name === name)) warn(`guidelines: token ${key} is not in api.json theme`)
  }

  // ── locale.json
  const localeUsage = computeLocaleUsage(p1)
  const locale = {
    schemaVersion: SCHEMA_VERSION,
    source: `pkg:src/composables/useLocale.ts:${p1.defaultLocaleLine}`,
    keys: api.locale.keys.map(k => ({ key: k, en: typeof p1.defaultLocale[k] === 'string' ? p1.defaultLocale[k] : null, pl: null, usedBy: localeUsage.get(k) ?? [] })),
    presets: api.locale.presets.map(name => ({ name, lang: p1.presetFiles.get(name) ?? null, entry: `${LIB}/locales` }))
  }

  // ── nuxt.json
  const ownOptions = p1.nuxt.moduleOptions.map(o => ({ ...o, from: 'module' }))
  const ownNames = new Set(ownOptions.map(o => o.name))
  const inherited = p1.m3uiOptions.filter(o => o.name !== 'locale' && !ownNames.has(o.name)).map(o => ({ ...o, from: 'plugin' }))
  const nuxtDocs = sortBy(byKind('nuxt'), f => String(f.frontmatter.id ?? f.stem)).map(f => ({
    id: String(f.frontmatter.id ?? f.stem),
    title: strOrNull(f.frontmatter.title), titlePl: strOrNull(f.frontmatter.titlePl), summary: strOrNull(f.frontmatter.summary),
    keywords: arr(f.frontmatter.keywords), options: arr(f.frontmatter.options),
    sections: { ...f.sectionValues }, examples: examplesOut(f.examples),
    sources: curatedSources(f.frontmatter, lock), verified: verifiedOf(f.frontmatter)
  }))
  const nuxt = {
    schemaVersion: SCHEMA_VERSION,
    module: { name: p1.nuxt.moduleName, version: p1.nuxt.pkg.version, configKey: p1.nuxt.configKey },
    options: [...ownOptions, ...inherited].map(o => ({
      name: o.name,
      type: o.type,
      default: Object.hasOwn(p1.nuxt.moduleDefaults, o.name) ? JSON.stringify(p1.nuxt.moduleDefaults[o.name]) : null,
      description: o.description,
      source: o.from === 'module' ? `nuxt:dist/module.d.mts:${o.line}` : `pkg:src/plugin.ts:${o.line}`
    })),
    localePresets: p1.nuxt.localePresets,
    autoImports: {
      components: 'all api.json components (same name)',
      composables: sortBy(api.values.filter(v => /^use[A-Z]/.test(v.name)), v => v.name).map(v => ({ name: v.name, as: nuxtValueName(v.name, p1.nuxt.prefix), from: v.import }))
    },
    optionalEntries: Object.fromEntries(Object.entries(p1.nuxt.optionalEntries).sort((a, b) => cmp(a[0], b[0]))),
    docs: nuxtDocs
  }

  // ── icons.json
  const iconsPl = content.iconsPl.value?.icons ?? {}
  let icons = { schemaVersion: SCHEMA_VERSION, source: null, families: [], items: [] }
  if (cache?.icons) {
    const meta = cache.icons
    const families = meta.families.filter(f => f.startsWith('Material Symbols')).sort(cmp)
    const dl = lock?.downloads?.['material-symbols-metadata']
    icons = {
      schemaVersion: SCHEMA_VERSION,
      source: { url: dl?.url ?? null, sha256: dl?.sha256 ?? null, license: 'Apache-2.0' },
      families,
      items: sortBy(meta.icons.filter(i => families.some(f => !arr(i.unsupported_families).includes(f))), i => i.name).map(i => ({
        name: i.name, categories: arr(i.categories), tags: arr(i.tags), popularity: i.popularity ?? null, pl: arr(iconsPl[i.name])
      }))
    }
    const known = new Set(icons.items.map(i => i.name))
    for (const n of Object.keys(iconsPl).sort(cmp)) if (!known.has(n)) warn(`content/icons-pl.json: icon "${n}" is not in Material Symbols metadata`)
  }

  // ── recipes.json
  const recipes = sortBy(byKind('recipe'), f => String(f.frontmatter.id ?? f.stem)).map((f) => {
    const fm = f.frontmatter
    return {
      id: String(fm.id ?? f.stem), title: strOrNull(fm.title), titlePl: strOrNull(fm.titlePl),
      devices: arr(fm.devices), components: arr(fm.components), composables: arr(fm.composables), guidelines: arr(fm.guidelines),
      packio: fm.packio === true, keywords: arr(fm.keywords),
      sections: { ...f.sectionValues }, examples: examplesOut(f.examples),
      sources: curatedSources(fm, lock), verified: verifiedOf(fm)
    }
  })

  // ── examples.json: każda aplikacja z registry.ts (generowane: id, tytuł, uses, skan, linki) + karta, gdy jest
  const exampleCards = new Map(byKind('example').map(f => [String(f.frontmatter.id ?? f.stem), f]))
  const docsSha = lock?.repositories?.['m3ui-vue-docs']?.sha ?? null
  const exampleIds = uniqSorted([...(cache?.registry ?? []).map(r => r.id), ...exampleCards.keys()])
  const examples = exampleIds.map((id) => {
    const reg = cache?.registry.find(r => r.id === id) ?? null
    const scan = cache?.exampleScan.get(id) ?? null
    const card = exampleCards.get(id)
    const fm = card?.frontmatter
    if (card && !reg) warn(`${card.file}: id "${id}" is not in docs registry.ts`)
    const sectionKeys = SECTION_SPECS.example.headings.map(([, k]) => k)
    return {
      id,
      title: reg?.title ?? strOrNull(fm?.title),
      uses: reg ? reg.uses : arr(fm?.uses),
      components: fm ? arr(fm.components) : scan?.components ?? [],
      composables: fm ? arr(fm.composables) : scan?.composables ?? [],
      patterns: arr(fm?.patterns),
      packioRelevance: fm ? strOrNull(fm.packioRelevance) : null,
      source: { path: `src/examples/${id}`, github: docsSha ? `${GH.docs}/tree/${docsSha}/src/examples/${id}` : null, site: `${SITE}/examples/${id}` },
      keywords: arr(fm?.keywords),
      sections: card ? { ...card.sectionValues } : Object.fromEntries(sectionKeys.map(k => [k, null])),
      sources: curatedSources(fm, lock),
      verified: verifiedOf(fm),
      curated: !!card
    }
  })

  // ── specs.json + md-tokens.json: specyfikacja M3 z Material Web (Apache-2.0), rodzaj "spec"
  const knownNames = new Set([...api.components.map(c => c.name), ...api.values.map(v => v.name)])
  const specs = sortBy(byKind('spec'), f => String(f.frontmatter.id ?? f.stem)).map((f) => {
    const fm = f.frontmatter
    const id = String(fm.id ?? f.stem)
    if (fm.kind !== undefined && fm.kind !== 'spec') warn(`${f.file}: kind "${fm.kind}" in content/material-web (spec expected)`)
    for (const n of arr(fm.m3ui)) if (!knownNames.has(n)) warn(`${f.file}: m3ui "${n}" is not in api.json`)
    const sections = Object.fromEntries(Object.entries(f.sectionValues).filter(([, v]) => v != null))
    return {
      id, group: 'material-web', file: f.file,
      title: strOrNull(fm.title), titlePl: strOrNull(fm.titlePl), summary: strOrNull(fm.summary),
      mdElements: arr(fm.mdElements), mdStatus: strOrNull(fm.mdStatus), m3ui: arr(fm.m3ui),
      m3: fm.m3 && typeof fm.m3 === 'object' ? { component: strOrNull(fm.m3.component), url: strOrNull(fm.m3.url), expressive: fm.m3.expressive === true } : null,
      keywords: arr(fm.keywords), sections,
      sources: curatedSources(fm, lock), verified: verifiedOf(fm)
    }
  })
  // mapa md-* → M*: wyprowadzona z kart (mdElements → m3ui), opcjonalnie nadpisana przez content/material-web/mapping.json
  const mdMap = new Map()
  for (const sp of specs) for (const md of sp.mdElements) mdMap.set(md, { md, spec: sp.id, status: /^md-gb-/.test(md) ? 'labs' : sp.mdStatus ?? null, m3ui: [...sp.m3ui], note: null })
  if (content.mdMapping.error) warn(`${content.mdMapping.file}: ${content.mdMapping.error}`)
  for (const it of arr(content.mdMapping.value?.items)) {
    if (typeof it?.md !== 'string') continue
    for (const n of arr(it.m3ui)) if (!knownNames.has(n)) warn(`${content.mdMapping.file}: m3ui "${n}" is not in api.json`)
    const prev = mdMap.get(it.md)
    mdMap.set(it.md, { md: it.md, spec: prev?.spec ?? strOrNull(it.spec), status: prev?.status ?? strOrNull(it.status), m3ui: arr(it.m3ui), note: strOrNull(it.note) })
  }
  const mdMapping = sortBy([...mdMap.values()], m => m.md)
  const byComponent = {}
  for (const sp of specs) for (const n of sp.m3ui) (byComponent[n] ??= []).push(sp.id)
  const specsOut = {
    schemaVersion: SCHEMA_VERSION,
    items: specs,
    mapping: mdMapping,
    byComponent: Object.fromEntries(Object.entries(byComponent).sort((a, b) => cmp(a[0], b[0])).map(([k, v]) => [k, uniqSorted(v)]))
  }
  const mdTokens = content.mdTokens.value
  if (content.mdTokens.error) warn(`${content.mdTokens.file}: ${content.mdTokens.error}`)

  // ── search-index.json
  const catLabel = new Map(CATEGORIES.map(c => [c.id, c]))
  const docs = []
  const doc = d => docs.push({ id: `${d.kind}:${d.name}`, kind: d.kind, name: d.name, title: d.title ?? d.name, summary: d.summary ?? '', category: d.category ?? null, entry: d.entry ?? null, keywords: d.keywords ?? [], text: (d.text ?? []).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim() })
  for (const c of components) {
    const cat = catLabel.get(c.category)
    doc({
      kind: 'component', name: c.name, title: c.name, summary: firstSentence(c.sections.summary) || firstSentence(c.description), category: c.category, entry: c.entry, keywords: c.keywords,
      text: [splitWords(c.name), c.description, firstSentence(c.sections.summary, 400), cat?.label, cat?.labelPl, c.m3?.component,
        ...c.api.props.map(p => p.name), ...c.api.events.map(e => e.name), ...c.api.slots.map(s => s.name)]
    })
  }
  for (const v of values) {
    const kind = v.kind === 'directive' ? 'directive' : 'composable'
    doc({
      kind, name: v.name, title: v.directive ?? v.name, summary: firstSentence(v.sections.summary) || firstSentence(v.description), entry: v.entry, keywords: v.keywords,
      text: [splitWords(v.name), v.directive, v.nuxt.name, v.description, firstSentence(v.sections.summary, 400)]
    })
  }
  for (const t of types) {
    const comment = (t.source.match(/^\s*\/\*\*([\s\S]*?)\*\//) ?? [])[1]?.replace(/^\s*\*\s?/gm, ' ') ?? ''
    doc({ kind: 'type', name: t.name, title: t.name, summary: firstSentence(comment) || t.source.split('\n').find(l => !/^\s*(\/\*\*|\*)/.test(l))?.trim().slice(0, 160) || '', entry: t.entry, text: [splitWords(t.name), comment] })
  }
  for (const [group, list] of Object.entries(tokenGroups)) {
    for (const t of list) {
      doc({ kind: 'token', name: `${group}/${t.name}`, title: t.tailwind ? t.tailwind[0] : t.name, summary: t.use ?? t.label ?? '', category: group, text: [group, splitWords(t.name), t.cssVar, ...(t.tailwind ?? []), t.use, t.usePl, t.label] })
    }
  }
  for (const g of guidelines) {
    doc({ kind: 'guideline', name: g.id, title: g.title ?? g.id, summary: g.summary ?? '', category: g.group, keywords: g.keywords, text: [g.titlePl, g.summaryPl, ...g.principles.flatMap(p => [p.statement, p.statementPl, ...p.mechanisms.map(m => m.ref)])] })
  }
  for (const r of recipes) {
    doc({ kind: 'recipe', name: r.id, title: r.title ?? r.id, summary: firstSentence(r.sections.when) || r.titlePl || '', keywords: r.keywords, text: [r.titlePl, ...r.components, ...r.composables, ...r.devices, firstSentence(r.sections.when, 400)] })
  }
  for (const e of examples) {
    doc({ kind: 'example', name: e.id, title: e.title ?? e.id, summary: firstSentence(e.sections.summary) || '', keywords: e.keywords, text: [...e.uses, ...e.components, ...e.patterns] })
  }
  for (const d of nuxtDocs) {
    doc({ kind: 'nuxt', name: d.id, title: d.title ?? d.id, summary: d.summary ?? '', keywords: d.keywords, text: [d.titlePl, ...d.options] })
  }
  for (const sp of specs) {
    const sectionSummaries = Object.entries(sp.sections).filter(([k]) => k !== 'summary').map(([, v]) => firstSentence(v, 240))
    doc({
      kind: 'spec', name: sp.id, title: sp.title ?? sp.id, summary: sp.summary ?? '', category: sp.group, keywords: sp.keywords,
      text: [sp.titlePl, ...sp.mdElements, ...sp.m3ui, sp.m3?.component, sp.mdStatus, ...sectionSummaries]
    })
  }
  for (const o of nuxt.options) {
    doc({ kind: 'nuxt', name: `option/${o.name}`, title: `${p1.nuxt.configKey}.${o.name}`, summary: firstSentence(o.description), text: [splitWords(o.name), o.type, o.description] })
  }
  for (const i of icons.items) {
    const tags = uniqSorted(i.tags.map(t => t.toLowerCase()).filter(t => !i.name.split('_').includes(t)))
    doc({ kind: 'icon', name: i.name, title: i.name, summary: i.pl.join(', '), keywords: i.pl, text: [i.name.replace(/_/g, ' '), ...i.categories.map(c => c.toLowerCase()), ...tags] })
  }
  const searchOptions = {
    idField: 'id',
    fields: ['name', 'title', 'keywords', 'summary', 'text'],
    storeFields: ['kind', 'name', 'category', 'entry'],
    searchOptions: { boost: { name: 5, title: 3, keywords: 2, summary: 1.5 }, prefix: true, fuzzy: 0.2 }
  }
  const sortedDocs = sortBy(docs, d => d.id)
  const mini = new MiniSearch({ idField: searchOptions.idField, fields: searchOptions.fields, storeFields: searchOptions.storeFields })
  mini.addAll(sortedDocs.map(d => ({ ...d, keywords: d.keywords.join(' ') })))
  const searchIndex = { schemaVersion: SCHEMA_VERSION, engine: `minisearch@${MINISEARCH_VERSION}`, options: searchOptions, documents: sortedDocs, index: mini.toJSON() }

  // ── pliki
  const wrap = items => ({ schemaVersion: SCHEMA_VERSION, items })
  const files = new Map([
    ['components.json', stringify(wrap(components))],
    ['values.json', stringify(wrap(values))],
    ['types.json', stringify(wrap(types))],
    ['tokens.json', stringify({ schemaVersion: SCHEMA_VERSION, groups: tokenGroups })],
    ['locale.json', stringify(locale)],
    ['nuxt.json', stringify(nuxt)],
    ['icons.json', stringify(icons)],
    ['guidelines.json', stringify(wrap(guidelines))],
    ['recipes.json', stringify(wrap(recipes))],
    ['examples.json', stringify(wrap(examples))],
    ['specs.json', stringify(specsOut)],
    ['search-index.json', stringify(searchIndex)]
  ])
  if (mdTokens) files.set('md-tokens.json', stringify(mdTokens))
  const repoShas = Object.fromEntries(Object.entries(lock?.repositories ?? {}).sort((a, b) => cmp(a[0], b[0])).map(([id, r]) => [id, r.sha]))
  if (!repoShas['material-web'] && mdTokens?.source?.sha) repoShas['material-web'] = mdTokens.source.sha
  const tokenCount = Object.entries(tokenGroups).reduce((n, [, list]) => n + list.length, 0)
  const manifest = {
    schemaVersion: SCHEMA_VERSION,
    packages: { [LIB]: api.version, [p1.nuxt.pkg.name]: p1.nuxt.pkg.version },
    repositories: repoShas,
    counts: {
      components: components.length,
      componentsCurated: components.filter(c => c.curated).length,
      values: values.filter(v => v.kind !== 'directive').length,
      valuesCurated: values.filter(v => v.kind !== 'directive' && v.curated).length,
      directives: values.filter(v => v.kind === 'directive').length,
      directivesCurated: values.filter(v => v.kind === 'directive' && v.curated).length,
      types: types.length,
      tokens: tokenCount,
      localeKeys: locale.keys.length,
      guidelines: guidelines.length,
      recipes: recipes.length,
      examples: examples.length,
      examplesCurated: examples.filter(e => e.curated).length,
      specs: specs.length,
      mdElements: mdMapping.length,
      icons: icons.items.length,
      searchDocuments: sortedDocs.length
    },
    files: Object.fromEntries([...files].sort((a, b) => cmp(a[0], b[0])).map(([name, text]) => [name, sha256(text)]))
  }
  files.set('manifest.json', stringify(manifest))

  return {
    files,
    warnings: uniqSorted(warnings),
    model: { p1, cache, content, lock, components, values, types, tokenGroups, guidelines, recipes, examples, nuxt, locale, icons, demos, specs, specsOut, mdTokens }
  }
}

/** Zapisuje pliki do katalogu (tylko zmienione); usuwa nieznane *.json z katalogu wyjściowego. */
export function writeFiles(outDir, files) {
  fs.mkdirSync(outDir, { recursive: true })
  const changed = []
  for (const [name, text] of files) {
    const file = path.join(outDir, name)
    if (exists(file) && fs.readFileSync(file, 'utf8') === text) continue
    fs.writeFileSync(file, text, 'utf8')
    changed.push(name)
  }
  const removed = []
  for (const name of fs.readdirSync(outDir).sort(cmp)) {
    if (name.endsWith('.json') && !files.has(name)) { fs.rmSync(path.join(outDir, name)); removed.push(name) }
  }
  return { changed, removed }
}

/** Porównuje pliki z katalogiem; zwraca nazwy różniące się lub brakujące. */
export function diffFiles(outDir, files) {
  const stale = []
  for (const [name, text] of files) {
    const file = path.join(outDir, name)
    if (!exists(file) || fs.readFileSync(file, 'utf8') !== text) stale.push(name)
  }
  return stale
}

export function parseArgs(argv, spec) {
  const out = { _: [] }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (!a.startsWith('--')) { out._.push(a); continue }
    const [key, inline] = a.slice(2).split('=', 2)
    if (spec[key] === 'string') out[key] = inline ?? argv[++i]
    else if (spec[key] === 'boolean') out[key] = true
    else throw new Error(`Nieznana opcja --${key}`)
  }
  return out
}

function main() {
  const args = parseArgs(process.argv.slice(2), { 'out': 'string', 'content': 'string', 'check': 'boolean', 'quiet': 'boolean', 'allow-missing-cache': 'boolean', 'help': 'boolean' })
  if (args.help) {
    console.log('node scripts/build-index.mjs [--out <dir>] [--content <dir>] [--check] [--quiet] [--allow-missing-cache]')
    return 0
  }
  const paths = defaultPaths({ out: args.out && path.resolve(args.out), content: args.content && path.resolve(args.content) })
  const started = performance.now()
  const result = build(paths, { allowMissingCache: !!args['allow-missing-cache'] })
  if (!args.quiet) for (const w of result.warnings) console.warn(`warning: ${w}`)
  if (args.check) {
    const stale = diffFiles(paths.out, result.files)
    if (stale.length) { console.error(`data/ is out of date: ${stale.join(', ')}. Run: npm run build-index`); return 1 }
    console.log('data/ is up to date')
    return 0
  }
  const { changed, removed } = writeFiles(paths.out, result.files)
  const m = JSON.parse(result.files.get('manifest.json')).counts
  console.log(`build-index: ${result.files.size} files in ${toPosix(path.relative(process.cwd(), paths.out)) || '.'} `
    + `(${changed.length} changed${removed.length ? `, ${removed.length} removed` : ''}) in ${Math.round(performance.now() - started)} ms; `
    + `components ${m.componentsCurated}/${m.components} curated, values ${m.valuesCurated}/${m.values}, directives ${m.directivesCurated}/${m.directives}, `
    + `guidelines ${m.guidelines}, recipes ${m.recipes}, examples ${m.examplesCurated}/${m.examples}, icons ${m.icons}, ${result.warnings.length} warnings`)
  return 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { process.exitCode = main() } catch (e) { console.error(`build-index: ${e.message}`); process.exitCode = 2 }
}
