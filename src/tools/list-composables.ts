import { z } from 'zod'
import { MAX_MAX_CHARS, callString, code, commonShape, firstSentence, formatOf, jsonList, limitMarkdown, limitOf, text } from '../format.ts'
import type { NextCall } from '../format.ts'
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
    ...commonShape,
  },
  handler(args, { store }) {
    const format = formatOf(args)
    const max = limitOf(args)
    let entry = args.entry?.trim()
    if (entry && !entry.startsWith('@')) entry = entry === 'main' ? MAIN_ENTRY : `${MAIN_ENTRY}/${entry.replace(/^\/+/, '')}`
    const items = store
      .values()
      .filter((v) => (!entry || v.entry === entry) && (!args.kind || v.kind === args.kind))
      .sort((a, b) => (a.entry === b.entry ? 0 : a.entry === MAIN_ENTRY ? -1 : b.entry === MAIN_ENTRY ? 1 : a.entry < b.entry ? -1 : 1) || KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || (a.name < b.name ? -1 : 1))
    const sentence = (v: ValueRecord) => firstSentence(v.sections?.summary ?? v.description, 130)

    // Without filters, Next narrows to the main entry's composables; once filtered, it can only raise the limit (the
    // narrowing call pointed to itself and looped).
    const nextCall = (json: boolean): NextCall | null => {
      const fmt = json ? { format: 'json' } : {}
      if (!args.entry && !args.kind) return { tool: 'list_composables', args: { entry: 'main', kind: 'composable', ...fmt } }
      if (max >= MAX_MAX_CHARS) return null
      return { tool: 'list_composables', args: { ...(args.entry ? { entry: args.entry } : {}), ...(args.kind ? { kind: args.kind } : {}), ...fmt, maxChars: MAX_MAX_CHARS } }
    }

    if (format === 'json') {
      const rows = items.map((v) => ({ name: v.name, kind: v.kind, entry: v.entry, nuxt: v.nuxt?.name ?? null, directive: v.directive, summary: sentence(v), curated: v.curated }))
      return jsonList('value-list', { filters: { entry: entry ?? null, kind: args.kind ?? null } }, 'items', rows, max, () => nextCall(true))
    }
    if (!items.length) return text('No values match these filters.')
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
    const fullText = full.join('\n')
    if (fullText.length <= max) return text(fullText)
    const compact: string[] = [`# Values (${items.length}) — compact; filter by \`entry\`/\`kind\` for descriptions`]
    for (const [key, list] of groups) {
      const [e, kind] = key.split('\u0000')
      compact.push('', `**${e}** — ${kind} (${list.length}): ${list.map((v) => (v.kind === 'directive' ? v.directive ?? v.name : v.name)).join(', ')}`)
    }
    const next = nextCall(false)
    compact.push('', `Next: ${next ? `${callString(next)} or ` : ''}get_composable({"name":"…"})`)
    return text(limitMarkdown(compact.join('\n'), max, next))
  },
})
