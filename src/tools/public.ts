// The eight public tools. Each one picks the internal tool that answers the request, checks the arguments against that
// tool's schema (delegate) and pages the answer (paged): one Markdown text per page plus structuredContent.
import { z } from 'zod'
import type { Store } from '../data.ts'
import { callString, errorResult, notFound, paginate } from '../format.ts'
import type { ToolResult } from '../format.ts'
import { SEARCH_KINDS } from '../search.ts'
import { closest } from '../text.ts'
import { cleanName, defineTool, delegate, findComponent, findValue, suggestComponents } from '../tool.ts'
import type { Context } from '../tool.ts'
import checkTemplateInternal from './check-template.ts'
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

const page = z.number().int().min(1).max(1000).optional().describe('Page of a long answer (from its "Next:" line).')

// Output schemas stay small (they go into every tools/list): items are open objects, pagination names only its numbers.
const item = z.looseObject({})
const pagination = z.looseObject({ page: z.number(), pages: z.number() })

/**
 * Pages a successful answer: the text of page `args.page` with a "Next:" line that repeats the same call with the next
 * page, and the same pagination in structuredContent. Errors pass through unchanged. Tools without an outputSchema
 * answer with text only (`data` false), even when the internal tool they delegate to also returned data.
 */
function paged(tool: string, args: Record<string, unknown>, result: ToolResult, data = true): ToolResult {
  if (result.isError) return result
  const { page: asked, ...rest } = args
  const call = Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined))
  const p = paginate(result.content[0]!.text, typeof asked === 'number' ? asked : 1)
  const next = p.page < p.pages ? { tool, args: { ...call, page: p.page + 1 } } : null
  let body = p.text
  if (p.pages > 1) body += `\n\n---\nPage ${p.page} of ${p.pages}.${next ? ` Next: ${callString(next)}` : ''}`
  const out: ToolResult = { content: [{ type: 'text', text: body }] }
  if (data && result.structuredContent) out.structuredContent = { ...result.structuredContent, pagination: { page: p.page, pages: p.pages, next } }
  return out
}

/** structuredContent for an answer that has only text (a listing routed to a text-only internal tool). */
function asData(result: ToolResult, data: Record<string, unknown>): ToolResult {
  return result.isError || result.structuredContent ? result : { ...result, structuredContent: data }
}

export const search = defineTool({
  name: 'search',
  title: 'Search or list the M3UI knowledge base',
  description:
    'Start here. With `query`: ranked search over components, composables, directives, types, tokens, guidelines, recipes, examples, icons (kind "icon") and Nuxt docs; tolerates typos and prefixes, an exact name comes first, each hit gives the next call. Without `query`: lists components (by `category`, `entry`, `m3Only`, `ssr`) or, with `kind`, composables, directives, guidelines, recipes, examples or tokens.',
  shape: {
    query: z.string().optional().describe('Name or description, e.g. "phone mask field".'),
    kind: z.enum(SEARCH_KINDS as [Kind, ...Kind[]]).optional(),
    category: z.string().optional().describe('Component category id: buttons, inputs, feedback, navigation, …'),
    entry: z.string().optional().describe('Listing: import entry, e.g. "map".'),
    m3Only: z.boolean().optional().describe('Listing: only components with an M3 spec counterpart.'),
    ssr: z.enum(['ok', 'caveats', 'client-only']).optional().describe('Listing: components by SSR status.'),
    limit: z.number().int().min(1).max(50).optional(),
    page,
  },
  outputSchema: z.looseObject({ mode: z.string(), items: z.array(item).optional(), pagination }),
  handler(args, ctx) {
    return paged('search', args, searchAnswer(args, ctx))
  },
})

function searchAnswer(args: { query?: string | undefined; kind?: Kind | undefined; category?: string | undefined; entry?: string | undefined; m3Only?: boolean | undefined; ssr?: 'ok' | 'caveats' | 'client-only' | undefined; limit?: number | undefined }, ctx: Context): ToolResult {
  const query = args.query?.trim()
  if (query) {
    if (args.kind === 'icon') return delegate(searchIcons, { query, limit: args.limit }, ctx)
    return delegate(searchRanked, { query, kind: args.kind, category: args.category, limit: args.limit }, ctx)
  }
  switch (args.kind) {
    case undefined:
    case 'component':
      return delegate(listComponents, { category: args.category, entry: args.entry, m3Only: args.m3Only, ssr: args.ssr }, ctx)
    case 'composable':
    case 'directive':
      return delegate(listComposables, { entry: args.entry, kind: args.kind }, ctx)
    case 'guideline':
      return delegate(listGuidelines, {}, ctx)
    case 'spec':
      return delegate(listGuidelines, { group: 'material-web' }, ctx)
    case 'recipe':
      return asData(delegate(listRecipes, {}, ctx), { mode: 'list', items: ctx.store.recipes().map((r) => ({ id: r.id, title: r.title, devices: r.devices })) })
    case 'example':
      return asData(delegate(listExamples, {}, ctx), { mode: 'list', items: ctx.store.examples().map((e) => ({ id: e.id, title: e.title, relevance: e.relevance })) })
    case 'token':
      return delegate(getTokens, {}, ctx)
    case 'nuxt':
      return asData(delegate(getSetupCard, { target: 'nuxt' }, ctx), { mode: 'setup' })
    default:
      return errorResult('invalid_input', `kind "${args.kind}" needs a query, e.g. search({"query":"…","kind":"${args.kind}"}).`)
  }
}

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

function apiNotFound(ctx: Context, raw: string) {
  const name = cleanName(raw)
  const near = [
    ...suggestComponents(ctx.store, raw, ctx),
    ...closest(name, ctx.store.values().map((v) => v.name), 3),
    ...closest(name, ctx.store.types().map((t) => t.name), 3),
  ]
  return notFound(raw, [...new Set(near)].slice(0, 5), 'Find the name with search({"query":"…"}).')
}

export const getApi = defineTool({
  name: 'get_api',
  title: 'Get the API card of a component, composable, directive or type',
  description:
    'Real API of one M3UI name, kind detected from the name: component (MButton, "button", "<MButton>"): props with types and defaults, events, slots, exposed, plus usage, styling, a11y, SSR, examples, pitfalls; composable or function (useToast, useM3Toast, generateScheme); directive (v-ripple); exported type (SelectOption). Never invent a prop, slot or event: read it here. `sections` narrows the card (component: props, events, slots, exposed, types, api, summary, usage, …; composable/directive: api, summary, returns, …); "demo-source" returns the upstream demo page (read only, no license).',
  shape: {
    name: z.string().min(1).describe('e.g. "MDataTable", "useToast", "v-ripple", "SelectOption".'),
    sections: z.array(z.string()).optional(),
    page,
  },
  outputSchema: z.looseObject({ kind: z.string(), name: z.string(), pagination }),
  handler(args, ctx) {
    return paged('get_api', args, apiAnswer(args, ctx))
  },
})

function apiAnswer(args: { name: string; sections?: string[] | undefined }, ctx: Context): ToolResult {
  if (args.sections?.includes('demo-source')) {
    if (args.sections.length > 1) return errorResult('invalid_input', '"demo-source" is returned on its own: call it without other sections.')
    const name = (findComponent(ctx.store, args.name) ?? findValue(ctx.store, args.name))?.name ?? cleanName(args.name)
    return asData(delegate(getDemoSource, { component: args.name }, ctx), { kind: 'demo-source', name })
  }
  const name = cleanName(args.name)
  const { store } = ctx
  const exact = store.componentMap().has(name) || store.valueMap().has(name)
  if (!exact && store.typeMap().has(name)) return delegate(getType, { name: args.name }, ctx)
  if (findComponent(store, args.name)) return delegate(getComponent, { name: args.name, sections: args.sections }, ctx)
  const v = findValue(store, args.name)
  if (v) return delegate(v.kind === 'directive' ? getDirective : getComposable, { name: args.name, sections: args.sections }, ctx)
  if (isTypeName(store, name)) return delegate(getType, { name: args.name }, ctx)
  return apiNotFound(ctx, args.name)
}

export const getGuideline = defineTool({
  name: 'get_guideline',
  title: 'Material 3 guideline',
  description:
    'Material 3 foundations, M3 Expressive guidelines and Material Web reference cards: principles with sources, the M3UI mechanism for each and the tokens to use. `topic` is an id ("color") or words ("spring motion"); without `topic` lists all (optionally one `group`).',
  shape: {
    topic: z.string().optional(),
    group: z.enum(['foundations', 'expressive', 'material-web']).optional().describe('Listing only.'),
    sections: z.array(z.string()).optional(),
    page,
  },
  handler(args, ctx) {
    const result = args.topic?.trim()
      ? delegate(getGuidelineCard, { topic: args.topic, sections: args.sections }, ctx)
      : delegate(listGuidelines, { group: args.group }, ctx)
    return paged('get_guideline', args, result, false)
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
    page,
  },
  handler(args, ctx) {
    const result = args.id?.trim()
      ? delegate(getRecipeCard, { id: args.id, sections: args.sections }, ctx)
      : delegate(listRecipes, { device: args.device }, ctx)
    const id = result.structuredContent?.id
    return paged('get_recipe', typeof id === 'string' ? { ...args, id } : args, result, false)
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
    page,
  },
  handler(args, ctx) {
    const result = args.id?.trim()
      ? delegate(getExampleCard, { id: args.id, sections: args.sections }, ctx)
      : delegate(listExamples, { relevance: args.relevance }, ctx)
    return paged('get_example', args, result, false)
  },
})

export const tokens = defineTool({
  name: 'tokens',
  title: 'Theme tokens',
  description:
    'Material 3 theme tokens as Tailwind utilities and CSS variables (color roles, typescale, radius, elevation, easing, duration, spacing, …). `intent` suggests tokens for a purpose ("supporting text under a field", "card background") with the guideline reason; `group` alone returns the whole table; neither gives an overview. Never use hex colors or palette names.',
  shape: {
    intent: z.string().optional().describe('What the token is for.'),
    group: z.string().optional().describe('e.g. "color", "typescale", "radius".'),
    limit: z.number().int().min(1).max(10).optional().describe('With intent: number of suggestions.'),
    page,
  },
  outputSchema: z.looseObject({ mode: z.string(), items: z.array(item), pagination }),
  handler(args, ctx) {
    const result = args.intent?.trim()
      ? delegate(findToken, { intent: args.intent, group: args.group, limit: args.limit }, ctx)
      : delegate(getTokens, { group: args.group }, ctx)
    return paged('tokens', args, result)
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
    component: z.string().optional().describe('Locale keys used by one component.'),
    query: z.string().optional().describe('Locale keys: substring of the key or English text.'),
    page,
  },
  handler(args, ctx) {
    const result = args.topic && /^(locale-?keys|m3-?locale)$/i.test(args.topic.trim())
      ? delegate(getLocaleKeys, { prefix: args.prefix, component: args.component, query: args.query }, ctx)
      : delegate(getSetupCard, { target: args.target, topic: args.topic }, ctx)
    return paged('get_setup', args, result, false)
  },
})

export const checkTemplate = defineTool({
  name: 'check_template',
  title: checkTemplateInternal.title,
  description: checkTemplateInternal.description,
  shape: { ...checkTemplateInternal.shape, page },
  outputSchema: z.looseObject({ valid: z.boolean(), verdict: z.string(), issues: z.array(item), pagination }),
  handler(args, ctx) {
    return paged('check_template', args, delegate(checkTemplateInternal, { code: args.code, target: args.target }, ctx))
  },
})
