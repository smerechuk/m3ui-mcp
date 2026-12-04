// list_recipes and get_recipe (shared helper file; tools exported separately).
import { z } from 'zod'
import type { Part } from '../format.ts'
import { commonShape, fitMarkdown, fitParts, formatOf, jsonList, jsonPartsResult, MAX_MAX_CHARS, limitMarkdown, limitOf, list, notFound, sourcesLine, text, truncationFooter } from '../format.ts'
import { closest } from '../text.ts'
import type { Context } from '../tool.ts'
import { defineTool, findById, sectionBody, sectionTitle } from '../tool.ts'
import type { RecipeRecord } from '../types.ts'

const RECIPE_SECTIONS = ['when', 'components', 'guideline', 'code', 'phone', 'wide', 'pitfalls'] as const
// Default order (no `sections`): the code and its pitfalls come right after "when"; in card order the code sat behind three
// descriptive sections and fitted the default maxChars in 4 of 18 recipes, the pitfalls in none.
const RECIPE_DEFAULT_ORDER: readonly string[] = ['when', 'code', 'pitfalls', 'components', 'phone', 'wide', 'guideline']

/** A recipe by id or title; otherwise the best search hit, marked so the answer says it was not an exact match. */
function findRecipe(ctx: Context, id: string): { recipe: RecipeRecord, searched: boolean } | undefined {
  const items = ctx.store.recipes()
  const direct = findById(items, id, (r) => r.id, (r) => [r.title, r.titlePl])
  if (direct) return { recipe: direct, searched: false }
  const hit = ctx.engine.search(id, { kind: 'recipe', limit: 1 })[0]
  const recipe = hit ? items.find((r) => r.id === hit.name) : undefined
  return recipe ? { recipe, searched: true } : undefined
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
      const rows = items.map((r) => ({ id: r.id, title: r.title, titlePl: r.titlePl ?? null, devices: r.devices, components: r.components }))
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
    const found = findRecipe(ctx, args.id)
    if (!found) return notFound(format, args.id, closest(args.id, ctx.store.recipes().map((x) => x.id), 3), 'Use list_recipes.')
    const r = found.recipe
    // "login" has no recipe of its own: say that the page shown is the closest one, not the one asked for
    const searchNote = found.searched ? `No recipe with id "${args.id}"; the closest match is shown. Other recipes: list_recipes.` : null
    const requested = args.sections?.length ? new Set(args.sections) : null
    const keys = requested ? RECIPE_SECTIONS.filter(k => requested.has(k)) : [...RECIPE_DEFAULT_ORDER]
    const parts: Part[] = []
    for (const key of keys) {
      let md = r.sections?.[key] ? sectionBody(r.sections[key] as string) : null
      if (!md && key === 'code' && r.examples?.length) md = r.examples.map((e) => `### ${e.title}\n\n\`\`\`${e.lang}\n${e.code.trimEnd()}\n\`\`\``).join('\n\n')
      if (md) parts.push({ key, markdown: `## ${sectionTitle(key)}\n\n${md}`, json: key === 'code' && requested ? null : md, fullJson: md })
    }
    if (format === 'json') {
      const base = { ...(searchNote ? { note: searchNote } : {}), id: r.id, title: r.title, titlePl: r.titlePl ?? null, devices: r.devices, components: r.components, composables: r.composables, guidelines: r.guidelines, keywords: r.keywords, sources: r.sources }
      return jsonPartsResult('recipe', base, parts, max, omitted => ({
        tool: 'get_recipe',
        args: { id: r.id, sections: omitted, format: 'json', maxChars: MAX_MAX_CHARS },
      }), undefined, ['sources', 'keywords'])
    }
    const head = [
      `# ${r.title}${r.titlePl ? ` (${r.titlePl})` : ''}`,
      ...(searchNote ? [`> ${searchNote}`] : []),
      `id: \`${r.id}\` · devices: ${r.devices.join(', ')} · components: ${list(r.components)}${r.composables?.length ? ` · composables: ${r.composables.join(', ')}` : ''}${r.guidelines?.length ? ` · guidelines: ${r.guidelines.join(', ')}` : ''}`,
    ].join('\n')
    const sources = sourcesLine(r.sources)
    const build = (budget: number) => {
      const fit = fitParts(parts, budget, (p) => p.markdown.length, { skip: !requested })
      let out = [head, ...fit.included.map((p) => p.markdown)].join('\n\n')
      if (sources && !fit.omitted.length && !fit.partial) out += `\n\n${sources}`
      if (fit.omitted.length || fit.partial) {
        out += truncationFooter(fit.omittedChars, fit.omitted.length ? { tool: 'get_recipe', args: { id: r.id, sections: fit.omitted } } : null, fit.partial ? `Section "${fit.partial}" was cut; raise maxChars.` : undefined)
      }
      return out
    }
    // The sources line is printed only when nothing is cut, so the first budget leaves it out: subtracting it left
    // a small limit with an empty page. When everything fits but the sources push past the limit, fitMarkdown shrinks.
    return text(fitMarkdown(build, max, max - head.length - 260))
  },
})
