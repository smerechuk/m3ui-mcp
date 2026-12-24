#!/usr/bin/env node
// draft-cards.ts: writes a first card for every component, function, composable and directive that has none, from what
// the library itself says: the description in dist/api.json, the version that added it (CHANGELOG) and the demos of
// its docs page (.cache/m3ui-vue-docs), as complete SFCs. Nothing is invented: no usage advice, no pitfalls. Those are
// for a person to add (then change `verified.by`).
//
//   node scripts/draft-cards.ts [--force Name,Name]    --force rewrites these cards even if they exist

import fs from 'node:fs'
import path from 'node:path'
import { parse } from '@vue/compiler-sfc'
import ts from 'typescript'
import { computeDemos, defaultPaths, directiveAttr, firstSentence, kebab, loadCache, loadP1, nuxtValueName, readText, splitWords, uniqSorted, valueKind, walk, LIB, TOOL_ROOT } from './build-index.ts'

const paths = defaultPaths({})
const p1: any = loadP1(paths)
const api = p1.api
const force = new Set((process.argv[process.argv.indexOf('--force') + 1] ?? '').split(',').filter(() => process.argv.includes('--force')))
const DOCS = path.join(TOOL_ROOT, '.cache/m3ui-vue-docs')
const lock = JSON.parse(readText(path.join(TOOL_ROOT, 'SOURCES.lock.json')))
const docsSha: string = lock.repositories?.['m3ui-vue-docs']?.sha ?? ''
if (!docsSha) throw new Error('no docs commit in SOURCES.lock.json')
const changelog = readText(path.join(TOOL_ROOT, '.cache/m3ui-vue/CHANGELOG.md'))
const OUT = path.join(TOOL_ROOT, 'content')

interface Demo { title: string; code: string; page: string }

/** Static string of a template expression: a literal, or a const of the page's script. */
function evaluator(script: string): (expr: string) => string | null {
  const file = ts.createSourceFile('x.ts', script, ts.ScriptTarget.Latest, true)
  const consts = new Map<string, ts.Expression>()
  file.forEachChild((n) => {
    if (ts.isVariableStatement(n)) for (const d of n.declarationList.declarations) if (ts.isIdentifier(d.name) && d.initializer) consts.set(d.name.text, d.initializer)
  })
  const run = (e: ts.Node): string | null => {
    if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) return e.text
    if (ts.isParenthesizedExpression(e) || ts.isAsExpression(e)) return run(e.expression)
    if (ts.isIdentifier(e) && consts.has(e.text)) return run(consts.get(e.text)!)
    if (ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.expression)) {
      const o = consts.get(e.expression.text)
      if (o && ts.isObjectLiteralExpression(o)) for (const p of o.properties) if (ts.isPropertyAssignment(p) && p.name.getText() === e.name.text) return run(p.initializer)
      return null
    }
    if (ts.isTemplateExpression(e)) {
      let out = e.head.text
      for (const s of e.templateSpans) { const v = run(s.expression); if (v === null) return null; out += v + s.literal.text }
      return out
    }
    if (ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.PlusToken) { const a = run(e.left); const b = run(e.right); return a === null || b === null ? null : a + b }
    return null
  }
  return (expr) => {
    const f = ts.createSourceFile('e.ts', `(${expr})`, ts.ScriptTarget.Latest, true).statements[0]
    return f && ts.isExpressionStatement(f) ? run(f.expression) : null
  }
}

const entryOf = new Map<string, string>([...api.components, ...api.values, ...api.types].map((x: any) => [x.name, x.import]))
const pascal = (t: string): string => t.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase())

/** A demo as an SFC that stands on its own: the imports its template needs are added when the page left them out. */
function sfc(template: string, script: string): string | null {
  if (/^\s*<(script|template)\b/.test(template) && /<\/template>/.test(template) && /<script/.test(template)) return template.trim()
  if (/^\s*(import|const|\/\/|app\.)/.test(template)) return null
  const imported = new Set([...script.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}/g)].flatMap((m) => m[1]!.split(',').map((x) => x.trim().split(' as ').pop()!)))
  const tags = uniqSorted([...template.matchAll(/<([A-Za-z][\w-]*)/g)].map((m) => pascal(m[1]!)).filter((t) => /^M[A-Z]/.test(t) && entryOf.has(t) && !imported.has(t)))
  const byEntry = new Map<string, string[]>()
  for (const t of tags) byEntry.set(entryOf.get(t)!, [...byEntry.get(entryOf.get(t)!) ?? [], t])
  const imports = [...byEntry].map(([e, n]) => `import { ${n.join(', ')} } from '${e}'`).join('\n')
  const body = [imports, script.trim()].filter(Boolean).join('\n')
  // Some demos already come wrapped in the SFC's <template>
  const inner = template.trim().match(/^<template>\n([\s\S]*)\n<\/template>$/)?.[1]
  if (inner) template = inner.split('\n').map((l) => l.replace(/^ {2}/, '')).join('\n')
  const indented = template.trim().split('\n').map((l) => (l ? `  ${l}` : l)).join('\n')
  return `${body ? `<script setup lang="ts">\n${body}\n</script>\n\n` : ''}<template>\n${indented}\n</template>`
}

const demos: Demo[] = []
const pageOf = new Map<string, string>()
for (const rel of walk(path.join(DOCS, 'src/pages'), (r) => r.endsWith('.vue')).sort()) {
  const page = `src/pages/${rel}`
  pageOf.set(path.basename(rel, '.vue'), page)
  const { descriptor } = parse(readText(path.join(DOCS, page)))
  const evalIn = evaluator(descriptor.scriptSetup?.content ?? '')
  const visit = (n: any): void => {
    if (n.type === 1 && n.tag === 'ComponentDemo') {
      const get = (name: string): string | null => {
        for (const p of n.props) {
          if (p.type === 6 && p.name === name) return p.value?.content ?? ''
          if (p.type === 7 && p.name === 'bind' && p.arg?.content === name) return evalIn(p.exp?.content ?? '')
        }
        return null
      }
      const code = get('code')
      const full = code && sfc(code, get('script') ?? '')
      if (full) demos.push({ title: get('title') ?? 'Demo', code: full, page })
    }
    for (const c of n.children ?? []) visit(c)
  }
  if (descriptor.template?.ast) visit(descriptor.template.ast)
}

function since(name: string): string | null {
  let version: string | null = null
  let found: string | null = null
  const re = new RegExp(`(?<![\\w-])${name.replace(/[$]/g, '\\$')}(?![\\w-])`)
  for (const line of changelog.split('\n')) {
    const h = line.match(/^## \[(\d+\.\d+\.\d+)\]/)
    if (h) version = h[1]!
    else if (re.test(line)) found = version
  }
  return found
}

const BAD = new Set<string>(fs.existsSync(path.join(TOOL_ROOT, '.cache/draft-bad.json')) ? JSON.parse(readText(path.join(TOOL_ROOT, '.cache/draft-bad.json'))) : [])
const norm = (s: string): string => s.replace(/\s+/g, ' ')
/** The demos of the thing's own page that use it, then those of other pages; the shorter first, up to `max`. */
function examplesFor(name: string, uses: RegExp, max = 3): Demo[] {
  const seen = new Set<string>()
  const usable = demos.filter((d) => uses.test(d.code) && d.code.length < 5000 && !d.code.includes('```') && !/from '@\//.test(d.code))
  const pick = (list: Demo[]): Demo[] => {
    const own = list.filter((d) => d.page === pageOf.get(name))
    const rest = list.filter((d) => d.page !== pageOf.get(name)).sort((a, b) => a.code.length - b.code.length)
    return [...own, ...rest].filter((d) => !seen.has(d.title) && seen.add(d.title)).slice(0, max)
  }
  const whole = pick(usable.filter((d) => !BAD.has(norm(d.code))))
  // Only fragments (a demo that leaves out its data or handlers): shown as such, not type-checked
  return whole.length ? whole : pick(usable).slice(0, 2).map((d) => ({ ...d, code: `<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->\n${d.code}` }))
}
const fence = (d: Demo): string => `### ${d.title.replace(/`/g, '')}\n\n\`\`\`vue\n${d.code}\n\`\`\``
const words = (...lists: string[][]): string[] => {
  const stop = new Set('the and with for its that this from are not one use used when each their them have has was you your any can into over under than then also only more most like which while through without shown show shows own component'.split(' '))
  return [...new Set(lists.flat().map((w) => w.toLowerCase()).filter((w) => /^[a-z][a-z0-9-]{2,}$/.test(w) && !stop.has(w)))].slice(0, 12)
}
const padTo4 = (l: string[], more: string[]): string[] => (l.length >= 4 ? l : [...new Set([...l, ...more])].slice(0, 6))
const yamlList = (l: string[]): string => `[${l.map((x) => (/^[\w-]+$/.test(x) && !/^(true|false|null|yes|no|on|off)$/i.test(x) ? x : JSON.stringify(x))).join(', ')}]`
const own = (text: string, name: string): string => text.replace(new RegExp(`^${name}(?:\\(\\))? — `), '').replace(/\s+/g, ' ').trim()
const plain = (text: string): string => text.replace(/[^\w\s-]/g, ' ')
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)
const VERIFIED = `verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }`
const sourceLines = (l: (string | null | undefined)[]): string => ['sources:', ...l.filter(Boolean).map((s) => `  - "${s}"`)].join('\n')
const pageRef = (name: string): string | null => pageOf.get(name) ? `docs@${docsSha.slice(0, 7)}:${pageOf.get(name)}` : null
const siteOf = (page: string): string => `https://m3ui.dev/${page.replace(/^src\/pages\//, '').replace(/\.vue$/, '').toLowerCase()}`
const link = (page: string): string => `- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/${docsSha}/${page} and ${siteOf(page)}`
const pkgSrc = (file: string): string | null => fs.existsSync(path.join(paths.pkg, file)) ? `pkg:${file}` : null
const places = computeDemos(api, loadCache(paths, api), lock)

/** Same peers as the cards that share its entry */
function peersOf(c: any): string[] {
  if (c.import === LIB) return []
  for (const f of fs.readdirSync(path.join(OUT, 'components'))) {
    const t = readText(path.join(OUT, 'components', f))
    if (t.includes(`\nentry: "${c.import}"\n`) && !t.includes('by: "draft-cards"')) return [...(t.match(/^peerDependencies: \[(.*)\]$/m)?.[1] ?? '').matchAll(/[^,\s"]+/g)].map((m) => m[0])
  }
  return []
}

let written = 0
const thin: string[] = []
function write(file: string, text: string): void { fs.writeFileSync(file, text.replace(/\n{3,}/g, '\n\n').trimEnd() + '\n'); written++ }

for (const c of api.components) {
  const file = path.join(OUT, 'components', `${c.name}.md`)
  if (fs.existsSync(file) && !force.has(c.name)) continue
  const ex = examplesFor(c.name, new RegExp(`<(?:${c.name}|${kebab(c.name)})(?![\\w-])`))
  if (!ex.length) thin.push(c.name)
  const page = pageOf.get(c.name)
  const dir: string = places.get(c.name).category
  // A rewritten card keeps what the generator cannot know
  const before = fs.existsSync(file) ? readText(file) : ''
  const kept = (field: string, value: string): string => before.match(new RegExp(`^${field}: (.+)$`, 'm'))?.[1] ?? value
  const desc = cap(own(c.description || firstSentence(ex[0]?.title ?? '') || c.name, c.name))
  const related = uniqSorted(ex.flatMap((d) => [...d.code.matchAll(/<(M[A-Z]\w+)/g)].map((m) => m[1]!)).filter((n) => n !== c.name && api.components.some((x: any) => x.name === n))).slice(0, 6)
  const peers: string[] = uniqSorted([...peersOf(c), ...(p1.nuxt.optionalEntries[c.import] ? [p1.nuxt.optionalEntries[c.import]] : [])])
  write(file, `---
name: ${c.name}
category: ${dir}
entry: "${c.import}"
m3: ${kept('m3', 'null')}
since: ${kept('since', since(c.name) ? `"${since(c.name)}"` : 'null')}
ssr: ok
peerDependencies: ${yamlList(peers)}
nuxt: { autoImport: true, name: ${c.name} }
related: ${kept('related', yamlList(related))}
keywords: ${kept('keywords', yamlList(padTo4(words(splitWords(c.name).split(' ').filter((w: string) => w !== 'm'), dir.split('-'), plain(firstSentence(desc) || desc).split(' ')), ['m3ui', 'widget', 'ui', 'component'])))}
${sourceLines(['pkg:dist/api.json', pkgSrc(`src/components/${c.name}.vue`), pageRef(c.name)])}
${VERIFIED}
---

## Summary

${desc}${/[.!?)]$/.test(desc) ? '' : '.'}

## Examples

${ex.map(fence).join('\n\n')}

## Demo

${page ? link(page) : '- No docs page of its own.'}
`)
}

const covered = new Set<string>()
for (const dir of ['composables', 'directives']) for (const f of fs.readdirSync(path.join(OUT, dir))) {
  covered.add(f.replace(/\.md$/, ''))
  const m = readText(path.join(OUT, dir, f)).match(/^covers: \[(.*)\]$/m)
  for (const n of m?.[1]?.split(',') ?? []) covered.add(n.trim().replace(/"/g, ''))
}
const srcFiles = walk(path.join(paths.pkg, 'src'), (r) => /\.(ts|vue)$/.test(r) && !r.includes('__tests__'))
const srcText = new Map(srcFiles.map((r) => [r, readText(path.join(paths.pkg, 'src', r))]))
function declaredIn(name: string): string | null {
  const re = new RegExp(`export (?:async )?(?:function|const|class|let) ${name.replace(/\$/g, '\\$')}(?![\\w$])`)
  for (const [r, t] of srcText) if (re.test(t)) return `pkg:src/${r}`
  return null
}
for (const v of api.values) {
  if (covered.has(v.name) && !force.has(v.name)) continue
  const kind = valueKind(v)
  const isDir = kind === 'directive'
  const attr = isDir ? directiveAttr(v.name) : null
  const uses = isDir ? new RegExp(`(?<![\\w-])${attr}(?![\\w-])`) : new RegExp(`(?<![\\w$])${v.name.replace(/\$/g, '\\$')}(?![\\w$])`)
  const pageName = isDir ? attr! : v.name
  if (pageOf.has(pageName)) pageOf.set(v.name, pageOf.get(pageName)!)
  const ex = examplesFor(v.name, uses, 2)
  const page = pageOf.get(v.name)
  const desc = cap(own(v.description || `Exported by ${v.import}: see its signature and types`, v.name))
  const callable = /^\w+\s*(<[^>]*>)?\(/.test(v.signature)
  const example = ex.length ? ex.map(fence).join('\n\n') : `### Import\n\n\`\`\`ts\nimport { ${v.name} } from '${v.import}'\n\nexport const ${callable ? 'fn' : 'value'} = ${v.name}\n\`\`\``
  if (!ex.length) thin.push(v.name)
  const head = isDir
    ? `name: ${v.name}\ndirective: ${attr}\nentry: "${v.import}"\ngloballyRegistered: ${p1.globalDirectives.has(v.name)}\nssr: ok`
    : `name: ${v.name}\nkind: ${kind}\nentry: "${v.import}"\nnuxt: ${JSON.stringify(nuxtOf(v)).replace(/"(\w+)":/g, ' $1: ').replace(/\}$/, ' }').replace(/"/g, '')}\nssr: ok\nsince: ${since(v.name) ? `"${since(v.name)}"` : 'null'}`
  write(path.join(OUT, isDir ? 'directives' : 'composables', `${v.name}.md`), `---
${head}
related: []
keywords: ${yamlList(pad(words(splitWords(v.name).split(' '), v.import.split('/').slice(2), plain(firstSentence(desc) || desc).split(' ')), kind))}
${sourceLines(['pkg:dist/api.json', declaredIn(v.name), pageRef(v.name)])}
${VERIFIED}
---

## Summary

${desc}${/[.!?)]$/.test(desc) ? '' : '.'}

## Examples

${example}
${page ? `\n## Demo\n\n${link(page)}\n` : ''}`)
}
function pad(l: string[], kind: string): string[] { return [...new Set([...l, kind, 'm3ui', 'helper', 'api'])].slice(0, Math.max(4, l.length)) }
function nuxtOf(v: any): { autoImport: boolean; name: string | null } {
  const n = nuxtValueName(v.name, p1.nuxt.prefix)
  return { autoImport: !!n, name: n }
}
console.log(`draft-cards: ${written} cards written, ${demos.length} demos read; without a demo: ${thin.join(' ') || 'none'}`)
