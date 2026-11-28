import { z } from 'zod'
import { commonShape, firstSentence, formatOf, jsonList, limitMarkdown, limitOf, text } from '../format.ts'
import { defineTool } from '../tool.ts'

export default defineTool({
  name: 'list_guidelines',
  title: 'List Material 3 guidelines',
  description: 'All Material 3 foundations, M3 Expressive guidelines and Material Web reference cards (group material-web, kind spec) in the knowledge base (id, title in English and Polish, one sentence). Use the id with get_guideline.',
  shape: {
    group: z.enum(['foundations', 'expressive', 'material-web']).optional(),
    ...commonShape,
  },
  handler(args, { store }) {
    const format = formatOf(args)
    const items = store.guidelines().filter((g) => !args.group || g.group === args.group)
    if (format === 'json') {
      const rows = items.map((g) => ({ id: g.id, group: g.group, title: g.title, titlePl: g.titlePl ?? null, summary: g.summary, principles: g.principles?.length ?? 0 }))
      return jsonList('guideline-list', { group: args.group ?? null }, 'items', rows, limitOf(args), () => null)
    }
    if (!items.length) return text('No guidelines.')
    const lines = ['# Guidelines']
    for (const group of ['foundations', 'expressive', 'material-web']) {
      const list = items.filter((g) => g.group === group)
      if (!list.length) continue
      lines.push('', `## ${group} (${list.length})`)
      for (const g of list) lines.push(`- **${g.id}** — ${g.title}${g.titlePl ? ` / ${g.titlePl}` : ''}: ${firstSentence(g.summary, 120)}`)
    }
    const others = items.filter((g) => !['foundations', 'expressive', 'material-web'].includes(g.group))
    for (const g of others) lines.push(`- **${g.id}** (${g.group}) — ${g.title}`)
    lines.push('', 'Next: get_guideline({"topic":"<id>"})')
    return text(limitMarkdown(lines.join('\n'), limitOf(args), null))
  },
})
