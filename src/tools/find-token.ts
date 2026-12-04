import MiniSearch from 'minisearch'
import { z } from 'zod'
import type { Store } from '../data.ts'
import { code, commonShape, formatOf, jsonList, limitMarkdown, limitOf, text } from '../format.ts'
import { processTerm, tokenize } from '../search.ts'
import { normalize } from '../text.ts'
import { defineTool } from '../tool.ts'
import type { TokenRecord } from '../types.ts'

const OWN_WORDS_WEIGHT = 10
/** Older roles kept for compatibility (their usage note ends with "prefer <successor>") rank below the successor. */
const LEGACY_FACTOR = 0.4
const LEGACY_USE = /;\s*prefer\b/i
const SEARCHABLE_GROUPS = ['color', 'typescale', 'radius', 'elevation', 'easing', 'duration', 'spacing'] as const

/**
 * Query vocabulary (PL/EN → words from M3 role names). Search aid only: makes no claims about the API; results always
 * come from tokens.json, and rationale from `use` fields and principles (guidelines.json).
 */
const VOCABULARY: [RegExp, string][] = [
  [/\b(tlo|tla|tle|background|bg|powierzchni\w*)\b/, 'surface background'],
  [/\b(karta|karty|karcie|kafel\w*|card|sheet|arkusz\w*|panel\w*)\b/, 'surface container'],
  [/\b(tekst\w*|napis\w*|text|content|ikon\w*|icon)\b/, 'on text'],
  [/\b(pomocnicz\w*|drugorzedn\w*|podpis\w*|helper|secondary text|supporting|muted|wyciszon\w*)\b/, 'variant on-surface-variant'],
  [/\b(blad|bledu|bledy|bledow|error|destrukcyjn\w*|destructive|usun\w*)\b/, 'error'],
  [/\b(obramowan\w*|ramk\w*|krawedz\w*|border|outline|obrys\w*)\b/, 'outline'],
  [/\b(separator\w*|linia|linii|divider|oddziel\w*)\b/, 'outline-variant'],
  [/\b(glown\w*|akcent\w*|primary|brand|marka|marki)\b/, 'primary'],
  [/\b(wyroznien\w*|accent|tertiary|trzeciorzedn\w*)\b/, 'tertiary'],
  [/\b(odwrocon\w*|inverse|ciemny pasek)\b/, 'inverse'],
  [/\b(zaslon\w*|przyciemn\w*|scrim|overlay|nakladk\w*)\b/, 'scrim'],
  [/\b(naglow\w*|tytul\w*|heading|headline|title)\b/, 'headline title'],
  [/\b(duz\w*|wielk\w*|large|big|display)\b/, 'large display'],
  [/\b(mal\w*|drobn\w*|small|caption)\b/, 'small'],
  [/\b(sredni\w*|medium)\b/, 'medium'],
  [/\b(tresc\w*|akapit\w*|body|paragraph)\b/, 'body'],
  [/\b(etykiet\w*|label|przycisk\w*|button|chip\w*)\b/, 'label'],
  [/\b(zaokragl\w*|narozni\w*|rog\w*|radius|rounded|corner|ksztalt\w*|shape)\b/, 'radius rounded'],
  [/\b(cien\w*|unies\w*|elevation|shadow|glebi\w*|depth)\b/, 'elevation shadow'],
  [/\b(animac\w*|ruch\w*|przejsc\w*|motion|transition|easing|krzyw\w*)\b/, 'easing emphasized standard'],
  [/\b(czas\w*|dlugosc\w*|duration|szybk\w*|fast|wolno|slow)\b/, 'duration short medium long'],
  [/\b(odstep\w*|spacing|space|gap|padding|margin|margines\w*|wciecie|wciec\w*)\b/, 'space spacing'],
  [/\b(zaznacz\w*|wybran\w*|selected|active|aktywn\w*)\b/, 'container secondary-container'],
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
      for (const t of g.tokens ?? []) extra.set(`${t.group}/${t.token}`, [...(extra.get(`${t.group}/${t.token}`) ?? []), t.use, t.usePl ?? ''])
    }
  } catch {
    // guidelines.json unavailable: only names and use fields from tokens.json.
  }
  const list: Candidate[] = []
  for (const group of SEARCHABLE_GROUPS) {
    for (const token of groups[group] ?? []) {
      const id = `${group}/${token.name}`
      list.push({ id, group, token, text: [token.use, token.usePl, ...(extra.get(id) ?? [])].filter(Boolean).join(' ') })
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
  let guidelines: ReturnType<Store['guidelines']> = []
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
    'Suggests M3UI theme tokens for a purpose described in words (Polish or English), e.g. "tło karty na powierzchni", "tekst pomocniczy", "obramowanie pola", "title of a dialog", "animation for entering element". Returns the token, its Tailwind classes and the reason from the Material 3 color/typography/shape/motion guidelines.',
  shape: {
    intent: z.string().min(2).describe('What the token is for, e.g. "tekst pomocniczy pod polem".'),
    group: z.enum(SEARCHABLE_GROUPS).optional().describe('Restrict to one group.'),
    limit: z.number().int().min(1).max(10).optional(),
    ...commonShape,
  },
  handler(args, ctx) {
    const format = formatOf(args)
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
    // add a weighted bonus (weights 10-14 scored best on 28 labeled PL/EN intents; 10 is the smallest of them).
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
        usePl: c.token.usePl ?? null,
        score: Math.round(r.score * 100) / 100,
        why: rationale(ctx.store, c),
      }
    })
    // The radius scale in the theme stops at xxl: fully rounded corners (pill buttons, selected chips, circles) use
    // Tailwind's own rounded-full, which is not a theme token, so it never appears as a result on its own.
    const fullNote = rows.some((r) => r.group === 'radius')
      ? 'Fully rounded corners (pill buttons, chips, circles): Tailwind `rounded-full`, not a theme token; do not use 50% or a large scale step. → get_guideline({"topic":"shape"})'
      : null
    if (format === 'json') {
      // Fewer suggestions fit a small limit; the best ones come first, so no continuation is needed
      return jsonList('token-suggestions', { intent: args.intent, ...(fullNote ? { note: fullNote } : {}) }, 'results', rows, limitOf(args), () => null)
    }
    if (!rows.length) return text(`No token found for "${args.intent}". Browse get_tokens({"group":"color"}) or get_guideline({"topic":"color"}).`)
    const lines = [`# Tokens for: "${args.intent}"`, '']
    rows.forEach((r, i) => {
      lines.push(`${i + 1}. ${code(r.token)} (${r.group}) — ${r.tailwind.map((t) => code(t)).join(' ') || code(r.cssVar)}`)
      const use = [r.use, r.usePl].filter(Boolean).join(' / ')
      if (use) lines.push(`   Use: ${use}`)
      for (const w of r.why) lines.push(`   Why: ${w.text}${w.url ? ` (${w.url})` : ''}${w.guideline ? ` → get_guideline({"topic":"${w.guideline}"})` : ''}`)
    })
    if (fullNote) lines.push('', fullNote)
    if (rows.every((r) => !r.use && r.why.length === 0)) {
      lines.push('', '_Matched by token name only (no curated usage note): check the color/typography guideline before using it._')
    }
    return text(limitMarkdown(lines.join('\n'), limitOf(args), null))
  },
})
