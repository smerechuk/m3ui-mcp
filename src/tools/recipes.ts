// Internal list and card tools for screen recipes (public get_recipe in public.ts).
import { z } from 'zod'
import type { Part } from '../format.ts'
import { joinParts, list, notFound, sourcesLine, text } from '../format.ts'
import { closest } from '../text.ts'
import type { Context } from '../tool.ts'
import { defineTool, findById, sectionBody, sectionTitle } from '../tool.ts'
import type { RecipeRecord } from '../types.ts'

const RECIPE_SECTIONS = ['when', 'components', 'guideline', 'code', 'phone', 'wide', 'pitfalls'] as const
// Default order (no `sections`): the code and its pitfalls come right after "when", so the first page of a long recipe
// holds what an agent needs to start (in card order the code sat behind three descriptive sections).
const RECIPE_DEFAULT_ORDER: readonly string[] = ['when', 'code', 'pitfalls', 'components', 'phone', 'wide', 'guideline']

/** A recipe by id or title; otherwise the best search hit, marked so the answer says it was not an exact match. */
function findRecipe(ctx: Context, id: string): { recipe: RecipeRecord, searched: boolean } | undefined {
  const items = ctx.store.recipes()
  const direct = findById(items, id, (r) => r.id, (r) => [r.title])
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
  },
  handler(args, { store }) {
    const items = store.recipes().filter((r) => !args.device || r.devices.includes(args.device))
    if (!items.length) return text('No recipes.')
    const lines = [`# Recipes (${items.length})`, '']
    for (const r of items) lines.push(`- **${r.id}** — ${r.title} [${r.devices.join(', ')}]: ${list(r.components)}`)
    lines.push('', 'Next: get_recipe({"id":"<id>"})')
    return text(lines.join('\n'))
  },
})

export const getRecipe = defineTool({
  name: 'get_recipe',
  title: 'Get a screen recipe',
  description:
    'One screen recipe: when to use it, which M3UI components and composables, the Material 3 guideline behind it, complete code (Vue SFC), phone and wide-window variants and pitfalls. `id` or a description ("delete confirmation").',
  shape: {
    id: z.string().min(1),
    sections: z.array(z.enum(RECIPE_SECTIONS)).optional(),
  },
  handler(args, ctx) {
    const found = findRecipe(ctx, args.id)
    if (!found) return notFound(args.id, closest(args.id, ctx.store.recipes().map((x) => x.id), 3), 'get_recipe without an id lists them.')
    const r = found.recipe
    // "login" has no recipe of its own: say that the page shown is the closest one, not the one asked for
    const searchNote = found.searched ? `No recipe with id "${args.id}"; the closest match is shown. Other recipes: get_recipe().` : null
    const requested = args.sections?.length ? new Set(args.sections) : null
    const keys = requested ? RECIPE_SECTIONS.filter(k => requested.has(k)) : [...RECIPE_DEFAULT_ORDER]
    const parts: Part[] = []
    for (const key of keys) {
      let md = r.sections?.[key] ? sectionBody(r.sections[key] as string) : null
      if (!md && key === 'code' && r.examples?.length) md = r.examples.map((e) => `### ${e.title}\n\n\`\`\`${e.lang}\n${e.code.trimEnd()}\n\`\`\``).join('\n\n')
      if (md) parts.push({ key, markdown: `## ${sectionTitle(key)}\n\n${md}` })
    }
    const head = [
      `# ${r.title}`,
      ...(searchNote ? [`> ${searchNote}`] : []),
      `id: \`${r.id}\` · devices: ${r.devices.join(', ')} · components: ${list(r.components)}${r.composables?.length ? ` · composables: ${r.composables.join(', ')}` : ''}${r.guidelines?.length ? ` · guidelines: ${r.guidelines.join(', ')}` : ''}`,
    ].join('\n')
    return text([head, joinParts(parts), sourcesLine(r.sources)].filter(Boolean).join('\n\n'))
  },
})
