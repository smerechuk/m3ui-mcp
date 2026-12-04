import { z } from 'zod'
import type { Part } from '../format.ts'
import { code, commonShape, fitMarkdown, fitParts, formatOf, jsonPartsResult, MAX_MAX_CHARS, limitOf, notFound, sourcesLine, table, text, truncationFooter } from '../format.ts'
import { closest } from '../text.ts'
import type { Context } from '../tool.ts'
import { defineTool, findById, sectionBody, sectionTitle } from '../tool.ts'
import type { GuidelineRecord } from '../types.ts'

const GUIDELINE_SECTIONS = ['reference', 'summary', 'principles', 'details', 'm3ui', 'guide', 'pitfalls', 'tokens'] as const
// Default order (no `sections`): the short "In M3UI" and pitfalls come before the long "Principles in detail", which
// used to fill the default maxChars so that neither was shown in any of the 18 guidelines.
const GUIDELINE_DEFAULT_ORDER: readonly string[] = ['reference', 'summary', 'principles', 'm3ui', 'pitfalls', 'guide', 'tokens', 'details']

export function findGuideline(ctx: Context, topic: string): GuidelineRecord | undefined {
  const items = ctx.store.guidelines()
  const direct = findById(items, topic, (g) => g.id, (g) => [g.title, g.titlePl])
  if (direct) return direct
  for (const kind of ['guideline', 'spec'] as const) {
    const hit = ctx.engine.search(topic, { kind, limit: 1 })[0]
    const found = hit ? items.find((g) => g.id === hit.name) : undefined
    if (found) return found
  }
  return undefined
}

function guidelineParts(g: GuidelineRecord, pl: boolean): Part[] {
  const parts: Part[] = []
  if (g.kind === 'spec' || g.group === 'material-web') {
    const bits = [
      g.mdElements?.length ? `Elements: ${g.mdElements.map((e) => code(e)).join(', ')}` : '',
      g.mdStatus ? `Status: ${g.mdStatus}` : '',
      g.m3ui?.length ? `M3UI counterparts: ${g.m3ui.join(', ')}` : '',
    ].filter(Boolean)
    const note = 'Material Web reference (Google implementation of M3): a source of M3 facts, NOT the M3UI API. Use get_component for M3UI props.'
    parts.push({ key: 'reference', markdown: [`> ${note}`, ...bits.map((b) => `- ${b}`)].join('\n'), json: { note, mdElements: g.mdElements ?? [], mdStatus: g.mdStatus ?? null, m3ui: g.m3ui ?? [] } })
  }
  const summary = (pl ? g.summaryPl : null) ?? g.summary ?? (g.sections?.summary ? sectionBody(g.sections.summary) : null)
  if (summary) parts.push({ key: 'summary', markdown: summary, json: { summary: g.summary, summaryPl: g.summaryPl ?? null } })
  if (g.principles?.length) {
    const blocks = g.principles.map((p) => {
      const lines = [`### ${p.id}`, '', (pl && p.statementPl) || p.statement]
      if (!pl && p.statementPl) lines.push(`PL: ${p.statementPl}`)
      for (const m of p.mechanisms ?? []) lines.push(`- M3UI: ${m.kind} ${code(m.ref)}${m.note ? ` — ${m.note}` : ''}`)
      if (p.gap) lines.push(`- Not covered by M3UI: ${p.gap}`)
      lines.push(`- Source: ${p.url}`)
      return lines.join('\n')
    })
    parts.push({ key: 'principles', markdown: `## Principles\n\n${blocks.join('\n\n')}`, json: g.principles })
  }
  const sec = (key: string, title?: string) => {
    const md = g.sections?.[key]
    if (md) parts.push({ key: key === 'principles' ? 'details' : key, markdown: `## ${title ?? sectionTitle(key)}\n\n${sectionBody(md)}`, json: md })
  }
  sec('principles', 'Principles in detail')
  sec('m3ui')
  sec('guide')
  sec('pitfalls')
  if (g.tokens?.length) {
    parts.push({
      key: 'tokens',
      markdown: `## Tokens\n\n${table(['Token', 'Group', 'Use'], g.tokens.map((t) => [code(t.token), t.group, (pl && t.usePl) || t.use]))}`,
      json: g.tokens,
    })
  }
  return parts
}

function renderGuideline(g: GuidelineRecord, opts: { pl: boolean; max: number; json: boolean; sections?: readonly string[] | undefined }) {
  const all = guidelineParts(g, opts.pl)
  const parts = opts.sections?.length
    ? all.filter((p) => opts.sections?.includes(p.key))
    : [...all].sort((a, b) => GUIDELINE_DEFAULT_ORDER.indexOf(a.key) - GUIDELINE_DEFAULT_ORDER.indexOf(b.key))
  if (opts.json) {
    const base = { id: g.id, group: g.group, title: g.title, titlePl: g.titlePl ?? null, keywords: g.keywords, sources: g.sources, verified: g.verified ?? null }
    return jsonPartsResult('guideline', base, parts, opts.max, omitted => ({
      tool: 'get_guideline',
      args: { topic: g.id, sections: omitted, format: 'json', ...(opts.pl ? { lang: 'pl' } : {}), maxChars: MAX_MAX_CHARS },
    }), undefined, ['sources', 'keywords', 'verified'])
  }
  const head = [`# ${opts.pl && g.titlePl ? g.titlePl : g.title}${g.titlePl && !opts.pl ? ` (${g.titlePl})` : ''}`, `${g.group} · id: ${code(g.id)}`].join('\n')
  const sources = sourcesLine(g.sources)
  const build = (budget: number) => {
    const fit = fitParts(parts, budget, (p) => p.markdown.length, { skip: !opts.sections?.length })
    let out = [head, ...fit.included.map((p) => p.markdown)].join('\n\n')
    if (sources && !fit.omitted.length && !fit.partial) out += `\n\n${sources}`
    if (fit.omitted.length || fit.partial) {
      out += truncationFooter(fit.omittedChars, fit.omitted.length ? { tool: 'get_guideline', args: { topic: g.id, sections: fit.omitted, ...(opts.pl ? { lang: 'pl' } : {}) } } : null, fit.partial ? `Section "${fit.partial}" was cut; raise maxChars.` : undefined)
    }
    return out
  }
  // The sources line is printed only when nothing is cut, so the first budget leaves it out: subtracting it left
  // a small limit with an empty page. When everything fits but the sources push past the limit, fitMarkdown shrinks.
  return text(fitMarkdown(build, opts.max, opts.max - head.length - 260))
}

export default defineTool({
  name: 'get_guideline',
  title: 'Get a Material 3 / Expressive guideline',
  description:
    'A Material 3 or M3 Expressive guideline, or a Material Web reference card (kind "spec": md-* elements, their tokens and behavior as M3 facts, not M3UI API) (color, dynamic color, typography, shape, elevation, motion/springs, icons, adaptive layout, interaction states, accessibility, dark mode and contrast, i18n, expressive principles, emphasis, shape morph, when not to be expressive): each principle in short, the M3UI mechanism that implements it (token, prop, component, composable) or the gap, and the source link on m3.material.io. Topic can be an id ("color") or words in Polish/English ("kolory", "ruch sprężynowy").',
  shape: {
    topic: z.string().min(1).describe('Guideline id (see list_guidelines) or a description.'),
    lang: z.enum(['en', 'pl']).optional().describe('Prefer Polish statements where available ("pl").'),
    sections: z.array(z.enum(GUIDELINE_SECTIONS)).optional(),
    ...commonShape,
  },
  handler(args, ctx) {
    const format = formatOf(args)
    const g = findGuideline(ctx, args.topic)
    if (!g) return notFound(format, args.topic, closest(args.topic, ctx.store.guidelines().map((x) => x.id), 3), 'Use list_guidelines.')
    return renderGuideline(g, { pl: args.lang === 'pl', max: limitOf(args), json: format === 'json', sections: args.sections })
  },
})
