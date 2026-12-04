// Internal list and card tools for examples: summaries of m3ui-vue-docs example apps (without their source code).
import { z } from 'zod'
import { commonShape, formatOf, jsonList, jsonPartsResult, MAX_MAX_CHARS, limitMarkdown, limitOf, list, notFound, sourcesLine, text } from '../format.ts'
import { closest } from '../text.ts'
import { defineTool, findById, sectionBody, sectionTitle } from '../tool.ts'

const EXAMPLE_SECTIONS = ['summary', 'shows', 'patterns', 'useCases', 'links'] as const

export const listExamples = defineTool({
  name: 'list_examples',
  title: 'List upstream example apps',
  description:
    'Full example apps from the M3UI docs (chat, dashboard, mail, files, store, shifts, kanban-like roadmap, …): id, title, practical relevance for real-world apps, and the main components they use. Filter by `relevance`.',
  shape: {
    relevance: z.enum(['high', 'medium', 'low']).optional(),
    ...commonShape,
  },
  handler(args, { store }) {
    const format = formatOf(args)
    const order = { high: 0, medium: 1, low: 2 } as Record<string, number>
    const items = store
      .examples()
      .filter((e) => !args.relevance || e.relevance === args.relevance)
      .sort((a, b) => (order[a.relevance] ?? 3) - (order[b.relevance] ?? 3) || (a.id < b.id ? -1 : 1))
    if (format === 'json') {
      const rows = items.map((e) => ({ id: e.id, title: e.title, relevance: e.relevance, uses: e.uses, patterns: e.patterns, site: e.source?.site ?? null }))
      return jsonList('example-list', { relevance: args.relevance ?? null }, 'items', rows, limitOf(args), () => null)
    }
    if (!items.length) return text('No examples.')
    const lines = [`# Example apps (${items.length})`, '']
    for (const e of items) lines.push(`- **${e.id}** — ${e.title} [relevance: ${e.relevance}]: ${list(e.uses)}${e.patterns?.length ? ` · patterns: ${e.patterns.join(', ')}` : ''}`)
    lines.push('', 'Next: get_example({"id":"<id>"})')
    return text(limitMarkdown(lines.join('\n'), limitOf(args), null))
  },
})

export const getExample = defineTool({
  name: 'get_example',
  title: 'Get an upstream example app summary',
  description:
    'Summary of one upstream example app: what it shows, components and composables it uses, patterns worth reusing, use cases and links (GitHub at the pinned SHA, m3ui.dev). The upstream code has no license: the knowledge base holds only summaries; write your own code from the API.',
  shape: {
    id: z.string().min(1),
    sections: z.array(z.enum(EXAMPLE_SECTIONS)).optional().describe('Sections to return (from a previous truncated response).'),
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
    if (!e) return notFound(format, args.id, closest(args.id, items.map((x) => x.id), 3), 'get_example without an id lists them.')
    if (format === 'json') {
      const base = { ...e, sections: {} }
      const parts = Object.entries(e.sections ?? {}).filter((entry): entry is [string, string] => typeof entry[1] === 'string' && (!args.sections?.length || args.sections.includes(entry[0] as typeof EXAMPLE_SECTIONS[number]))).map(([key, value]) => ({ key, markdown: value, json: value }))
      return jsonPartsResult('example', base, parts, limitOf(args), omitted => ({
        tool: 'get_example', args: { id: e.id, sections: omitted, format: 'json', maxChars: MAX_MAX_CHARS },
      }))
    }
    const lines = [
      `# ${e.title} (\`${e.id}\`)`,
      `Relevance: ${e.relevance} · patterns: ${list(e.patterns)}`,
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
