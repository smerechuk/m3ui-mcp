import MiniSearch from 'minisearch'
import { z } from 'zod'
import type { Store } from '../data.ts'
import { code, withData } from '../format.ts'
import { processTerm, tokenize } from '../search.ts'
import { normalize } from '../text.ts'
import { defineTool } from '../tool.ts'
import { classNames } from './get-tokens.ts'
import type { TokenRecord } from '../types.ts'

const OWN_WORDS_WEIGHT = 10
/** Older roles kept for compatibility (their usage note ends with "prefer <successor>") rank below the successor. */
const LEGACY_FACTOR = 0.2
const LEGACY_USE = /;\s*prefer\b/i
const SEARCHABLE_GROUPS = ['color', 'typescale', 'radius', 'elevation', 'easing', 'duration', 'spacing'] as const

/**
 * Query vocabulary (everyday words → words from M3 role names). Search aid only: makes no claims about the API; results
 * always come from tokens.json, and rationale from `use` fields and principles (guidelines.json).
 */
const VOCABULARY: [RegExp, string][] = [
  [/\b(background|bg|backdrop)\b/, 'surface background'],
  [/\b(card|tile|sheet|panel|container)\b/, 'surface container'],
  [/\b(text|content|icon|label text)\b/, 'on text'],
  [/\b(helper|secondary text|supporting|muted|subtle|caption text|hint)\b/, 'variant on-surface-variant'],
  [/\b(error|destructive|danger|delete|invalid)\b/, 'error'],
  [/\b(border|outline|stroke)\b/, 'outline'],
  [/\b(separator|divider|line|rule)\b/, 'outline-variant'],
  [/\b(primary|brand|main|accent)\b/, 'primary'],
  [/\b(highlight|tertiary)\b/, 'tertiary'],
  [/\b(inverse|inverted|dark bar)\b/, 'inverse'],
  [/\b(scrim|overlay|dim|backdrop)\b/, 'scrim'],
  [/\b(heading|headline|title)\b/, 'headline title'],
  [/\b(large|big|huge|display)\b/, 'large display'],
  [/\b(small|tiny|caption|fine print)\b/, 'small'],
  [/\b(medium)\b/, 'medium'],
  [/\b(body|paragraph|prose)\b/, 'body'],
  [/\b(label|button|chip)\b/, 'label'],
  [/\b(radius|rounded|rounding|round|corner|corners|shape)\b/, 'radius rounded'],
  [/\b(elevation|shadow|depth|raised|lifted)\b/, 'elevation shadow'],
  [/\b(animation|animate|motion|transition|easing|curve)\b/, 'easing emphasized standard'],
  [/\b(duration|time|timing|fast|quick|slow|speed)\b/, 'duration short medium long'],
  [/\b(spacing|space|gap|padding|margin|inset|indent)\b/, 'space spacing'],
  [/\b(selected|active|checked|current)\b/, 'container secondary-container'],
  [/\b(link|links|hyperlink|url|clickable text)\b/, 'primary'],
  [/\b(price|amount|total|sum|money|cost|figure|number|stat|kpi)\b/, 'title large primary'],
  [/\b(emphasis|emphasize|emphasized|bold|strong|prominent)\b/, 'emphasized title'],
]

interface Candidate {
  id: string
  group: string
  token: TokenRecord
  text: string
}

const engines = new WeakMap<Store, { mini: MiniSearch<Candidate>; byId: Map<string, Candidate> }>()

function engineFor(store: Store) {
  const cached = engines.get(store)
  if (cached) return cached
  const groups = store.tokens().groups ?? {}
  const extra = new Map<string, string[]>()
  try {
    for (const g of store.guidelines()) {
      for (const t of g.tokens ?? []) extra.set(`${t.group}/${t.token}`, [...(extra.get(`${t.group}/${t.token}`) ?? []), t.use])
    }
  } catch {
    // guidelines.json unavailable: only names and use fields from tokens.json.
  }
  const list: Candidate[] = []
  for (const group of SEARCHABLE_GROUPS) {
    for (const token of groups[group] ?? []) {
      const id = `${group}/${token.name}`
      list.push({ id, group, token, text: [token.use, ...(extra.get(id) ?? [])].filter(Boolean).join(' ') })
    }
  }
  const mini = new MiniSearch<Candidate>({
    idField: 'id',
    fields: ['name', 'group', 'text'],
    extractField: (doc, field) => {
      if (field === 'id') return doc.id
      if (field === 'name') return doc.token.name.replace(/-/g, ' ') + ' ' + doc.token.name
      if (field === 'group') return doc.group
      return doc.text
    },
    tokenize,
    processTerm,
  })
  mini.addAll(list)
  const entry = { mini, byId: new Map(list.map((c) => [c.id, c])) }
  engines.set(store, entry)
  return entry
}

function rationale(store: Store, c: Candidate): { text: string; url: string | null; guideline: string | null }[] {
  const out: { text: string; url: string | null; guideline: string | null }[] = []
  let guidelines: ReturnType<Store['guidelines']>
  try {
    guidelines = store.guidelines()
  } catch {
    return out
  }
  const refs = new Set([c.token.name, ...(c.token.tailwind ?? []), c.token.cssVar ?? ''].filter(Boolean))
  for (const g of guidelines) {
    for (const p of g.principles ?? []) {
      // `bg-surface-container`, `--color-surface-container` and `surface-container` all point to the same token.
      if (p.mechanisms?.some((m) => refs.has(m.ref) || m.ref.replace(/^(--[a-z]+-|[a-z]+-)/, '') === c.token.name)) {
        out.push({ text: p.statement, url: p.url, guideline: g.id })
      }
    }
    for (const t of g.tokens ?? []) if (t.token === c.token.name && t.group === c.group) out.push({ text: t.use, url: null, guideline: g.id })
  }
  return out.slice(0, 3)
}

export default defineTool({
  name: 'find_token',
  title: 'Find the right theme token',
  description:
    'Suggests M3UI theme tokens for a purpose described in words, e.g. "card background on a surface", "supporting text", "field outline", "title of a dialog", "animation for entering element". Returns the token, its Tailwind classes and the reason from the Material 3 color/typography/shape/motion guidelines.',
  shape: {
    intent: z.string().min(2).describe('What the token is for, e.g. "supporting text under a field".'),
    group: z.enum(SEARCHABLE_GROUPS).optional().describe('Restrict to one group.'),
    limit: z.number().int().min(1).max(10).optional(),
  },
  handler(args, ctx) {
    const { mini, byId } = engineFor(ctx.store)
    const norm = normalize(args.intent)
    const expanded = [args.intent, ...VOCABULARY.filter(([re]) => re.test(norm)).map(([, words]) => words), ...ctx.engine.expansions(args.intent)].join(' ')
    const searchOpts = {
      boost: { name: 2, text: 2.5, group: 0.5 },
      prefix: (t: string) => t.length >= 4,
      fuzzy: (t: string) => (t.length >= 6 ? 0.2 : false),
      filter: (r: { id: unknown }) => !args.group || byId.get(String(r.id))?.group === args.group,
    }
    // The vocabulary words ("background" → "surface background") help recall but count as much as the user's own words,
    // so tokens named surface-* outranked the one whose usage note says exactly "Page background". The user's words alone
    // add a weighted bonus (weights 10-14 scored best on 28 labeled intents; 10 is the smallest of them).
    const own = new Map(mini.search(args.intent, searchOpts).map((r) => [String(r.id), r.score]))
    const results = mini
      .search(expanded, searchOpts)
      .map((r) => ({ ...r, score: (r.score + OWN_WORDS_WEIGHT * (own.get(String(r.id)) ?? 0)) * (LEGACY_USE.test(byId.get(String(r.id))?.token.use ?? '') ? LEGACY_FACTOR : 1) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, args.limit ?? 5)
    const rows = results.map((r) => {
      const c = byId.get(String(r.id)) as Candidate
      return {
        token: c.token.name,
        group: c.group,
        tailwind: c.token.tailwind ?? [],
        cssVar: c.token.cssVar ?? null,
        use: c.token.use ?? null,
        score: Math.round(r.score * 100) / 100,
        why: rationale(ctx.store, c),
      }
    })
    // The radius scale in the theme stops at xxl: fully rounded corners (pill buttons, selected chips, circles) use
    // Tailwind's own rounded-full, which is not a theme token, so it never appears as a result on its own.
    const fullNote = rows.some((r) => r.group === 'radius')
      ? 'Fully rounded corners (pill buttons, chips, circles): Tailwind `rounded-full`, not a theme token; do not use 50% or a large scale step. → get_guideline({"topic":"shape"})'
      : null
    const data = { mode: 'intent', intent: args.intent, ...(fullNote ? { note: fullNote } : {}), items: rows }
    const all = classNames(ctx.store.tokens().groups ?? {})
    if (!rows.length) return withData(`No token found for "${args.intent}". Browse tokens({"group":"color"}) or get_guideline({"topic":"color"}).

${all}`, data)
    const lines = [`# Tokens for: "${args.intent}"`, '']
    rows.forEach((r, i) => {
      lines.push(`${i + 1}. ${code(r.token)} (${r.group}) — ${r.tailwind.map((t) => code(t)).join(' ') || code(r.cssVar)}`)
      if (r.use) lines.push(`   Use: ${r.use}`)
      for (const w of r.why) lines.push(`   Why: ${w.text}${w.url ? ` (${w.url})` : ''}${w.guideline ? ` → get_guideline({"topic":"${w.guideline}"})` : ''}`)
    })
    if (fullNote) lines.push('', fullNote)
    if (rows.every((r) => !r.use && r.why.length === 0)) {
      lines.push('', '_Matched by token name only (no curated usage note): check the color/typography guideline before using it._')
    }
    lines.push('', all)
    return withData(lines.join('\n'), data)
  },
})
