import { z } from 'zod'
import { firstSentence, withData } from '../format.ts'
import { defineTool } from '../tool.ts'

export default defineTool({
  name: 'list_guidelines',
  title: 'List Material 3 guidelines',
  description: 'All Material 3 foundations, M3 Expressive guidelines and Material Web reference cards (group material-web, kind spec) in the knowledge base (id, title, one sentence). Use the id with get_guideline.',
  shape: {
    group: z.enum(['foundations', 'expressive', 'material-web']).optional(),
  },
  handler(args, { store }) {
    const items = store.guidelines().filter((g) => !args.group || g.group === args.group)
    const data = { mode: 'list', items: items.map((g) => ({ id: g.id, group: g.group, title: g.title, summary: g.summary, principles: g.principles?.length ?? 0 })) }
    if (!items.length) return withData('No guidelines.', data)
    const lines = ['# Guidelines']
    for (const group of ['foundations', 'expressive', 'material-web']) {
      const list = items.filter((g) => g.group === group)
      if (!list.length) continue
      lines.push('', `## ${group} (${list.length})`)
      for (const g of list) lines.push(`- **${g.id}** — ${g.title}: ${firstSentence(g.summary, 120)}`)
    }
    const others = items.filter((g) => !['foundations', 'expressive', 'material-web'].includes(g.group))
    for (const g of others) lines.push(`- **${g.id}** (${g.group}) — ${g.title}`)
    lines.push('', 'Next: get_guideline({"topic":"<id>"})')
    return withData(lines.join('\n'), data)
  },
})
