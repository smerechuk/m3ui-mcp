// Odpowiedzi narzędzi: zwięzły Markdown albo JSON, z limitem długości i podpowiedzią kolejnego wywołania.
import { z } from 'zod'

export type Format = 'markdown' | 'json'

export const DEFAULT_MAX_CHARS = 6000
export const MIN_MAX_CHARS = 1000
export const MAX_MAX_CHARS = 30000

/** Wspólne pola wejścia każdego narzędzia. */
export const commonShape = {

  format: z
    .enum(['markdown', 'json'])
    .optional()
    .describe('Response format: "markdown" (default, compact, for reading) or "json" (records from data/*.json).'),
  maxChars: z
    .number()
    .int()
    .min(MIN_MAX_CHARS)
    .max(MAX_MAX_CHARS)
    .optional()
    .describe(`Response length limit in characters (${MIN_MAX_CHARS}–${MAX_MAX_CHARS}, default ${DEFAULT_MAX_CHARS}).`),
}

export interface CommonArgs {
  format?: Format | undefined
  maxChars?: number | undefined
}

export interface NextCall {
  tool: string
  args: Record<string, unknown>
}

export interface ToolResult {
  [key: string]: unknown
  content: { type: 'text'; text: string }[]
  isError?: boolean
}

export type ErrorCode = 'not_found' | 'invalid_input' | 'cache_missing' | 'too_large'

export function limitOf(args: CommonArgs): number {
  const n = args.maxChars ?? DEFAULT_MAX_CHARS
  return Math.min(MAX_MAX_CHARS, Math.max(MIN_MAX_CHARS, n))
}

export function formatOf(args: CommonArgs): Format {
  return args.format === 'json' ? 'json' : 'markdown'
}

export function text(value: string, isError = false): ToolResult {
  return isError ? { content: [{ type: 'text', text: value }], isError: true } : { content: [{ type: 'text', text: value }] }
}

/** Liczba z odstępem co trzy cyfry: 4812 → "4 812". */
export function groupDigits(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

export function callString(next: NextCall): string {
  return `${next.tool}(${JSON.stringify(next.args)})`
}

/** Komórka tabeli Markdown: bez nowych wierszy i nieucieczonych `|`. */
export function cell(value: unknown): string {
  if (value === null || value === undefined || value === '') return ''
  return String(value).replace(/\r?\n\s*/g, ' ').replace(/\|/g, '\\|').trim()
}

export function code(value: string | null | undefined): string {
  if (value === null || value === undefined || value === '') return ''
  const v = cell(value)
  return v.includes('`') ? `\`\` ${v} \`\`` : `\`${v}\``
}

export function table(headers: string[], rows: unknown[][]): string {
  const head = `| ${headers.join(' | ')} |`
  const sep = `|${headers.map(() => '---').join('|')}|`
  return [head, sep, ...rows.map((r) => `| ${r.map((c) => (typeof c === 'string' ? c : cell(c))).join(' | ')} |`)].join('\n')
}

/** Pierwsze zdanie opisu (do list). */
export function firstSentence(value: string | null | undefined, max = 160): string {
  if (!value) return ''
  const flat = value.replace(/```[\s\S]*?```/g, ' ').replace(/\s+/g, ' ').trim()
  const match = /^(.+?[.!?])(\s|$)/.exec(flat)
  const s = match ? (match[1] ?? flat) : flat
  return s.length > max ? s.slice(0, max - 1).trimEnd() + '…' : s
}

/** Przycina tekst na granicy wiersza. */
export function cutAtLine(value: string, budget: number): string {
  if (value.length <= budget) return value
  const slice = value.slice(0, Math.max(0, budget))
  const nl = slice.lastIndexOf('\n')
  let out = nl >= budget * 0.5 ? slice.slice(0, nl) : slice
  // Niezamknięty blok kodu po przycięciu psuje resztę Markdownu.
  const fences = (out.match(/^```/gm) ?? []).length
  if (fences % 2 === 1) out += '\n```'
  return out
}

export interface Part {
  key: string
  markdown: string
  json?: unknown
  /** Pełny payload zastępuje json przy pobieraniu osobno pominiętej części. */
  fullJson?: unknown
}

export interface FitResult {
  included: Part[]
  omitted: string[]
  /** Klucz części, która weszła tylko częściowo (przycięta). */
  partial: string | null
  omittedChars: number
}

/**
 * Wybiera części w kolejności, dopóki mieszczą się w budżecie. Pierwsza część, która się nie mieści, gdy nic jeszcze nie
 * weszło, jest przycinana (żeby odpowiedź nigdy nie była pusta); kolejne trafiają do `omitted`.
 */
export function fitParts(parts: Part[], budget: number, measure: (p: Part) => number): FitResult {
  const included: Part[] = []
  const omitted: string[] = []
  let used = 0
  let partial: string | null = null
  let omittedChars = 0
  for (const part of parts) {
    const size = measure(part) + 2
    if (omitted.length === 0 && used + size <= budget) {
      included.push(part)
      used += size
      continue
    }
    if (included.length === 0 && omitted.length === 0) {
      const cut = cutAtLine(part.markdown, budget - used)
      included.push({ key: part.key, markdown: cut, json: part.json })
      partial = part.key
      omittedChars += part.markdown.length - cut.length
      used = budget
      continue
    }
    omitted.push(part.key)
    omittedChars += size
  }
  return { included, omitted, partial, omittedChars }
}

export function truncationFooter(omittedChars: number, next: NextCall | null, note?: string): string {
  const parts = [`Truncated (${groupDigits(Math.max(0, omittedChars))} more chars).`]
  if (note) parts.push(note)
  if (next) parts.push(`Next: ${callString(next)}`)
  return `\n\n---\n${parts.join(' ')}`
}

/** Tekst Markdown z limitem: przycięcie na granicy wiersza i stopka z następnym wywołaniem. */
export function limitMarkdown(value: string, maxChars: number, next: NextCall | null, note?: string): string {
  if (value.length <= maxChars) return value
  const reserve = 220 + (next ? callString(next).length : 0)
  const cut = cutAtLine(value, Math.max(200, maxChars - reserve))
  return cut + truncationFooter(value.length - cut.length, next, note)
}

export interface Truncated {
  omitted: string[]
  next: NextCall | null
  /** Części przekraczające nawet maksymalny obsługiwany limit; trzeba zawęzić zapytanie. */
  tooLarge?: string[]
}

export function jsonResult(kind: string, data: unknown, truncated: Truncated | null = null): ToolResult {
  return text(JSON.stringify({ ok: true, kind, data, truncated }, null, 1))
}

/**
 * Składa odpowiedź JSON z niezależnych części, mierząc pełną kopertę po każdej zmianie.
 * Pominięta część nie występuje nigdzie indziej w odpowiedzi, a Next prosi o nią z większym limitem.
 */
export function jsonPartsResult(
  kind: string,
  base: Record<string, unknown>,
  parts: Part[],
  maxChars: number,
  next: (omitted: string[], maxChars: number) => NextCall,
  apply: (data: Record<string, unknown>, part: Part) => Record<string, unknown> = (data, part) => ({ ...data, [part.key]: part.fullJson ?? part.json }),
): ToolResult {
  const size = (data: Record<string, unknown>, truncated: Truncated | null) => JSON.stringify({
    ok: true, kind, data, truncated,
  }, null, 1).length
  const order = new Map(parts.map((part, index) => [part.key, index]))
  if (size(base, null) > maxChars) {
    return errorResult('json', 'too_large', `The JSON metadata for ${kind} exceeds maxChars=${maxChars}. Narrow the request or raise maxChars.`)
  }

  let data = base
  const omitted: string[] = []
  const included: Part[] = []
  for (const part of parts) {
    const candidate = apply(data, part)
    if (size(candidate, null) <= maxChars) {
      data = candidate
      included.push(part)
    } else omitted.push(part.key)
  }
  if (!omitted.length) return jsonResult(kind, data)

  // Każda strona wskazuje tylko kolejną sekcję; lista wszystkich braków nie blokuje małych limitów.
  let continuation: Truncated | null = null
  while (omitted.length) {
    omitted.sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0))
    const current = omitted[0]!
    const continuationData = apply(base, parts.find(p => p.key === current)!)
    const tooLarge = size(continuationData, null) > MAX_MAX_CHARS
    const limit = tooLarge ? maxChars : MAX_MAX_CHARS
    continuation = { omitted, next: next([current], limit), ...(tooLarge ? { tooLarge: [current] } : {}) }
    if (size(data, continuation) <= maxChars) break
    // Usuń ostatnią zwróconą część, by zrobić miejsce na niewielką stopkę stronicowania.
    const last = included.pop()
    if (!last) break
    omitted.unshift(last.key)
    data = base
    for (const part of included) data = apply(data, part)
  }
  return jsonResult(kind, data, continuation)
}

/**
 * JSON z limitem: gdy dane listy się nie mieszczą, obcina tablicę `listKey` i zwraca `truncated`.
 * Dla pojedynczego elementu przekraczającego limit zwraca błąd `too_large` zamiast uszkodzonego JSON-a.
 */
export function jsonList<T>(
  kind: string,
  meta: Record<string, unknown>,
  listKey: string,
  items: T[],
  maxChars: number,
  next: (shown: number) => NextCall | null,
): ToolResult {
  const full = { ...meta, [listKey]: items }
  const whole = JSON.stringify({ ok: true, kind, data: full, truncated: null }, null, 1)
  if (whole.length <= maxChars) return text(whole)
  let lo = 0
  let hi = items.length
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2)
    const probe = JSON.stringify({ ok: true, kind, data: { ...meta, [listKey]: items.slice(0, mid) }, truncated: { omitted: [], next: next(mid) } }, null, 1)
    if (probe.length <= maxChars) lo = mid
    else hi = mid - 1
  }
  const shown = lo
  if (shown === 0) {
    if (items.length === 0) return text(JSON.stringify({ ok: false, error: { code: 'too_large', message: `The ${listKey} metadata exceeds maxChars=${maxChars}. Narrow the query or raise maxChars.`, suggestions: [] } }, null, 1), true)
    return text(JSON.stringify({
      ok: false,
      error: {
        code: 'too_large',
        message: `One ${listKey} item does not fit within maxChars=${maxChars}. Raise maxChars${['results', 'keys'].includes(listKey) ? ' or narrow the query' : ''}.`,
        suggestions: [],
      },
      truncated: { omitted: [`${listKey}[0..${items.length - 1}]`], next: null },
    }, null, 1), true)
  }
  return jsonResult(kind, { ...meta, [listKey]: items.slice(0, shown), total: items.length }, { omitted: [`${listKey}[${shown}..${items.length - 1}]`], next: next(shown) })
}

export function errorResult(format: Format, code: ErrorCode, message: string, suggestions: string[] = []): ToolResult {
  if (format === 'json') {
    return text(JSON.stringify({ ok: false, error: { code, message, suggestions } }, null, 1), true)
  }
  const tail = suggestions.length ? ` Did you mean: ${suggestions.join(', ')}?` : ''
  return text(`${message}${tail}`, true)
}

export function notFound(format: Format, what: string, suggestions: string[], hint?: string): ToolResult {
  const message = `Not found: ${what}.`
  if (format === 'json') return errorResult(format, 'not_found', hint ? `${message} ${hint}` : message, suggestions)
  const tail = suggestions.length ? ` Did you mean: ${suggestions.join(', ')}?` : ''
  return text(`${message}${tail}${hint ? ` ${hint}` : ''}`, true)
}

export function sourcesLine(sources: ({ ref: string } | string)[] | null | undefined): string {
  if (!sources || sources.length === 0) return ''
  return `Sources: ${sources.map((s) => (typeof s === 'string' ? s : s.ref)).join(', ')}`
}

export function list(values: (string | null | undefined)[] | null | undefined, empty = '—'): string {
  const v = (values ?? []).filter((x): x is string => Boolean(x))
  return v.length ? v.join(', ') : empty
}
