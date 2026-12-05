// Common tool shape and record lookup by name (exact, case-insensitive, aliases, suggestions).
import { z as zod } from 'zod'
import type { z } from 'zod'
import type { Store } from './data.ts'
import { DataError } from './data.ts'
import type { ToolResult } from './format.ts'
import { errorResult } from './format.ts'
import type { SearchEngine } from './search.ts'
import { camel, closest, normalize, pascal } from './text.ts'
import type { ComponentRecord, ValueRecord } from './types.ts'

export const MAIN_ENTRY = '@m3ui-vue/m3ui-vue'

export interface Context {
  store: Store
  engine: SearchEngine
}

export interface ToolDefinition<S extends z.core.$ZodShape = z.core.$ZodShape> {
  name: string
  title: string
  description: string
  shape: S
  /** Schema of the tool's internal data (loose: extra fields allowed), checked by the tests; it is not sent to clients (see createServer). */
  outputSchema?: z.ZodObject
  handler: (args: z.infer<z.ZodObject<S>>, ctx: Context) => ToolResult
}

export function defineTool<S extends z.core.$ZodShape>(def: ToolDefinition<S>): ToolDefinition<S> {
  return def
}

/** Runs the handler; a missing data file or unexpected exception is converted to an error response instead of crashing the session. */
export function runTool<S extends z.core.$ZodShape>(def: ToolDefinition<S>, args: z.infer<z.ZodObject<S>>, ctx: Context): ToolResult {
  try {
    return def.handler(args, ctx)
  } catch (error) {
    if (error instanceof DataError) return errorResult('cache_missing', error.message)
    // A bug, not a bad argument: say so and leave the stack on stderr (stdout carries the protocol)
    console.error(`[m3ui-mcp] ${def.name} failed:`, error)
    return errorResult('internal_error', `Tool ${def.name} failed: ${error instanceof Error ? error.message : String(error)}`)
  }
}

/**
 * Runs an internal tool from a public one: arguments are checked against the internal tool's own schema (its section
 * names, groups and limits), so a value it does not accept is reported instead of silently ignored.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function delegate(def: ToolDefinition<any>, args: Record<string, unknown>, ctx: Context): ToolResult {
  const clean = Object.fromEntries(Object.entries(args).filter(([, v]) => v !== undefined))
  const parsed = zod.object(def.shape).safeParse(clean)
  if (!parsed.success) {
    const message = parsed.error.issues.map((i) => `${i.path.join('.') || 'arguments'}: ${i.message}`).join('; ')
    return errorResult('invalid_input', message)
  }
  return def.handler(parsed.data, ctx)
}

/**
 * Cleans a name provided by the model: `<MButton>`, `m-button`, `"MButton"`, `MButton.vue`, and the call, array and
 * type-argument suffixes of `useToast()`, `M3Locale[]`, `FlowNode<T>` (they are not part of the name).
 */
export function cleanName(raw: string): string {
  const suffixed = /^\s*([A-Za-z_$][\w$]*)(?:<.*>)?(?:\(\s*\))?(?:\[\])*\s*$/.exec(raw)
  return (suffixed ? suffixed[1]! : raw)
    .trim()
    .replace(/^["'`</]+|["'`>/]+$/g, '')
    .replace(/\.vue$/i, '')
    .trim()
}

export function findComponent(store: Store, raw: string): ComponentRecord | undefined {
  const name = cleanName(raw)
  const map = store.componentMap()
  const lower = store.componentMapLower()
  const dashed = name.replace(/\s+/g, '-')
  // M3Button, m3-button: the library name used as a prefix (no component starts with M3)
  const unprefixed = dashed.replace(/^m3-?(?=[a-z])/i, '')
  const candidates = [name, pascal(dashed), 'M' + pascal(dashed), 'M' + pascal(unprefixed)]
  for (const c of candidates) {
    const hit = map.get(c) ?? lower.get(c.toLowerCase())
    if (hit) return hit
  }
  return undefined
}

export function suggestComponents(store: Store, raw: string, ctx?: Context): string[] {
  const name = cleanName(raw)
  // A material-web tag (md-filled-button) is closer in meaning than in spelling: search maps it to MButton
  if (ctx && /^md-/i.test(name)) {
    const hits = ctx.engine.search(name, { kind: 'component', limit: 3 }).map((h) => h.name)
    if (hits.length) return hits
  }
  const near = closest(name, store.componentMap().keys(), 3)
  if (near.length || !ctx) return near
  return ctx.engine
    .search(name, { kind: 'component', limit: 3 })
    .map((h) => h.name)
}

export function findValue(store: Store, raw: string): ValueRecord | undefined {
  const name = cleanName(raw)
  const map = store.valueMap()
  const lower = store.valueMapLower()
  const direct = map.get(name) ?? lower.get(name.toLowerCase())
  if (direct) return direct
  const dashed = name.replace(/\s+/g, '-')
  const strippedUse = dashed.replace(/^(?:use-?m3-?|use-)/i, '')
  const strippedV = dashed.replace(/^v-/i, '')
  const tries = [camel(dashed), 'use' + pascal(strippedUse), 'v' + pascal(strippedV)]
  for (const t of tries) {
    const hit = map.get(t) ?? lower.get(t.toLowerCase())
    if (hit) return hit
  }
  return undefined
}

export function suggestValues(store: Store, raw: string, filter?: (v: ValueRecord) => boolean): string[] {
  const names = store.values().filter((v) => !filter || filter(v)).map((v) => v.name)
  return closest(cleanName(raw), names, 3)
}

/** Record by id: exact match, case-insensitive, normalized, then kind-specific search. */
export function findById<T>(
  items: T[],
  raw: string,
  keyOf: (item: T) => string,
  extraKeys: (item: T) => (string | null | undefined)[] = () => [],
): T | undefined {
  const q = normalize(cleanName(raw))
  const qCompact = q.replace(/[\s_-]+/g, '')
  for (const item of items) if (keyOf(item) === raw.trim()) return item
  for (const item of items) {
    const keys = [keyOf(item), ...extraKeys(item)].filter((k): k is string => Boolean(k)).map(normalize)
    if (keys.some((k) => k === q || k.replace(/[\s_-]+/g, '') === qCompact)) return item
  }
  return undefined
}

export const SECTION_TITLES: Record<string, string> = {
  summary: 'Summary',
  usage: 'Usage',
  anatomy: 'Anatomy and variants',
  behavior: 'Behavior',
  styling: 'Styling',
  a11y: 'Accessibility',
  ssr: 'SSR / Nuxt',
  returns: 'Returns',
  lifecycle: 'Lifecycle and SSR',
  examples: 'Examples',
  pitfalls: 'Pitfalls',
  demo: 'Demo',
  principles: 'Principles',
  details: 'Details',
  m3ui: 'In M3UI',
  guide: 'Application guide',
  when: 'When',
  components: 'Components',
  guideline: 'M3 guideline',
  code: 'Code',
  phone: 'Phone',
  wide: 'Wide window',
  shows: 'What it shows',
  patterns: 'Patterns worth reusing',
  useCases: 'Use cases',
  links: 'Links',
}

export function sectionTitle(key: string): string {
  return SECTION_TITLES[key] ?? key.charAt(0).toUpperCase() + key.slice(1)
}

/** Removes a leading `## …` heading from section content (when the generator left one), to avoid duplicating the heading. */
export function sectionBody(md: string): string {
  return md.replace(/^\s*##\s+[^\n]*\n+/, '').trim()
}
