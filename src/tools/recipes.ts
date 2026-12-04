// Internal list and card tools for screen recipes (public get_recipe in public.ts).
import { z } from 'zod'
import type { Part } from '../format.ts'
import { callString, joinParts, list, notFound, sourcesLine, text } from '../format.ts'
import type { SearchHit } from '../search.ts'
import { closest } from '../text.ts'
import type { Context } from '../tool.ts'
import { defineTool, findById, sectionBody, sectionTitle } from '../tool.ts'

const RECIPE_SECTIONS = ['when', 'components', 'guideline', 'code', 'phone', 'wide', 'pitfalls'] as const
// Default order (no `sections`): the code and its pitfalls come right after "when", so the first page of a long recipe
// holds what an agent needs to start (in card order the code sat behind three descriptive sections).
const RECIPE_DEFAULT_ORDER: readonly string[] = ['when', 'code', 'pitfalls', 'components', 'phone', 'wide', 'guideline']

/**
 * No recipe with this id: a short list of candidates instead of the whole best hit. Stage 6 showed search scores do
 * not tell a fitting recipe from an unrelated one ("editor toolbar" scored higher for the FAB recipe than "delete
 * confirmation" for its own), and a full unrelated recipe (7k characters) misled more than it helped. The agent picks
 * from the recipes and the components that match the description.
 */
function candidates(ctx: Context, query: string) {
  const recipes = ctx.engine.search(query, { kind: 'recipe', limit: 3 })
  const components = ctx.engine.search(query, { kind: 'component', limit: 6 })
  const examples = ctx.engine.search(query, { kind: 'example', limit: 2 })
  if (!recipes.length && !components.length && !examples.length) return null
  const line = (h: SearchHit) => `- **${h.kind === 'component' ? h.name : (h.title ?? h.name)}**: ${h.summary || '—'} → ${callString(h.next)}`
  const lines = [`# No recipe "${query}"`, '', 'No recipe has this id. Candidates for the description: open the one that fits, or build the screen from the components (get_api) when none does.']
  if (recipes.length) lines.push('', '## Recipes', '', ...recipes.map(line))
  if (components.length) lines.push('', '## Components', '', ...components.map(line))
  if (examples.length) lines.push('', '## Example apps', '', ...examples.map(line))
  lines.push('', 'All recipes: get_recipe() without an id.')
  return lines.join('\n')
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
    const r = findById(ctx.store.recipes(), args.id, (x) => x.id, (x) => [x.title])
    if (!r) {
      const md = candidates(ctx, args.id)
      return md ? text(md) : notFound(args.id, closest(args.id, ctx.store.recipes().map((x) => x.id), 3), 'get_recipe without an id lists them.')
    }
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
      `id: \`${r.id}\` · devices: ${r.devices.join(', ')} · components: ${list(r.components)}${r.composables?.length ? ` · composables: ${r.composables.join(', ')}` : ''}${r.guidelines?.length ? ` · guidelines: ${r.guidelines.join(', ')}` : ''}`,
    ].join('\n')
    return text([head, joinParts(parts), sourcesLine(r.sources)].filter(Boolean).join('\n\n'))
  },
})
