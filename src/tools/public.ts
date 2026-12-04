// The eight public tools. Each one picks the internal tool that answers the request and checks the arguments against
// that tool's schema (delegate); the internal tools keep their own rendering, paging and tests.
import { z } from 'zod'
import type { Store } from '../data.ts'
import { commonShape, errorResult, formatOf, notFound } from '../format.ts'
import { SEARCH_KINDS } from '../search.ts'
import { closest } from '../text.ts'
import { cleanName, defineTool, delegate, findComponent, findValue, suggestComponents } from '../tool.ts'
import type { Context } from '../tool.ts'
import { getExample as getExampleCard, listExamples } from './examples.ts'
import findToken from './find-token.ts'
import getComponent from './get-component.ts'
import getComposable from './get-composable.ts'
import getDemoSource from './get-demo-source.ts'
import getDirective from './get-directive.ts'
import getGuidelineCard from './get-guideline.ts'
import getLocaleKeys from './get-locale-keys.ts'
import getSetupCard from './get-setup.ts'
import getTokens from './get-tokens.ts'
import getType from './get-type.ts'
import listComponents from './list-components.ts'
import listComposables from './list-composables.ts'
import listGuidelines from './list-guidelines.ts'
import { getRecipe as getRecipeCard, listRecipes } from './recipes.ts'
import searchIcons from './search-icons.ts'
import searchRanked from './search.ts'

type Kind = (typeof SEARCH_KINDS)[number]

export const search = defineTool({
  name: 'search',
  title: 'Search or list the M3UI knowledge base',
  description:
    'Start here. With `query`: ranked search over components, composables, directives, types, tokens, guidelines, recipes, examples, icons (kind "icon") and Nuxt docs; tolerates typos and prefixes, an exact name comes first, each hit gives the next call. Without `query`: lists components (by `category`, `entry`, `m3Only`, `ssr`) or, with `kind`, composables, directives, guidelines, recipes, examples or tokens.',
  shape: {
    query: z.string().optional().describe('Name or description, e.g. "phone mask field".'),
    kind: z.enum(SEARCH_KINDS as [Kind, ...Kind[]]).optional(),
    category: z.string().optional().describe('Component category id: buttons, inputs, feedback, navigation, …'),
    entry: z.string().optional().describe('Listing only: import entry, e.g. "map" or "@m3ui-vue/m3ui-vue/gantt".'),
    m3Only: z.boolean().optional().describe('Listing only: components that map to an M3 spec component.'),
    ssr: z.enum(['ok', 'caveats', 'client-only']).optional().describe('Listing only: components by SSR status.'),
    limit: z.number().int().min(1).max(50).optional(),
    ...commonShape,
  },
  handler(args, ctx) {
    const { format, maxChars } = args
    const common = { format, maxChars }
    const query = args.query?.trim()
    if (query) {
      if (args.kind === 'icon') return delegate(searchIcons, { query, limit: args.limit, ...common }, ctx)
      return delegate(searchRanked, { query, kind: args.kind, category: args.category, limit: args.limit, ...common }, ctx)
    }
    switch (args.kind) {
      case undefined:
      case 'component':
        return delegate(listComponents, { category: args.category, entry: args.entry, m3Only: args.m3Only, ssr: args.ssr, ...common }, ctx)
      case 'composable':
      case 'directive':
        return delegate(listComposables, { entry: args.entry, kind: args.kind, ...common }, ctx)
      case 'guideline':
        return delegate(listGuidelines, common, ctx)
      case 'spec':
        return delegate(listGuidelines, { group: 'material-web', ...common }, ctx)
      case 'recipe':
        return delegate(listRecipes, common, ctx)
      case 'example':
        return delegate(listExamples, common, ctx)
      case 'token':
        return delegate(getTokens, common, ctx)
      case 'nuxt':
        return delegate(getSetupCard, { target: 'nuxt', ...common }, ctx)
      default:
        return errorResult(formatOf(args), 'invalid_input', `kind "${args.kind}" needs a query, e.g. search({"query":"…","kind":"${args.kind}"}).`)
    }
  },
})

/** Exported type (types.json, a type declared with a component, or ButtonVariant-style names of inline unions). */
function isTypeName(store: Store, name: string): boolean {
  if (store.typeMap().has(name)) return true
  const lower = name.toLowerCase()
  if (store.types().some((t) => t.name.toLowerCase() === lower)) return true
  return store.components().some((c) => {
    if (c.api.types?.some((t) => t.name === name)) return true
    const stem = c.name.replace(/^M/, '')
    return name.startsWith(stem) && name.length > stem.length && /^[A-Z]/.test(name.slice(stem.length))
  })
}

function apiNotFound(ctx: Context, raw: string, format: ReturnType<typeof formatOf>) {
  const name = cleanName(raw)
  const near = [
    ...suggestComponents(ctx.store, raw, ctx),
    ...closest(name, ctx.store.values().map((v) => v.name), 3),
    ...closest(name, ctx.store.types().map((t) => t.name), 3),
  ]
  return notFound(format, raw, [...new Set(near)].slice(0, 5), 'Find the name with search({"query":"…"}).')
}

export const getApi = defineTool({
  name: 'get_api',
  title: 'Get the API card of a component, composable, directive or type',
  description:
    'Real API of one M3UI name, kind detected from the name: component (MButton, "button", "<MButton>"): props with types and defaults, events, slots, exposed, plus usage, styling, a11y, SSR, examples, pitfalls; composable or function (useToast, useM3Toast, generateScheme); directive (v-ripple); exported type (SelectOption). Never invent a prop, slot or event: read it here. `sections` narrows the card (component: props, events, slots, exposed, types, api, summary, usage, …; composable/directive: api, summary, returns, …) and "demo-source" returns the upstream demo page (read only, no license).',
  shape: {
    name: z.string().min(1).describe('e.g. "MDataTable", "useToast", "v-ripple", "SelectOption".'),
    sections: z.array(z.string()).optional().describe('Sections to return; a truncated answer names the next ones.'),
    offset: z.number().int().min(0).optional().describe('Paging offset for "demo-source".'),
    usedByLimit: z.number().int().min(1).max(10000).optional().describe('Types: usage records in JSON (after a truncated answer).'),
    ...commonShape,
  },
  handler(args, ctx) {
    const format = formatOf(args)
    const common = { format: args.format, maxChars: args.maxChars }
    if (args.sections?.includes('demo-source')) {
      if (args.sections.length > 1) return errorResult(format, 'invalid_input', '"demo-source" is returned on its own: call it without other sections.')
      return delegate(getDemoSource, { component: args.name, offset: args.offset, ...common }, ctx)
    }
    const name = cleanName(args.name)
    const { store } = ctx
    const exact = store.componentMap().has(name) || store.valueMap().has(name)
    if (!exact && store.typeMap().has(name)) return delegate(getType, { name: args.name, usedByLimit: args.usedByLimit, ...common }, ctx)
    if (findComponent(store, args.name)) return delegate(getComponent, { name: args.name, sections: args.sections, ...common }, ctx)
    const v = findValue(store, args.name)
    if (v) return delegate(v.kind === 'directive' ? getDirective : getComposable, { name: args.name, sections: args.sections, ...common }, ctx)
    if (isTypeName(store, name)) return delegate(getType, { name: args.name, usedByLimit: args.usedByLimit, ...common }, ctx)
    return apiNotFound(ctx, args.name, format)
  },
})

export const getGuideline = defineTool({
  name: 'get_guideline',
  title: 'Material 3 guideline',
  description:
    'Material 3 foundations, M3 Expressive guidelines and Material Web reference cards: principles with sources, the M3UI mechanism for each and the tokens to use. `topic` is an id ("color") or words ("spring motion"); without `topic` lists all (optionally one `group`).',
  shape: {
    topic: z.string().optional(),
    group: z.enum(['foundations', 'expressive', 'material-web']).optional().describe('Listing only.'),
    sections: z.array(z.string()).optional().describe('Sections to return; a truncated answer names the next ones.'),
    ...commonShape,
  },
  handler(args, ctx) {
    const common = { format: args.format, maxChars: args.maxChars }
    if (!args.topic?.trim()) return delegate(listGuidelines, { group: args.group, ...common }, ctx)
    return delegate(getGuidelineCard, { topic: args.topic, sections: args.sections, ...common }, ctx)
  },
})

export const getRecipe = defineTool({
  name: 'get_recipe',
  title: 'Screen recipe',
  description:
    'Screen patterns built with M3UI: when to use, components, the M3 guideline behind it, complete Vue SFC code, phone and wide variants, pitfalls. `id` or a description ("delete confirmation"); a match found by search is marked. Without `id` lists the recipes (optionally for one `device`).',
  shape: {
    id: z.string().optional(),
    device: z.enum(['phone', 'tablet', 'desktop']).optional().describe('Listing only.'),
    sections: z.array(z.string()).optional(),
    ...commonShape,
  },
  handler(args, ctx) {
    const common = { format: args.format, maxChars: args.maxChars }
    if (!args.id?.trim()) return delegate(listRecipes, { device: args.device, ...common }, ctx)
    return delegate(getRecipeCard, { id: args.id, sections: args.sections, ...common }, ctx)
  },
})

export const getExample = defineTool({
  name: 'get_example',
  title: 'Example app summary',
  description:
    'Summaries of the official m3ui-vue-docs example apps (what each shows, patterns worth reusing, components used); no source code. Without `id` lists them (optionally by `relevance`).',
  shape: {
    id: z.string().optional(),
    relevance: z.enum(['high', 'medium', 'low']).optional().describe('Listing only.'),
    sections: z.array(z.string()).optional(),
    ...commonShape,
  },
  handler(args, ctx) {
    const common = { format: args.format, maxChars: args.maxChars }
    if (!args.id?.trim()) return delegate(listExamples, { relevance: args.relevance, ...common }, ctx)
    return delegate(getExampleCard, { id: args.id, sections: args.sections, ...common }, ctx)
  },
})

export const tokens = defineTool({
  name: 'tokens',
  title: 'Theme tokens',
  description:
    'Material 3 theme tokens as Tailwind utilities and CSS variables (color roles, typescale, radius, elevation, easing, duration, spacing, …). `intent` suggests tokens for a purpose ("supporting text under a field", "card background") with the guideline reason; `group` alone returns the whole table; neither gives an overview. Never use hex colors or palette names.',
  shape: {
    intent: z.string().optional().describe('What the token is for.'),
    group: z.string().optional().describe('Token group, e.g. "color", "typescale", "radius".'),
    limit: z.number().int().min(1).max(10).optional().describe('With intent: number of suggestions.'),
    offset: z.number().int().min(0).optional().describe('With group: paging offset in JSON.'),
    ...commonShape,
  },
  handler(args, ctx) {
    const common = { format: args.format, maxChars: args.maxChars }
    if (args.intent?.trim()) return delegate(findToken, { intent: args.intent, group: args.group, limit: args.limit, ...common }, ctx)
    return delegate(getTokens, { group: args.group, offset: args.offset, ...common }, ctx)
  },
})

export const getSetup = defineTool({
  name: 'get_setup',
  title: 'Installation and setup',
  description:
    'Installing and configuring M3UI: target "vue" (Vite / SPA / SSR: css, plugin, fonts, ssr) or "nuxt" (@m3ui-vue/nuxt docs and every `m3ui.*` option); without `target` an overview. Topic "locale-keys" lists the built-in M3Locale keys with English defaults (filter with `prefix`, `component` or `query`).',
  shape: {
    target: z.enum(['vue', 'nuxt']).optional(),
    topic: z.string().optional().describe('Guide id, Nuxt option name, or "locale-keys".'),
    prefix: z.string().optional().describe('Locale keys: key prefix, e.g. "date".'),
    component: z.string().optional().describe('Locale keys used by one component, e.g. "MDataTable".'),
    query: z.string().optional().describe('Locale keys: substring of the key or English text.'),
    offset: z.number().int().min(0).optional().describe('Locale keys: paging offset.'),
    sections: z.array(z.string()).optional(),
    optionLimit: z.number().int().min(1).max(1000).optional(),
    ...commonShape,
  },
  handler(args, ctx) {
    const common = { format: args.format, maxChars: args.maxChars }
    if (args.topic && /^(locale-?keys|m3-?locale)$/i.test(args.topic.trim())) {
      return delegate(getLocaleKeys, { prefix: args.prefix, component: args.component, query: args.query, offset: args.offset, ...common }, ctx)
    }
    return delegate(getSetupCard, { target: args.target, topic: args.topic, sections: args.sections, optionLimit: args.optionLimit, ...common }, ctx)
  },
})
