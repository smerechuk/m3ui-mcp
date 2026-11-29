// Parsowanie szablonów Vue parserem @vue/compiler-sfc (ładowany leniwie: nie spowalnia startu serwera).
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
  /** Węzły główne szablonu (puste, gdy szablonu nie ma lub parser zgłosił błąd). */
  nodes: TplNode[]
  /** Treść bloków `<script>` / `<script setup>` (połączona) albo null. */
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

/** Wszystkie elementy w drzewie (z `v-if`/`v-for`), w kolejności dokumentu. */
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

/** Parsuje cały plik SFC albo sam fragment szablonu (owijany w `<template>`). */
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
  /** Oryginalne nazwy eksportów dla importów z aliasem. */
  originals: Record<string, string>
  defaultName?: string
}

/** Importy nazwane oraz domyślne ze skryptu (regex wystarczy: nie wykonujemy kodu). */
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

/** Wykrywa sygnały specyficzne dla Nuxta w SFC (`<!-- nuxt -->`, `useM3*`, `definePageMeta`, `<NuxtLink>`, ...). */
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

/** Wartości literałów tekstowych unii typu (`"a" | "b"`); null, gdy typ dopuszcza inne wartości niż literały. */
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

/** Literał tekstowy z wyrażenia `:prop="'abc'"`; null, gdy to nie jest prosty literał. */
export function literalString(exp: string | undefined): string | null {
  if (!exp) return null
  const m = /^\s*(["'`])([^"'`$\\]*)\1\s*$/.exec(exp)
  return m ? (m[2] ?? null) : null
}
