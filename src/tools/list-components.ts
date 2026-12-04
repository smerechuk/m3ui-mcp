import { z } from 'zod'
import { categoryLabel, categoryOrder } from '../categories.ts'
import { callString, code, commonShape, errorResult, firstSentence, formatOf, jsonList, limitMarkdown, limitOf, MAX_MAX_CHARS, text } from '../format.ts'
import { closest } from '../text.ts'
import { MAIN_ENTRY, defineTool } from '../tool.ts'
import type { ComponentRecord } from '../types.ts'

function summaryOf(c: ComponentRecord): string {
  return firstSentence(c.sections?.summary ?? c.description, 140)
}

export default defineTool({
  name: 'list_components',
  title: 'List M3UI components by category',
  description:
    'All M3UI components grouped by category (buttons, inputs, feedback, data-display, navigation, layout, overlays, tables, …) with one sentence each and the import entry point. Filter by `category`, by `entry` (e.g. "@m3ui-vue/m3ui-vue/chart") `m3Only` (components with a Material 3 spec counterpart), or `ssr` ("ok": renders identically on the server; "caveats": renders on the server with conditions listed in the SSR section of its card; "client-only": wrap in <ClientOnly> in Nuxt or render after mount). Without filters the list is compact (names only).',
  shape: {
    category: z.string().optional().describe('Category id, e.g. "inputs".'),
    entry: z.string().optional().describe('Import entry point, e.g. "@m3ui-vue/m3ui-vue" or "@m3ui-vue/m3ui-vue/map" (or just "map").'),
    m3Only: z.boolean().optional().describe('Only components that map to a Material 3 spec component.'),
    ssr: z.enum(['ok', 'caveats', 'client-only']).optional().describe('Server-rendering status from the card (useful in Nuxt): "caveats" and "client-only" list the components to check before SSR.'),
    ...commonShape,
  },
  handler(args, { store }) {
    const format = formatOf(args)
    const max = limitOf(args)
    const all = store.components()
    const categories = [...new Set(all.map((c) => c.category))]
    if (args.category && !categories.includes(args.category)) {
      return errorResult(format, 'invalid_input', `Unknown category "${args.category}". Known: ${categories.sort((a, b) => categoryOrder(a) - categoryOrder(b)).join(', ')}.`, closest(args.category, categories, 3))
    }
    let entry = args.entry?.trim()
    if (entry && !entry.startsWith('@')) entry = `${MAIN_ENTRY}/${entry.replace(/^\/+/, '')}`
    const items = all
      .filter((c) => (!args.category || c.category === args.category) && (!entry || c.entry === entry) && (!args.m3Only || c.m3 !== null) && (!args.ssr || c.ssr === args.ssr))
      .sort((a, b) => categoryOrder(a.category) - categoryOrder(b.category) || (a.name < b.name ? -1 : 1))

    if (format === 'json') {
      const rows = items.map((c) => ({ name: c.name, category: c.category, entry: c.entry, summary: summaryOf(c), m3: c.m3?.component ?? null, ssr: c.ssr, curated: c.curated }))
      return jsonList('component-list', { filters: { category: args.category ?? null, entry: entry ?? null, m3Only: args.m3Only ?? false, ssr: args.ssr ?? null } }, 'items', rows, max, () => {
        if (!args.category) return { tool: 'search', args: { kind: 'component', category: rows[0]?.category ?? 'buttons', format: 'json' } }
        return max < MAX_MAX_CHARS ? { tool: 'search', args: { kind: 'component', category: args.category, ...(entry ? { entry } : {}), ...(args.m3Only ? { m3Only: true } : {}), ...(args.ssr ? { ssr: args.ssr } : {}), format: 'json', maxChars: MAX_MAX_CHARS } } : null
      })
    }
    if (!items.length) return text('No components match these filters.')

    const groups = new Map<string, ComponentRecord[]>()
    for (const c of items) groups.set(c.category, [...(groups.get(c.category) ?? []), c])

    const full: string[] = [`# Components (${items.length})`]
    for (const [cat, list] of groups) {
      full.push('', `## ${categoryLabel(cat)} — ${cat} (${list.length})`)
      for (const c of list) {
        const entryNote = c.entry !== MAIN_ENTRY ? ` · ${code(c.entry)}` : ''
        const ssrNote = args.ssr && c.ssr !== 'ok' ? ` · SSR: ${c.ssr}` : ''
        full.push(`- **${c.name}**${entryNote}${ssrNote}: ${summaryOf(c)}`)
      }
    }
    const fullText = full.join('\n')
    if (fullText.length <= max) return text(fullText)

    const compact: string[] = [`# Components (${items.length}) — compact; use \`category\` for one-line descriptions`]
    for (const [cat, list] of groups) {
      compact.push('', `**${categoryLabel(cat)}** — \`${cat}\` (${list.length}): ${list.map((c) => (c.entry !== MAIN_ENTRY ? `${c.name} (${c.entry.slice(MAIN_ENTRY.length + 1)})` : c.name)).join(', ')}`)
    }
    const first = [...groups.keys()][0]
    compact.push('', `Next: ${callString({ tool: 'search', args: { kind: 'component', category: first, ...(args.ssr ? { ssr: args.ssr } : {}) } })} or get_api({"name":"…"})`)
    return text(limitMarkdown(compact.join('\n'), max, { tool: 'search', args: { kind: 'component', category: first } }))
  },
})
