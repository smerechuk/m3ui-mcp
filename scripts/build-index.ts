#!/usr/bin/env node
// build-index.ts: deterministically merges P1 (installed package), .cache metadata and content/** into data/*.json.
// Same input state = same bytes (sorted, JSON with 1-space indent,
// \n line endings, no dates or absolute paths). API tables come exclusively from dist/api.json.
//
// Usage:
//   node scripts/build-index.ts [--out <dir>] [--content <dir>] [--check] [--quiet] [--allow-missing-cache]
//     --check                 writes nothing; exits with code 1 when data/ differs from the build result
//     --allow-missing-cache   builds without .cache (categories "undocumented", no demos or example scans)
//
// The module exports shared functions for check-coverage.ts and tests; importing it runs nothing.

import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath, pathToFileURL } from 'node:url'
import YAML from 'yaml'
import ts from 'typescript'
import { parse as parseSfc } from '@vue/compiler-sfc'
import { CATEGORIES } from '../src/categories.ts'

export const TOOL_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export function packageDir(name: string): string {
  return path.join(TOOL_ROOT, 'node_modules', ...name.split('/'))
}
export const SCHEMA_VERSION = 1
export const MINISEARCH_VERSION = '7.2.0'
export const MW_REPO = 'https://github.com/material-components/material-web'
export const LIB = '@m3ui-vue/m3ui-vue'
export const SITE = 'https://m3ui.dev'
export const GH = {
  lib: 'https://github.com/m3ui-vue/m3ui-vue',
  nuxtrepo: 'https://github.com/m3ui-vue/m3ui-vue-nuxt',
  docs: 'https://github.com/m3ui-vue/m3ui-vue-docs'
}

export { CATEGORIES }

/**
 * vue-component-meta spells optional parameters and void returns of exposed functions with a redundant `| undefined`
 * (`(options?: FocusOptions | undefined) => void | undefined`). An optional member already accepts undefined and a
 * void result is not used, so both are dropped. A `| undefined` is removed only when it ends the type of a member
 * written `name?:` at the same bracket depth, so required parameters and return types keep it.
 */
function tidyExposedType(type: string): string {
  const marker = ' | undefined'
  let out = type
  for (let i = out.indexOf(marker); i !== -1; i = out.indexOf(marker, i + 1)) {
    if (!/^[,;)}]/.test(out.slice(i + marker.length))) continue
    // Walk back over the member's type to its `name?:` at the same depth.
    let depth = 0
    let j = i - 1
    for (; j >= 0; j--) {
      const ch = out[j]!
      if (ch === '>' && out[j - 1] === '=') j--
      else if (')}]>'.includes(ch)) depth++
      else if ('({[<'.includes(ch)) {
        if (depth === 0) break
        depth--
      } else if (depth === 0 && (ch === ',' || ch === ';')) break
    }
    if (/^\s*[\w$]+\?: /.test(out.slice(j + 1, i))) out = out.slice(0, i) + out.slice(i + marker.length)
  }
  return out.replace(/=> void \| undefined$/, '=> void')
}

/**
 * Where attributes and native listeners not declared by a component land (Vue attribute fallthrough): `<button>` for a
 * native root, `MTextField` for a component root, the element with `v-bind="$attrs"` when `inheritAttrs: false`, or
 * null when they are dropped (several roots and no `$attrs`). get_api shows it under Events, so `@click` on MButton is
 * not a mystery; check_template warns only when a native listener would be dropped.
 */
export function attrsTarget(sfc: string): string | null {
  const { descriptor } = parseSfc(sfc)
  const ast = descriptor.template?.ast
  if (!ast) return null
  const script = `${descriptor.script?.content ?? ''}\n${descriptor.scriptSetup?.content ?? ''}`
  const elements = (nodes: readonly any[]) => nodes.filter((n) => n.type === 1)
  const directive = (n: any, name: string) => n.props?.find((p: any) => p.type === 7 && p.name === name)
  const bindsAttrs = (n: any) => n.props?.some((p: any) => p.type === 7 && p.name === 'bind' && !p.arg && /\$attrs/.test(p.exp?.content ?? ''))
  const find = (nodes: readonly any[]): any => {
    for (const n of elements(nodes)) {
      if (bindsAttrs(n)) return n
      const inner = find(n.children ?? [])
      if (inner) return inner
    }
    return null
  }
  const label = (n: any): string | null => {
    if (['Transition', 'KeepAlive', 'Teleport', 'transition', 'keep-alive', 'teleport'].includes(n.tag)) {
      const kids = elements(n.children ?? []).filter((k) => !directive(k, 'else') && !directive(k, 'else-if'))
      return kids.length === 1 ? label(kids[0]) : null
    }
    if (n.tag === 'slot' || n.tag === 'template') return null
    if (n.tag === 'component') {
      // <component :is="tag"> with `const tag = computed(() => props.to ? 'RouterLink' : 'button')`: the native tag named there
      const is = n.props?.find((p: any) => p.type === 7 && p.name === 'bind' && p.arg?.content === 'is')?.exp?.content
      const decl = is && new RegExp(`\\b${is.replace(/[^\w$]/g, '')}\\s*=([^\\n]*)`).exec(script)?.[1]
      const tag = decl && /'([a-z][a-z0-9]*)'/.exec(decl)?.[1]
      return tag ? `<${tag}>` : null
    }
    return /^[a-z]/.test(n.tag) && !n.tag.includes('-') ? `<${n.tag}>` : n.tag
  }
  if (/inheritAttrs\s*:\s*false/.test(script)) {
    const target = find(ast.children)
    return target ? label(target) : null
  }
  const roots = elements(ast.children).filter((n) => !directive(n, 'else') && !directive(n, 'else-if'))
  if (roots.length === 1) return label(roots[0])
  const target = find(ast.children)
  return target ? label(target) : null
}

/**
 * Named values of a plain `string` prop that the source compares with a const list, e.g.
 * `const NAMED_TONES = ['neutral', …] as const` and `NAMED_TONES.includes(props.tone)`: the type says only `string`.
 */
export function namedPropValues(src: string, prop: string): string[] | null {
  for (const m of src.matchAll(/const (\w+) = \[([^\]]*)\] as const/g)) {
    if (!new RegExp(`\\b${m[1]}\\b[^\\n]*\\.includes\\(\\s*props\\.${prop}\\b`).test(src)) continue
    const values = [...(m[2] ?? '').matchAll(/'([^']*)'|"([^"]*)"/g)].map((v) => v[1] ?? v[2] ?? '')
    if (values.length) return values
  }
  return null
}

function componentSource(pkgDir: string, component: string): string {
  const file = path.join(pkgDir, 'src', 'components', `${component}.vue`)
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : ''
}

function sfcTarget(pkgDir: string, component: string): string | null {
  const file = path.join(pkgDir, 'src', 'components', `${component}.vue`)
  return fs.existsSync(file) ? attrsTarget(fs.readFileSync(file, 'utf8')) : null
}

/**
 * An exposed template ref to a child component comes out of vue-component-meta as the child's whole expanded instance
 * type (MPdfSigner.viewer: over 6000 characters of `$props`, `$emit`, `$options`). The declaration in the source,
 * `const viewer = ref<InstanceType<typeof MPdfViewer>>()`, says the same in one line.
 */
export function exposedType(pkgDir: string, component: string, name: string, type: string): string {
  if (!type.startsWith('({ $: ComponentInternalInstance')) return tidyExposedType(type)
  const file = path.join(pkgDir, 'src', 'components', `${component}.vue`)
  const src = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : ''
  const decl = src.match(new RegExp(`const ${name} = (?:ref|shallowRef)<(InstanceType<typeof \\w+>)>\\(\\)`))
  return decl ? `${decl[1]} | undefined` : tidyExposedType(type)
}

/** Categories assigned to components whose host page is not in pages/components. */
export const LEADER_CATEGORIES: Record<string, string> = { MSnackbar: 'feedback', MConnectionPort: 'flow', MPortal: 'utility', MTextFieldGroup: 'inputs', MTourHost: 'utility' }

/** `##` headings → section keys, in the required order. */
export const SECTION_SPECS: Record<string, any> = {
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
    headings: [['Summary', 'summary'], ['Principles', 'principles'], ['In M3UI', 'm3ui'], ['Application guide', 'guide'],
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
      ['Use cases', 'useCases'], ['Links', 'links']],
    required: [], codeSection: null
  },
  // M3 spec from Material Web (content/material-web/**): `##` headings are free-form, section key = heading in kebab-case.
  spec: { headings: [], free: true, required: ['summary'], codeSection: null }
}

/** `sections` keys in data/values.json (shared for composables and directives). */
export const VALUE_SECTION_KEYS = ['summary', 'usage', 'returns', 'lifecycle', 'behavior', 'a11y', 'ssr', 'examples', 'pitfalls', 'demo']

/** content/ directories → content kind. */
export const CONTENT_DIRS: Array<[string, string]> = [
  ['components', 'component'], ['composables', 'composable'], ['directives', 'directive'],
  ['foundations', 'guideline'], ['expressive', 'guideline'], ['nuxt', 'nuxt'], ['recipes', 'recipe'], ['examples', 'example'],
  ['material-web', 'spec']
]

// ─── General utilities ─────────────────────────────────────────────────────────────────────────────

export const cmp = (a: any, b: any): number => (a < b ? -1 : a > b ? 1 : 0)
export const sortBy = <T>(arr: T[], key: (x: T) => any): T[] => [...arr].sort((a, b) => cmp(key(a), key(b)))
export const uniqSorted = (arr: any[]): any[] => [...new Set(arr)].sort(cmp)
export const toPosix = (p: string): string => p.split(path.sep).join('/')
export const sha256 = (text: any): string => crypto.createHash('sha256').update(text).digest('hex')
export const stringify = (value: any): string => JSON.stringify(value, null, 1) + '\n'
export const readText = (file: string): string => fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
export const readJson = (file: string): any => JSON.parse(readText(file))
export const exists = (file: string): boolean => fs.existsSync(file)

/** Files in a directory (recursively), sorted, relative paths with `/`. */
export function walk(dir: string, filter: (rel: string) => boolean = () => true): string[] {
  const out: string[] = []
  if (!exists(dir)) return out
  const visit = (rel: string) => {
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
export const splitWords = (name: string): string => name
  .replace(/[_\-./:]+/g, ' ')
  .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
  .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
  .toLowerCase().replace(/\s+/g, ' ').trim()

export const kebab = (name: string): string => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2').toLowerCase()
/** Heading → key: `Keyboard and ARIA` → `keyboard-and-aria`. */
export const headingKey = (h: string): string => h.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const camelize = (name: string): string => name.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())
export const pascalize = (name: string): string => { const c = camelize(name); return c.charAt(0).toUpperCase() + c.slice(1) }

/** First sentence, at most `max` characters, without Markdown markers. */
export function firstSentence(text: string | null | undefined, max = 200): string {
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

// ─── Paths ─────────────────────────────────────────────────────────────────────────────────────────

/** Where the generator reads and writes: installed packages, source cache, curated content, lock file, output. */
export interface Paths { pkg: string; nuxt: string; cache: string; content: string; lock: string; out: string }

export function defaultPaths(overrides: Record<string, string | null | undefined> = {}): Paths {
  const clean = Object.fromEntries(Object.entries(overrides).filter(([, v]) => v != null))
  return {
    pkg: packageDir('@m3ui-vue/m3ui-vue'),
    nuxt: packageDir('@m3ui-vue/nuxt'),
    cache: path.join(TOOL_ROOT, '.cache'),
    content: path.join(TOOL_ROOT, 'content'),
    lock: path.join(TOOL_ROOT, 'SOURCES.lock.json'),
    out: path.join(TOOL_ROOT, 'data'),
    ...clean
  }
}

// ─── Source references ─────────────────────────────────────────────────────────────────────────────

const LINES = '(?::(\\d+(?:-\\d+)?(?:,\\d+(?:-\\d+)?)*))?'
const REF_PATTERNS: Array<{ kind: string; re: RegExp; sha?: boolean }> = [
  { kind: 'pkg', re: new RegExp(`^pkg:([^\\s:]+)${LINES}$`) },
  { kind: 'nuxt', re: new RegExp(`^nuxt:([^\\s:]+)${LINES}$`) },
  { kind: 'lib', re: new RegExp(`^lib@([0-9a-f]{7}):([^\\s:]+)${LINES}$`), sha: true },
  { kind: 'nuxtrepo', re: new RegExp(`^nuxtrepo@([0-9a-f]{7}):([^\\s:]+)${LINES}$`), sha: true },
  { kind: 'docs', re: new RegExp(`^docs@([0-9a-f]{7}):([^\\s:]+)${LINES}$`), sha: true },
  { kind: 'material-web', re: new RegExp(`^material-web@([0-9a-f]{7}):([^\\s:]+)${LINES}$`), sha: true }
]

/** Parses a reference; `null` when the syntax is invalid. */
export function parseRef(ref: any): any {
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
    // `a-b` or multiple ranges `a-b,c-d`: `from`/`to` = first range (anchor), `max` = furthest line (range check)
    const ranges: any[] = lines ? lines.split(',').map((x: string) => x.split('-').map(Number)) : []
    const from: number | null = ranges.length ? ranges[0][0] : null
    const to: number | null = ranges.length ? ranges[0][ranges[0].length - 1] : null
    const max: number | null = ranges.length ? Math.max(...ranges.map((x: any) => x[x.length - 1])) : null
    const bad = ranges.some((x: any) => x.some((n: number) => n < 1) || x[x.length - 1] < x[0])
    return { kind: p.kind, ref: r, sha, path: file, from, to, max, bad }
  }
  return null
}

/** Expands a reference to a URL (or a local relative path inside node_modules). */
export function expandRef(ref: string, lock: any): { ref: string; url: string | null } {
  const p = parseRef(ref)
  if (!p) return { ref, url: null }
  const anchor = p.from ? (p.to && p.to !== p.from ? `#L${p.from}-L${p.to}` : `#L${p.from}`) : ''
  const sha = (id: string) => lock?.repositories?.[id]?.sha ?? null
  switch (p.kind) {
    case 'url': return { ref, url: p.url }
    case 'issue': return { ref, url: `https://github.com/${p.repo}/issues/${p.number}` }
    case 'pkg':
      if (p.path.startsWith('dist/') || !sha('m3ui-vue')) return { ref, url: null }
      return { ref, url: `${GH.lib}/blob/${sha('m3ui-vue')}/${p.path}${anchor}` }
    case 'nuxt': return { ref, url: `node_modules/@m3ui-vue/nuxt/${p.path}` }
    case 'lib': return { ref, url: sha('m3ui-vue') ? `${GH.lib}/blob/${sha('m3ui-vue')}/${p.path}${anchor}` : null }
    case 'nuxtrepo': return { ref, url: sha('m3ui-vue-nuxt') ? `${GH.nuxtrepo}/blob/${sha('m3ui-vue-nuxt')}/${p.path}${anchor}` : null }
    case 'material-web': return { ref, url: `${MW_REPO}/blob/${sha('material-web') ?? p.sha}/${p.path}${anchor}` }
    case 'docs': return { ref, url: sha('m3ui-vue-docs') ? `${GH.docs}/blob/${sha('m3ui-vue-docs')}/${p.path}${anchor}` : null }
    default: return { ref, url: null }
  }
}

/** `(source: a; b)` and `(inferred from source: …)` references in content, with line numbers. */
export function extractTextRefs(body: string, firstLine = 1): Array<{ ref: string; line: number; inferred: boolean }> {
  const out: Array<{ ref: string; line: number; inferred: boolean }> = []
  const lines = body.split('\n')
  let fence: string | null = null
  lines.forEach((line, i) => {
    const f = line.match(/^\s*(`{3,}|~{3,})/)
    if (f) { if (!fence) fence = f[1] ?? null; else if (line.trim().startsWith(fence)) fence = null; return }
    if (fence) return
    for (const m of line.matchAll(/\((inferred from )?source:\s*([^)]*)\)/g)) {
      for (const part of (m[2] ?? '').split(';')) {
        const ref = part.trim()
        if (ref) out.push({ ref, line: firstLine + i, inferred: !!m[1] })
      }
    }
  })
  return out
}

// ─── Markdown with frontmatter ─────────────────────────────────────────────────────────────────────

/** Splits `---\nYAML\n---\nbody`. Returns frontmatter (or error), body, and the line where the body starts. */
export function splitFrontmatter(text: string): { frontmatter: any; error: string | null; body: string; bodyLine: number } {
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
    return { frontmatter: null, error: `invalid YAML: ${String((e as Error).message).split('\n')[0]}`, body, bodyLine }
  }
}

/** Splits content into `##` sections (outside code blocks). */
export function splitSections(body: string, firstLine = 1): any {
  const lines = body.split('\n')
  const sections: any[] = []
  const preamble: any[] = []
  let current: any = null
  let fence: string | null = null
  lines.forEach((line, i) => {
    const f = line.match(/^\s*(`{3,}|~{3,})/)
    if (f) { if (!fence) fence = f[1] ?? null; else if (line.trim().startsWith(fence)) fence = null }
    const h = !fence && !f && line.match(/^##\s+(.+?)\s*#*\s*$/)
    if (h && !line.startsWith('###')) {
      current = { heading: h[1], line: firstLine + i, lines: [] as string[] }
      sections.push(current)
      return
    }
    if (current) current.lines.push(line)
    else preamble.push({ text: line, line: firstLine + i })
  })
  return {
    preamble: preamble.filter((p: any) => p.text.trim()),
    sections: sections.map((s: any) => ({ heading: s.heading, line: s.line, text: s.lines.join('\n').trim(), bodyLine: s.line + 1, rawLines: s.lines }))
  }
}

/** A code block marked pseudo (`// pseudo …`, `<!-- pseudo … -->`): not type-checked by check-examples, not validated by check-coverage. */
export const PSEUDO_RE = /(?:^|\n)\s*(?:<!--\s*pseudo\b|\/\/\s*pseudo\b)|(^|\s)pseudo(?:-?code)?(\s|$)/i

/** Code blocks in a section with `###` titles above them. */
export function extractCodeBlocks(sectionLines: string[], firstLine: number): any[] {
  const out: any[] = []
  let title: string | null = null
  let block: any = null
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
    if (f) { block = { fence: f[1], lang: f[2] || 'text', title, lines: [] as string[], line: firstLine + i }; return }
    const h = line.match(/^###\s+(.+?)\s*#*\s*$/)
    if (h) title = h[1] ?? null
  })
  return out
}

/** Full parse of a content file of a given kind. */
export function parseContentFile(text: string, kind: string, file: string): any {
  const { frontmatter, error, body, bodyLine } = splitFrontmatter(text)
  const { preamble, sections } = splitSections(body, bodyLine)
  const spec = SECTION_SPECS[kind]
  const headingMap = new Map(spec.free ? sections.map((s: any) => [s.heading, headingKey(s.heading.split(':')[0])]) : spec.headings)
  const mapped = sections.map((s: any) => ({ ...s, key: headingMap.get(s.heading) ?? null }))
  const sectionValues = Object.fromEntries((spec.free ? [...headingMap.values()] : spec.headings.map(([, key]: [string, string]) => key)).map((key: any) => [key, null]))
  for (const s of mapped) if (s.key && sectionValues[s.key] == null) sectionValues[s.key] = s.text || null
  const codeSection = spec.codeSection && mapped.find((s: any) => s.key === spec.codeSection)
  const examples = codeSection ? extractCodeBlocks(codeSection.rawLines, codeSection.bodyLine) : []
  return {
    file, kind, frontmatter, fmError: error, body, bodyLine, preamble,
    sections: mapped.map(({ rawLines: _rawLines, ...rest }: any) => rest),
    allCode: mapped.flatMap((s: any) => extractCodeBlocks(s.rawLines, s.bodyLine).map((b: any) => ({ ...b, section: s.key }))),
    sectionValues, examples, textRefs: extractTextRefs(body, bodyLine)
  }
}

// ─── Loading P1 ───────────────────────────────────────────────────────────────────────────────────

/** CSS blocks: top-level selector → `--x` variables with line numbers. */
export function parseCss(text: string): any {
  const blocks: any[] = []
  const utilities: any[] = []
  let depth = 0
  let current: any = null
  let inComment = false
  text.split('\n').forEach((line, i) => {
    const n = i + 1
    let clean = ''
    for (let j = 0; j < line.length; j++) {
      if (inComment) {
        if (line[j] === '*' && line[j + 1] === '/') { inComment = false; j++ }
      } else if (line[j] === '/' && line[j + 1] === '*') {
        inComment = true; j++
      } else {
        clean += line[j]
      }
    }
    const u = clean.match(/^@utility\s+([\w-]+)/)
    if (u) utilities.push({ name: u[1], line: n })
    if (depth === 0) {
      const sel = clean.match(/^([^/@][^{]*?|@theme)\s*\{\s*$/)
      if (sel) { current = { selector: (sel[1] ?? '').trim(), line: n, vars: new Map() }; blocks.push(current) }
    }
    const v = clean.match(/^\s*(--[\w-]+)\s*:\s*(.+?)\s*;\s*$/)
    if (v && current && depth >= 1 && !current.vars.has(v[1])) current.vars.set(v[1], { value: v[2], line: n })
    for (const c of clean) {
      if (c === '{') depth++
      else if (c === '}') { depth--; if (depth === 0) current = null }
    }
  })
  return { blocks, utilities }
}

/** TS interface properties with JSDoc and line numbers (simple parser for ModuleOptions / M3UIOptions). */
export function parseInterface(text: string, name: string): any[] {
  const lines = text.split('\n')
  const start = lines.findIndex((l: string) => new RegExp(`\\binterface ${name}\\b[^{]*\\{\\s*$`).test(l))
  if (start < 0) return []
  const props: any[] = []
  let doc: string[] = []
  let inDoc = false
  let depth = 1
  for (let i = start + 1; i < lines.length && depth > 0; i++) {
    const line = lines[i]
    if (line === undefined) break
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
        let type = m[3] ?? ''
        let bal = (type.match(/[{(<[]/g) || []).length - (type.match(/[})>\]]/g) || []).length
        let j = i
        while (bal > 0 && j + 1 < lines.length) {
          j++
          type += ' ' + (lines[j] ?? '').trim()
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

/** Object literal `{ … }` starting in `text` at index `open` (skipping brackets inside strings). */
export function objectLiteralAt(text: string, open: number): string | null {
  let depth = 0
  let quote: string | null = null
  for (let i = open; i < text.length; i++) {
    const c = text[i]
    if (c === undefined) break
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = null; continue }
    if (c === '"' || c === '\'' || c === '`') { quote = c; continue }
    if (c === '{') depth++
    else if (c === '}') { depth--; if (depth === 0) return text.slice(open, i + 1) }
  }
  return null
}

/**
 * Safely reads a static JS/TS literal from a package file (P1), without executing any code.
 * Supports only the values the generator needs; rejects expressions, identifiers, and computed keys.
 */
export function parseLiteral(src: string): any {
  if (typeof src !== 'string' || !src.trim()) throw new Error('Expected a static literal')
  // Use `any` for source to bypass internal TypeScript AST property restrictions
  const source: any = ts.createSourceFile('literal.ts', `(${src}\n)`, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
  const fail = (node?: any): never => {
    const pos = node && source.getLineAndCharacterOfPosition(node.getStart(source))
    throw new Error(`Unsupported computed or non-literal value${pos ? ` at ${pos.line + 1}:${pos.character + 1}` : ''}`)
  }
  if (source.parseDiagnostics.length || source.statements.length !== 1 || !ts.isExpressionStatement(source.statements[0])) fail()
  const statement = source.statements[0].expression
  if (!ts.isParenthesizedExpression(statement)) fail(statement)
  const read = (node: any): any => {
    if (ts.isParenthesizedExpression(node)) return read(node.expression)
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text
    if (ts.isNumericLiteral(node)) return Number(node.text)
    if (node.kind === ts.SyntaxKind.TrueKeyword) return true
    if (node.kind === ts.SyntaxKind.FalseKeyword) return false
    if (node.kind === ts.SyntaxKind.NullKeyword) return null
    if (ts.isPrefixUnaryExpression(node)) {
      const n = node as any
      if (n.operator !== ts.SyntaxKind.MinusToken && n.operator !== ts.SyntaxKind.PlusToken) return fail(node)
      if (!ts.isNumericLiteral(n.operand)) fail(node)
      const value = Number(n.operand.text)
      return n.operator === ts.SyntaxKind.MinusToken ? -value : value
    }
    if (ts.isArrayLiteralExpression(node)) return (node as any).elements.map((element: any) => {
      if (ts.isSpreadElement(element) || ts.isOmittedExpression(element)) fail(element)
      return read(element)
    })
    if (ts.isObjectLiteralExpression(node)) {
      const value: Record<string, any> = {}
      for (const property of (node as any).properties) {
        if (!ts.isPropertyAssignment(property) || (property as any).questionToken || (property as any).exclamationToken) fail(property)
        let key!: string
        if (ts.isIdentifier(property.name) || ts.isPrivateIdentifier(property.name)) key = property.name.text
        else if (ts.isStringLiteral(property.name) || ts.isNoSubstitutionTemplateLiteral(property.name) || ts.isNumericLiteral(property.name)) key = property.name.text
        else fail(property.name ?? property)
        // Own properties never mutate the result's prototype.
        Object.defineProperty(value, key, { value: read(property.initializer), enumerable: true, configurable: true, writable: true })
      }
      return value
    }
    return fail(node)
  }
  return read(statement.expression)
}


/**
 * api.json gives an empty signature and description to values exported from a .vue file (1.10.2: the MFormRenderer
 * helpers `isValueField`, `fieldVisible`, `emptyValue`, `normalizeOptions`), so they came out as constants with no
 * type. Reads them from the declaration the package's src/index.ts re-exports: `export function name(…): T {` or
 * `export const name = (…): T =>`, with the JSDoc above it as the description. Returns the values it filled.
 */
export function fillMissingSignatures(values: any[], pkgDir: string): string[] {
  const missing = values.filter((v) => !v.signature)
  if (!missing.length) return []
  const index = path.join(pkgDir, 'src', 'index.ts')
  if (!fs.existsSync(index)) return []
  const fileOf = new Map<string, string>()
  for (const m of fs.readFileSync(index, 'utf8').matchAll(/export\s*\{([^}]*)\}\s*from\s*'([^']+)'/g)) {
    for (const part of m[1]!.split(',')) {
      const name = part.trim().replace(/^type\s+/, '').split(/\s+as\s+/).pop()!.trim()
      if (name) fileOf.set(name, path.join(pkgDir, 'src', m[2]!))
    }
  }
  const filled: string[] = []
  for (const v of missing) {
    const file = fileOf.get(v.name)
    if (!file || !fs.existsSync(file)) continue
    const src = fs.readFileSync(file, 'utf8')
    const fn = src.match(new RegExp(`(?:/\\*\\*((?:(?!\\*/)[^])*)\\*/\\s*)?export function ${v.name}(\\([^)]*\\)(?::\\s*[^{]+?)?)\\s*\\{`))
    const arrow = src.match(new RegExp(`(?:/\\*\\*((?:(?!\\*/)[^])*)\\*/\\s*)?export const ${v.name} = (\\([^)]*\\)(?::\\s*[^=]+?)?)\\s*=>`))
    const m = fn ?? arrow
    if (!m) continue
    v.signature = `${v.name}${m[2]!.trim()}`
    if (!v.description && m[1]) v.description = m[1].replace(/^\s*\*\s?/gm, '').replace(/\s+/g, ' ').trim()
    filled.push(v.name)
  }
  return filled
}

/** The component's own doc comment, for the ones api.json leaves without a description (an import comes before it). */
function sourceDescription(pkgDir: string, name: string): string {
  const file = path.join(pkgDir, 'src', 'components', `${name}.vue`)
  const doc = exists(file) ? readText(file).split(/defineProps|withDefaults\(/)[0]!.match(/\/\*\*([\s\S]*?)\*\//)?.[1] ?? '' : ''
  const lines = doc.split('\n').map((l) => l.replace(/^\s*\*\s?/, '').trim())
  const tag = lines.findIndex((l) => l.startsWith('@'))
  return lines.slice(0, tag < 0 ? undefined : tag).join(' ').replace(/\s+/g, ' ').trim()
}

/**
 * Evens out what api.json 2.x changed, in place: aliased exports (`X as Y` is listed for `Y`, types with no source),
 * values the main entry also exports but listed under a side entry (/kit, /color), and missing descriptions.
 */
export function normalizeApi(api: any, pkgDir: string): any {
  const dts = path.join(pkgDir, 'dist', 'index.d.ts')
  const main = new Set([...(exists(dts) ? readText(dts) : '').matchAll(/export (?:type )?\{([^}]*)\}/g)].flatMap((m) => m[1]!.split(',').map((x) => x.trim().replace(/^type\s+/, '').split(/\s+as\s+/).pop()!)))
  for (const x of [...api.values, ...api.types]) {
    x.name = x.name.split(' as ').pop()
    if (x.import !== LIB && main.has(x.name)) x.import = LIB
  }
  for (const t of api.types) t.source ??= ''
  for (const c of api.components) c.description ||= sourceDescription(pkgDir, c.name)
  return api
}

export function loadP1(paths: any): any {
  const pkgFile = (rel: string) => path.join(paths.pkg, ...rel.split('/'))
  const nuxtFile = (rel: string) => path.join(paths.nuxt, ...rel.split('/'))
  if (!exists(pkgFile('dist/api.json'))) throw new Error(`Missing ${LIB}/dist/api.json in ${paths.pkg}: run npm ci.`)
  const api = readJson(pkgFile('dist/api.json'))
  normalizeApi(api, paths.pkg)
  fillMissingSignatures(api.values ?? [], paths.pkg)
  const pkgJson = readJson(pkgFile('package.json'))

  // Tokens
  const theme = parseCss(readText(pkgFile('src/styles/theme.css')))
  const palettesCss = readText(pkgFile('src/styles/palettes.css'))
  const contrastCss = readText(pkgFile('src/styles/palettes-contrast.css'))
  const paletteLines = new Map<string, number>()
  palettesCss.split('\n').forEach((l, i) => {
    const m = l.match(/^\[data-palette='([\w-]+)'\]\s*\{/)
    if (m && !paletteLines.has(m[1]!)) paletteLines.set(m[1]!, i + 1)
  })
  const contrastLevels = new Map<string, Set<string>>()
  for (const m of contrastCss.matchAll(/^(?:\[data-palette='([\w-]+)'\]|html:not\(\[data-palette\]\))\[data-contrast='(\w+)'\]/gm)) {
    const id = m[1] ?? 'purple'
    if (!contrastLevels.has(id)) contrastLevels.set(id, new Set())
    contrastLevels.get(id)!.add(m[2]!)
  }
  const paletteSrc = readText(pkgFile('src/composables/useColorPalette.ts'))
  const paletteLabels = new Map([...paletteSrc.matchAll(/\{\s*id:\s*'([\w-]+)',\s*label:\s*'([^']+)'/g)].map(m => [m[1]!, m[2]!]))

  // Locale
  const localeSrc = readText(pkgFile('src/composables/useLocale.ts'))
  const dlStart = localeSrc.indexOf('export const defaultLocale')
  const defaultLocaleLine = localeSrc.slice(0, dlStart).split('\n').length
  const defaultLocale = parseLiteral(objectLiteralAt(localeSrc, localeSrc.indexOf('{', dlStart))!)
  const presetFiles = new Map<string, string>()
  for (const f of walk(pkgFile('src/locales'), r => r.endsWith('.ts') && r !== 'index.ts')) {
    const m = readText(path.join(pkgFile('src/locales'), f)).match(/export const (\w+)\s*[:=]/)
    if (m) presetFiles.set(m[1]!, f.replace(/\.ts$/, ''))
  }

  // Plugin: globally registered directives, M3UIOptions
  const pluginSrc = readText(pkgFile('src/plugin.ts'))
  const globalDirectives = new Map([...pluginSrc.matchAll(/app\.directive\('([\w-]+)',\s*(\w+)\)/g)].map(m => [m[2]!, m[1]!]))
  const m3uiOptions = parseInterface(pluginSrc, 'M3UIOptions')

  // Scan useLocale in components
  const componentFiles = walk(pkgFile('src/components'), r => r.endsWith('.vue') && !r.includes('/'))
  const componentSources = new Map(componentFiles.map(f => [f.replace(/\.vue$/, ''), readText(path.join(pkgFile('src/components'), f))]))

  // Nuxt module
  const nuxtPkg = readJson(nuxtFile('package.json'))
  const moduleDts = readText(nuxtFile('dist/module.d.mts'))
  const moduleMjs = readText(nuxtFile('dist/module.mjs'))
  const moduleOptions = parseInterface(moduleDts, 'ModuleOptions')
  const literalAfter = (src: string, marker: string) => { const i = src.indexOf(marker); return i < 0 ? null : parseLiteral(objectLiteralAt(src, src.indexOf('{', i))!) }
  const moduleDefaults = literalAfter(moduleMjs, 'defaults:') ?? {}
  const localePresets = literalAfter(moduleMjs, 'const LOCALE_PRESETS') ?? {}
  const optStart = moduleMjs.indexOf('const OPTIONAL_ENTRIES')
  if (optStart < 0) throw new Error('Missing const OPTIONAL_ENTRIES in @m3ui-vue/nuxt/dist/module.mjs')
  const optionalEntriesSrc = moduleMjs.slice(optStart)
  const optEnd = optionalEntriesSrc.indexOf('};')
  if (optEnd < 0) throw new Error('Incomplete OPTIONAL_ENTRIES declaration in @m3ui-vue/nuxt/dist/module.mjs')
  const optionalEntries: Record<string, string> = {}
  for (const m of optionalEntriesSrc.slice(0, optEnd + 2).matchAll(/\[`\$\{LIB\}([^`]*)`\]:\s*"([^"]+)"/g)) optionalEntries[`${LIB}${m[1]}`] = m[2]!
  const configKey = moduleMjs.match(/configKey:\s*"([^"]+)"/)?.[1]
  if (!configKey) throw new Error('Missing configKey in @m3ui-vue/nuxt/dist/module.mjs')
  const moduleName = moduleMjs.match(/meta:\s*\{\s*name:\s*"([^"]+)"/)?.[1] ?? nuxtPkg.name
  const prefix = moduleDefaults?.composables?.prefix ?? 'M3'

  return {
    api, pkgJson, theme, paletteLines, contrastLevels, paletteLabels, defaultLocale, defaultLocaleLine, presetFiles,
    globalDirectives, m3uiOptions, componentSources, localeSrc,
    nuxt: { pkg: nuxtPkg, moduleOptions, moduleDefaults, localePresets, optionalEntries, configKey, moduleName, prefix, moduleDtsLines: moduleDts.split('\n').length }
  }
}

// ─── Loading .cache (P2) ─────────────────────────────────────────────────────────────────────────

export function loadCache(paths: any, api: any, { allowMissing = false } = {}): any {
  const docs = path.join(paths.cache, 'm3ui-vue-docs')
  if (!exists(path.join(docs, 'src', 'pages'))) {
    if (!allowMissing) throw new Error(`Missing ${toPosix(path.relative(TOOL_ROOT, docs))}: run "npm run fetch-sources" (or --allow-missing-cache).`)
    return null
  }
  const names = new Set(api.components.map((c: any) => c.name))
  const read = (rel: string) => readText(path.join(docs, ...rel.split('/')))

  const componentPages = new Map<string, any>()
  for (const rel of walk(path.join(docs, 'src', 'pages', 'components'), r => /^[\w-]+\/\w+\.vue$/.test(r))) {
    const [category, file] = rel.split('/')
    componentPages.set(file!.replace(/\.vue$/, ''), { category, page: `src/pages/components/${rel}` })
  }
  const hosted = new Map<string, string>()
  for (const [host, info] of [...componentPages].sort((a, b) => cmp(a[0], b[0]))) {
    const text = read((info as any).page)
    for (const m of text.matchAll(/<h3[^>]*>(\w+) Props<\/h3>/g)) {
      if (m[1] !== host && !hosted.has(m[1]!)) hosted.set(m[1]!, host)
    }
  }
  const llmsScript = exists(path.join(docs, 'scripts', 'generate-llms.mjs')) ? read('scripts/generate-llms.mjs') : ''
  const extraSrc = llmsScript.match(/const extraHosts = (\{[^}]*\})/)
  const extraHosts = extraSrc ? parseLiteral(extraSrc[1]!) : {}
  const composablePages = new Set(walk(path.join(docs, 'src', 'pages', 'composables'), r => r.endsWith('.vue')).map(r => r.replace(/\.vue$/, '')))
  const directivePages = new Set(walk(path.join(docs, 'src', 'pages', 'directives'), r => r.endsWith('.vue')).map(r => r.replace(/\.vue$/, '')))

  // Examples: registry.ts (id, title, uses: names only) and a scan of used names
  const registryFile = path.join(docs, 'src', 'examples', 'registry.ts')
  const registry: any[] = []
  if (exists(registryFile)) {
    const text = readText(registryFile)
    for (const m of text.matchAll(/\{\s*id:\s*'([\w-]+)',\s*title:\s*'((?:[^'\\]|\\.)*)'[\s\S]*?uses:\s*\[([^\]]*)\]/g)) {
      registry.push({ id: m[1], title: (m[2] ?? '').replace(/\\(.)/g, '$1'), uses: [...(m[3] ?? '').matchAll(/'(\w+)'/g)].map(x => x[1]) })
    }
  }
  const valueNames = new Set(api.values.map((v: any) => v.name))
  const exampleScan = new Map<string, any>()
  for (const ex of registry) {
    const dir = path.join(docs, 'src', 'examples', ex.id)
    const found = new Set<string>()
    for (const rel of walk(dir, r => /\.(vue|ts)$/.test(r))) {
      const text = readText(path.join(dir, rel))
      for (const m of text.matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*'@m3ui-vue\/m3ui-vue[^']*'/g)) {
        for (const part of (m[1] ?? '').split(',')) {
          const n = part.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]?.trim()
          if (n) found.add(n)
        }
      }
      for (const m of text.matchAll(/<(M[A-Z]\w*)/g)) found.add(m[1]!)
      for (const m of text.matchAll(/<(m-[a-z][\w-]*)/g)) found.add(pascalize(m[1]!))
    }
    exampleScan.set(ex.id, {
      components: uniqSorted([...found].filter(n => names.has(n))),
      composables: uniqSorted([...found].filter(n => valueNames.has(n) && !/^v[A-Z]/.test(n))),
      directives: uniqSorted([...found].filter(n => valueNames.has(n) && /^v[A-Z]/.test(n)))
    })
  }

  const llmsFile = path.join(paths.cache, 'downloads', 'llms.txt')
  const llmsLinks = new Set(exists(llmsFile) ? [...readText(llmsFile).matchAll(/\]\((https:\/\/m3ui\.dev\/[^)\s]+)\)/g)].map(m => m[1]!) : [])

  const iconsFile = path.join(paths.cache, 'downloads', 'material-symbols-metadata.json')
  let icons: any = null
  if (exists(iconsFile)) {
    const raw = readText(iconsFile).replace(/^\)\]\}'\s*/, '')
    icons = JSON.parse(raw)
  }
  return { docsRoot: docs, componentPages, hosted, extraHosts, composablePages, directivePages, registry, exampleScan, llmsLinks, icons, iconsRaw: exists(iconsFile) ? fs.readFileSync(iconsFile) : null }
}

// ─── Loading content/ ────────────────────────────────────────────────────────────────────────────

export function loadContent(paths: any): any {
  const files: any[] = []
  for (const [dir, kind] of CONTENT_DIRS) {
    for (const rel of walk(path.join(paths.content, dir), r => r.endsWith('.md') && (kind === 'spec' || !r.includes('/')))) {
      const abs = path.join(paths.content, dir, rel)
      const parsed = parseContentFile(readText(abs), kind, `content/${dir}/${rel}`)
      parsed.dir = dir
      parsed.stem = rel.replace(/\.md$/, '')
      files.push(parsed)
    }
  }
  const optionalJson = (rel: string): any => {
    const abs = path.join(paths.content, ...rel.split('/'))
    if (!exists(abs)) return { value: null, error: null, file: `content/${rel}` }
    try { return { value: readJson(abs), error: null, file: `content/${rel}` } } catch (e) { return { value: null, error: String((e as Error).message), file: `content/${rel}` } }
  }
  const optionalMd = (rel: string): any => {
    const abs = path.join(paths.content, ...rel.split('/'))
    return exists(abs) ? { text: readText(abs), file: `content/${rel}` } : null
  }
  return {
    files,
    synonyms: optionalJson('synonyms.json'),
    mdTokens: optionalJson('material-web/tokens.json'),
    mdMapping: optionalJson('material-web/mapping.json'),
    gaps: optionalMd('gaps.md')
  }
}

// ─── Derived from P1 ─────────────────────────────────────────────────────────────────────────────

/** Rule for the `kind` of a value from api.json. */
export function valueKind(v: any): string {
  if (/^v[A-Z]/.test(v.name) && /Directive</.test(v.signature)) return 'directive'
  if (/^use[A-Z]/.test(v.name)) return 'composable'
  if (/^\w+\s*[<(]/.test(v.signature)) return 'function'
  return 'constant'
}

/** Auto-import name in Nuxt (rule from `dist/module.mjs`). */
export const nuxtValueName = (name: string, prefix = 'M3'): string | null => (/^use[A-Z]/.test(name) ? `use${prefix}${name.slice(3)}` : null)

/** `vClickOutside` → `v-click-outside`. */
export const directiveAttr = (name: string): string => `v-${kebab(name.slice(1))}`

/** Category, host and demo links for each component. */
export function computeDemos(api: any, cache: any, lock: any): Map<string, any> {
  const out = new Map<string, any>()
  const docsSha = lock?.repositories?.['m3ui-vue-docs']?.sha ?? null
  const github = (page: string) => (docsSha ? `${GH.docs}/blob/${docsSha}/${page}` : null)
  const llms = (url: string) => (cache?.llmsLinks.has(url) ? url : null)
  const usedBy = (name: string) => (cache ? [...cache.exampleScan].filter(([, s]: [any, any]) => s.components.includes(name)).map(([id]: [any, any]) => id).sort(cmp) : [])
  for (const c of api.components) {
    let category = 'undocumented'
    let categorySource = 'none'
    let demo: any = null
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
    if (categorySource === 'none' && LEADER_CATEGORIES[c.name]) { category = LEADER_CATEGORIES[c.name]!; categorySource = 'leader' }
    out.set(c.name, { category, categorySource, demo })
  }
  return out
}

/** Where a type is used (word match in prop types, event types, slot bindings, exposed, signatures and other types). */
export function computeTypeUsage(api: any): Map<string, any[]> {
  const usage = new Map<string, any[]>(api.types.map((t: any) => [t.name, []]))
  const tests = api.types.map((t: any) => ({ name: t.name, re: new RegExp(`(?<![\\w$])${t.name.replace(/\$/g, '\\$')}(?![\\w$])`) }))
  const scan = (text: any, entry: any) => { if (text) for (const t of tests) if (t.re.test(text)) usage.get(t.name)!.push(entry(t.name)) }
  for (const c of api.components) {
    for (const p of c.props) scan(p.type, () => ({ kind: 'component', name: c.name, where: `prop:${p.name}` }))
    for (const e of c.events) scan(e.args, () => ({ kind: 'component', name: c.name, where: `event:${e.name}` }))
    for (const s of c.slots) scan(s.bindings, () => ({ kind: 'component', name: c.name, where: `slot:${s.name}` }))
    for (const x of c.exposed) scan(x.type, () => ({ kind: 'component', name: c.name, where: `exposed:${x.name}` }))
  }
  for (const v of api.values) scan(v.signature, () => ({ kind: 'value', name: v.name, where: 'signature' }))
  for (const t of api.types) {
    for (const o of tests) if (o.name !== t.name && o.re.test(t.source ?? '')) usage.get(o.name)!.push({ kind: 'type', name: t.name, where: 'source' })
  }
  for (const [name, list] of usage) {
    const seen = new Set<string>()
    usage.set(name, list
      .filter((u: any) => { const k = `${u.kind}\u0000${u.name}\u0000${u.where}`; if (seen.has(k)) return false; seen.add(k); return true })
      .sort((a: any, b: any) => cmp(a.kind, b.kind) || cmp(a.name, b.name) || cmp(a.where, b.where)))
  }
  return usage
}

/** M3Locale keys used by public components (internal `_M*` attributed to the components that import them). */
export function computeLocaleUsage(p1: any): Map<string, string[]> {
  const keys = new Set<string>(p1.api.locale.keys)
  const publicNames = new Set<string>(p1.api.components.map((c: any) => c.name))
  const direct = new Map<string, Set<string>>()
  const imports = new Map<string, Set<string>>()
  for (const [name, src] of p1.componentSources) {
    const vars = new Set([...src.matchAll(/(?:const|let)\s+(\w+)\s*=\s*useLocale\(\)/g)].map((m: any) => m[1]))
    const used = new Set<string>()
    for (const v of vars) for (const m of src.matchAll(new RegExp(`(?<![\\w$.])${v}\\.(\\w+)`, 'g'))) if (keys.has(m[1])) used.add(m[1])
    for (const m of src.matchAll(/useLocale\(\)\.(\w+)/g)) if (keys.has(m[1])) used.add(m[1])
    if (vars.size) {
      // Dynamic access (`t[key]`): string literals matching a key and templates `prefix${…}suffix`
      for (const m of src.matchAll(/'(\w{4,})'|"(\w{4,})"/g)) { const k = m[1] ?? m[2]; if (keys.has(k)) used.add(k) }
      for (const m of src.matchAll(/`(\w{3,})\$\{[^}`]*\}(\w*)`/g)) {
        const re = new RegExp(`^${m[1]}\\w+${m[2]}$`)
        for (const k of keys) if (re.test(k)) used.add(k)
      }
    }
    direct.set(name, used)
    imports.set(name, new Set([...src.matchAll(/from\s+'\.\/(\w+)\.vue'/g)].map((m: any) => m[1])))
  }
  const closure = (name: string, seen = new Set<string>()): Set<string> => {
    if (seen.has(name)) return new Set()
    seen.add(name)
    const out = new Set<string>(direct.get(name) ?? [])
    for (const dep of imports.get(name) ?? []) if (!publicNames.has(dep)) for (const k of closure(dep, seen)) out.add(k)
    return out
  }
  const usedBy = new Map<string, string[]>([...keys].map(k => [k, []]))
  for (const name of [...publicNames].sort(cmp)) for (const k of closure(name)) usedBy.get(k)!.push(name)
  return usedBy
}

// ─── Building ────────────────────────────────────────────────────────────────────────────────────

const pick = (obj: any, keys: string[]) => Object.fromEntries(keys.map(k => [k, obj?.[k] ?? null]))
const arr = (v: any): any[] => (Array.isArray(v) ? v : [])
const strOrNull = (v: any): string | null => (typeof v === 'string' ? v : null)

function curatedSources(fm: any, lock: any): any[] {
  return arr(fm?.sources).filter((s: any) => typeof s === 'string').map((s: string) => expandRef(s, lock))
}

function verifiedOf(fm: any): any {
  const v = fm?.verified
  if (!v || typeof v !== 'object') return null
  return { by: String(v.by ?? ''), at: String(v.at ?? ''), method: String(v.method ?? '') }
}

// ─── What was not reviewed since an older library ────────────────────────────────────────────────

interface Review { version: string | null; pins: Record<string, string>; text: (ref: any) => string | null; log: Array<{ version: string; kind: string; text: string }> }

/** Fingerprint of the cited lines of a reference (ranges `a-b,c-d`), trailing spaces and line endings ignored. */
export function linesFingerprint(text: string, lines: string): string {
  const all = text.replace(/\r\n/g, '\n').split('\n')
  const picked = lines.split(',').flatMap((r) => {
    const [a, b] = r.split('-').map(Number) as [number, number | undefined]
    return all.slice(a - 1, b ?? a).map((l) => l.trimEnd())
  })
  return createHash('sha1').update(picked.join('\n')).digest('hex').slice(0, 12)
}

const versionParts = (v: string): number[] => v.split('.').map(Number)
const newer = (a: string, b: string): boolean => {
  const [x, y] = [versionParts(a), versionParts(b)]
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return (x[i] ?? 0) > (y[i] ?? 0)
  return false
}

/** refs.lock.json's `checkedAgainst` (the library version its fingerprints come from) and the changelog after it. */
function reviewState(paths: any): Review {
  const file = path.join(path.dirname(paths.lock), 'refs.lock.json')
  const doc = exists(file) ? readJson(file) : {}
  const version: string | null = doc.checkedAgainst ?? null
  const changelog = path.join(paths.cache, 'm3ui-vue', 'CHANGELOG.md')
  const log: Review['log'] = []
  if (version && exists(changelog)) {
    let at = ''
    let kind = ''
    for (const line of readText(changelog).split('\n')) {
      const h = line.match(/^## \[(\d+\.\d+\.\d+)\]/)
      if (h) { at = h[1]!; continue }
      const k = line.match(/^### (\w+)/)
      if (k) { kind = k[1]!; continue }
      if (!at || !newer(at, version)) continue
      if (/^- /.test(line)) log.push({ version: at, kind, text: line.slice(2) })
      else if (/^\s+\S/.test(line) && log.length) log.at(-1)!.text += ` ${line.trim()}`
    }
  }
  const texts = new Map<string, string | null>()
  const text = (p: any): string | null => {
    const base = p.kind === 'pkg' ? paths.pkg : p.kind === 'nuxt' ? paths.nuxt : null
    if (!base) return null
    const abs = path.join(base, ...p.path.split('/'))
    if (!texts.has(abs)) texts.set(abs, exists(abs) && fs.statSync(abs).isFile() ? readText(abs) : null)
    return texts.get(abs)!
  }
  return { version, pins: doc.pins ?? {}, text, log }
}

/** Puts `[1.13.1?]` before each line of a card citing code that changed since it was read with that version. */
function markUnreviewed(f: any, review: Review): void {
  f.unreviewed = 0
  if (!review.version) return
  for (const [key, value] of Object.entries(f.sectionValues ?? {})) {
    if (typeof value !== 'string') continue
    f.sectionValues[key] = value.split('\n').map((line) => {
      const changed = extractTextRefs(line).some(({ ref }) => {
        const pinned = review.pins[ref]
        const lines = /:(\d+(?:-\d+)?(?:,\d+(?:-\d+)?)*)$/.exec(ref)?.[1]
        const text = pinned && lines ? review.text(parseRef(ref)) : null
        return text != null && linesFingerprint(text, lines!) !== pinned
      })
      if (!changed) return line
      f.unreviewed++
      return line.replace(/^(\s*(?:[-*]\s+|\d+\.\s+|\|\s*)?)/, `$1[${review.version}?] `)
    }).join('\n')
  }
}

/** For a card written against an older library: how many of its lines are marked, and what the changelog says of it since. */
function reviewNotes(card: any, name: string, review: Review): any {
  if (!card || !review.version || card.frontmatter?.verified?.by === 'draft-cards') return {}
  const re = new RegExp(`(?<![\\w-])${name.replace(/\$/g, '\\$')}(?![\\w-])`)
  const changes = review.log.filter((e) => e.kind !== 'Added' && re.test(e.text)).slice(0, 25).map((e) => {
    const text = e.text.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim()
    return `${e.version}: ${text.length > 420 ? `${text.slice(0, 420).replace(/\s+\S*$/, '')} …` : text}`
  })
  if (!card.unreviewed && !changes.length) return {}
  return { review: { version: review.version, unreviewed: card.unreviewed, changes } }
}

const examplesOut = (examples: any[]): any[] => examples.map(e => ({ title: e.title, lang: e.lang, nuxt: e.nuxt, code: e.code }))

/**
 * One-line `export type X = …` declarations in the package's src/ that api.json does not list (they live in internal
 * files such as src/composables/_useCamera.ts). A prop typed with one of them would otherwise show a bare name that
 * get_type cannot open and whose union values check_template cannot see.
 */
function internalTypes(pkgDir: string): Map<string, string> {
  const out = new Map<string, string>()
  const walk = (dir: string) => {
    if (!exists(dir)) return
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name)
      if (e.isDirectory()) { if (e.name !== '__tests__') walk(p); continue }
      if (!/\.(ts|vue)$/.test(e.name)) continue
      const lines = fs.readFileSync(p, 'utf8').split('\n')
      for (let i = 0; i < lines.length; i++) {
        // Exported or file-local (`type BaseTextVariant =` behind `export type TextVariant = BaseTextVariant | …`)
        const m = /^(?:export )?type ([A-Z][\w$]*) =(.*)$/.exec(lines[i]!.replace(/\r$/, ''))
        if (!m) continue
        let body = m[2]!.trim()
        // A union written one member per line: `type X =` then `  | 'a'` lines
        let k = i + 1
        while (k < lines.length && (body === '' || /\|\s*$/.test(body) || /^\s*\|/.test(lines[k]!))) {
          if (!/^\s*\|/.test(lines[k]!) && body !== '' ) break
          body += ` ${lines[k]!.trim()}`
          k++
        }
        body = body.replace(/\/\/[^\n]*/g, '').replace(/^\s*\|\s*/, '').trim()
        if (!body || /[|=&,(<{[]\s*$/.test(body)) continue // an object or generic type spread over lines: skipped
        if (!out.has(m[1]!)) out.set(m[1]!, `// ${path.relative(pkgDir, p).split(path.sep).join('/')} (internal, not exported)\nexport type ${m[1]} = ${body}`)
      }
    }
  }
  walk(path.join(pkgDir, 'src'))
  return out
}

/**
 * Type names re-exported from the package entry files (src/index.ts → the package, src/map.ts → `<package>/map`), so a
 * type card can say where to import it from (stage 6: agents did not know whether UploadFile or KanbanColumn were exported).
 */
export function exportedTypes(pkgDir: string): Map<string, string> {
  const out = new Map<string, string>()
  const pkgJson = path.join(pkgDir, 'package.json')
  const pkgName: string = exists(pkgJson) ? JSON.parse(fs.readFileSync(pkgJson, 'utf8')).name : '@m3ui-vue/m3ui-vue'
  const src = path.join(pkgDir, 'src')
  if (!exists(src)) return out
  for (const f of fs.readdirSync(src).filter((n) => n.endsWith('.ts') && !n.endsWith('.d.ts')).sort()) {
    const entry = f === 'index.ts' ? pkgName : `${pkgName}/${f.slice(0, -3)}`
    const text = fs.readFileSync(path.join(src, f), 'utf8')
    const add = (raw: string) => {
      const n = raw.trim().replace(/^type\s+/, '').split(/\s+as\s+/).pop()!.trim()
      if (/^[A-Z][\w$]*$/.test(n) && !out.has(n)) out.set(n, entry)
    }
    for (const m of text.matchAll(/export\s+type\s*\{([^}]*)\}/g)) m[1]!.split(',').forEach(add)
    for (const m of text.matchAll(/export\s*\{([^}]*)\}/g)) m[1]!.split(',').filter((n) => n.trim().startsWith('type ')).forEach(add)
    for (const m of text.matchAll(/^export\s+(?:type|interface)\s+([A-Z][\w$]*)/gm)) add(m[1]!)
  }
  return out
}

/** Internal types a component's props or events use, as extra entries for its api.types. */
function extraTypes(c: any, known: Set<string>, internal: Map<string, string>): { name: string, source: string }[] {
  // Also the types those types name (`TextVariant = BaseTextVariant | ...`), until nothing new turns up
  let text = [...c.props.map((p: any) => p.type), ...c.events.map((e: any) => JSON.stringify(e.args ?? '')), ...c.types.map((t: any) => t.source ?? '')].join(' ')
  const found = new Set<string>()
  for (;;) {
    const fresh = [...text.matchAll(/\b([A-Z][\w$]*)\b/g)].map((m) => m[1]!).filter((n) => !known.has(n) && !found.has(n) && internal.has(n))
    if (!fresh.length) break
    for (const n of fresh) found.add(n)
    text = fresh.map((n) => internal.get(n)!).join(' ')
  }
  return [...found].sort().map((n) => ({ name: n, source: internal.get(n)! }))
}

/**
 * Builds all data/ files. Returns { files: Map<name, text>, warnings: string[], model }.
 * `model` holds the intermediate objects for check-coverage.
 */
export function build(paths: any, { allowMissingCache = false } = {}): any {
  const warnings: string[] = []
  const warn = (msg: string) => warnings.push(msg)
  const lock = exists(paths.lock) ? readJson(paths.lock) : null
  if (!lock) warn('SOURCES.lock.json missing: links to GitHub and repository SHAs are empty')
  const p1 = loadP1(paths)
  const { api } = p1
  const cache = loadCache(paths, api, { allowMissing: allowMissingCache })
  if (!cache) warn('.cache missing: categories, demos and example scans are empty (--allow-missing-cache)')
  const content = loadContent(paths)

  const review = reviewState(paths)
  for (const f of content.files) markUnreviewed(f, review)

  const valid = (f: any) => f.frontmatter && !f.fmError
  for (const f of content.files) if (f.fmError) warn(`${f.file}: ${f.fmError} (treated as not curated)`)
  const byKind = (kind: string) => content.files.filter((f: any) => f.kind === kind && valid(f))
  const componentCards = new Map(byKind('component').map((f: any) => [f.stem, f]))
  const composableCards: any[] = byKind('composable')
  const directiveCards = new Map(byKind('directive').map((f: any) => [f.stem, f]))

  // ── components.json
  const demos = computeDemos(api, cache, lock)
  const internal = internalTypes(paths.pkg)
  const exported = exportedTypes(paths.pkg)
  const apiTypeNames = new Set<string>(api.types.map((t: any) => t.name))
  const peerForEntry = (entry: string) => (p1.nuxt.optionalEntries[entry] ? [p1.nuxt.optionalEntries[entry]] : [])
  const components = sortBy(api.components, (c: any) => c.name).map((c: any) => {
    const card: any = componentCards.get(c.name)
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
        props: c.props.map((p: any) => {
          const named = p.type === 'string' ? namedPropValues(componentSource(paths.pkg, c.name), p.name) : null
          return { name: p.name, type: p.type, required: p.required, default: p.default, description: p.description, model: p.model, ...(named ? { named } : {}) }
        }),
        events: c.events.map((e: any) => ({ name: e.name, args: e.args, description: e.description })),
        slots: c.slots.map((s: any) => ({ name: s.name, bindings: s.bindings, description: s.description })),
        exposed: c.exposed.map((x: any) => ({ name: x.name, type: exposedType(paths.pkg, c.name, x.name, x.type), description: x.description })),
        types: [
          ...c.types.map((t: any) => ({ name: t.name, source: t.source, import: exported.get(t.name) ?? null })),
          ...extraTypes(c, new Set([...apiTypeNames, ...c.types.map((t: any) => t.name)]), internal).map((t) => ({ ...t, import: exported.get(t.name) ?? null })),
        ],
        models: c.props.filter((p: any) => p.model).map((p: any) => p.name),
        attrsTarget: sfcTarget(paths.pkg, c.name),
      },
      sections: card ? { ...card.sectionValues } : Object.fromEntries(SECTION_SPECS['component']!.headings.map(([, k]: [string, string]) => [k, null])),
      examples: card ? examplesOut(card.examples) : [],
      demo: d.demo,
      sources: curatedSources(fm, lock),
      verified: verifiedOf(fm),
      ...reviewNotes(card, c.name, review),
      curated: !!card
    }
  })
  for (const stem of componentCards.keys()) if (!api.components.some((c: any) => c.name === stem)) warn(`content/components/${stem}.md: no such component in api.json (ignored)`)

  // ── values.json
  const coveredBy = new Map<string, any>()
  for (const card of composableCards) {
    for (const n of [card.stem, ...arr(card.frontmatter.covers)]) {
      if (coveredBy.has(n)) warn(`${card.file}: "${n}" is already covered by content/composables/${coveredBy.get(n).stem}.md`)
      else coveredBy.set(n, card)
    }
  }
  const values = sortBy(api.values, (v: any) => v.name).map((v: any) => {
    const kind = valueKind(v)
    const isDirective = kind === 'directive'
    const card: any = isDirective ? directiveCards.get(v.name) : coveredBy.get(v.name)
    const fm = card?.frontmatter
    const attr = isDirective ? directiveAttr(v.name) : null
    let demo: any = null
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
      ...reviewNotes(card, v.name, review),
      curated: !!card
    }
  })

  // ── types.json
  const typeUsage = computeTypeUsage(api)
  const types = sortBy(api.types, (t: any) => t.name).map((t: any) => ({ name: t.name, entry: t.import, source: t.source, usedBy: typeUsage.get(t.name) }))

  // ── guidelines.json (needed before tokens.json: use)
  const guidelineCards = byKind('guideline')
  const guidelines = sortBy(guidelineCards, (f: any) => String(f.frontmatter.id ?? f.stem)).map((f: any) => {
    const fm = f.frontmatter
    return {
      id: String(fm.id ?? f.stem),
      group: strOrNull(fm.group) ?? f.dir,
      title: strOrNull(fm.title),
      summary: strOrNull(fm.summary),
      keywords: arr(fm.keywords),
      principles: arr(fm.principles).map((p: any) => ({
        id: strOrNull(p?.id), statement: strOrNull(p?.statement), url: strOrNull(p?.url),
        mechanisms: arr(p?.mechanisms).map((m: any) => ({ kind: strOrNull(m?.kind), ref: strOrNull(m?.ref), note: strOrNull(m?.note) })),
        gap: strOrNull(p?.gap)
      })),
      tokens: arr(fm.tokens).map((t: any) => ({ token: strOrNull(t?.token), group: strOrNull(t?.group), use: strOrNull(t?.use) })),
      sections: { ...f.sectionValues },
      sources: curatedSources(fm, lock),
      verified: verifiedOf(fm)
    }
  })
  const tokenUse = new Map<string, any>()
  for (const g of guidelines) for (const t of g.tokens) {
    const key = `${t.group}/${t.token}`
    if (tokenUse.has(key)) warn(`content/${g.group}/${g.id}.md: token ${key} already described by ${tokenUse.get(key).from} (first kept)`)
    else tokenUse.set(key, { use: t.use, from: g.id })
  }

  // ── tokens.json
  const themeBlock = p1.theme.blocks.find((b: any) => b.selector === '@theme')
  const darkBlock = p1.theme.blocks.find((b: any) => b.selector === '.dark')
  const themeVar = (name: string) => themeBlock?.vars.get(name) ?? null
  const src = (line: number | null) => (line ? `pkg:src/styles/theme.css:${line}` : null)
  const use = (group: string, name: string) => tokenUse.get(`${group}/${name}`) ?? { use: null }
  const missingToken = (group: string, name: string) => warn(`tokens: ${group}/${name} not found in src/styles/theme.css (value null)`)
  const tokenGroups: Record<string, any[]> = {
    color: api.theme.colors.map((n: string) => {
      const light = themeVar(`--color-${n}`)
      if (!light) missingToken('color', n)
      const dark = darkBlock?.vars.get(`--color-${n}`) ?? light
      return { name: n, cssVar: `--color-${n}`, tailwind: [`bg-${n}`, `text-${n}`, `border-${n}`], value: light ? { light: light.value, dark: dark.value } : null, ...pick(use('color', n), ['use']), source: src(light?.line) }
    }),
    typescale: api.theme.text.map((n: string) => {
      const size = themeVar(`--text-${n}`)
      if (!size) missingToken('typescale', n)
      const sub = (k: string) => themeVar(`--text-${n}--${k}`)?.value ?? null
      return { name: n, cssVar: `--text-${n}`, tailwind: [`text-${n}`], value: size ? { fontSize: size.value, lineHeight: sub('line-height'), fontWeight: sub('font-weight'), letterSpacing: sub('letter-spacing') } : null, ...pick(use('typescale', n), ['use']), source: src(size?.line) }
    }),
    radius: api.theme.radius.map((n: string) => {
      const v = themeVar(`--radius-${n}`)
      if (!v) missingToken('radius', n)
      return { name: n, cssVar: `--radius-${n}`, tailwind: [`rounded-${n}`], value: v?.value ?? null, ...pick(use('radius', n), ['use']), source: src(v?.line) }
    }),
    elevation: api.theme.shadow.map((n: string) => {
      const v = themeVar(`--shadow-${n}`)
      if (!v) missingToken('elevation', n)
      return { name: n, cssVar: `--shadow-${n}`, tailwind: [`shadow-${n}`], value: v?.value ?? null, ...pick(use('elevation', n), ['use']), source: src(v?.line) }
    }),
    easing: api.theme.ease.map((n: string) => {
      const v = themeVar(`--ease-${n}`)
      if (!v) missingToken('easing', n)
      return { name: n, cssVar: `--ease-${n}`, tailwind: [`ease-${n}`], value: v?.value ?? null, ...pick(use('easing', n), ['use']), source: src(v?.line) }
    }),
    duration: api.theme.duration.map((n: string) => {
      const v = themeVar(`--duration-${n}`)
      if (!v) missingToken('duration', n)
      return { name: n, cssVar: `--duration-${n}`, tailwind: [`duration-(--duration-${n})`], value: v?.value ?? null, ...pick(use('duration', n), ['use']), source: src(v?.line) }
    }),
    // The 8dp spacing scale (1.10.0) is not listed in api.json: read it from the @theme block, where Tailwind builds p-space-*, gap-space-*, … from it.
    spacing: [...(themeBlock?.vars.keys() ?? [])].filter((k: string) => /^--spacing-space-\d+$/.test(k)).map((k: string) => {
      const v = themeBlock!.vars.get(k)!
      const n = k.replace('--spacing-', '')
      return { name: n, cssVar: k, tailwind: [`p-${n}`, `gap-${n}`, `m-${n}`], value: v.value, use: use('spacing', n).use ?? `M3 spacing step (${v.value}, 8dp grid): padding, gap and margin utilities such as p-${n}, gap-${n}, ms-${n}, size-${n}.`, source: src(v.line) }
    }),
    palettes: api.theme.palettes.map((n: string) => {
      const line = p1.paletteLines.get(n)
      const levels = p1.contrastLevels.get(n) ?? new Set()
      const source = line ? `pkg:src/styles/palettes.css:${line}` : n === 'purple' ? `pkg:src/styles/theme.css:${themeBlock?.line ?? 1}` : null
      if (!source) warn(`tokens: palette ${n} has no CSS block`)
      return { name: n, label: p1.paletteLabels.get(n) ?? null, contrast: ['medium', 'high'].filter(l => levels.has(l)), source }
    }),
    utilities: api.theme.utilities.map((n: string) => {
      const u = p1.theme.utilities.find((x: any) => x.name === n)
      return { name: n, source: u ? `pkg:src/styles/theme.css:${u.line}` : null }
    })
  }
  for (const key of tokenUse.keys()) {
    const [group, name] = key.split('/')
    if (!tokenGroups[group!]?.some((t: any) => t.name === name)) warn(`guidelines: token ${key} is not in api.json theme`)
  }

  // ── locale.json
  const localeUsage = computeLocaleUsage(p1)
  const locale = {
    schemaVersion: SCHEMA_VERSION,
    source: `pkg:src/composables/useLocale.ts:${p1.defaultLocaleLine}`,
    keys: api.locale.keys.map((k: string) => ({ key: k, en: typeof p1.defaultLocale[k] === 'string' ? p1.defaultLocale[k] : null, pl: null, usedBy: localeUsage.get(k) ?? [] })),
    presets: api.locale.presets.map((name: string) => ({ name, lang: p1.presetFiles.get(name) ?? null, entry: `${LIB}/locales` }))
  }

  // ── nuxt.json
  const ownOptions = p1.nuxt.moduleOptions.map((o: any) => ({ ...o, from: 'module' }))
  const ownNames = new Set(ownOptions.map((o: any) => o.name))
  const inherited = p1.m3uiOptions.filter((o: any) => o.name !== 'locale' && !ownNames.has(o.name)).map((o: any) => ({ ...o, from: 'plugin' }))
  const nuxtDocs = sortBy(byKind('nuxt'), (f: any) => String(f.frontmatter.id ?? f.stem)).map((f: any) => ({
    id: String(f.frontmatter.id ?? f.stem),
    title: strOrNull(f.frontmatter.title), summary: strOrNull(f.frontmatter.summary),
    keywords: arr(f.frontmatter.keywords), options: arr(f.frontmatter.options),
    sections: { ...f.sectionValues }, examples: examplesOut(f.examples),
    sources: curatedSources(f.frontmatter, lock), verified: verifiedOf(f.frontmatter)
  }))
  const nuxt = {
    schemaVersion: SCHEMA_VERSION,
    module: { name: p1.nuxt.moduleName, version: p1.nuxt.pkg.version, configKey: p1.nuxt.configKey },
    options: [...ownOptions, ...inherited].map((o: any) => ({
      name: o.name,
      type: o.type,
      default: Object.hasOwn(p1.nuxt.moduleDefaults, o.name) ? JSON.stringify(p1.nuxt.moduleDefaults[o.name]) : null,
      description: o.description,
      source: o.from === 'module' ? `nuxt:dist/module.d.mts:${o.line}` : `pkg:src/plugin.ts:${o.line}`
    })),
    localePresets: p1.nuxt.localePresets,
    autoImports: {
      components: 'all api.json components (same name)',
      composables: sortBy(api.values.filter((v: any) => /^use[A-Z]/.test(v.name)), (v: any) => v.name).map((v: any) => ({ name: v.name, as: nuxtValueName(v.name, p1.nuxt.prefix), from: v.import }))
    },
    optionalEntries: Object.fromEntries(Object.entries(p1.nuxt.optionalEntries).sort((a: any, b: any) => cmp(a[0], b[0]))),
    docs: nuxtDocs
  }

  // ── icons.json
  let icons: any = { schemaVersion: SCHEMA_VERSION, source: null, families: [], items: [] }
  if (cache?.icons) {
    const meta = cache.icons
    const families: string[] = meta.families.filter((f: string) => f.startsWith('Material Symbols')).sort(cmp)
    const dl = lock?.downloads?.['material-symbols-metadata']
    icons = {
      schemaVersion: SCHEMA_VERSION,
      source: { url: dl?.url ?? null, sha256: dl?.sha256 ?? null, license: 'Apache-2.0' },
      families,
      items: sortBy(meta.icons.filter((i: any) => families.some((f: string) => !arr(i.unsupported_families).includes(f))), (i: any) => i.name).map((i: any) => ({
        name: i.name, categories: arr(i.categories), tags: arr(i.tags), popularity: i.popularity ?? null
      }))
    }
  }

  // ── recipes.json
  const recipes = sortBy(byKind('recipe'), (f: any) => String(f.frontmatter.id ?? f.stem)).map((f: any) => {
    const fm = f.frontmatter
    return {
      id: String(fm.id ?? f.stem), title: strOrNull(fm.title),
      devices: arr(fm.devices), components: arr(fm.components), composables: arr(fm.composables), guidelines: arr(fm.guidelines),
      keywords: arr(fm.keywords),
      sections: { ...f.sectionValues }, examples: examplesOut(f.examples),
      sources: curatedSources(fm, lock), verified: verifiedOf(fm)
    }
  })

  // ── examples.json: each app from registry.ts (generated: id, title, uses, scan, links) plus a card if one exists
  const exampleCards = new Map(byKind('example').map((f: any) => [String(f.frontmatter.id ?? f.stem), f]))
  const docsSha = lock?.repositories?.['m3ui-vue-docs']?.sha ?? null
  const exampleIds = uniqSorted([...(cache?.registry ?? []).map((r: any) => r.id), ...exampleCards.keys()])
  const examples = exampleIds.map((id: string) => {
    const reg = cache?.registry.find((r: any) => r.id === id) ?? null
    const scan = cache?.exampleScan.get(id) ?? null
    const card: any = exampleCards.get(id)
    const fm = card?.frontmatter
    if (card && !reg) warn(`${card.file}: id "${id}" is not in docs registry.ts`)
    const sectionKeys = SECTION_SPECS['example']!.headings.map(([, k]: [string, string]) => k)
    return {
      id,
      title: reg?.title ?? strOrNull(fm?.title),
      uses: reg ? reg.uses : arr(fm?.uses),
      components: fm ? arr(fm.components) : scan?.components ?? [],
      composables: fm ? arr(fm.composables) : scan?.composables ?? [],
      patterns: arr(fm?.patterns),
      relevance: fm ? strOrNull(fm.relevance) : null,
      source: { path: `src/examples/${id}`, github: docsSha ? `${GH.docs}/tree/${docsSha}/src/examples/${id}` : null, site: `${SITE}/examples/${id}` },
      keywords: arr(fm?.keywords),
      sections: card ? { ...card.sectionValues } : Object.fromEntries(sectionKeys.map((k: string) => [k, null])),
      sources: curatedSources(fm, lock),
      verified: verifiedOf(fm),
      curated: !!card
    }
  })

  // ── specs.json + md-tokens.json: M3 spec from Material Web (Apache-2.0), kind "spec"
  const knownNames = new Set([...api.components.map((c: any) => c.name), ...api.values.map((v: any) => v.name)])
  const specs = sortBy(byKind('spec'), (f: any) => String(f.frontmatter.id ?? f.stem)).map((f: any) => {
    const fm = f.frontmatter
    const id = String(fm.id ?? f.stem)
    if (fm.kind !== undefined && fm.kind !== 'spec') warn(`${f.file}: kind "${fm.kind}" in content/material-web (spec expected)`)
    for (const n of arr(fm.m3ui)) if (!knownNames.has(n)) warn(`${f.file}: m3ui "${n}" is not in api.json`)
    const sections = Object.fromEntries(Object.entries(f.sectionValues).filter(([, v]: [string, any]) => v != null))
    return {
      id, group: 'material-web', file: f.file,
      title: strOrNull(fm.title), summary: strOrNull(fm.summary),
      mdElements: arr(fm.mdElements), mdStatus: strOrNull(fm.mdStatus), m3ui: arr(fm.m3ui),
      m3: fm.m3 && typeof fm.m3 === 'object' ? { component: strOrNull(fm.m3.component), url: strOrNull(fm.m3.url), expressive: fm.m3.expressive === true } : null,
      keywords: arr(fm.keywords), sections,
      sources: curatedSources(fm, lock), verified: verifiedOf(fm)
    }
  })
  // md-* → M* map: derived from cards (mdElements → m3ui), optionally overridden by content/material-web/mapping.json
  const mdMap = new Map<string, any>()
  for (const sp of specs) for (const md of sp.mdElements) mdMap.set(md, { md, spec: sp.id, status: /^md-gb-/.test(md) ? 'labs' : sp.mdStatus ?? null, m3ui: [...sp.m3ui], note: null })
  if (content.mdMapping.error) warn(`${content.mdMapping.file}: ${content.mdMapping.error}`)
  for (const it of arr(content.mdMapping.value?.items)) {
    if (typeof it?.md !== 'string') continue
    for (const n of arr(it.m3ui)) if (!knownNames.has(n)) warn(`${content.mdMapping.file}: m3ui "${n}" is not in api.json`)
    const prev = mdMap.get(it.md)
    mdMap.set(it.md, { md: it.md, spec: prev?.spec ?? strOrNull(it.spec), status: prev?.status ?? strOrNull(it.status), m3ui: arr(it.m3ui), note: strOrNull(it.note) })
  }
  const mdMapping = sortBy([...mdMap.values()], (m: any) => m.md)
  const byComponent: Record<string, string[]> = {}
  for (const sp of specs) for (const n of sp.m3ui) (byComponent[n] ??= []).push(sp.id)
  const specsOut = {
    schemaVersion: SCHEMA_VERSION,
    items: specs,
    mapping: mdMapping,
    byComponent: Object.fromEntries(Object.entries(byComponent).sort((a: any, b: any) => cmp(a[0], b[0])).map(([k, v]) => [k, uniqSorted(v)]))
  }
  const mdTokens = content.mdTokens.value
  if (content.mdTokens.error) warn(`${content.mdTokens.file}: ${content.mdTokens.error}`)

  // ── search-index.json
  const catLabel = new Map(CATEGORIES.map(c => [c.id, c]))
  const docs: any[] = []
  const doc = (d: any) => docs.push({ id: `${d.kind}:${d.name}`, kind: d.kind, name: d.name, title: d.title ?? d.name, summary: d.summary ?? '', category: d.category ?? null, entry: d.entry ?? null, keywords: d.keywords ?? [], text: (d.text ?? []).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim() })
  for (const c of components) {
    const cat = catLabel.get(c.category)
    doc({
      kind: 'component', name: c.name, title: c.name, summary: firstSentence(c.sections.summary) || firstSentence(c.description), category: c.category, entry: c.entry, keywords: c.keywords,
      text: [splitWords(c.name), c.description, firstSentence(c.sections.summary, 400), cat?.label, c.m3?.component,
        ...c.api.props.map((p: any) => p.name), ...c.api.events.map((e: any) => e.name), ...c.api.slots.map((s: any) => s.name)]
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
    // A file's `//` header (about the whole module) can precede the type: skip it, the type's own doc comment follows
    const own = (t.source ?? '').replace(/^(?:\s*\/\/[^\n]*\n|\s*\n)+/, '')
    const comment = (own.match(/^\s*\/\*\*([\s\S]*?)\*\//) ?? [])[1]?.replace(/^\s*\*\s?/gm, ' ') ?? ''
    doc({ kind: 'type', name: t.name, title: t.name, summary: firstSentence(comment) || own.split('\n').find((l: string) => l.trim() && !/^\s*(\/\*\*|\*|\/\/)/.test(l))?.trim().slice(0, 160) || '', entry: t.entry, text: [splitWords(t.name), comment] })
  }
  for (const [group, list] of Object.entries(tokenGroups)) {
    for (const t of list) {
      doc({ kind: 'token', name: `${group}/${t.name}`, title: t.tailwind ? t.tailwind[0] : t.name, summary: t.use ?? t.label ?? '', category: group, text: [group, splitWords(t.name), t.cssVar, ...(t.tailwind ?? []), t.use, t.label] })
    }
  }
  for (const g of guidelines) {
    doc({ kind: 'guideline', name: g.id, title: g.title ?? g.id, summary: g.summary ?? '', category: g.group, keywords: g.keywords, text: [...g.principles.flatMap((p: any) => [p.statement, ...p.mechanisms.map((m: any) => m.ref)])] })
  }
  for (const r of recipes) {
    doc({ kind: 'recipe', name: r.id, title: r.title ?? r.id, summary: firstSentence(r.sections.when) || '', keywords: r.keywords, text: [...r.components, ...r.composables, ...r.devices, firstSentence(r.sections.when, 400)] })
  }
  for (const e of examples) {
    doc({ kind: 'example', name: e.id, title: e.title ?? e.id, summary: firstSentence(e.sections.summary) || '', keywords: e.keywords, text: [...e.uses, ...e.components, ...e.patterns] })
  }
  for (const d of nuxtDocs) {
    doc({ kind: 'nuxt', name: d.id, title: d.title ?? d.id, summary: d.summary ?? '', keywords: d.keywords, text: [...d.options] })
  }
  for (const sp of specs) {
    const sectionSummaries = Object.entries(sp.sections).filter(([k]: [string, any]) => k !== 'summary').map(([, v]: [string, any]) => firstSentence(v, 240))
    doc({
      kind: 'spec', name: sp.id, title: sp.title ?? sp.id, summary: sp.summary ?? '', category: sp.group, keywords: sp.keywords,
      text: [...sp.mdElements, ...sp.m3ui, sp.m3?.component, sp.mdStatus, ...sectionSummaries]
    })
  }
  for (const o of nuxt.options) {
    doc({ kind: 'nuxt', name: `option/${o.name}`, title: `${p1.nuxt.configKey}.${o.name}`, summary: firstSentence(o.description), text: [splitWords(o.name), o.type, o.description] })
  }
  for (const i of icons.items) {
    const tags = uniqSorted(i.tags.map((t: string) => t.toLowerCase()).filter((t: string) => !i.name.split('_').includes(t)))
    doc({ kind: 'icon', name: i.name, title: i.name, summary: tags.slice(0, 6).join(', '), text: [i.name.replace(/_/g, ' '), ...i.categories.map((c: string) => c.toLowerCase()), ...tags] })
  }
  const searchOptions = {
    idField: 'id',
    fields: ['name', 'title', 'keywords', 'summary', 'text'],
    storeFields: ['kind', 'name', 'category', 'entry'],
    searchOptions: { boost: { name: 5, title: 3, keywords: 2, summary: 1.5 }, prefix: true, fuzzy: 0.2 }
  }
  const sortedDocs = sortBy(docs, (d: any) => d.id)
  // Documents only: the server builds its MiniSearch index from them on the first search (with its own tokenizer and
  // synonyms), so a serialized index would be 3 MB nobody reads.
  const searchIndex = { schemaVersion: SCHEMA_VERSION, engine: `minisearch@${MINISEARCH_VERSION}`, options: searchOptions, documents: sortedDocs }

  // ── files
  const wrap = (items: any) => ({ schemaVersion: SCHEMA_VERSION, items })
  const files = new Map<string, string>([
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
  const repoShas: Record<string, string> = Object.fromEntries(Object.entries(lock?.repositories ?? {}).sort((a: any, b: any) => cmp(a[0], b[0])).map(([id, r]: [string, any]) => [id, r.sha]))
  if (!repoShas['material-web'] && mdTokens?.source?.sha) repoShas['material-web'] = mdTokens.source.sha
  const tokenCount = Object.entries(tokenGroups).reduce((n, [, list]) => n + list.length, 0)
  const manifest = {
    schemaVersion: SCHEMA_VERSION,
    packages: { [LIB]: api.version, [p1.nuxt.pkg.name]: p1.nuxt.pkg.version },
    repositories: repoShas,
    counts: {
      components: components.length,
      componentsCurated: components.filter((c: any) => c.curated).length,
      values: values.filter((v: any) => v.kind !== 'directive').length,
      valuesCurated: values.filter((v: any) => v.kind !== 'directive' && v.curated).length,
      directives: values.filter((v: any) => v.kind === 'directive').length,
      directivesCurated: values.filter((v: any) => v.kind === 'directive' && v.curated).length,
      types: types.length,
      tokens: tokenCount,
      localeKeys: locale.keys.length,
      guidelines: guidelines.length,
      recipes: recipes.length,
      examples: examples.length,
      examplesCurated: examples.filter((e: any) => e.curated).length,
      specs: specs.length,
      mdElements: mdMapping.length,
      icons: icons.items.length,
      searchDocuments: sortedDocs.length
    },
    files: Object.fromEntries([...files].sort((a: any, b: any) => cmp(a[0], b[0])).map(([name, text]) => [name, sha256(text)]))
  }
  files.set('manifest.json', stringify(manifest))

  return {
    files,
    warnings: uniqSorted(warnings),
    model: { p1, cache, content, lock, components, values, types, tokenGroups, guidelines, recipes, examples, nuxt, locale, icons, demos, specs, specsOut, mdTokens }
  }
}

/** Writes files to a directory (changed only); removes unknown *.json from the output directory. */
export function writeFiles(outDir: string, files: Map<string, string>): { changed: string[]; removed: string[] } {
  fs.mkdirSync(outDir, { recursive: true })
  const changed: string[] = []
  for (const [name, text] of files) {
    const file = path.join(outDir, name)
    if (exists(file) && fs.readFileSync(file, 'utf8') === text) continue
    fs.writeFileSync(file, text, 'utf8')
    changed.push(name)
  }
  const removed: string[] = []
  for (const name of fs.readdirSync(outDir).sort(cmp)) {
    if (name.endsWith('.json') && !files.has(name)) { fs.rmSync(path.join(outDir, name)); removed.push(name) }
  }
  return { changed, removed }
}

/** Compares files against a directory; returns the names that differ or are missing. */
export function diffFiles(outDir: string, files: Map<string, string>): string[] {
  const stale: string[] = []
  for (const [name, text] of files) {
    const file = path.join(outDir, name)
    if (!exists(file) || fs.readFileSync(file, 'utf8') !== text) stale.push(name)
  }
  if (exists(outDir)) {
    for (const name of fs.readdirSync(outDir).sort(cmp)) {
      if (name.endsWith('.json') && !files.has(name)) stale.push(name)
    }
  }
  return stale.sort(cmp)
}

export function parseArgs(argv: string[], spec: Record<string, 'string' | 'boolean'>): any {
  const out: Record<string, any> = { _: [] }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === undefined) continue
    if (!a.startsWith('--')) { out['_'].push(a); continue }
    const [key, inline] = a.slice(2).split('=', 2)
    if (key === undefined) continue
    if (spec[key] === 'string') out[key] = inline ?? argv[++i]
    else if (spec[key] === 'boolean') out[key] = true
    else throw new Error(`Unknown option --${key}`)
  }
  return out
}

function main(): number {
  const args = parseArgs(process.argv.slice(2), { 'out': 'string', 'content': 'string', 'check': 'boolean', 'quiet': 'boolean', 'allow-missing-cache': 'boolean', 'help': 'boolean' })
  if (args.help) {
    console.log('node scripts/build-index.ts [--out <dir>] [--content <dir>] [--check] [--quiet] [--allow-missing-cache]')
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
  const m = JSON.parse(result.files.get('manifest.json')!).counts
  console.log(`build-index: ${result.files.size} files in ${toPosix(path.relative(process.cwd(), paths.out)) || '.'} `
    + `(${changed.length} changed${removed.length ? `, ${removed.length} removed` : ''}) in ${Math.round(performance.now() - started)} ms; `
    + `components ${m.componentsCurated}/${m.components} curated, values ${m.valuesCurated}/${m.values}, directives ${m.directivesCurated}/${m.directives}, `
    + `guidelines ${m.guidelines}, recipes ${m.recipes}, examples ${m.examplesCurated}/${m.examples}, icons ${m.icons}, ${result.warnings.length} warnings`)
  return 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { process.exitCode = main() } catch (e) { console.error(`build-index: ${(e as Error).message}`); process.exitCode = 2 }
}
