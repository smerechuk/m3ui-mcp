import { z } from 'zod'
import { code, commonShape, formatOf, jsonList, limitMarkdown, limitOf, text } from '../format.ts'
import { processTerm, tokenize } from '../search.ts'
import { normalize } from '../text.ts'
import { defineTool } from '../tool.ts'
import type { IconRecord } from '../types.ts'

function terms(value: string): string[] {
  const out: string[] = []
  for (const t of tokenize(value)) for (const p of processTerm(t) ?? []) out.push(p)
  return out
}

/** Punktacja ikony: nazwa > polskie synonimy > tagi > kategorie; częściowe dopasowania prefiksem. */
function scoreIcon(icon: IconRecord, query: string, qTerms: string[]): number {
  const q = normalize(query).replace(/\s+/g, '_')
  if (icon.name === q) return 1000
  let score = 0
  if (icon.name.startsWith(q)) score += 60
  else if (icon.name.includes(q)) score += 30
  const nameParts = icon.name.split('_')
  const pl = (icon.pl ?? []).map(normalize)
  const tags = (icon.tags ?? []).map(normalize)
  const cats = (icon.categories ?? []).map(normalize)
  const phrase = normalize(query)
  if (pl.includes(phrase)) score += 80
  if (tags.includes(phrase)) score += 50
  for (const t of qTerms) {
    if (nameParts.includes(t)) score += 25
    else if (nameParts.some((p) => p.startsWith(t) && t.length >= 3)) score += 10
    if (pl.some((p) => p === t || p.split(' ').includes(t))) score += 30
    else if (pl.some((p) => p.startsWith(t) && t.length >= 4)) score += 12
    if (tags.includes(t)) score += 14
    else if (tags.some((p) => p.startsWith(t) && t.length >= 4)) score += 5
    if (cats.some((c) => c.split(' ').includes(t))) score += 3
  }
  return score
}

export default defineTool({
  name: 'search_icons',
  title: 'Search Material Symbols icon names',
  description:
    'Finds Material Symbols icon names for M3UI `icon` props (MButton icon="…", MIconButton, MFab, navigation items…) from words in English or Polish ("skaner", "paczka", "usuń", "barcode"). Ranked by name, Polish synonyms, Google tags and popularity. Metadata: Google Fonts, Apache-2.0.',
  shape: {
    query: z.string().min(1),
    limit: z.number().int().min(1).max(50).optional().describe('Default 15.'),
    ...commonShape,
  },
  handler(args, ctx) {
    const format = formatOf(args)
    const file = ctx.store.icons()
    const expansions = ctx.engine.expansions(args.query)
    const qTerms = [...new Set([...terms(args.query), ...expansions.flatMap(terms)])]
    const scored = file.items
      .map((icon) => ({ icon, score: scoreIcon(icon, args.query, qTerms) }))
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score || (b.icon.popularity ?? 0) - (a.icon.popularity ?? 0) || (a.icon.name < b.icon.name ? -1 : 1))
      .slice(0, args.limit ?? 15)
    if (format === 'json') {
      const rows = scored.map(s => ({ ...s.icon, score: s.score }))
      return jsonList('icons', { query: args.query, expansions, source: file.source }, 'results', rows, limitOf(args), shown => ({
        tool: 'search_icons',
        args: { query: args.query, limit: shown || 1, format: 'json' },
      }))
    }
    if (!scored.length) return text(`No Material Symbols icon matches "${args.query}". Try an English word (e.g. "scanner", "box", "delete").`)
    const lines = [`# Icons: "${args.query}"`, '']
    scored.forEach((s, i) => {
      const pl = s.icon.pl?.length ? ` · PL: ${s.icon.pl.join(', ')}` : ''
      lines.push(`${i + 1}. ${code(s.icon.name)} — ${(s.icon.tags ?? []).slice(0, 6).join(', ')}${pl}`)
    })
    lines.push('', `Use the name as the \`icon\` prop value, e.g. icon="${scored[0]!.icon.name}". Families: ${file.families.join(', ')}. Source: Material Symbols metadata (${file.source.license}).`)
    return text(limitMarkdown(lines.join('\n'), limitOf(args), null))
  },
})
