import { z } from 'zod'
import { code, commonShape, formatOf, jsonResult, jsonPartsResult, limitMarkdown, limitOf, MAX_MAX_CHARS, notFound, text } from '../format.ts'
import { closest } from '../text.ts'
import { cleanName, defineTool } from '../tool.ts'

export default defineTool({
  name: 'get_type',
  title: 'Get M3UI exported type',
  description:
    'Source of an exported M3UI TypeScript type or interface (e.g. SelectOption, DataTableColumn, M3Locale, Placement) from api.json, and where it is used (component props/events, composable signatures, other types). Use when a prop type in get_component refers to a named type.',
  shape: {
    name: z.string().min(1).describe('Type name, e.g. "SelectOption".'),
    usedByLimit: z.number().int().min(1).max(10000).optional().describe('Maximum number of usage records returned in JSON (from a previous truncated response).'),
    ...commonShape,
  },
  handler(args, { store }) {
    const format = formatOf(args)
    const name = cleanName(args.name)
    const map = store.typeMap()
    let t = map.get(name)
    if (!t) {
      const lower = name.toLowerCase()
      t = store.types().find((x) => x.name.toLowerCase() === lower)
    }
    if (!t) {
      // Typ opisany tylko przy komponencie (api.types komponentu), bez wpisu w types.json.
      for (const c of store.components()) {
        const local = c.api.types?.find((x) => x.name === name)
        if (local) {
          const body = `# ${local.name}\n${code(c.entry)} · declared with ${c.name}\n\n\`\`\`ts\n${local.source}\n\`\`\`\n\nUsed by: ${c.name}`
          return format === 'json'
            ? jsonResult('type', { name: local.name, entry: c.entry, source: local.source, usedBy: [{ kind: 'component', name: c.name, where: 'types' }] })
            : text(limitMarkdown(body, limitOf(args), null))
        }
      }
      // ButtonVariant, TextFieldSize: often a prop typed with an inline union, which has no named type of its own
      for (const c of store.components()) {
        const stem = c.name.replace(/^M/, '')
        if (!name.startsWith(stem) || name.length === stem.length) continue
        const prop = name.slice(stem.length, stem.length + 1).toLowerCase() + name.slice(stem.length + 1)
        const def = c.api.props.find((p) => p.name === prop)
        if (def) {
          return notFound(format, args.name, closest(name, map.keys(), 3), `${c.name}'s \`${prop}\` prop is typed \`${def.type}\` without a named type: get_component(${JSON.stringify({ name: c.name, sections: ['props'] })}).`)
        }
      }
      return notFound(format, args.name, closest(name, map.keys(), 3))
    }
    const base = { name: t.name, entry: t.entry, source: t.source }
    if (format === 'json') {
      const usage = args.usedByLimit ? t.usedBy.slice(0, args.usedByLimit) : t.usedBy
      const max = limitOf(args)
      const result = jsonPartsResult('type', base, [{ key: 'usedBy', markdown: '', json: usage }], max, (_omitted, maxChars) => ({
        tool: 'get_type',
        args: {
          name: t.name,
          format: 'json',
          maxChars,
          ...(maxChars < MAX_MAX_CHARS ? { usedByLimit: 20 } : {}),
        },
      }))
      if (!result.isError) return result
      // A long declaration (M3Locale: over 23,000 characters) did not fit even the default limit and JSON has no
      // pages for it: show its first lines that fit and point to the largest limit.
      const next = max < MAX_MAX_CHARS ? { tool: 'get_type', args: { name: t.name, format: 'json', maxChars: MAX_MAX_CHARS } } : null
      const envelope = (source: string) => {
        const shown = { ...base, source, sourceChars: { shown: source.length, total: t.source.length } }
        return jsonResult('type', shown, { omitted: [`source[${source.length}..${t.source.length - 1}]`, 'usedBy'], next })
      }
      let cut = Math.max(0, max - 900)
      for (let i = 0; i < 8; i++) {
        const nl = t.source.lastIndexOf('\n', cut)
        const piece = t.source.slice(0, nl > 0 ? nl : cut)
        const out = envelope(piece)
        if ((out.content[0] as { text: string }).text.length <= max || cut === 0) return out
        cut = Math.floor(cut * 0.8)
      }
      return result
    }
    const groups = new Map<string, string[]>()
    for (const u of t.usedBy ?? []) groups.set(u.kind, [...(groups.get(u.kind) ?? []), `${u.name} (${u.where})`])
    const used = [...groups].map(([kind, list]) => `- ${kind}: ${list.join(', ')}`).join('\n')
    const body = [`# ${t.name}`, code(t.entry), '', '```ts', t.source, '```', '', '## Used by', '', used || '—'].join('\n')
    return text(limitMarkdown(body, limitOf(args), null, 'Ask with format "json" for the complete usedBy list.'))
  },
})
