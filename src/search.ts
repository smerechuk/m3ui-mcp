// Search over data/search-index.json: MiniSearch (BM25 with prefix and fuzzy matching), PL↔EN synonyms,
// exact name always first. The index is built from `documents` on the first query (custom tokenizer
// and diacritic normalization, independent of generator options), so server start does not read the index.
import MiniSearch from 'minisearch'
import type { Store } from './data.ts'
import type { NextCall } from './format.ts'
import { firstSentence } from './format.ts'
import { normalize } from './text.ts'
import type { SearchDocument, SearchKind } from './types.ts'

export const SEARCH_KINDS: SearchKind[] = [
  'component',
  'composable',
  'directive',
  'type',
  'token',
  'guideline',
  'recipe',
  'example',
  'icon',
  'nuxt',
  'spec',
]

const KIND_PRIORITY: Record<SearchKind, number> = {
  component: 0,
  composable: 1,
  directive: 2,
  type: 3,
  guideline: 4,
  spec: 4.5,
  recipe: 5,
  example: 6,
  nuxt: 7,
  token: 8,
  icon: 9,
}

/** Score multiplier for kinds that would flood results without a `kind` filter (thousands of icons, hundreds of tokens). */
const KIND_WEIGHT: Partial<Record<SearchKind, number>> = { icon: 0.3, token: 0.7, type: 0.8, spec: 0.65 }

const RANK = { exact: 2, alias: 1, text: 0 } as const

const STOP_WORDS = new Set([
  // EN
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'how', 'i', 'in', 'is', 'it', 'of', 'on', 'or',
  'the', 'to', 'use', 'what', 'when', 'which', 'with',
  // PL
  'aby', 'albo', 'co', 'czy', 'czym', 'do', 'dla', 'jak', 'jaki', 'jaka', 'jakie', 'jest', 'lub', 'na', 'nie', 'od',
  'po', 'przy', 'sie', 'to', 'w', 'we', 'z', 'za', 'ze', // 'to' homograph: EN preposition, PL demonstrative
])

// Light suffix stripping (PL inflection, EN plural). Applied identically to index and queries, alongside the full form.
const ENDINGS = ['owania', 'owanie', 'ami', 'ach', 'ego', 'emu', 'ych', 'ymi', 'owi', 'iem', 'ow', 'om', 'ie', 'ia', 'ii', 'es', 'a', 'e', 'i', 'o', 'u', 'y', 's']

function stem(term: string): string | null {
  if (term.length < 5 || /\d/.test(term)) return null
  for (const end of ENDINGS) {
    if (term.endsWith(end) && term.length - end.length >= 4) {
      if (end === 's' && term.endsWith('ss')) return null
      return term.slice(0, -end.length)
    }
  }
  return null
}

/** Words + camelCase and snake_case name parts (`MTextField` → mtextfield, text, field). */
export function tokenize(value: string): string[] {
  const out: string[] = []
  for (const word of value.split(/[^\p{L}\p{N}_]+/u)) {
    if (!word) continue
    out.push(word)
    const parts = word
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
      .split(/[\s_]+/)
      .filter(Boolean)
    if (parts.length > 1) for (const p of parts) out.push(p)
  }
  return out
}

export function processTerm(term: string): string[] | null {
  const t = normalize(term)
  if (!t || STOP_WORDS.has(t)) return null
  if (t.length < 2 && !/\d/.test(t)) return null
  const s = stem(t)
  return s ? [t, s] : [t]
}

export interface SearchOptions {
  kind?: SearchKind | undefined
  category?: string | undefined
  limit?: number | undefined
}

export interface SearchHit {
  id: string
  kind: SearchKind
  name: string
  title: string | null
  summary: string
  score: number
  entry: string | null
  category: string | null
  next: NextCall
  match: 'exact' | 'alias' | 'text'
}

export function nextFor(doc: SearchDocument): NextCall {
  switch (doc.kind) {
    case 'component':
      return { tool: 'get_component', args: { name: doc.name } }
    case 'composable':
      return { tool: 'get_composable', args: { name: doc.name } }
    case 'directive':
      return { tool: 'get_directive', args: { name: doc.name } }
    case 'type':
      return { tool: 'get_type', args: { name: doc.name } }
    case 'token': {
      const group = /^token:([^/]+)\//.exec(doc.id)?.[1]
      return { tool: 'get_tokens', args: group ? { group } : {} }
    }
    case 'guideline':
    case 'spec':
      return { tool: 'get_guideline', args: { topic: doc.name } }
    case 'recipe':
      return { tool: 'get_recipe', args: { id: doc.name } }
    case 'example':
      return { tool: 'get_example', args: { id: doc.name } }
    case 'icon':
      return { tool: 'search_icons', args: { query: doc.name } }
    case 'nuxt':
      // Option documents are named option/<name>; get_setup takes the bare option name
      return { tool: 'get_setup', args: { target: 'nuxt', topic: doc.name.replace(/^option\//, '') } }
  }
}

interface Prepared {
  mini: MiniSearch<SearchDocument>
  docs: Map<string, SearchDocument>
  byLowerName: Map<string, SearchDocument[]>
  synonyms: { phrases: string[]; norm: string[] }[]
}

function push<K, V>(map: Map<K, V[]>, key: K, value: V) {
  const list = map.get(key)
  if (list) list.push(value)
  else map.set(key, [value])
}

const WORD_CHAR_RE = /[\p{L}\p{N}]/u
const WORD_OR_HYPHEN_RE = /[\p{L}\p{N}-]/u
const TRAILING_INFLECTION_RE = /^\p{L}{1,3}(?![\p{L}\p{N}])/u

/** Phrase `phrase` occurs in `text` as whole words (both after normalize); allows an inflectional suffix up to 3 letters. */
export function containsPhrase(textNorm: string, phraseNorm: string): boolean {
  if (!phraseNorm) return false
  // Short acronyms (e.g. `md` = Markdown) should not match hyphenated prefixes (e.g. `md-tabs`).
  const charRe = phraseNorm.length <= 3 && !phraseNorm.includes('-') ? WORD_OR_HYPHEN_RE : WORD_CHAR_RE
  const isBoundaryChar = (c: string | undefined) => c !== undefined && charRe.test(c)
  const matchStem = (needle: string, allowInflection: boolean) => {
    let i = textNorm.indexOf(needle)
    while (i >= 0) {
      const end = i + needle.length
      if (!isBoundaryChar(textNorm[i - 1])) {
        if (!isBoundaryChar(textNorm[end])) return true
        if (allowInflection && TRAILING_INFLECTION_RE.test(textNorm.slice(end))) return true
      }
      i = textNorm.indexOf(needle, i + 1)
    }
    return false
  }
  if (matchStem(phraseNorm, phraseNorm.length > 4)) return true
  if (!phraseNorm.includes(' ') && phraseNorm.length >= 6) {
    const s = stem(phraseNorm)
    if (s && s.length >= 5 && matchStem(s, true)) return true
  }
  return false
}

export class SearchEngine {
  private readonly store: Store
  private prepared: Prepared | null = null

  constructor(store: Store) {
    this.store = store
  }

  private prepare(): Prepared {
    if (this.prepared) return this.prepared
    const file = this.store.searchIndex()
    const documents = file.documents ?? []
    const mini = new MiniSearch<SearchDocument>({
      idField: 'id',
      fields: ['name', 'title', 'keywords', 'summary', 'text'],
      storeFields: [],
      extractField: (doc, field) => {
        const value = (doc as unknown as Record<string, unknown>)[field]
        if (Array.isArray(value)) return value.join(' ')
        return value === null || value === undefined ? '' : String(value)
      },
      tokenize,
      processTerm,
    })
    const docs = new Map<string, SearchDocument>()
    const unique: SearchDocument[] = []
    for (const doc of documents) {
      if (!doc || !doc.id || docs.has(doc.id)) continue
      docs.set(doc.id, doc)
      unique.push(doc)
    }
    mini.addAll(unique)

    const byLowerName = new Map<string, SearchDocument[]>()
    for (const doc of unique) {
      push(byLowerName, doc.name.toLowerCase(), doc)
      if (doc.title && doc.title.toLowerCase() !== doc.name.toLowerCase()) push(byLowerName, doc.title.toLowerCase(), doc)
    }
    const synonyms = this.store.synonymGroups().map((group) => ({ phrases: group, norm: group.map(normalize) }))
    this.prepared = { mini, docs, byLowerName, synonyms }
    return this.prepared
  }

  /** Document by id (`component:MButton`). */
  document(id: string): SearchDocument | undefined {
    return this.prepare().docs.get(id)
  }

  /**
   * Query expansions from synonym groups (phrases from groups that appear in the query). A group matched only by words
   * that lie inside a longer phrase matched by another group is left out: "lista rozwijana" means a select, so the
   * group of "lista" (list, rows) would only pull MList above MSelect.
   */
  expansions(query: string): string[] {
    const q = normalize(query)
    const matched = this.prepare()
      .synonyms.map((group) => ({ group, hits: group.norm.filter((p) => containsPhrase(q, p)) }))
      .filter((m) => m.hits.length > 0)
    const longer = matched.flatMap((m) => m.hits.filter((p) => p.includes(' ')))
    const inside = (p: string) => longer.some((l) => l !== p && containsPhrase(l, p))
    const out = new Set<string>()
    for (const { group, hits } of matched) {
      if (hits.every(inside)) continue
      for (let i = 0; i < group.phrases.length; i++) if (!containsPhrase(q, group.norm[i]!)) out.add(group.phrases[i]!)
    }
    return [...out]
  }

  search(query: string, options: SearchOptions = {}): SearchHit[] {
    const p = this.prepare()
    const limit = Math.max(1, Math.min(50, options.limit ?? 10))
    const accept = (doc: SearchDocument) =>
      (!options.kind || doc.kind === options.kind) && (!options.category || doc.category === options.category)
    const scores = new Map<string, { score: number; match: SearchHit['match'] }>()
    const bump = (doc: SearchDocument, score: number, match: SearchHit['match']) => {
      if (!accept(doc)) return
      const prev = scores.get(doc.id)
      if (!prev) scores.set(doc.id, { score, match })
      else {
        prev.score += score
        if (RANK[match] > RANK[prev.match]) prev.match = match
      }
    }

    const raw = query.trim()
    const cleaned = raw.replace(/^<\/?|\/?>$/g, '').trim()
    const lower = cleaned.toLowerCase()
    const iconsVisible = options.kind === 'icon'

    // 1. Exact name (case-insensitive). Icons and tokens only as a second choice, unless kind specifies them.
    for (const doc of p.byLowerName.get(lower) ?? []) {
      const strong = doc.kind !== 'icon' || iconsVisible
      bump(doc, (strong ? 10000 : 2000) - KIND_PRIORITY[doc.kind] * 10, 'exact')
    }

    // 2. Aliases: <m-button>, button → MButton, toast → useToast, v-ripple → vRipple, useM3Theme → useTheme.
    const aliasKeys = new Set<string>()
    const compact = lower.replace(/\s+/g, '')
    if (compact) {
      aliasKeys.add(compact.replace(/-/g, ''))
      aliasKeys.add('m' + compact.replace(/-/g, ''))
      aliasKeys.add('use' + compact.replace(/-/g, ''))
      if (/^v-/.test(compact)) aliasKeys.add('v' + compact.slice(2).replace(/-/g, ''))
      const m3 = /^usem3(\w+)$/.exec(compact)
      if (m3) aliasKeys.add('use' + m3[1])
    }
    aliasKeys.delete(lower)
    for (const key of aliasKeys) {
      for (const doc of p.byLowerName.get(key) ?? []) {
        if (doc.kind === 'icon' || doc.kind === 'token' || scores.get(doc.id)?.match === 'exact') continue
        bump(doc, 5000 - KIND_PRIORITY[doc.kind] * 10, 'alias')
      }
    }
    // Component names inside a longer query (“MDialog with a form”) and exact words for the kind=”icon” filter.
    const words = raw.split(/[^\p{L}\p{N}_:-]+/u).filter(Boolean)
    for (let idx = 0; idx < words.length; idx++) {
      const w = words[idx]!
      const wl = w.toLowerCase()
      if (words.length > 1 && /^(M|use|v)[A-Z]/.test(w)) {
        for (const doc of p.byLowerName.get(wl) ?? []) if (doc.kind !== 'icon') bump(doc, 2500, 'alias')
      } else if (words.length > 1 && iconsVisible && wl.length >= 3 && wl !== 'icon' && !STOP_WORDS.has(normalize(wl))) {
        for (const doc of p.byLowerName.get(wl) ?? []) if (doc.kind === 'icon') bump(doc, Math.max(200, 650 - idx * 150), 'alias')
      }
    }

    // A run of 2-4 words that spells a name inside a longer query (“pull to refresh list” → MPullToRefresh, “use toast hook” → useToast).
    const plainWords = words.map(w => w.toLowerCase().replace(/[^a-z0-9]/g, '')).filter(Boolean)
    if (plainWords.length > 2) {
      for (let len = 2; len <= Math.min(4, plainWords.length - 1); len++) {
        for (let start = 0; start + len <= plainWords.length; start++) {
          const key = plainWords.slice(start, start + len).join('')
          for (const k of [`m${key}`, `use${key}`, key]) {
            for (const doc of p.byLowerName.get(k) ?? []) {
              if (doc.kind === 'icon' || doc.kind === 'token' || doc.kind === 'spec' || scores.get(doc.id)?.match === 'exact') continue
              bump(doc, 3000 - KIND_PRIORITY[doc.kind] * 10, 'alias')
            }
          }
        }
      }
    }

    // 3. Full text + 4. synonyms.
    const searchOpts = {
      boost: { name: 5, title: 3, keywords: 3, summary: 1.5, text: 1 },
      prefix: (term: string) => term.length >= 3,
      fuzzy: (term: string) => (term.length >= 6 ? 0.2 : term.length >= 4 ? 0.12 : false),
      combineWith: 'OR' as const,
      filter: (r: { id: string }) => {
        const doc = p.docs.get(r.id)
        return doc ? accept(doc) : false
      },
    }
    const hasMdTag = /\bmd-[a-z]/i.test(cleaned)
    const hasTypeWord = words.some(w => /^(typ|type)$/i.test(w))
    const weigh = (doc: SearchDocument, s: number) => {
      if (options.kind) return s
      if (hasMdTag && doc.kind === 'spec') return s * 1.3
      if (hasTypeWord && doc.kind === 'type') return s * 1.5
      return s * (KIND_WEIGHT[doc.kind] ?? 1)
    }
    if (cleaned) {
      // A multi-word synonym phrase in the query ("lista rozwijana") is searched as a whole: with OR its single words
      // win on their own ("lista" in MList's name outweighed MSelect, which has both words).
      const qNorm = normalize(cleaned)
      const phrases = p.synonyms.flatMap((g) => g.norm).filter((ph) => ph.includes(' ') && containsPhrase(qNorm, ph))
      const inPhrase = (w: string) => phrases.some((ph) => ph.split(' ').some((pw) => w.startsWith(pw) && w.length - pw.length <= 3))
      const rest = qNorm.split(' ').filter((w) => w && !inPhrase(w))
      const query = phrases.length
        ? { combineWith: 'OR' as const, queries: [...phrases.map((ph) => ({ combineWith: 'AND' as const, queries: ph.split(' ').filter((w) => processTerm(w)) })), ...rest] }
        : cleaned
      for (const r of p.mini.search(query, searchOpts)) {
        const doc = p.docs.get(String(r.id))
        if (doc) bump(doc, weigh(doc, r.score), 'text')
      }
    }
    const extra = this.expansions(cleaned)
    if (extra.length) {
      // A document counts only its best synonym phrase, and without the name boost: "lista rozwijana" expands to "lista
      // wyboru" and "wybór z listy", and summing them with the ×5 weight of "list" in MList's name put MList above MSelect.
      const synonymOpts = { ...searchOpts, combineWith: 'AND' as const, boost: { ...searchOpts.boost, name: 1 } }
      const best = new Map<string, number>()
      for (const phrase of extra) {
        for (const r of p.mini.search(phrase, synonymOpts)) best.set(String(r.id), Math.max(best.get(String(r.id)) ?? 0, r.score))
      }
      for (const [id, score] of best) {
        const doc = p.docs.get(id)
        if (doc) bump(doc, weigh(doc, score) * 0.8, 'text')
      }
      for (const phrase of extra) {
        // A synonym phrase matching a name (dialog → MDialog) also boosts the document.
        const key = phrase.toLowerCase().replace(/\s+/g, '')
        for (const k of [key, 'm' + key, 'use' + key]) {
          for (const doc of p.byLowerName.get(k) ?? []) if (doc.kind !== 'icon' && doc.kind !== 'token') bump(doc, 40, 'text')
        }
      }
    }

    const hits: SearchHit[] = []
    for (const [id, s] of scores) {
      const doc = p.docs.get(id)
      if (!doc) continue
      hits.push({
        id,
        kind: doc.kind,
        name: doc.name,
        title: doc.title,
        summary: firstSentence(doc.summary),
        score: Math.round(s.score * 1000) / 1000,
        entry: doc.entry,
        category: doc.category,
        next: nextFor(doc),
        match: s.match,
      })
    }
    hits.sort(
      (a, b) =>
        b.score - a.score ||
        KIND_PRIORITY[a.kind] - KIND_PRIORITY[b.kind] ||
        a.name.length - b.name.length ||
        (a.id < b.id ? -1 : 1),
    )
    return hits.slice(0, limit)
  }

  /** Names (for autocomplete), optionally filtered to one kind. */
  names(kind?: SearchKind): string[] {
    const out: string[] = []
    for (const doc of this.prepare().docs.values()) if (!kind || doc.kind === kind) out.push(doc.name)
    return out
  }
}

