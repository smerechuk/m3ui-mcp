import type { ReviewNotes } from './types.ts'
// Tool responses: one Markdown text for the model, optional structured data (kept internal, see createServer), one way of paging.

/** Characters per page of a long answer (about 2 000 tokens). */
export const PAGE_CHARS = 8000

export interface NextCall {
  tool: string
  args: Record<string, unknown>
}

export interface ToolResult {
  [key: string]: unknown
  content: { type: 'text'; text: string }[]
  structuredContent?: Record<string, unknown>
  isError?: boolean
}

export type ErrorCode = 'not_found' | 'invalid_input' | 'cache_missing' | 'internal_error'

export function text(value: string, isError = false): ToolResult {
  return isError ? { content: [{ type: 'text', text: value }], isError: true } : { content: [{ type: 'text', text: value }] }
}

/** Markdown for the model plus the same answer as data (validated against the tool's outputSchema). */
export function withData(markdown: string, data: Record<string, unknown>): ToolResult {
  return { content: [{ type: 'text', text: markdown }], structuredContent: data }
}

/** Number with a space every three digits: 4812 → "4 812". */
export function groupDigits(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

export function callString(next: NextCall): string {
  return `${next.tool}(${JSON.stringify(next.args)})`
}

/** Markdown table cell: no newlines and no unescaped `|`. */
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

/** First sentence of a description (for lists). */
export function firstSentence(value: string | null | undefined, max = 160): string {
  if (!value) return ''
  const flat = value.replace(/```[\s\S]*?```/g, ' ').replace(/\s+/g, ' ').trim()
  const match = /^(.+?[.!?])(\s|$)/.exec(flat)
  const s = match ? (match[1] ?? flat) : flat
  return s.length > max ? s.slice(0, max - 1).trimEnd() + '…' : s
}

/** A named block of a card (a section); cards are assembled from parts in the order asked for. */
export interface Part {
  key: string
  markdown: string
}

/** Joins parts, skipping empty ones. */
/** Note on top of a guide written against an older library version: what its marks mean and what changed since. */
export function reviewNote(r: ReviewNotes | undefined, library: string): string | null {
  if (!r) return null
  const lines = [`> **Guide written for ${r.version}** (the API tables are ${library}'s).${r.unreviewed ? ` Lines starting with \`[${r.version}?]\` cite code that changed since and were not read again: check them against the API before relying on them.` : ''}`]
  if (r.changes.length) lines.push('>', '> Changed since, from the changelog (wins over the guide):', ...r.changes.map((c) => `> - ${c}`))
  return lines.join('\n')
}

export function joinParts(parts: Part[]): string {
  return parts.map((p) => p.markdown.trim()).filter(Boolean).join('\n\n')
}

export interface Page {
  text: string
  page: number
  pages: number
}

const FENCE = /^(`{3,}|~{3,})(.*)$/

/**
 * Splits a Markdown answer into pages of at most `size` characters and returns page `page` (1-based). A page ends
 * before a heading when one is near the limit, otherwise at a line break; a code block cut by the page break is
 * closed at the end of the page and reopened (same language) at the start of the next, so each page renders alone.
 */
export function paginate(markdown: string, page: number, size = PAGE_CHARS): Page {
  const pages = splitPages(markdown, size)
  const n = Math.min(Math.max(1, page), pages.length)
  return { text: pages[n - 1]!, page: n, pages: pages.length }
}

export function splitPages(markdown: string, size = PAGE_CHARS): string[] {
  if (markdown.length <= size) return [markdown]
  const lines = markdown.split('\n')
  const pages: string[] = []
  let current: string[] = []
  let length = 0
  let fence: string | null = null
  let lastHeading = -1
  let fenceAtHeading: string | null = null
  const flush = (upTo: number, openFence: string | null) => {
    const body = current.slice(0, upTo)
    const rest = current.slice(upTo)
    if (openFence) body.push(openFence.replace(/^(`{3,}|~{3,}).*$/, '$1'))
    pages.push(body.join('\n').trimEnd())
    current = openFence ? [openFence, ...rest] : rest
    length = current.reduce((sum, l) => sum + l.length + 1, 0)
    lastHeading = -1
  }
  for (const raw of lines) {
    // A single line longer than a page is cut into pieces
    const cut = Math.max(1, size - Math.min(200, Math.floor(size / 4)))
    const pieces = raw.length > cut ? raw.match(new RegExp(`.{1,${cut}}`, 'g')) ?? [raw] : [raw]
    for (const line of pieces) {
      if (length + line.length + 1 > size - 8 && current.length) {
        // Break before the last heading when it leaves at least half a page, else at this line
        if (lastHeading > 0 && current.slice(0, lastHeading).join('\n').length >= size / 2) flush(lastHeading, fenceAtHeading)
        else flush(current.length, fence)
      }
      if (!fence && /^#{1,6} /.test(line)) {
        lastHeading = current.length
        fenceAtHeading = null
      }
      const m = FENCE.exec(line.trim())
      if (m) fence = fence ? null : line.trim()
      current.push(line)
      length += line.length + 1
    }
  }
  if (current.length) pages.push(current.join('\n').trimEnd())
  return pages.filter((p, i) => p.trim() || i === 0)
}

/**
 * An error is text only: a client checks structuredContent against the tool's outputSchema even on errors, and the
 * message already says what went wrong (the code is kept for the tests and for logs).
 */
export function errorResult(code: ErrorCode, message: string, suggestions: string[] = []): ToolResult {
  const tail = suggestions.length ? ` Did you mean: ${suggestions.join(', ')}?` : ''
  return { ...text(`${message}${tail}`, true), _meta: { errorCode: code } }
}

export function notFound(what: string, suggestions: string[], hint?: string): ToolResult {
  const message = `Not found: ${what}.`
  // "Did you mean: vRipple? vRipple is a directive…": the hint already names them, so the question only repeats it
  const named = hint && suggestions.length && suggestions.every((s) => hint.includes(s))
  const tail = suggestions.length && !named ? ` Did you mean: ${suggestions.join(', ')}?` : ''
  return { ...text(`${message}${tail}${hint ? ` ${hint}` : ''}`, true), _meta: { errorCode: 'not_found' } }
}

export function sourcesLine(sources: ({ ref: string } | string)[] | null | undefined): string {
  if (!sources || sources.length === 0) return ''
  return `Sources: ${sources.map((s) => (typeof s === 'string' ? s : s.ref)).join(', ')}`
}

export function list(values: (string | null | undefined)[] | null | undefined, empty = '—'): string {
  const v = (values ?? []).filter((x): x is string => Boolean(x))
  return v.length ? v.join(', ') : empty
}
