import { z } from 'zod'
import type { Part } from '../format.ts'
import { code, joinParts, notFound, reviewNote, sourcesLine, table, withData } from '../format.ts'
import { DYNAMIC_SLOTS } from '../dynamic-slots.ts'
import { aliasUnion } from '../template.ts'
import { defineTool, findComponent, findValue, sectionBody, sectionTitle, suggestComponents } from '../tool.ts'
import type { ComponentRecord } from '../types.ts'
import { importNote } from './get-type.ts'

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
    p.named ? `${code(p.type)}: ${code(p.named.map((v) => `'${v}'`).join(' | '))} or any other string` : typeCell(p.type, lookup),
    code(p.default),
    p.description,
  ])
  return `### Props\n\n${table(['Prop', 'Type', 'Default', 'Description'], rows)}`
}

/** `lookup` returns the source declaring a named type (component types first, then the library's), for typeCell. */
/** Props as data, with the same expansion as the table: `values` for a prop typed with a string-union alias. */
export function propsData(c: ComponentRecord, lookup?: (name: string) => string | undefined) {
  return c.api.props.map((p) => {
    const values = lookup ? aliasUnion(p.type, lookup) : null
    return values ? { ...p, values } : p
  })
}

export function apiParts(c: ComponentRecord, lookup?: (name: string) => string | undefined): Part[] {
  const parts: Part[] = []
  if (c.api.props.length) parts.push({ key: 'props', markdown: propsTable(c, lookup) })
  // Native DOM listeners (@click on MButton) are not component events: say where they land so they are no mystery
  const target = c.api.attrsTarget
  const where = target?.startsWith('<') ? `root \`${target}\` element` : `root component \`${target}\``
  const native = target ? `Native DOM events not listed here (\`@click\`, \`@keydown\`, …) fall through to the ${where} and work as usual.` : null
  if (c.api.events.length || native) {
    const rows = c.api.events.length
      ? table(['Event', 'Payload', 'Description'], c.api.events.map((e) => [code(e.name), code(e.args), e.description]))
      : 'No component events.'
    parts.push({ key: 'events', markdown: `### Events\n\n${rows}${native ? `\n\n${native}` : ''}` })
  }
  // Slots named at run time (`#cell-status` on MDataTable) are missing from api.json: list them with the declared ones
  const slots = [...c.api.slots, ...(DYNAMIC_SLOTS[c.name] ?? []).filter((d) => !c.api.slots.some((s) => s.name === d.name))]
  if (slots.length) {
    parts.push({
      key: 'slots',
      markdown: `### Slots\n\n${table(
        ['Slot', 'Bindings', 'Description'],
        slots.map((s) => [code(s.name), code(s.bindings), s.description]),
      )}`,
    })
  }
  if (c.api.exposed.length) {
    parts.push({
      key: 'exposed',
      markdown: `### Exposed\n\n${table(
        ['Exposed', 'Type', 'Description'],
        c.api.exposed.map((e) => [code(e.name), code(e.type), e.description]),
      )}`,
    })
  }
  if (c.api.types?.length) {
    parts.push({
      key: 'types',
      markdown: `### Types\n\n${c.api.types.filter((t) => t.import !== undefined).map((t) => `- ${code(t.name)}: ${importNote(t.name, t.import)}\n`).join('')}\n\`\`\`ts\n${c.api.types.map((t) => t.source).join('\n\n')}\n\`\`\``,
    })
  }
  if (parts.length === 0) parts.push({ key: 'props', markdown: '### Props\n\nNo props, events, slots or exposed members.' })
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
      lines.push(`- Demo page${d.host ? ` (hosted on ${d.host})` : ''}: ${links.join(' · ')}${d.page ? ` — local: get_api({"name":"${c.name}","sections":["demo-source"]})` : ''}`)
    }
    // Cards that already list the example apps in their Demo section would show the line twice
    if (d.usedByExamples?.length && !curated?.includes('Used by example apps')) lines.push(`- Used by example apps: ${d.usedByExamples.join(', ')} (get_example)`)
  }
  return lines.length ? lines.join('\n') : null
}

function curatedParts(c: ComponentRecord, keys: readonly string[]): Part[] {
  const parts: Part[] = []
  for (const key of keys) {
    let body: string | null
    if (key === 'examples') body = examplesMarkdown(c)
    else if (key === 'demo') body = demoMarkdown(c)
    else body = c.sections?.[key] ? sectionBody(c.sections[key] as string) : null
    if (!body) continue
    parts.push({ key, markdown: `## ${sectionTitle(key)}\n\n${body}` })
  }
  return parts
}

// Default (no `sections`): the API an agent needs to write code (props, events, slots), the summary, then the pitfalls,
// before usage and the rest, so the first page of a long card holds them (in card order the pitfalls came last). Exposed
// and types (also in the type card) come after.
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
    'Full card of one M3UI component: generated API from api.json plus the curated guide.',
  shape: {
    name: z.string().min(1).describe('Component name, e.g. "MButton" (also accepts "m-button", "<MButton>", "button").'),
    sections: z
      .array(z.enum(SECTION_ENUM))
      .optional()
      .describe('Sections to return, in card order. Default: all, ordered props, events, slots, summary, pitfalls, usage, exposed, types, then the rest of the card. "api" = props+events+slots+exposed+types.'),
  },
  handler(args, { store, engine }) {
    const c = findComponent(store, args.name)
    if (!c) {
      // v-ripple, useToast: a directive or composable asked for as a component; point to its own tool
      const v = findValue(store, args.name)
      if (v) return notFound(args.name, [v.name], `${v.name} is a ${v.kind}, not a component: get_api(${JSON.stringify({ name: v.name })}).`)
      return notFound(args.name, suggestComponents(store, args.name, { store, engine }), 'Use search({"query":"…","kind":"component"}).')
    }

    const keys = expandSections(args.sections)
    const apiKeys = keys.filter((k) => (API_PARTS as readonly string[]).includes(k))
    const parts: Part[] = []
    const lookup = (n: string) => c.api.types?.find((t) => t.name === n)?.source ?? store.typeMap().get(n)?.source
    const api = apiParts(c, lookup).filter((p) => apiKeys.includes(p.key))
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

    const note = keys.some((k) => !(API_PARTS as readonly string[]).includes(k) && !['examples', 'demo'].includes(k)) ? reviewNote(c.review, store.manifest()?.packages['@m3ui-vue/m3ui-vue'] ?? 'the current version') : null
    const markdown = [header, note, joinParts(parts), sources].filter(Boolean).join('\n\n')
    return withData(markdown, {
      kind: 'component',
      name: c.name,
      entry: c.entry,
      category: c.category,
      m3: c.m3 ?? null,
      ssr: c.ssr ?? null,
      nuxt: c.nuxt ?? null,
      peerDependencies: c.peerDependencies ?? [],
      api: { props: propsData(c, lookup), models: c.api.models ?? [], events: c.api.events, slots: [...c.api.slots, ...(DYNAMIC_SLOTS[c.name] ?? []).filter((d) => !c.api.slots.some((s) => s.name === d.name)).map(({ name, bindings, description }) => ({ name, bindings, description }))], exposed: c.api.exposed ?? [], attrsTarget: c.api.attrsTarget ?? null },
      sections: parts.map((p) => p.key),
    })
  },
})

