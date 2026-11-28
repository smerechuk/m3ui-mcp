// list_examples i get_example: streszczenia 22 aplikacji przykładowych m3ui-vue-docs (bez ich kodu).
import { z } from 'zod'
import { commonShape, formatOf, jsonList, jsonResult, limitMarkdown, limitOf, list, notFound, sourcesLine, text } from '../format.ts'
import { closest } from '../text.ts'
import { defineTool, findById, sectionBody, sectionTitle } from '../tool.ts'

const EXAMPLE_SECTIONS = ['summary', 'shows', 'patterns', 'packio', 'links'] as const

export const listExamples = defineTool({
  name: 'list_examples',
  title: 'List upstream example apps',
  description:
    'The 22 full example apps from the M3UI docs (chat, dashboard, mail, files, store, shifts, kanban-like roadmap, …): id, title, relevance for a warehouse app (Packio) and the main components they use. Filter by `relevance`.',
  shape: {
    relevance: z.enum(['high', 'medium', 'low']).optional(),
    ...commonShape,
  },
  handler(args, { store }) {
    const format = formatOf(args)
    const order = { high: 0, medium: 1, low: 2 } as Record<string, number>
    const items = store
      .examples()
      .filter((e) => !args.relevance || e.packioRelevance === args.relevance)
      .sort((a, b) => (order[a.packioRelevance] ?? 3) - (order[b.packioRelevance] ?? 3) || (a.id < b.id ? -1 : 1))
    if (format === 'json') {
      const rows = items.map((e) => ({ id: e.id, title: e.title, packioRelevance: e.packioRelevance, uses: e.uses, patterns: e.patterns, site: e.source?.site ?? null }))
      return jsonList('example-list', { relevance: args.relevance ?? null }, 'items', rows, limitOf(args), () => null)
    }
    if (!items.length) return text('No examples.')
    const lines = [`# Example apps (${items.length})`, '']
    for (const e of items) lines.push(`- **${e.id}** — ${e.title} [Packio: ${e.packioRelevance}]: ${list(e.uses)}${e.patterns?.length ? ` · patterns: ${e.patterns.join(', ')}` : ''}`)
    lines.push('', 'Next: get_example({"id":"<id>"})')
    return text(limitMarkdown(lines.join('\n'), limitOf(args), null))
  },
})

export const getExample = defineTool({
  name: 'get_example',
  title: 'Get an upstream example app summary',
  description:
    'Summary of one upstream example app: what it shows, components and composables it uses, patterns worth reusing, relevance for Packio and links (GitHub at the pinned SHA, m3ui.dev). The upstream code has no license: the knowledge base holds only summaries; write your own code from the API.',
  shape: {
    id: z.string().min(1),
    ...commonShape,
  },
  handler(args, ctx) {
    const format = formatOf(args)
    const items = ctx.store.examples()
    let e = findById(items, args.id, (x) => x.id, (x) => [x.title])
    if (!e) {
      const hit = ctx.engine.search(args.id, { kind: 'example', limit: 1 })[0]
      e = hit ? items.find((x) => x.id === hit.name) : undefined
    }
    if (!e) return notFound(format, args.id, closest(args.id, items.map((x) => x.id), 3), 'Use list_examples.')
    if (format === 'json') return jsonResult('example', e)
    const lines = [
      `# ${e.title} (\`${e.id}\`)`,
      `Packio relevance: ${e.packioRelevance} · patterns: ${list(e.patterns)}`,
      '',
      `Components: ${list(e.components)}`,
      `Composables: ${list(e.composables)}`,
    ]
    for (const key of EXAMPLE_SECTIONS) {
      const md = e.sections?.[key]
      if (md) lines.push('', `## ${sectionTitle(key)}`, '', sectionBody(md))
    }
    if (e.source) lines.push('', `Source (no license, read only): [GitHub](${e.source.github}) · [m3ui.dev](${e.source.site}) · path \`${e.source.path}\``)
    const sources = sourcesLine(e.sources)
    if (sources) lines.push('', sources)
    return text(limitMarkdown(lines.join('\n'), limitOf(args), null))
  },
})
