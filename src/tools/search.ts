import { z } from 'zod'
import { callString, commonShape, formatOf, jsonList, limitMarkdown, limitOf, text } from '../format.ts'
import { SEARCH_KINDS } from '../search.ts'
import { closest } from '../text.ts'
import { defineTool } from '../tool.ts'

export default defineTool({
  name: 'search',
  title: 'Search the M3UI knowledge base',
  description:
    'Start here. Ranked search over M3UI components, composables, directives, types, theme tokens, Material 3 / Expressive guidelines, screen recipes, example apps, Material Symbols icons and Nuxt module docs. Understands Polish and English (e.g. "okno dialogowe", "pole z maską telefonu", "tabela z kolumnami i filtrem"), typos and prefixes; an exact name is always first. Each result gives the next call to make (get_component, get_guideline, …).',
  shape: {
    query: z.string().min(1).describe('Name or description of what you need, in English or Polish.'),
    kind: z.enum(SEARCH_KINDS as [string, ...string[]]).optional().describe('Limit to one kind of entry.'),
    category: z.string().optional().describe('Component category id (buttons, inputs, feedback, data-display, navigation, layout, …).'),
    limit: z.number().int().min(1).max(50).optional().describe('Number of results (default 10).'),
    ...commonShape,
  },
  handler(args, { engine }) {
    const format = formatOf(args)
    const hits = engine.search(args.query, {
      kind: args.kind as (typeof SEARCH_KINDS)[number] | undefined,
      category: args.category,
      limit: args.limit,
    })
    const expansions = engine.expansions(args.query)
    // An empty or one-letter query has no near names worth offering (it suggested icons such as 1k, 2d)
    const meaningful = (args.query.match(/[\p{L}\p{N}]/gu) ?? []).length >= 2
    const suggestions = hits.length || !meaningful ? [] : closest(args.query, engine.names(args.kind as (typeof SEARCH_KINDS)[number] | undefined), 5)
    if (format === 'json') {
      const rows = hits.map(({ match: _match, ...h }) => h)
      return jsonList('search', { query: args.query, expansions, suggestions }, 'results', rows, limitOf(args), shown => ({
        tool: 'search',
        args: {
          query: args.query,
          ...(args.kind ? { kind: args.kind } : {}),
          ...(args.category ? { category: args.category } : {}),
          limit: shown || 1,
          format: 'json',
        },
      }))
    }
    const filters = [args.kind && `kind=${args.kind}`, args.category && `category=${args.category}`].filter(Boolean).join(', ')
    const lines = [`# Search: "${args.query}"${filters ? ` (${filters})` : ''}`]
    if (expansions.length) lines.push(`Synonyms used: ${expansions.join(', ')}`)
    lines.push('')
    if (!hits.length) {
      lines.push('No results.')
      if (suggestions.length) lines.push(`Did you mean: ${suggestions.join(', ')}?`)
      lines.push('Try other words (English names of M3 components work best), or drop the kind/category filter.')
      return text(lines.join('\n'))
    }
    hits.forEach((h, i) => {
      const where = [h.kind, h.category].filter(Boolean).join(', ')
      const label = h.title && h.title !== h.name && h.kind !== 'token' ? ` — ${h.title}` : ''
      lines.push(`${i + 1}. **${h.name}**${label} (${where}): ${h.summary || '—'} → ${callString(h.next)}`)
    })
    return text(limitMarkdown(lines.join('\n'), limitOf(args), null, 'Lower `limit` or add `kind`.'))
  },
})
