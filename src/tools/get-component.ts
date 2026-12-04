import { z } from 'zod'
import type { Part } from '../format.ts'
import {
  code,
  commonShape,
  fitMarkdown,
  fitParts,
  formatOf,
  jsonPartsResult,
  MAX_MAX_CHARS,
  limitOf,
  notFound,
  sourcesLine,
  table,
  text,
  truncationFooter,
} from '../format.ts'
import { aliasUnion } from '../template.ts'
import { MAIN_ENTRY, defineTool, findComponent, findValue, sectionBody, sectionTitle, suggestComponents } from '../tool.ts'
import type { ComponentRecord } from '../types.ts'

export const COMPONENT_SECTIONS = [
  'api',
  'summary',
  'usage',
  'anatomy',
  'behavior',
  'styling',
  'a11y',
  'ssr',
  'examples',
  'pitfalls',
  'demo',
] as const
/** Sub-sections of `api` (for splitting the largest cards). */
export const API_PARTS = ['props', 'events', 'slots', 'exposed', 'types'] as const

const SECTION_ENUM = [...COMPONENT_SECTIONS, ...API_PARTS] as const
type SectionKey = (typeof SECTION_ENUM)[number]

export function componentHeader(c: ComponentRecord): string {
  const bits = [code(c.entry), c.category]
  if (c.m3) bits.push(`M3: ${c.m3.component}${c.m3.expressive ? ' (expressive)' : ''}`)
  else bits.push('M3: none')
  if (c.ssr) bits.push(`SSR: ${c.ssr}`)
  if (c.nuxt?.autoImport && c.nuxt.name) bits.push(`Nuxt auto-import: <${c.nuxt.name}>`)
  const lines = [`# ${c.name}`, bits.join(' · '), '', c.description]
  const extra: string[] = []
  if (c.peerDependencies?.length) extra.push(`Peer deps: ${c.peerDependencies.join(', ')}`)
  if (c.related?.length) extra.push(`Related: ${c.related.join(', ')}`)
  if (c.since) extra.push(`Since: ${c.since}`)
  if (extra.length) lines.push('', extra.join(' · '))
  if (!c.curated) lines.push('', '_No curated card yet: only the generated API (from api.json) is available._')
  return lines.join('\n')
}

/** A prop type, with the values of a named string-union alias spelled out (`TextVariant` alone tells nothing). */
function typeCell(type: string, lookup?: (name: string) => string | undefined): string {
  const values = lookup ? aliasUnion(type, lookup) : null
  if (!values) return code(type)
  const shown = values.slice(0, 16).map((v) => `'${v}'`).join(' | ')
  return `${code(type)}: ${code(values.length > 16 ? `${shown} | …` : shown)}`
}

function propsTable(c: ComponentRecord, lookup?: (name: string) => string | undefined): string {
  const models = new Set(c.api.models ?? [])
  const rows = c.api.props.map((p) => [
    `${code(p.name)}${p.model || models.has(p.name) ? ' (v-model)' : ''}${p.required ? ' (required)' : ''}`,
    typeCell(p.type, lookup),
    code(p.default),
    p.description,
  ])
  return `### Props\n\n${table(['Prop', 'Type', 'Default', 'Description'], rows)}`
}

/** `lookup` returns the source declaring a named type (component types first, then the library's), for typeCell. */
export function apiParts(c: ComponentRecord, lookup?: (name: string) => string | undefined): Part[] {
  const parts: Part[] = []
  if (c.api.props.length) {
    // JSON gets the same expansion as the table: `values` for a prop typed with a string-union alias.
    const json = c.api.props.map((p) => {
      const values = lookup ? aliasUnion(p.type, lookup) : null
      return values ? { ...p, values } : p
    })
    parts.push({ key: 'props', markdown: propsTable(c, lookup), json })
  }
  if (c.api.events.length) {
    parts.push({
      key: 'events',
      markdown: `### Events\n\n${table(
        ['Event', 'Payload', 'Description'],
        c.api.events.map((e) => [code(e.name), code(e.args), e.description]),
      )}`,
      json: c.api.events,
    })
  }
  if (c.api.slots.length) {
    parts.push({
      key: 'slots',
      markdown: `### Slots\n\n${table(
        ['Slot', 'Bindings', 'Description'],
        c.api.slots.map((s) => [code(s.name), code(s.bindings), s.description]),
      )}`,
      json: c.api.slots,
    })
  }
  if (c.api.exposed.length) {
    parts.push({
      key: 'exposed',
      markdown: `### Exposed\n\n${table(
        ['Exposed', 'Type', 'Description'],
        c.api.exposed.map((e) => [code(e.name), code(e.type), e.description]),
      )}`,
      json: c.api.exposed,
    })
  }
  if (c.api.types?.length) {
    parts.push({
      key: 'types',
      markdown: `### Types\n\n\`\`\`ts\n${c.api.types.map((t) => t.source).join('\n\n')}\n\`\`\``,
      json: c.api.types,
    })
  }
  if (parts.length === 0) parts.push({ key: 'props', markdown: '### Props\n\nNo props, events, slots or exposed members.', json: [] })
  return parts
}

function examplesMarkdown(c: ComponentRecord): string | null {
  const md = c.sections?.examples
  if (md) return sectionBody(md)
  if (c.examples?.length) {
    return c.examples
      .map((e) => `### ${e.title}\n\n\`\`\`${e.lang}\n${e.nuxt && !e.code.startsWith('<!-- nuxt -->') ? '<!-- nuxt -->\n' : ''}${e.code.trimEnd()}\n\`\`\``)
      .join('\n\n')
  }
  return null
}

export function demoMarkdown(c: ComponentRecord): string | null {
  const lines: string[] = []
  const curated = c.sections?.demo
  if (curated) lines.push(sectionBody(curated))
  const d = c.demo
  if (d) {
    const links = [d.site && `[m3ui.dev](${d.site})`, d.github && `[GitHub @SHA](${d.github})`, d.llmsMd && `[.md](${d.llmsMd})`].filter(Boolean)
    if (links.length || d.page) {
      lines.push(`- Demo page${d.host ? ` (hosted on ${d.host})` : ''}: ${links.join(' · ')}${d.page ? ` — local: get_demo_source({"component":"${c.name}"})` : ''}`)
    }
    // Cards that already list the example apps in their Demo section would show the line twice
    if (d.usedByExamples?.length && !curated?.includes('Used by example apps')) lines.push(`- Used by example apps: ${d.usedByExamples.join(', ')} (get_example)`)
  }
  return lines.length ? lines.join('\n') : null
}

function curatedParts(c: ComponentRecord, keys: readonly string[]): Part[] {
  const parts: Part[] = []
  for (const key of keys) {
    let body: string | null = null
    if (key === 'examples') body = examplesMarkdown(c)
    else if (key === 'demo') body = demoMarkdown(c)
    else body = c.sections?.[key] ? sectionBody(c.sections[key] as string) : null
    if (!body) continue
    const json = key === 'examples' ? { markdown: c.sections?.examples ?? null, blocks: c.examples ?? [] } : key === 'demo' ? { markdown: c.sections?.demo ?? null, links: c.demo } : body
    parts.push({ key, markdown: `## ${sectionTitle(key)}\n\n${body}`, json })
  }
  return parts
}

// Default (no `sections`): the API an agent needs to write code (props, events, slots), the summary, then the pitfalls,
// before usage and the rest. In card order the pitfalls came last and were cut by the default maxChars in all but 5 of
// 240 cards; this order keeps them in about 200. Exposed and types (also in get_type) come after.
const DEFAULT_ORDER: readonly string[] = [
  'props',
  'events',
  'slots',
  'summary',
  'pitfalls',
  'usage',
  'exposed',
  'types',
  ...COMPONENT_SECTIONS.filter((s) => !['api', 'summary', 'usage', 'pitfalls'].includes(s)),
]

function expandSections(requested: SectionKey[] | undefined): string[] {
  if (!requested || requested.length === 0) return [...DEFAULT_ORDER]
  const out: string[] = []
  for (const s of requested) {
    if (s === 'api') out.push(...API_PARTS)
    else out.push(s)
  }
  // Canonical order (api first), no duplicates.
  const order = [...API_PARTS, ...COMPONENT_SECTIONS.filter((s) => s !== 'api')] as string[]
  return order.filter((k) => out.includes(k))
}

export default defineTool({
  name: 'get_component',
  title: 'Get M3UI component card',
  description:
    'Full card of one M3UI component (e.g. MButton, MTextField, MDataTable): generated API from api.json (props with types/defaults, v-model, events, slots, exposed, types) plus the curated guide (usage, variants, behavior, styling, accessibility, SSR/Nuxt, examples, pitfalls, demo links). Use after `search` when you know the component name. Large cards are cut at maxChars with a ready `Next:` call; request only what you need with `sections` (api parts: props, events, slots, exposed, types).',
  shape: {
    name: z.string().min(1).describe('Component name, e.g. "MButton" (also accepts "m-button", "<MButton>", "button").'),
    sections: z
      .array(z.enum(SECTION_ENUM))
      .optional()
      .describe('Sections to return, in card order. Default: all, ordered props, events, slots, summary, pitfalls, usage, exposed, types, then the rest of the card. "api" = props+events+slots+exposed+types.'),
    ...commonShape,
  },
  handler(args, { store, engine }) {
    const format = formatOf(args)
    const max = limitOf(args)
    const c = findComponent(store, args.name)
    if (!c) {
      // v-ripple, useToast: a directive or composable asked for as a component; point to its own tool
      const v = findValue(store, args.name)
      if (v) return notFound(format, args.name, [v.name], `${v.name} is a ${v.kind}, not a component: ${v.kind === 'directive' ? 'get_directive' : 'get_composable'}(${JSON.stringify({ name: v.name })}).`)
      return notFound(format, args.name, suggestComponents(store, args.name, { store, engine }), 'Use search({"query":"…","kind":"component"}).')
    }

    const keys = expandSections(args.sections)
    const apiKeys = keys.filter((k) => (API_PARTS as readonly string[]).includes(k))
    const parts: Part[] = []
    const api = apiParts(c, (n) => c.api.types?.find((t) => t.name === n)?.source ?? store.typeMap().get(n)?.source).filter((p) => apiKeys.includes(p.key))
    if (api.length > 0) { const f = api[0]!; api[0] = { ...f, markdown: `## API\n\n${f.markdown}` } }
    parts.push(...api)
    parts.push(...curatedParts(c, keys.filter((k) => !apiKeys.includes(k))))
    // Follow the order of `keys` (the default puts pitfalls before exposed/types); an API part that no longer
    // follows another API part gets its own "## API: …" heading.
    parts.sort((a, b) => keys.indexOf(a.key) - keys.indexOf(b.key))
    const isApi = (p: Part | undefined) => !!p && (API_PARTS as readonly string[]).includes(p.key)
    for (let i = 1; i < parts.length; i++) {
      if (isApi(parts[i]) && !isApi(parts[i - 1])) parts[i] = { ...parts[i]!, markdown: parts[i]!.markdown.replace(/^### /, '## API: ') }
    }

    const header = componentHeader(c)
    const sources = sourcesLine(c.sources)

    if (format === 'json') {
      const base = {
        name: c.name,
        entry: c.entry,
        category: c.category,
        categorySource: c.categorySource ?? null,
        description: c.description,
        m3: c.m3,
        since: c.since,
        ssr: c.ssr,
        peerDependencies: c.peerDependencies,
        nuxt: c.nuxt,
        related: c.related,
        keywords: c.keywords,
        curated: c.curated,
        verified: c.verified,
        sources: c.sources,
      }
      const data: Record<string, unknown> = { ...base }
      return jsonPartsResult('component', data, parts, max, omitted => ({
        tool: 'get_component',
        args: { name: c.name, sections: omitted, format: 'json', maxChars: MAX_MAX_CHARS },
      }), (data, part) => {
        if ((API_PARTS as readonly string[]).includes(part.key)) {
          const api = { ...data.api as Record<string, unknown>, [part.key]: part.json, models: c.api.models }
          return { ...data, api }
        }
        if (part.key === 'examples' || part.key === 'demo') return { ...data, [part.key]: part.json }
        return { ...data, sections: { ...data.sections as Record<string, unknown>, [part.key]: part.json } }
      }, ['sources', 'keywords', 'verified', 'related'])
    }

    const build = (budget: number) => {
      const fit = fitParts(parts, budget, (p) => p.markdown.length, { skip: !args.sections?.length })
      let out = [header, ...fit.included.map((p) => p.markdown)].join('\n\n')
      if (sources && fit.omitted.length === 0 && !fit.partial) out += `\n\n${sources}`
      if (fit.partial || fit.omitted.length) {
        const nextSections = fit.omitted.length ? fit.omitted : [fit.partial as string]
        const next = { tool: 'get_component', args: { name: c.name, sections: nextSections } as Record<string, unknown> }
        let note: string | undefined
        if (fit.partial) {
          const whole = parts.find((p) => p.key === fit.partial)
          // The whole section, the header and the sources line (printed once nothing is cut), plus the footer
          const need = Math.min(30000, (whole?.markdown.length ?? 0) + header.length + sources.length + 600)
          note = `Section "${fit.partial}" was cut; for all of it call get_component(${JSON.stringify({ name: c.name, sections: [fit.partial], maxChars: need })}).`
        }
        out += truncationFooter(fit.omittedChars, fit.omitted.length ? next : null, note)
      }
      return out
    }
    // The sources line is printed only when nothing is cut, so the first budget leaves it out: subtracting it left
    // a small limit with an empty page. When everything fits but the sources push past the limit, fitMarkdown shrinks.
    return text(fitMarkdown(build, max, max - header.length - 260))
  },
})

