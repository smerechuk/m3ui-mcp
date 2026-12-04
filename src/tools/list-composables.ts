import { z } from 'zod'
import { callString, code, firstSentence, withData } from '../format.ts'
import { MAIN_ENTRY, defineTool } from '../tool.ts'
import type { ValueRecord } from '../types.ts'

const KIND_ORDER = ['composable', 'function', 'constant', 'directive']

export default defineTool({
  name: 'list_composables',
  title: 'List M3UI composables, functions and directives',
  description:
    'All public values from api.json grouped by entry point and kind: composables (with their Nuxt auto-import name useM3*), functions, constants and directives. Filter by `entry` ("@m3ui-vue/m3ui-vue/flow" or just "flow") or `kind`.',
  shape: {
    entry: z.string().optional().describe('Entry point, e.g. "@m3ui-vue/m3ui-vue/gantt" or "gantt".'),
    kind: z.enum(['composable', 'function', 'constant', 'directive']).optional(),
  },
  handler(args, { store }) {
    let entry = args.entry?.trim()
    if (entry && !entry.startsWith('@')) entry = entry === 'main' ? MAIN_ENTRY : `${MAIN_ENTRY}/${entry.replace(/^\/+/, '')}`
    const items = store
      .values()
      .filter((v) => (!entry || v.entry === entry) && (!args.kind || v.kind === args.kind))
      .sort((a, b) => (a.entry === b.entry ? 0 : a.entry === MAIN_ENTRY ? -1 : b.entry === MAIN_ENTRY ? 1 : a.entry < b.entry ? -1 : 1) || KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || (a.name < b.name ? -1 : 1))
    const sentence = (v: ValueRecord) => firstSentence(v.sections?.summary ?? v.description, 130)

    const data = {
      mode: 'list',
      filters: { entry: entry ?? null, kind: args.kind ?? null },
      items: items.map((v) => ({ name: v.name, kind: v.kind, entry: v.entry, nuxt: v.nuxt?.name ?? null, directive: v.directive, summary: sentence(v), curated: v.curated })),
    }
    if (!items.length) return withData('No values match these filters.', data)
    const groups = new Map<string, ValueRecord[]>()
    for (const v of items) {
      const key = `${v.entry}\u0000${v.kind}`
      groups.set(key, [...(groups.get(key) ?? []), v])
    }
    const label = (v: ValueRecord) =>
      v.kind === 'directive' ? `**${v.directive ?? v.name}** (${v.name})` : v.nuxt?.name ? `**${v.name}** (Nuxt: ${v.nuxt.name})` : `**${v.name}**`
    const full: string[] = [`# Values (${items.length})`]
    for (const [key, list] of groups) {
      const [e, kind] = key.split('\u0000')
      full.push('', `## ${code(e)} — ${kind} (${list.length})`)
      for (const v of list) full.push(`- ${label(v)}: ${sentence(v)}`)
    }
    // Without a filter (about 400 values) names only, grouped by entry point and kind
    if (args.entry || args.kind) return withData(full.join('\n'), data)
    const compact: string[] = [`# Values (${items.length}) — compact; filter by \`entry\`/\`kind\` for descriptions`]
    for (const [key, list] of groups) {
      const [e, kind] = key.split('\u0000')
      compact.push('', `**${e}** — ${kind} (${list.length}): ${list.map((v) => (v.kind === 'directive' ? v.directive ?? v.name : v.name)).join(', ')}`)
    }
    compact.push('', `Next: ${callString({ tool: 'search', args: { kind: 'composable', entry: 'main' } })} or get_api({"name":"…"})`)
    return withData(compact.join('\n'), data)
  },
})
