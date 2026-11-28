// list_recipes i get_recipe (wspólny plik pomocniczy; narzędzia eksportowane osobno).
import { z } from 'zod'
import type { Part } from '../format.ts'
import { commonShape, fitParts, formatOf, jsonList, jsonResult, limitMarkdown, limitOf, list, notFound, sourcesLine, text, truncationFooter } from '../format.ts'
import { closest } from '../text.ts'
import type { Context } from '../tool.ts'
import { defineTool, findById, sectionBody, sectionTitle } from '../tool.ts'
import type { RecipeRecord } from '../types.ts'

const RECIPE_SECTIONS = ['when', 'components', 'guideline', 'code', 'phone', 'wide', 'pitfalls'] as const

function findRecipe(ctx: Context, id: string): RecipeRecord | undefined {
  const items = ctx.store.recipes()
  const direct = findById(items, id, (r) => r.id, (r) => [r.title, r.titlePl])
  if (direct) return direct
  const hit = ctx.engine.search(id, { kind: 'recipe', limit: 1 })[0]
  return hit ? items.find((r) => r.id === hit.name) : undefined
}

export const listRecipes = defineTool({
  name: 'list_recipes',
  title: 'List screen recipes',
  description:
    'Screen patterns built with M3UI (form with validation, destructive confirmation dialog, snackbar with undo, list with search and empty state, data table, adaptive list-detail and navigation, bottom sheet, FAB menu, loading states, settings, theme/palette switcher, Polish locale, phone scanning screen, wizard, filter chips, dashboard stat card…). Filter by `device`.',
  shape: {
    device: z.enum(['phone', 'tablet', 'desktop']).optional(),
    ...commonShape,
  },
  handler(args, { store }) {
    const format = formatOf(args)
    const items = store.recipes().filter((r) => !args.device || r.devices.includes(args.device))
    if (format === 'json') {
      const rows = items.map((r) => ({ id: r.id, title: r.title, titlePl: r.titlePl ?? null, devices: r.devices, components: r.components, packio: r.packio }))
      return jsonList('recipe-list', { device: args.device ?? null }, 'items', rows, limitOf(args), () => null)
    }
    if (!items.length) return text('No recipes.')
    const lines = [`# Recipes (${items.length})`, '']
    for (const r of items) lines.push(`- **${r.id}** — ${r.title}${r.titlePl ? ` / ${r.titlePl}` : ''} [${r.devices.join(', ')}]: ${list(r.components)}`)
    lines.push('', 'Next: get_recipe({"id":"<id>"})')
    return text(limitMarkdown(lines.join('\n'), limitOf(args), null))
  },
})

export const getRecipe = defineTool({
  name: 'get_recipe',
  title: 'Get a screen recipe',
  description:
    'One screen recipe: when to use it, which M3UI components and composables, the Material 3 guideline behind it, complete code (Vue SFC), phone and wide-window variants and pitfalls. `id` from list_recipes, or a description ("potwierdzenie usunięcia").',
  shape: {
    id: z.string().min(1),
    sections: z.array(z.enum(RECIPE_SECTIONS)).optional(),
    ...commonShape,
  },
  handler(args, ctx) {
    const format = formatOf(args)
    const max = limitOf(args)
    const r = findRecipe(ctx, args.id)
    if (!r) return notFound(format, args.id, closest(args.id, ctx.store.recipes().map((x) => x.id), 3), 'Use list_recipes.')
    const keys = args.sections?.length ? RECIPE_SECTIONS.filter((k) => args.sections?.includes(k)) : [...RECIPE_SECTIONS]
    const parts: Part[] = []
    for (const key of keys) {
      let md = r.sections?.[key] ? sectionBody(r.sections[key] as string) : null
      if (!md && key === 'code' && r.examples?.length) md = r.examples.map((e) => `### ${e.title}\n\n\`\`\`${e.lang}\n${e.code.trimEnd()}\n\`\`\``).join('\n\n')
      if (md) parts.push({ key, markdown: `## ${sectionTitle(key)}\n\n${md}`, json: md })
    }
    if (format === 'json') {
      const base = { id: r.id, title: r.title, titlePl: r.titlePl ?? null, devices: r.devices, components: r.components, composables: r.composables, guidelines: r.guidelines, packio: r.packio, keywords: r.keywords, sources: r.sources }
      const fit = fitParts(parts, max - JSON.stringify(base).length - 200, (p) => JSON.stringify(p.json).length)
      const sections: Record<string, unknown> = {}
      for (const p of fit.included) sections[p.key] = p.json
      const omitted = fit.partial ? [fit.partial, ...fit.omitted] : fit.omitted
      return jsonResult('recipe', { ...base, sections, examples: keys.includes('code') ? r.examples ?? [] : undefined }, omitted.length ? { omitted, next: { tool: 'get_recipe', args: { id: r.id, sections: omitted, format: 'json' } } } : null)
    }
    const head = [
      `# ${r.title}${r.titlePl ? ` (${r.titlePl})` : ''}`,
      `id: \`${r.id}\` · devices: ${r.devices.join(', ')} · components: ${list(r.components)}${r.composables?.length ? ` · composables: ${r.composables.join(', ')}` : ''}${r.guidelines?.length ? ` · guidelines: ${r.guidelines.join(', ')}` : ''}`,
    ].join('\n')
    const sources = sourcesLine(r.sources)
    const fit = fitParts(parts, max - head.length - sources.length - 260, (p) => p.markdown.length)
    let out = [head, ...fit.included.map((p) => p.markdown)].join('\n\n')
    if (sources && !fit.omitted.length && !fit.partial) out += `\n\n${sources}`
    if (fit.omitted.length || fit.partial) {
      out += truncationFooter(fit.omittedChars, fit.omitted.length ? { tool: 'get_recipe', args: { id: r.id, sections: fit.omitted } } : null, fit.partial ? `Section "${fit.partial}" was cut; raise maxChars.` : undefined)
    }
    return text(out)
  },
})
