// Wspólny kształt narzędzia i wyszukiwanie rekordów po nazwie (dokładnie, bez wielkości liter, aliasy, podpowiedzi).
import type { z } from 'zod'
import type { Store } from './data.ts'
import { DataError } from './data.ts'
import type { CommonArgs, ToolResult } from './format.ts'
import { errorResult, formatOf } from './format.ts'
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
  handler: (args: z.infer<z.ZodObject<S>>, ctx: Context) => ToolResult
}

export function defineTool<S extends z.core.$ZodShape>(def: ToolDefinition<S>): ToolDefinition<S> {
  return def
}

/** Uruchamia handler; brak pliku danych lub nieoczekiwany wyjątek zamienia na odpowiedź błędu zamiast zrywać sesję. */
export function runTool<S extends z.core.$ZodShape>(def: ToolDefinition<S>, args: z.infer<z.ZodObject<S>>, ctx: Context): ToolResult {
  try {
    return def.handler(args, ctx)
  } catch (error) {
    const format = formatOf(args as CommonArgs)
    if (error instanceof DataError) return errorResult(format, 'cache_missing', error.message)
    return errorResult(format, 'invalid_input', `Tool ${def.name} failed: ${error instanceof Error ? error.message : String(error)}`)
  }
}

/** Oczyszcza nazwę podaną przez model: `<MButton>`, `m-button`, `"MButton"`, `MButton.vue`. */
export function cleanName(raw: string): string {
  return raw
    .trim()
    .replace(/^["'`<\/]+|["'`>\/]+$/g, '')
    .replace(/\.vue$/i, '')
    .trim()
}

export function findComponent(store: Store, raw: string): ComponentRecord | undefined {
  const name = cleanName(raw)
  const map = store.componentMap()
  const lower = store.componentMapLower()
  const dashed = name.replace(/\s+/g, '-')
  const candidates = [name, pascal(dashed), 'M' + pascal(dashed)]
  for (const c of candidates) {
    const hit = map.get(c) ?? lower.get(c.toLowerCase())
    if (hit) return hit
  }
  return undefined
}

export function suggestComponents(store: Store, raw: string, ctx?: Context): string[] {
  const name = cleanName(raw)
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

/** Rekord po id z dopasowaniem: dokładnie, bez wielkości liter, po normalizacji, potem wyszukiwanie danego rodzaju. */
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

/** Usuwa z treści sekcji początkowy nagłówek `## …` (gdy generator go zostawił), żeby nie dublować nagłówka. */
export function sectionBody(md: string): string {
  return md.replace(/^\s*##\s+[^\n]*\n+/, '').trim()
}
