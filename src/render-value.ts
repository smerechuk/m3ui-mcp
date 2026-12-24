// Value card from api.json `values` (composable, function, constant, directive).
import type { Context } from './tool.ts'
import { sectionBody, sectionTitle } from './tool.ts'
import type { Part, ToolResult } from './format.ts'
import { code, joinParts, reviewNote, sourcesLine, withData } from './format.ts'
import type { ValueRecord } from './types.ts'
import { importNote } from './tools/get-type.ts'

export const VALUE_SECTIONS = ['api', 'summary', 'usage', 'returns', 'lifecycle', 'behavior', 'a11y', 'ssr', 'examples', 'pitfalls', 'demo'] as const
// Default order (no `sections`): pitfalls right after the API, summary and returns, as for components (a long answer
// is paged, so what comes first is what the first page shows).
const VALUE_DEFAULT_ORDER: readonly string[] = ['api', 'summary', 'returns', 'pitfalls', 'usage', 'lifecycle', 'behavior', 'a11y', 'ssr', 'examples', 'demo']

function header(v: ValueRecord, card: ValueRecord): string {
  const title = v.kind === 'directive' && v.directive ? `# ${v.directive} (${v.name})` : `# ${v.name}`
  const bits = [code(v.entry), v.kind]
  if (v.kind === 'directive') bits.push(v.globallyRegistered ? 'registered globally by createM3UI()' : `import { ${v.name} } from '${v.entry}'`)
  else if (v.nuxt?.autoImport && v.nuxt.name) bits.push(`Vue: ${v.name}() · Nuxt auto-import: ${v.nuxt.name}()`)
  else bits.push(`import { ${v.name} } from '${v.entry}'${v.nuxt && !v.nuxt.autoImport ? ' (Nuxt too: not auto-imported)' : ''}`)
  const ssr = v.ssr ?? card.ssr
  if (ssr) bits.push(`SSR: ${ssr}`)
  const lines = [title, bits.join(' · ')]
  const related = v.related?.length ? v.related : card.related
  const extra: string[] = []
  if (related?.length) extra.push(`Related: ${related.join(', ')}`)
  if (v.since ?? card.since) extra.push(`Since: ${v.since ?? card.since}`)
  if (card !== v) extra.push(`Described together with ${card.name}`)
  if (extra.length) lines.push(extra.join(' · '))
  if (!card.curated) lines.push('', '_No curated card yet: only the generated signature (from api.json) is available._')
  return lines.join('\n')
}

function demo(v: ValueRecord, card: ValueRecord): string | null {
  const lines: string[] = []
  if (card.sections?.demo) lines.push(sectionBody(card.sections.demo))
  const d = v.demo ?? card.demo
  // A value described on another card (fireConfetti on useConfetti) has the demo page of that card
  const owner = v.demo ? v : card
  if (d && (d.site || d.page)) {
    const links = [d.site && `[m3ui.dev](${d.site})`, d.llmsMd && `[.md](${d.llmsMd})`].filter(Boolean)
    lines.push(`- Demo page: ${links.join(' · ') || d.page}${d.page ? ` — local: get_api({"name":"${owner.name}","sections":["demo-source"]})` : ''}`)
  }
  return lines.length ? lines.join('\n') : null
}

/**
 * The library's own types named in a signature (`ToastOptions` in useToast), one level deep, with their import line:
 * a signature alone does not say what to pass. Long declarations are left to get_api({"name":"<Type>"}).
 */
function signatureTypes(signature: string, ctx: Context): string | null {
  const map = ctx.store.typeMap()
  const names: string[] = []
  const scan = (text: string) => {
    for (const m of text.matchAll(/\b[A-Z]\w+\b/g)) if (map.has(m[0]) && !names.includes(m[0])) names.push(m[0])
  }
  scan(signature)
  for (const n of [...names]) scan(map.get(n)!.source)
  const blocks: string[] = []
  const long: string[] = []
  for (const n of names) {
    const t = map.get(n)!
    if (t.source.length > 1200 || blocks.length >= 6) long.push(code(n))
    else blocks.push(`${importNote(n, t.entry)}\n\n\`\`\`ts\n${t.source}\n\`\`\``)
  }
  if (long.length) blocks.push(`Also used: ${long.join(', ')}; get_api with the type name shows it.`)
  return blocks.length ? `### Types\n\n${blocks.join('\n\n')}` : null
}

export function renderValue(v: ValueRecord, ctx: Context, requested?: readonly string[]): ToolResult {
  const card = (v.coveredBy && v.coveredBy !== v.name ? ctx.store.valueMap().get(v.coveredBy) : undefined) ?? v
  const keys = requested && requested.length ? VALUE_SECTIONS.filter((k) => requested.includes(k)) : [...VALUE_DEFAULT_ORDER]
  const parts: Part[] = []
  for (const key of keys) {
    if (key === 'api') {
      const types = signatureTypes(v.signature, ctx)
      const body = [`\`\`\`ts\n${v.signature}\n\`\`\``, v.description, types].filter(Boolean).join('\n\n')
      parts.push({ key, markdown: `## Signature\n\n${body}` })
      continue
    }
    let body: string | null
    if (key === 'demo') body = demo(v, card)
    else if (key === 'examples') {
      body = card.sections?.examples ? sectionBody(card.sections.examples) : null
      if (!body && card.examples?.length) body = card.examples.map((e) => `### ${e.title}\n\n\`\`\`${e.lang}\n${e.code.trimEnd()}\n\`\`\``).join('\n\n')
    } else body = card.sections?.[key] ? sectionBody(card.sections[key] as string) : null
    if (body) parts.push({ key, markdown: `## ${sectionTitle(key)}\n\n${body}` })
  }

  const markdown = [header(v, card), reviewNote(v.review, ctx.store.manifest()?.packages['@m3ui-vue/m3ui-vue'] ?? 'the current version'), joinParts(parts), sourcesLine(card.sources)].filter(Boolean).join('\n\n')
  return withData(markdown, {
    kind: v.kind,
    name: v.name,
    entry: v.entry,
    signature: v.signature,
    description: v.description,
    coveredBy: v.coveredBy ?? null,
    directive: v.directive ?? null,
    globallyRegistered: v.globallyRegistered ?? null,
    nuxt: v.nuxt ?? null,
    ssr: v.ssr ?? card.ssr ?? null,
    sections: parts.map((p) => p.key),
  })
}
