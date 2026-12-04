import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { createContext } from '../../src/create-server.ts'
import { runTool } from '../../src/tool.ts'
import { allTools } from '../../src/tools/index.ts'

// Each tool, on a sample of the real data, in both formats and at small limits: the answer stays within maxChars,
// JSON parses, and every JSON "next" call passes the tool's own schema, runs without an error and continues the same
// kind of answer (a public tool routes by its arguments, so a next call missing one lands on a different answer).
const ctx = createContext()
const store = ctx.store
const byName = new Map(allTools.map((t) => [t.name, t]))
const every = <T>(list: T[], step: number) => list.filter((_, i) => i % step === 0)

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
cases.push(['get_guideline', {}], ['get_recipe', {}], ['get_example', {}])

function call(tool: string, args: Record<string, unknown>, depth: number, problems: string[], kind?: string) {
  const def = byName.get(tool)
  if (!def) return problems.push(`unknown tool ${tool}`)
  const parsed = z.object(def.shape).strict().safeParse(args)
  if (!parsed.success) return problems.push(`${tool} ${JSON.stringify(args)}: ${parsed.error.issues[0]?.message}`)
  const result = runTool(def, parsed.data, ctx)
  const text = result.content[0]!.text
  const max = (args.maxChars as number | undefined) ?? 6000
  if (text.length > max) problems.push(`${tool} ${JSON.stringify(args)}: ${text.length} > ${max}`)
  if (result.isError && / failed: /.test(text)) problems.push(`${tool} ${JSON.stringify(args)}: ${text.slice(0, 200)}`)
  if (args.format !== 'json') return
  let body: { ok?: boolean, kind?: string, truncated?: { next?: { tool: string, args: Record<string, unknown> } | null } }
  try {
    body = JSON.parse(text)
  } catch {
    return problems.push(`${tool} ${JSON.stringify(args)}: invalid JSON`)
  }
  if (kind && body.ok && body.kind !== kind) problems.push(`${tool} ${JSON.stringify(args)}: next answer is "${body.kind}", expected "${kind}"`)
  const next = body.truncated?.next
  if (next && depth < 2) call(next.tool, next.args, depth + 1, problems, body.kind)
}

describe('limity odpowiedzi wszystkich narzędzi', () => {
  it('mieszczą się w maxChars, dają poprawny JSON i działające wywołania next', () => {
    const problems: string[] = []
    for (const [tool, args] of cases) {
      for (const format of ['markdown', 'json']) {
        for (const maxChars of [1000, 2500, undefined]) call(tool, { ...args, format, ...(maxChars ? { maxChars } : {}) }, 0, problems)
      }
    }
    expect(problems).toEqual([])
  }, 120_000)
})
