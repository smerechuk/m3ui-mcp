// Vue template parsing with @vue/compiler-sfc (loaded lazily: does not slow down server startup).
import { createRequire } from 'node:module'
import type { SFCTemplateBlock } from '@vue/compiler-sfc'

type SfcModule = typeof import('@vue/compiler-sfc')
type RootNode = NonNullable<SFCTemplateBlock['ast']>
export type TplNode = RootNode['children'][number]
export type ElNode = Extract<TplNode, { tag: string }>
type ElProp = ElNode['props'][number]
export type AttrNode = Extract<ElProp, { type: 6 }>
export type DirNode = Extract<ElProp, { type: 7 }>

export interface ScriptBlock {
  content: string
  startLine: number
  startColumn: number
}

export interface ParsedTemplate {
  /** Root nodes of the template (empty when there is no template or the parser reported an error). */
  nodes: TplNode[]
  /** Content of `<script>` / `<script setup>` blocks (concatenated) or null. */
  script: string | null
  scriptBlocks: ScriptBlock[]
  hasScript: boolean
  hasTemplate: boolean
  nuxtMarker: boolean
  errors: { message: string, line: number, column: number }[]
}

let sfc: SfcModule | null = null

function loadSfc(): SfcModule {
  if (!sfc) sfc = createRequire(import.meta.url)('@vue/compiler-sfc') as SfcModule
  return sfc
}

export function isElement(node: TplNode): node is ElNode {
  return node.type === 1
}

/** All elements in the tree (including `v-if`/`v-for` branches), in document order. */
export function* walkElements(nodes: TplNode[]): Generator<ElNode> {
  for (const node of nodes) {
    if (isElement(node)) {
      yield node
      yield* walkElements(node.children)
    } else if (node.type === 11) {
      yield* walkElements(node.children)
    } else if (node.type === 9) {
      for (const b of node.branches) yield* walkElements(b.children)
    }
  }
}

export function staticArg(d: DirNode): string | null
export function staticArg(d: DirNode, fallback: string): string | null
export function staticArg(d: DirNode, fallback: string | null = null): string | null {
  if (!d.arg) return fallback
  return d.arg.type === 4 && d.arg.isStatic ? d.arg.content : null
}

export function simpleExp(exp: DirNode['exp']): string | undefined {
  return exp?.type === 4 ? exp.content : undefined
}

/** Parses a full SFC file or just a template fragment (wrapped in `<template>`). */
export function parseTemplate(code: string): ParsedTemplate {
  const { parse } = loadSfc()
  const isSfc =
    /(^|\n)[ \t]*<(script|style)[\s>]/.test(code) ||
    /^\s*(?:<!--[\s\S]*?-->\s*)*<template(?:\s+(?!\s*(?:v-(?:if|else(?:-if)?|for|slot)\b|#))[^>]*|\s*)>/.test(code)
  const source = isSfc ? code : `<template>${code}</template>`
  const result = parse(source, { filename: 'check.vue' })
  const d = result.descriptor
  const scriptBlocks: ScriptBlock[] = [d.script, d.scriptSetup]
    .filter((b): b is NonNullable<typeof b> => Boolean(b?.content))
    .map(b => ({ content: b.content, startLine: b.loc.start.line, startColumn: b.loc.start.column }))
  const scripts = scriptBlocks.map(b => b.content)
  return {
    nodes: d.template?.ast?.children ?? [],
    script: scripts.length ? scripts.join('\n') : null,
    scriptBlocks,
    hasScript: scripts.length > 0 || /<script[\s>]/.test(code),
    hasTemplate: Boolean(d.template),
    nuxtMarker: /<!--\s*nuxt\s*-->/.test(code),
    errors: result.errors.map(e => {
      const loc = 'loc' in e ? e.loc : undefined
      return { message: e.message.split('\n')[0] ?? e.message, line: loc?.start.line ?? 1, column: loc?.start.column ?? 1 }
    })
  }
}

export interface ScriptImport {
  from: string
  names: string[]
  /** Original export names for aliased imports. */
  originals: Record<string, string>
  defaultName?: string
}

/** Named and default imports from the script (regex is sufficient: we do not execute code). */
export function scriptImports(script: string | null): ScriptImport[] {
  if (!script) return []
  const out: ScriptImport[] = []
  const namedRe = /import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g
  for (const m of script.matchAll(namedRe)) {
    const originals: Record<string, string> = {}
    const names = m[1]!
      .split(',')
      .map(s => s.trim().replace(/^type\s+/, ''))
      .filter(Boolean)
      .map(s => {
        const [original, local] = s.split(/\s+as\s+/).map(part => part.trim())
        const name = local ?? original!
        originals[name] = original!
        return name
      })
    out.push({ from: m[2]!, names, originals })
  }
  const defaultRe = /import\s+(?!type\b)([A-Za-z_$][\w$]*)\s*(?:,\s*\{[^}]*\})?\s*from\s*['"]([^'"]+)['"]/g
  for (const m of script.matchAll(defaultRe)) {
    out.push({ from: m[2]!, names: [], originals: {}, defaultName: m[1]! })
  }
  return out
}

/** Detects Nuxt-specific signals in an SFC (`<!-- nuxt -->`, `useM3*`, `definePageMeta`, `<NuxtLink>`, ...). */
export function hasNuxtSignals(code: string, script: string | null): boolean {
  if (/<!--\s*nuxt\s*-->/.test(code)) return true
  if (/<(?:NuxtLink|ClientOnly|NuxtPage|NuxtLayout)[\s>]/.test(code)) return true
  if (script && /\b(?:useM3[A-Z]\w*|definePageMeta|useNuxtApp|useRuntimeConfig|useAsyncData|useLazyFetch|useFetch|navigateTo)\s*\(/.test(script)) return true
  return false
}

export function dirModifiers(d: DirNode): string[] {
  return d.modifiers.map(m => (typeof m === 'string' ? m : m.content))
}

export function tagToPascal(tag: string): string {
  if (!tag.includes('-')) return tag
  return tag
    .split('-')
    .map(p => p.charAt(0).toUpperCase() + p.slice(1))
    .join('')
}

/** String literal values of a type union (`"a" | "b"`); null when the type allows non-literal values. */
export function stringUnion(type: string): string[] | null {
  const parts = type
    .split('|')
    .map(p => p.trim())
    .filter(Boolean)
  if (!parts.length) return null
  const values: string[] = []
  for (const p of parts) {
    const m = /^(["'])(.*)\1$/.exec(p)
    if (m) values.push(m[2]!)
    else if (p === 'undefined' || p === 'null') continue
    else return null
  }
  return values.length ? values : null
}

/**
 * String values of a union of string literals and named aliases of such unions (`CameraFacing`,
 * `"auto" | NavigationSuiteLayout`). `lookup` returns the source text that declares an alias; the declaration may span
 * several lines (`type X =\n  | 'a'\n  | 'b'`). Anything else in the union (boolean, string, an object type) means the
 * values cannot be listed: null. A plain literal union without aliases is also null here (stringUnion covers it).
 */
export function aliasUnion(type: string, lookup: (name: string) => string | undefined, depth = 0): string[] | null {
  if (depth > 4) return null
  const values: string[] = []
  let sawAlias = false
  for (const raw of type.split('|')) {
    const part = raw.trim()
    if (!part || part === 'undefined' || part === 'null') continue
    const literal = /^(["'])(.*)\1$/.exec(part)
    if (literal) { values.push(literal[2]!); continue }
    // A template literal over one alias (`${BaseTextVariant}-emphasized`): every value with the prefix and suffix
    const tpl = /^`([^`$]*)\$\{([A-Z][\w$]*)\}([^`$]*)`$/.exec(part)
    if (tpl) {
      const body = aliasBody(tpl[2]!, lookup(tpl[2]!))
      const inner = body ? aliasUnion(body, lookup, depth + 1) : null
      if (!inner) return null
      sawAlias = true
      values.push(...inner.map(v => `${tpl[1]}${v}${tpl[3]}`))
      continue
    }
    if (!/^[A-Z][\w$]*$/.test(part)) return null
    const rhs = aliasBody(part, lookup(part))
    const inner = rhs ? aliasUnion(rhs, lookup, depth + 1) : null
    if (!inner) return null
    sawAlias = true
    values.push(...inner)
  }
  // At the top level a plain literal union is stringUnion's job; inside an alias it is the answer.
  return values.length && (sawAlias || depth > 0) ? [...new Set(values)] : null
}

/** Right-hand side of `type Name = …` in a source text, joined across the lines of a multi-line union. */
function aliasBody(name: string, source: string | undefined): string | null {
  if (!source) return null
  const lines = source.split('\n')
  const at = lines.findIndex(l => l.replace(/^\s*export\s+/, '').startsWith(`type ${name} =`))
  if (at < 0) return null
  let body = lines[at]!.slice(lines[at]!.indexOf('=') + 1)
  for (let k = at + 1; k < lines.length && (/^\s*\|/.test(lines[k]!) || body.trim() === '' || /\|\s*$/.test(body)); k++) body += ` ${lines[k]}`
  return body.replace(/\/\/[^\n]*/g, '').replace(/;\s*$/, '').trim() || null
}

/** String literal from an expression `:prop="'abc'"`; null when it is not a simple literal. */
export function literalString(exp: string | undefined): string | null {
  if (!exp) return null
  const m = /^\s*(["'`])([^"'`$\\]*)\1\s*$/.exec(exp)
  return m ? (m[2] ?? null) : null
}
