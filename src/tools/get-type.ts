import { z } from 'zod'
import { code, notFound, withData } from '../format.ts'
import { closest } from '../text.ts'
import { cleanName, defineTool } from '../tool.ts'

export default defineTool({
  name: 'get_type',
  title: 'Get M3UI exported type',
  description:
    'Source of an exported M3UI TypeScript type or interface (e.g. SelectOption, DataTableColumn, M3Locale, Placement) from api.json, and where it is used (component props/events, composable signatures, other types). Use when a prop type refers to a named type.',
  shape: {
    name: z.string().min(1).describe('Type name, e.g. "SelectOption".'),
  },
  handler(args, { store }) {
    const name = cleanName(args.name)
    const map = store.typeMap()
    let t = map.get(name)
    if (!t) {
      const lower = name.toLowerCase()
      t = store.types().find((x) => x.name.toLowerCase() === lower)
    }
    if (!t) {
// A type described only on its component (the component's api.types), with no entry in types.json.
      for (const c of store.components()) {
        const local = c.api.types?.find((x) => x.name === name)
        if (local) {
          const body = `# ${local.name}\nDeclared with ${c.name}. ${importNote(local.name, local.import)}\n\n\`\`\`ts\n${local.source}\n\`\`\`\n\nUsed by: ${c.name}`
          return withData(body, { kind: 'type', name: local.name, entry: local.import ?? null, exported: Boolean(local.import), source: local.source, usedBy: [{ kind: 'component', name: c.name, where: 'types' }] })
        }
      }
      // ButtonVariant, TextFieldSize: often a prop typed with an inline union, which has no named type of its own
      for (const c of store.components()) {
        const stem = c.name.replace(/^M/, '')
        if (!name.startsWith(stem) || name.length === stem.length) continue
        const prop = name.slice(stem.length, stem.length + 1).toLowerCase() + name.slice(stem.length + 1)
        const def = c.api.props.find((p) => p.name === prop)
        if (def) {
          return notFound(args.name, closest(name, map.keys(), 3), `${c.name}'s \`${prop}\` prop is typed \`${def.type}\` without a named type: get_api(${JSON.stringify({ name: c.name, sections: ['props'] })}).`)
        }
      }
      return notFound(args.name, closest(name, map.keys(), 3))
    }
    const groups = new Map<string, string[]>()
    for (const u of t.usedBy ?? []) groups.set(u.kind, [...(groups.get(u.kind) ?? []), `${u.name} (${u.where})`])
    const used = [...groups].map(([kind, list]) => `- ${kind}: ${list.join(', ')}`).join('\n')
    const body = [`# ${t.name}`, importNote(t.name, t.entry), '', '```ts', t.source, '```', '', '## Used by', '', used || '—'].join('\n')
    return withData(body, { kind: 'type', name: t.name, entry: t.entry, exported: true, source: t.source, usedBy: t.usedBy ?? [] })
  },
})

/** Where to import a type from, or that it is internal (stage 6: agents could not tell and redeclared exported types). */
export function importNote(name: string, entry: string | null | undefined): string {
  if (entry === undefined) return ''
  return entry
    ? `Exported: ${code(`import type { ${name} } from '${entry}'`)}`
    : 'Internal, not exported: declare a local type with the same shape.'
}
