import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { createContext } from '../../src/create-server.ts'
import { PAGE_CHARS } from '../../src/format.ts'
import { runTool } from '../../src/tool.ts'
import { allTools } from '../../src/tools/index.ts'

// Each tool, on a sample of the real data: every page stays within PAGE_CHARS (plus the "Page n of m. Next:" footer),
// structuredContent matches the tool's outputSchema (and is absent on tools without one), and every Next call passes
// the tool's own strict schema, runs without an error and continues the same kind of answer (a public tool routes by its
// arguments, so a next call missing one lands on a different answer).
const ctx = createContext()
const store = ctx.store
const byName = new Map(allTools.map((t) => [t.name, t]))
const every = <T>(list: T[], step: number) => list.filter((_, i) => i % step === 0)
const FOOTER = 400

const cases: [string, Record<string, unknown>][] = []
for (const c of every(store.components(), 6)) cases.push(['get_api', { name: c.name }], ['get_api', { name: c.name, sections: ['demo-source'] }], ['get_setup', { topic: 'locale-keys', component: c.name }])
for (const v of every(store.values(), 6)) cases.push(['get_api', { name: v.name }])
for (const t of every(store.types(), 6)) cases.push(['get_api', { name: t.name }])
for (const g of store.guidelines()) cases.push(['get_guideline', { topic: g.id }])
for (const r of store.recipes()) cases.push(['get_recipe', { id: r.id }])
for (const e of every(store.examples(), 3)) cases.push(['get_example', { id: e.id }])
for (const v of store.values().filter((x) => x.kind === 'directive')) cases.push(['get_api', { name: v.name }])
for (const topic of ['module-options', 'optional-peers', 'server-state']) cases.push(['get_setup', { target: 'nuxt', topic }])
cases.push(['get_setup', {}], ['get_setup', { target: 'nuxt' }], ['tokens', {}], ['tokens', { group: 'color' }], ['get_setup', { topic: 'locale-keys' }])
for (const q of ['button', 'background color', 'data table']) cases.push(['search', { query: q }], ['search', { query: q, kind: 'icon', limit: 50 }], ['tokens', { intent: q }])
for (const kind of [undefined, 'composable', 'directive', 'guideline', 'spec', 'recipe', 'example', 'token', 'nuxt']) cases.push(['search', kind ? { kind } : {}])
cases.push(['get_guideline', {}], ['get_recipe', {}], ['get_example', {}], ['check_template', { code: '<MButton variant="solid" />' }])

function call(tool: string, args: Record<string, unknown>, depth: number, problems: string[], mode?: string) {
  const at = `${tool} ${JSON.stringify(args)}`
  const def = byName.get(tool)
  if (!def) return problems.push(`unknown tool ${tool}`)
  const parsed = z.object(def.shape).strict().safeParse(args)
  if (!parsed.success) return problems.push(`${at}: ${parsed.error.issues[0]?.message}`)
  const result = runTool(def, parsed.data, ctx)
  const text = result.content.map((c) => c.text).join('\n')
  if (text.length > PAGE_CHARS + FOOTER) problems.push(`${at}: ${text.length} > ${PAGE_CHARS + FOOTER}`)
  if (result.isError) {
    if (/internal_error|failed/.test(JSON.stringify(result._meta ?? {}) + text.slice(0, 200))) problems.push(`${at}: ${text.slice(0, 200)}`)
    if (result.structuredContent) problems.push(`${at}: error with structuredContent`)
    return
  }
  const data = result.structuredContent as { mode?: string, kind?: string, pagination?: { next: { tool: string, args: Record<string, unknown> } | null } } | undefined
  if (def.outputSchema) {
    const check = def.outputSchema.safeParse(data)
    if (!check.success) return problems.push(`${at}: structuredContent ${check.error.issues[0]?.path.join('.')}: ${check.error.issues[0]?.message}`)
  } else if (data) return problems.push(`${at}: structuredContent without outputSchema`)
  const kind = data?.mode ?? data?.kind
  if (mode && kind && kind !== mode) problems.push(`${at}: next answer is "${kind}", expected "${mode}"`)
  const m = /Page \d+ of \d+\. Next: ([a-z_]+)\((\{.*\})\)$/.exec(text)
  const next = data?.pagination?.next ?? (m ? { tool: m[1]!, args: JSON.parse(m[2]!) as Record<string, unknown> } : null)
  if (next && depth < 2) call(next.tool, next.args, depth + 1, problems, kind)
}

describe('stronicowanie odpowiedzi wszystkich narzędzi', () => {
  it('strony mieszczą się w PAGE_CHARS, dane zgadzają się z outputSchema, a Next działa', () => {
    const problems: string[] = []
    for (const [tool, args] of cases) call(tool, args, 0, problems)
    expect(problems).toEqual([])
  }, 120_000)
})
