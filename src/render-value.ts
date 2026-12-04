// Value card from api.json `values` (composable, function, constant, directive).
import type { Context } from './tool.ts'
import { sectionBody, sectionTitle } from './tool.ts'
import type { Part, ToolResult } from './format.ts'
import { code, fitMarkdown, fitParts, jsonPartsResult, MAX_MAX_CHARS, sourcesLine, text, truncationFooter } from './format.ts'
import type { Format } from './format.ts'
import type { ValueRecord } from './types.ts'

export const VALUE_SECTIONS = ['api', 'summary', 'usage', 'returns', 'lifecycle', 'behavior', 'a11y', 'ssr', 'examples', 'pitfalls', 'demo'] as const
// Default order (no `sections`): pitfalls right after the API, summary and returns, as for components; in card order
// they came last and the default maxChars cut them from most cards.
const VALUE_DEFAULT_ORDER: readonly string[] = ['api', 'summary', 'returns', 'pitfalls', 'usage', 'lifecycle', 'behavior', 'a11y', 'ssr', 'examples', 'demo']

function header(v: ValueRecord, card: ValueRecord): string {
  const title = v.kind === 'directive' && v.directive ? `# ${v.directive} (${v.name})` : `# ${v.name}`
  const bits = [code(v.entry), v.kind]
  if (v.kind === 'directive') bits.push(v.globallyRegistered ? 'registered globally by createM3UI()' : `import { ${v.name} } from '${v.entry}'`)
  else if (v.nuxt?.autoImport && v.nuxt.name) bits.push(`Vue: ${v.name}() · Nuxt auto-import: ${v.nuxt.name}()`)
  else bits.push(`import { ${v.name} } from '${v.entry}'`)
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

export function renderValue(
  v: ValueRecord,
  ctx: Context,
  format: Format,
  max: number,
  tool: string,
  requested?: readonly string[],
): ToolResult {
  const card = (v.coveredBy && v.coveredBy !== v.name ? ctx.store.valueMap().get(v.coveredBy) : undefined) ?? v
  const keys = requested && requested.length ? VALUE_SECTIONS.filter((k) => requested.includes(k)) : [...VALUE_DEFAULT_ORDER]
  const parts: Part[] = []
  for (const key of keys) {
    if (key === 'api') {
      parts.push({
        key,
        markdown: `## Signature\n\n\`\`\`ts\n${v.signature}\n\`\`\`\n\n${v.description}`,
        json: { signature: v.signature, description: v.description },
      })
      continue
    }
    let body: string | null = null
    if (key === 'demo') body = demo(v, card)
    else if (key === 'examples') {
      body = card.sections?.examples ? sectionBody(card.sections.examples) : null
      if (!body && card.examples?.length) body = card.examples.map((e) => `### ${e.title}\n\n\`\`\`${e.lang}\n${e.code.trimEnd()}\n\`\`\``).join('\n\n')
    } else body = card.sections?.[key] ? sectionBody(card.sections[key] as string) : null
    if (body) parts.push({
      key,
      markdown: `## ${sectionTitle(key)}\n\n${body}`,
      json: key === 'examples' ? { markdown: card.sections?.examples ?? null, blocks: card.examples ?? [] } : body,
      fullJson: key === 'examples' ? undefined : body,
    })
  }

  if (format === 'json') {
    const base = {
      sections: {},
      name: v.name,
      entry: v.entry,
      kind: v.kind,
      nuxt: v.nuxt,
      directive: v.directive,
      globallyRegistered: v.globallyRegistered,
      coveredBy: v.coveredBy,
      ssr: v.ssr ?? card.ssr,
      since: v.since ?? card.since,
      related: v.related?.length ? v.related : card.related,
      keywords: v.keywords,
      curated: card.curated,
      verified: card.verified,
      sources: card.sources,
    }
    return jsonPartsResult(v.kind, base, parts, max, omitted => ({
      tool,
      args: { name: v.name, sections: omitted, format: 'json', maxChars: MAX_MAX_CHARS },
    }), (data, part) => {
      if (part.key === 'api') return { ...data, ...part.json as object }
      return { ...data, sections: { ...data.sections as Record<string, unknown>, [part.key]: part.fullJson ?? part.json } }
    }, ['sources', 'keywords', 'verified', 'related'])
  }

  const head = header(v, card)
  const sources = sourcesLine(card.sources)
  const build = (budget: number) => {
    const fit = fitParts(parts, budget, (p) => p.markdown.length, { skip: !requested?.length })
    let out = [head, ...fit.included.map((p) => p.markdown)].join('\n\n')
    if (sources && !fit.omitted.length && !fit.partial) out += `\n\n${sources}`
    if (fit.omitted.length || fit.partial) {
      out += truncationFooter(fit.omittedChars, fit.omitted.length ? { tool, args: { name: v.name, sections: fit.omitted } } : null, fit.partial ? `Section "${fit.partial}" was cut; raise maxChars.` : undefined)
    }
    return out
  }
  // The sources line is printed only when nothing is cut, so the first budget leaves it out: subtracting it left
  // a small limit with an empty page. When everything fits but the sources push past the limit, fitMarkdown shrinks.
  return text(fitMarkdown(build, max, max - head.length - 260))
}
