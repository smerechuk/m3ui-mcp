#!/usr/bin/env node
// check-examples.ts: validates all ```vue and ```ts code blocks from content/**/*.md:
//   1. Block extraction (skips blocks marked as pseudo-code)
//   2. Parsing with @vue/compiler-sfc + checkTemplate (src/tools/check-template.ts)
//   3. Generating temp files in .cache/examples-tmp/ + typecheck (vue-tsc / tsc) with Nuxt stub
//   4. SSR rendering (renderToString + createM3UI) >= 25 component and recipe examples without Vue errors or warnings
//
// Usage: node scripts/check-examples.ts [--json] [--quiet] [--ssr-all]
//   --ssr-all   render every Vue block on the server (Nuxt ones with their auto-imports added), not one per selected file

import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { parse as parseSfc, compileScript, compileTemplate } from '@vue/compiler-sfc'
import ts from 'typescript'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import {
  walk, readText, parseContentFile, CONTENT_DIRS, TOOL_ROOT, cmp,
} from './build-index.ts'
import { Store } from '../src/data.ts'
import { SearchEngine } from '../src/search.ts'
import { checkTemplate } from '../src/tools/check-template.ts'

const PSEUDO_RE = /(?:^|\n)\s*(?:<!--\s*pseudo\b|\/\/\s*pseudo\b)|(^|\s)pseudo(?:-?code)?(\s|$)/i

// ─── 1. Code block extraction from content/**/*.md ───────────────────────────────────────────────

function scanMarkdownFenceBlocks(text: string, file: string): any {
  const out: any[] = []
  const unclosed: any[] = []
  const lines = text.split('\n')
  let block: any = null
  lines.forEach((line, i) => {
    if (block) {
      if (line.trim().startsWith(block.fence) && line.trim().replace(/[`~]/g, '') === '') {
        out.push({
          file,
          lang: block.lang,
          info: block.info,
          nuxt: block.lang === 'vue' && block.lines.length > 0 && block.lines[0].trim() === '<!-- nuxt -->',
          code: block.lines.join('\n'),
          line: block.line,
          codeLine: block.line + 1,
          section: null,
        })
        block = null
      } else {
        block.lines.push(line)
      }
      return
    }
    const m = line.match(/^\s*(`{3,}|~{3,})\s*([\w-]*)(.*)$/)
    if (m) block = { fence: m[1], lang: m[2] || 'text', info: (m[3] || '').trim(), lines: [] as string[], line: i + 1 }
  })
  if (block) unclosed.push({ file, line: block.line, lang: block.lang })
  return { blocks: out, unclosed }
}

export function extractExampleBlocks(contentDir = path.join(TOOL_ROOT, 'content')): any {
  const blocks: any[] = []
  const skippedPseudo: any[] = []
  const unclosedFences: any[] = []
  const seenFiles = new Set<string>()

  for (const [dir, kind] of CONTENT_DIRS) {
    for (const rel of walk(path.join(contentDir, dir), (f) => f.endsWith('.md'))) {
      const file = `${dir}/${rel}`
      seenFiles.add(file)
      const parsed = parseContentFile(readText(path.join(contentDir, file)), kind, file)
      const fences = scanMarkdownFenceBlocks(readText(path.join(contentDir, file)), file)
      unclosedFences.push(...fences.unclosed)
      for (const b of parsed.allCode) {
        if (b.lang !== 'vue' && b.lang !== 'ts') continue
        if (PSEUDO_RE.test(b.code)) {
          skippedPseudo.push({ file, line: b.codeLine, lang: b.lang })
          continue
        }
        blocks.push({
          file,
          kind,
          lang: b.lang,
          nuxt: b.nuxt,
          code: b.code,
          line: b.line,
          codeLine: b.codeLine,
          section: b.section ?? null,
        })
      }
    }
  }

  // Any .md files directly in content/ (e.g. gaps.md)
  for (const rel of walk(contentDir, (f) => f.endsWith('.md') && !f.includes('/'))) {
    if (seenFiles.has(rel)) continue
    const text = readText(path.join(contentDir, rel))
    const fences = scanMarkdownFenceBlocks(text, rel)
    unclosedFences.push(...fences.unclosed)
    for (const b of fences.blocks) {
      if (b.lang !== 'vue' && b.lang !== 'ts') continue
      if (PSEUDO_RE.test(`${b.info}\n${b.code}`)) {
        skippedPseudo.push({ file: rel, line: b.codeLine, lang: b.lang })
        continue
      }
      blocks.push({ ...b, kind: 'doc' })
    }
  }

  const vueBlocks = blocks.filter((b) => b.lang === 'vue')
  const tsBlocks = blocks.filter((b) => b.lang === 'ts')
  return {
    blocks,
    vueBlocks,
    tsBlocks,
    totalBlocks: blocks.length,
    skippedPseudo,
    unclosedFences,
  }
}

// ─── 2. Sprawdzenie @vue/compiler-sfc + checkTemplate ─────────────────────────────────────────────

export function checkVueTemplates(vueBlocks: any[], {
  dataDir = path.join(TOOL_ROOT, 'data'),
  cacheDir = path.join(TOOL_ROOT, '.cache'),
} = {}): any {
  const store = new Store({ dataDir, cacheDir })
  const engine = new SearchEngine(store)
  const ctx = { store, engine }

  const sfcErrors: any[] = []
  const errors: any[] = []
  const warnings: any[] = []

  for (const b of vueBlocks) {
    const parsed = parseSfc(b.code, { filename: `${b.file}:L${b.codeLine}.vue` })
    for (const err of parsed.errors) {
      sfcErrors.push({
        file: b.file,
        line: b.codeLine + ((err as any).loc?.start?.line ?? 1) - 1,
        code: 'sfc-parse',
        message: String(err.message).split('\n')[0],
      })
    }

    const res = checkTemplate(b.code, ctx, b.nuxt ? 'nuxt' : 'auto')
    for (const iss of res.issues) {
      const entry = {
        file: b.file,
        line: b.codeLine + iss.line - 1,
        code: iss.code,
        tag: iss.tag,
        message: iss.message,
      }
      if (iss.severity === 'error') errors.push(entry)
      else if (iss.severity === 'warning') warnings.push(entry)
    }
  }

  return {
    checked: vueBlocks.length,
    sfcErrors,
    errors,
    warnings,
  }
}

// ─── 3. Generacja .cache/examples-tmp/ + typecheck (vue-tsc / tsc) ─────────────────────────────────

function namedFileHint(block: any): string | null {
  const first = block.code.split('\n')[0]?.trim() ?? ''
  const m = block.lang === 'vue'
    ? first.match(/^<!--\s*([\w./-]+\.vue)\s*-->$/)
    : first.match(/^\/\/\s*([\w./-]+\.ts)(?:[:\s].*)?$/)
  if (!m) return null
  const hint = m[1]
  const normalized = path.posix.normalize(hint)
  if (path.posix.isAbsolute(hint) || normalized === '..' || normalized.startsWith('../') || normalized.includes('/../')) return null
  return normalized
}

const WORKSPACE_MARKER = '.m3ui-examples-workspace'

/** Removes only the workspace directory marked by this validator; nothing outside it. */
export function prepareWorkspace(tmpDir: string): string {
  const root = path.resolve(tmpDir)
  if (path.basename(root) !== 'examples-tmp' && !path.basename(root).startsWith('m3ui-examples-')) {
    throw new Error(`Examples workspace must be named examples-tmp or m3ui-examples-*: ${root}`)
  }
  if (root === path.parse(root).root || root === path.resolve(TOOL_ROOT) || root === path.resolve(path.join(TOOL_ROOT, '.cache'))) {
    throw new Error(`Refusing unsafe examples workspace: ${root}`)
  }
  const marker = path.join(root, WORKSPACE_MARKER)
  if (fs.existsSync(root)) {
    if (fs.lstatSync(root).isSymbolicLink() || !fs.lstatSync(root).isDirectory()) throw new Error(`Examples workspace must be a real directory: ${root}`)
    if (!fs.existsSync(marker)) {
      // One-time migration of the old cache only in the canonical project directory.
      const legacy = root === path.resolve(TOOL_ROOT, '.cache', 'examples-tmp')
        && ['tsconfig.vue.json', 'tsconfig.nuxt.json', 'tsconfig.ts-plain.json', 'tsconfig.ts-nuxt.json'].every(file => fs.existsSync(path.join(root, file)))
      if (!legacy) throw new Error(`Refusing to remove unmarked directory: ${root}. Use a dedicated temporary directory.`)
    }
  }
  fs.rmSync(root, { recursive: true, force: true })
  fs.mkdirSync(root, { recursive: true })
  fs.writeFileSync(marker, 'Created by m3ui-mcp scripts/check-examples.ts. Safe to remove.\n')
  return root
}

/** All paths from documentation content must stay inside the workspace directory. */
export function workspacePath(root: string, ...segments: string[]): string {
  const base = path.resolve(root)
  const target = path.resolve(base, ...segments)
  if (target === base || !target.startsWith(base + path.sep)) throw new Error(`Example path escapes its workspace: ${segments.join('/')}`)
  let current = base
  for (const part of path.relative(base, target).split(path.sep)) {
    current = path.join(current, part)
    if (fs.existsSync(current) && fs.lstatSync(current).isSymbolicLink()) throw new Error(`Symlinks are not allowed in examples workspace: ${current}`)
  }
  return target
}

function isNuxtTsBlock(block: any): boolean {
  if (/^\s*m3ui:\s*\{/.test(block.code)) return true
  if (/defineNuxtConfig|defineNuxtPlugin|defineEventHandler|getCookie|setCookie|useM3[A-Z]|useCookie|useState|useFetch|useAsyncData|shallowRef|onScopeDispose/.test(block.code)) {
    return true
  }
  const hint = namedFileHint(block)
  if (hint && /^(app|server|plugins|tests\/app)\//.test(hint)) return true
  return false
}

function buildNuxtEnvDts(api: any): string {
  const compEntries = api.components
    .map((c: any) => `    ${c.name}: typeof import('${c.import}')['${c.name}']`)
    .join('\n')
  const compGlobals = api.components
    .map((c: any) => `  const ${c.name}: typeof import('${c.import}')['${c.name}']`)
    .join('\n')
  const useDecls = api.values
    .filter((v: any) => /^use[A-Z]/.test(v.name))
    .map((v: any) => `  const useM3${v.name.slice(3)}: typeof import('${v.import}')['${v.name}']`)
    .join('\n')

  return `export {}
declare module 'vue' {
  export interface GlobalComponents {
${compEntries}
  }
  export interface ComponentCustomProperties {
    navigateTo: (to: any, opts?: any) => Promise<any>
    reloadNuxtApp: (opts?: any) => void
    countLabel: (count: number, forms: readonly [string, string, string]) => string
  }
}
declare global {
  // Nuxt adds these to import.meta (build-time flags)
  interface ImportMeta { client: boolean, server: boolean, dev: boolean }
  const ref: typeof import('vue')['ref']
  const shallowRef: typeof import('vue')['shallowRef']
  const computed: typeof import('vue')['computed']
  const reactive: typeof import('vue')['reactive']
  const readonly: typeof import('vue')['readonly']
  const watch: typeof import('vue')['watch']
  const watchEffect: typeof import('vue')['watchEffect']
  const onMounted: typeof import('vue')['onMounted']
  const onUnmounted: typeof import('vue')['onUnmounted']
  const onBeforeMount: typeof import('vue')['onBeforeMount']
  const onBeforeUnmount: typeof import('vue')['onBeforeUnmount']
  const onScopeDispose: typeof import('vue')['onScopeDispose']
  const nextTick: typeof import('vue')['nextTick']
  const toRef: typeof import('vue')['toRef']
  const toRefs: typeof import('vue')['toRefs']
  const unref: typeof import('vue')['unref']
  const isRef: typeof import('vue')['isRef']
  const useTemplateRef: typeof import('vue')['useTemplateRef']
  const useId: typeof import('vue')['useId']
  const useSlots: typeof import('vue')['useSlots']
  const useAttrs: typeof import('vue')['useAttrs']
  const markRaw: typeof import('vue')['markRaw']
  type Ref<T = any> = import('vue').Ref<T>
  type ComputedRef<T = any> = import('vue').ComputedRef<T>
  function definePageMeta(meta: Record<string, any>): void
  function defineNuxtConfig(config: Record<string, any>): any
  function defineNuxtPlugin(fn: (...args: any[]) => any): any
  function defineEventHandler(fn: (event: any) => any): any
  function getCookie(event: any, name: string): string | undefined
  function setCookie(event: any, name: string, value: string, opts?: any): void
  function $fetch<T = any>(url: string, opts?: any): Promise<T>
  function navigateTo(to: any, opts?: any): Promise<any>
  function reloadNuxtApp(opts?: any): void
  function useRouter(): {
    push: (to: any) => Promise<any>
    replace: (to: any) => Promise<any>
    back: () => void
    currentRoute: import('vue').Ref<any>
    beforeEach: (guard: any) => () => void
    afterEach: (hook: any) => () => void
    onError: (handler: any) => () => void
  }
  function useRoute(): {
    params: Record<string, any>
    query: Record<string, any>
    path: string
    fullPath: string
    meta: Record<string, any>
  }
  function useState<T>(key: string, init?: () => T): import('vue').Ref<T>
  function useCookie<T = string | null>(name: string, opts?: any): import('vue').Ref<T>
  function useFetch<T = any>(url: any, opts: { default: () => T; [k: string]: any }): {
    data: import('vue').Ref<T>
    pending: import('vue').Ref<boolean>
    status: import('vue').Ref<'idle' | 'pending' | 'success' | 'error'>
    error: import('vue').Ref<any>
    refresh: () => Promise<void>
  }
  function useFetch<T = any>(url: any, opts?: { onResponseError?: (ctx: { response: { status: number, _data?: any } }) => void, onRequestError?: (ctx: { error: Error }) => void, [k: string]: any }): {
    data: import('vue').Ref<T | null>
    pending: import('vue').Ref<boolean>
    status: import('vue').Ref<'idle' | 'pending' | 'success' | 'error'>
    error: import('vue').Ref<any>
    refresh: () => Promise<void>
  }
  function useAsyncData<T = any>(key: string, fn: () => Promise<T>, opts: { default: () => T; [k: string]: any }): {
    data: import('vue').Ref<T>
    pending: import('vue').Ref<boolean>
    status: import('vue').Ref<'idle' | 'pending' | 'success' | 'error'>
    error: import('vue').Ref<any>
    refresh: () => Promise<void>
  }
  function useAsyncData<T = any>(key: string, fn: () => Promise<T>, opts?: Record<string, any>): {
    data: import('vue').Ref<T | null>
    pending: import('vue').Ref<boolean>
    status: import('vue').Ref<'idle' | 'pending' | 'success' | 'error'>
    error: import('vue').Ref<any>
    refresh: () => Promise<void>
  }
  function useRuntimeConfig(): Record<string, any>
  function useNuxtApp(): Record<string, any>
  function useHead(input: any): void
  function useSeoMeta(input: any): void
  // Local composables / helpers from screen recipes
  function useConfirm(): {
    pending: import('vue').ShallowRef<{ title: string; message: string; confirmLabel?: string; cancelLabel?: string; danger?: boolean; resolve: (ok: boolean) => void } | null>
    ask: (opts: { title: string; message: string; confirmLabel?: string; cancelLabel?: string; danger?: boolean }) => Promise<boolean>
    settle: (confirmed: boolean) => void
  }
  function useMySettings(): {
    settings: import('vue').ComputedRef<{ vibrate: boolean; sound: boolean; keepAwake: boolean; startScreen: 'work' | 'baskets' }>
    set: <K extends 'vibrate' | 'sound' | 'keepAwake' | 'startScreen'>(key: K, value: { vibrate: boolean; sound: boolean; keepAwake: boolean; startScreen: 'work' | 'baskets' }[K]) => void
  }
  function useUndoable(): {
    run: (opts: { message: string; apply: () => void; revert: () => void; commit: () => Promise<void> }) => void
  }
  function countLabel(count: number, forms: readonly [string, string, string]): string
  const m3uiPl: Record<string, string>
${compGlobals}
${useDecls}
}
`
}

const PEER_STUBS_DTS = `// Stubs for optional modules (peerDependencies) and Vite assets not present in m3ui-mcp
declare module '*.css' {}
declare module '*?inline' {
  const src: string
  export default src
}
declare module '*?url' {
  const src: string
  export default src
}
declare module '*?worker&url' {
  const src: string
  export default src
}
declare module '@tailwindcss/vite' {
  export default function tailwindcss(): any
}
declare module 'maplibre-gl' {
  export type LngLatLike = [number, number] | { lng: number; lat: number } | { lon: number; lat: number }
  export type GeoJSONSourceSpecification = {
    type: 'geojson'
    data: any
    cluster?: boolean
    clusterRadius?: number
    promoteId?: string
    tolerance?: number
  }
  export type BackgroundLayerSpecification = { id: string; type: 'background'; [k: string]: any }
  export type LayerSpecification = {
    id: string
    type: string
    source?: string
    filter?: any
    paint?: Record<string, any>
    layout?: Record<string, any>
    metadata?: Record<string, any>
    [k: string]: any
  }
  export type StyleSpecification = {
    version: 8
    name?: string
    metadata?: Record<string, any>
    sources: Record<string, any>
    layers: LayerSpecification[]
    [k: string]: any
  }
  export type MapLayerMouseEvent = { features?: any[]; lngLat: { lng: number; lat: number }; [k: string]: any }
  export class NavigationControl { constructor(opts?: any) }
  export class ScaleControl { constructor(opts?: any) }
  export class GeolocateControl { constructor(opts?: any) }
  export class FullscreenControl { constructor(opts?: any) }
  export class AttributionControl { constructor(opts?: any) }
  export class Map { constructor(opts?: any); [k: string]: any }
  export class Marker { constructor(opts?: any); [k: string]: any }
  export class Popup { constructor(opts?: any); [k: string]: any }
  export function setRTLTextPlugin(...args: any[]): void
}
declare module '@vueuse/core' {
  export function useMediaQuery(query: string): import('vue').Ref<boolean>
  export function useMediaQuery(query: import('vue').MaybeRefOrGetter<string>): import('vue').Ref<boolean>
}
declare module 'vue-router' {
  export function useRouter(): {
    push: (to: any) => Promise<any>
    replace: (to: any) => Promise<any>
    back: () => void
    currentRoute: import('vue').Ref<any>
    beforeEach: (guard: any) => () => void
    afterEach: (hook: any) => () => void
    onError: (handler: any) => () => void
  }
  export function useRoute(): {
    params: Record<string, any>
    query: Record<string, any>
    path: string
    fullPath: string
    meta: Record<string, any>
  }
}
`

// The bin argument is the JavaScript entry of vue-tsc / tsc, run with the current Node: node_modules/.bin/* is a shell script
// or a .cmd shim on Windows and cannot be spawned directly.
function runChecker(bin: string, cfgPath: string, tmpDir: string, metaByRel: Map<string, any>): any[] {
  let rawOut: string
  let ok = true
  try {
    rawOut = execFileSync(process.execPath, [bin, '-p', cfgPath], { encoding: 'utf8', stdio: 'pipe', maxBuffer: 16 * 1024 * 1024 })
  } catch (err: any) {
    ok = false
    rawOut = `${err.stdout ?? ''}\n${err.stderr ?? ''}`
    if (!rawOut.trim()) rawOut = err.message || `Checker exited with status ${err.status ?? 'unknown'}`
  }

  const diagnostics: any[] = []
  // vue-tsc on Windows ends lines with CRLF: `(.+)$` would not match and every diagnostic would collapse into one "TSC"
  for (const line of rawOut.split(/\r?\n/)) {
    const m = line.match(/^(.+?)\((\d+),(\d+)\):\s+error\s+(TS\d+):\s+(.+)$/)
    if (!m) continue
    const absOrRel = path.isAbsolute(m[1]!) ? m[1]! : path.resolve(m[1]!)
    const rel = path.relative(tmpDir, absOrRel).split(path.sep).join('/')
    const info = metaByRel.get(rel)
    diagnostics.push({
      tmpFile: rel,
      file: info?.file ?? rel,
      line: info ? info.line + Number(m[2]) - 1 - (info.lineShift ?? 0) : Number(m[2]),
      column: Number(m[3]),
      code: m[4],
      message: m[5],
    })
  }
  if (!ok && diagnostics.length === 0) {
    diagnostics.push({ tmpFile: path.basename(cfgPath), file: path.basename(cfgPath), line: 1, column: 1, code: 'TSC', message: rawOut.trim() || 'Checker failed without diagnostics' })
  }
  return diagnostics
}

export function typecheckExamples(blocks: any[], {
  tmpDir = path.join(TOOL_ROOT, '.cache', 'examples-tmp'),
  pkgDir = path.join(TOOL_ROOT, 'node_modules', '@m3ui-vue', 'm3ui-vue'),
} = {}): any {
  tmpDir = prepareWorkspace(tmpDir)
  fs.mkdirSync(path.join(tmpDir, 'vue'), { recursive: true })
  fs.mkdirSync(path.join(tmpDir, 'nuxt'), { recursive: true })
  fs.mkdirSync(path.join(tmpDir, 'ts-plain'), { recursive: true })
  fs.mkdirSync(path.join(tmpDir, 'ts-nuxt'), { recursive: true })

  const api = JSON.parse(fs.readFileSync(path.join(pkgDir, 'dist', 'api.json'), 'utf8'))
  fs.writeFileSync(path.join(tmpDir, 'nuxt', 'env.d.ts'), buildNuxtEnvDts(api))
  fs.writeFileSync(path.join(tmpDir, 'peers.d.ts'), PEER_STUBS_DTS)

  // Quick ./App.vue stub for main.ts examples
  const appStubDts = `declare module '*/App.vue' {
  import type { DefineComponent } from 'vue'
  const comp: DefineComponent<{}, {}, any>
  export default comp
}
`
  fs.writeFileSync(path.join(tmpDir, 'app-stub.d.ts'), appStubDts)

  const metaByRel = new Map<string, any>()
  const bySourceFile = new Map<string, any[]>()
  for (const b of blocks) {
    if (!bySourceFile.has(b.file)) bySourceFile.set(b.file, [])
    bySourceFile.get(b.file)!.push(b)
  }

  let idx = 0
  for (const [sourceFile, fileBlocks] of bySourceFile) {
    const slug = sourceFile.replace(/[^\w.-]/g, '_')
    // Collect named helper files within the same document (e.g. <!-- FloorCount.vue -->, // player.ts, // app/locales/pl.ts)
    const siblingVue = fileBlocks.filter((b) => b.lang === 'vue' && namedFileHint(b))
    const siblingTs = fileBlocks.filter((b) => b.lang === 'ts' && namedFileHint(b))

    for (let i = 0; i < fileBlocks.length; i++) {
      const b = fileBlocks[i]!
      idx++
      const baseName = `block_${idx}_L${b.codeLine}`
      if (b.lang === 'vue') {
        const sub = b.nuxt ? 'nuxt' : 'vue'
        const dirRel = `${sub}/${slug}`
        const dirAbs = workspacePath(tmpDir, dirRel)
        fs.mkdirSync(dirAbs, { recursive: true })

        // Expose named sibling components in the same folder (e.g. ./FloorCount.vue)
        for (const sib of siblingVue) {
          const hint = namedFileHint(sib)
          if (!hint) continue
          const sibAbs = workspacePath(dirAbs, hint)
          fs.mkdirSync(path.dirname(sibAbs), { recursive: true })
          fs.writeFileSync(sibAbs, `${sib.code}\n`)
        }
        for (const sib of siblingTs) {
          const hint = namedFileHint(sib)
          if (!hint) continue
          const sibAbs = workspacePath(dirAbs, hint)
          fs.mkdirSync(path.dirname(sibAbs), { recursive: true })
          fs.writeFileSync(sibAbs, `${sib.code}\n`)
        }
        // If a block imports a local component `./Foo.vue` not named in a comment,
        // use the preceding Vue block from the same document.
        for (const m of b.code.matchAll(/import\s+\w+\s+from\s+['"]\.\/([\w-]+\.vue)['"]/g)) {
          const targetName = m[1]
          const targetAbs = workspacePath(dirAbs, targetName)
          if (!fs.existsSync(targetAbs)) {
            const prevVue = fileBlocks.slice(0, i).reverse().find((p) => p.lang === 'vue')
            if (prevVue) fs.writeFileSync(targetAbs, `${prevVue.code}\n`)
          }
        }

        const hint = namedFileHint(b)
        const fileName = hint && !hint.includes('/') ? hint : `${baseName}.vue`
        const rel = `${dirRel}/${fileName}`
        const abs = workspacePath(tmpDir, rel)
        fs.writeFileSync(abs, `${b.code}\n`)
        metaByRel.set(rel, { file: b.file, line: b.codeLine, nuxt: b.nuxt })
      } else if (b.lang === 'ts') {
        const nuxtTs = isNuxtTsBlock(b)
        const sub = nuxtTs ? 'ts-nuxt' : 'ts-plain'
        const dirRel = `${sub}/${slug}`
        const dirAbs = workspacePath(tmpDir, dirRel)
        fs.mkdirSync(dirAbs, { recursive: true })

        for (const sib of siblingTs) {
          const hint = namedFileHint(sib)
          if (!hint || isNuxtTsBlock(sib) !== nuxtTs) continue
          const sibAbs = workspacePath(dirAbs, hint)
          fs.mkdirSync(path.dirname(sibAbs), { recursive: true })
          fs.writeFileSync(sibAbs, `${sib.code}\n`)
        }
        // For tests using ../../app/locales/pl and main.ts with ./locales/pl in recipes/polish-locale.md:
        if (!nuxtTs) {
          const plSib = siblingTs.find((s) => namedFileHint(s) === 'app/locales/pl.ts')
          if (plSib) {
            for (const alias of ['app/locales/pl.ts', 'locales/pl.ts']) {
              const aliasAbs = workspacePath(dirAbs, alias)
              fs.mkdirSync(path.dirname(aliasAbs), { recursive: true })
              fs.writeFileSync(aliasAbs, `${plSib.code}\n`)
            }
          }
        }

        let code = b.code
        let lineShift = 0
        // nuxt.config.ts property excerpt (`m3ui: { ... }`) from nuxt/module-options.md
        if (/^\s*m3ui:\s*\{/.test(code)) {
          code = `const _nuxtConfigExcerpt = {\n${code}\n}`
          lineShift = 1
        }
        // 3-wierszowy wycinek ilustracyjny w foundations/dark-mode-and-contrast.md (## In M3UI)
        if (b.file === 'foundations/dark-mode-and-contrast.md' && !/\bimport\b/.test(code)) {
          code = `import { useTheme, useColorPalette } from '@m3ui-vue/m3ui-vue'\n${code}`
          lineShift = 1
        }

        const hint = namedFileHint(b)
        const rel = hint && !hint.endsWith('.config.ts') && !hint.startsWith('main')
          ? `${dirRel}/${hint}`
          : `${dirRel}/${baseName}.ts`
        const abs = workspacePath(tmpDir, rel)
        fs.mkdirSync(path.dirname(abs), { recursive: true })
        fs.writeFileSync(abs, `${code}\n`)
        metaByRel.set(rel, { file: b.file, line: b.codeLine, lineShift, nuxt: nuxtTs })
      }
    }
  }

  const baseCompilerOpts = {
    target: 'es2024',
    module: 'esnext',
    moduleResolution: 'bundler',
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    jsx: 'preserve',
    moduleDetection: 'force',
    lib: ['es2024', 'dom', 'dom.iterable'],
    types: ['node'],
    paths: {
      vue: ['../../node_modules/vue'],
      'vue/*': ['../../node_modules/vue/*'],
      '@vue/reactivity': ['../../node_modules/@vue/reactivity'],
    },
  }

  const cfgs = [
    {
      name: 'tsconfig.vue.json',
      bin: path.join(TOOL_ROOT, 'node_modules', 'vue-tsc', 'bin', 'vue-tsc.js'),
      data: { compilerOptions: baseCompilerOpts, include: ['vue/**/*.vue', 'peers.d.ts'] },
    },
    {
      name: 'tsconfig.nuxt.json',
      bin: path.join(TOOL_ROOT, 'node_modules', 'vue-tsc', 'bin', 'vue-tsc.js'),
      data: { compilerOptions: baseCompilerOpts, include: ['nuxt/**/*.vue', 'nuxt/env.d.ts', 'peers.d.ts'] },
    },
    {
      name: 'tsconfig.ts-plain.json',
      bin: path.join(TOOL_ROOT, 'node_modules', 'typescript', 'bin', 'tsc'),
      data: { compilerOptions: baseCompilerOpts, include: ['ts-plain/**/*.ts', 'peers.d.ts', 'app-stub.d.ts'] },
    },
    {
      name: 'tsconfig.ts-nuxt.json',
      bin: path.join(TOOL_ROOT, 'node_modules', 'typescript', 'bin', 'tsc'),
      data: { compilerOptions: baseCompilerOpts, include: ['ts-nuxt/**/*.ts', 'nuxt/env.d.ts', 'peers.d.ts', 'app-stub.d.ts'] },
    },
  ]

  const diagnostics: any[] = []
  for (const cfg of cfgs) {
    const cfgPath = path.join(tmpDir, cfg.name)
    fs.writeFileSync(cfgPath, `${JSON.stringify(cfg.data, null, 2)}\n`)
    diagnostics.push(...runChecker(cfg.bin, cfgPath, tmpDir, metaByRel))
  }

  diagnostics.sort((a, b) => cmp(a.file, b.file) || a.line - b.line || cmp(a.code, b.code))
  return {
    generatedFiles: metaByRel.size,
    tmpDir,
    diagnostics,
  }
}

// ─── 4. Renderowanie SSR (renderToString + createM3UI) ───────────────────────────────────────────

const SSR_COMPONENT_CANDIDATES = [
  'components/MAlert.md',
  'components/MAvatar.md',
  'components/MBadge.md',
  'components/MButton.md',
  'components/MButtonGroup.md',
  'components/MCard.md',
  'components/MCheckbox.md',
  'components/MChip.md',
  'components/MCircleProgressBar.md',
  'components/MDataTable.md',
  'components/MDivider.md',
  'components/MEmptyState.md',
  'components/MExpansionPanel.md',
  'components/MFab.md',
  'components/MIcon.md',
  'components/MIconButton.md',
  'components/MList.md',
  'components/MLoadingIndicator.md',
  'components/MPagination.md',
  'components/MProgressBar.md',
  'components/MRadio.md',
  'components/MSearchField.md',
  'components/MSegmentedButton.md',
  'components/MSelect.md',
  'components/MSkeleton.md',
  'components/MSlider.md',
  'components/MSpinner.md',
  'components/MStatCard.md',
  'components/MSwitch.md',
  'components/MTabs.md',
  'components/MText.md',
  'components/MTextField.md',
  'components/MTimeline.md',
  'components/MToolbar.md',
]

const VUE_AUTO_IMPORTS = [
  'ref', 'computed', 'reactive', 'readonly', 'watch', 'watchEffect', 'onMounted', 'onBeforeMount', 'onBeforeUnmount',
  'onUnmounted', 'onUpdated', 'nextTick', 'shallowRef', 'shallowReactive', 'toRef', 'toRefs', 'toValue', 'unref', 'isRef',
  'h', 'provide', 'inject', 'useTemplateRef', 'useId', 'useSlots', 'useAttrs', 'markRaw', 'triggerRef', 'customRef',
  'defineComponent', 'effectScope', 'onScopeDispose',
]
const NUXT_STUB_NAMES = [
  'useState', 'useHead', 'useSeoMeta', 'definePageMeta', 'useNuxtApp', 'useRuntimeConfig', 'navigateTo', 'useRoute',
  'useRouter', 'useFetch', 'useLazyFetch', 'useAsyncData', '$fetch', 'useCookie', 'useRequestHeaders', 'callOnce',
  'ClientOnly', 'NuxtLink', 'NuxtPage', 'NuxtLayout',
]
// Minimal server-side stand-ins for the Nuxt auto-imports the examples use (no real Nuxt app is started).
const NUXT_STUBS = `import { defineComponent, h, ref } from 'vue'
const states = new Map()
export const useState = (key, init) => {
  if (typeof key === 'function') { init = key; key = Symbol('state') }
  if (!states.has(key)) states.set(key, ref(init ? init() : undefined))
  return states.get(key)
}
export const useHead = () => {}
export const useSeoMeta = () => {}
export const definePageMeta = () => {}
export const useNuxtApp = () => ({ isHydrating: false, $config: { public: {} }, hook() {}, provide() {} })
export const useRuntimeConfig = () => ({ public: {} })
export const navigateTo = async () => {}
export const useRoute = () => ({ path: '/', fullPath: '/', hash: '', name: 'index', params: {}, query: {}, meta: {} })
export const useRouter = () => ({ push: async () => {}, replace: async () => {}, back() {}, beforeEach: () => () => {}, afterEach: () => () => {}, onError: () => () => {}, currentRoute: ref(useRoute()) })
export const useAsyncData = (...args) => {
  const opts = args.find((a) => a && typeof a === 'object') ?? {}
  return { data: ref(opts.default ? opts.default() : null), pending: ref(false), status: ref('success'), error: ref(null), refresh: async () => {}, execute: async () => {}, clear() {} }
}
export const useFetch = useAsyncData
export const useLazyFetch = useAsyncData
export const $fetch = async () => null
export const useCookie = (_key, opts = {}) => ref(opts.default ? opts.default() : undefined)
export const useRequestHeaders = () => ({})
export const callOnce = async (key, fn) => { await (typeof key === 'function' ? key() : fn?.()) }
export const ClientOnly = defineComponent({ setup(_, { slots }) { return () => slots.fallback?.() ?? slots.placeholder?.() ?? null } })
export const NuxtPage = defineComponent({ setup() { return () => h('div', { 'data-nuxt-page': '' }) } })
export const NuxtLayout = defineComponent({ setup(_, { slots }) { return () => slots.default?.() } })
export const NuxtLink = defineComponent({ props: { to: null }, setup(p, { slots }) { return () => h('a', { href: typeof p.to === 'string' ? p.to : '#' }, slots.default?.()) } })
`

/**
 * Turns a `<!-- nuxt -->` example into a plain SFC: adds the imports Nuxt would add (Vue APIs, M3UI components,
 * `useM3*` composables) and points Nuxt's own auto-imports at server stand-ins.
 */
export function nuxtAsPlain(code: string, api: any, stubsUrl: string): string {
  const declared = new Set<string>()
  for (const m of code.matchAll(/\bimport\s*(?:type\s*)?\{([^}]*)\}/g)) {
    for (const part of m[1]!.split(',')) {
      const name = part.trim().split(/\s+as\s+/).pop()?.replace(/^type\s+/, '').trim()
      if (name) declared.add(name)
    }
  }
  for (const m of code.matchAll(/\bimport\s+([A-Za-z_$][\w$]*)\s+from/g)) declared.add(m[1]!)
  for (const m of code.matchAll(/\b(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/g)) declared.add(m[1]!)
  const has = (name: string) => !declared.has(name) && new RegExp(`(?<![\\w$.-])${name.replace('$', '\\$')}(?![\\w$-])`).test(code)
  const kebab = (name: string) => name.replace(/\B([A-Z])/g, '-$1').toLowerCase() // same as Vue's hyphenate

  const byEntry = new Map<string, string[]>()
  const add = (entry: string, spec: string) => byEntry.set(entry, [...(byEntry.get(entry) ?? []), spec])
  for (const c of api.components ?? []) {
    if (!declared.has(c.name) && (has(c.name) || new RegExp(`<${kebab(c.name)}[\\s/>]`).test(code))) add(c.import, c.name)
  }
  for (const v of api.values ?? []) {
    if (!/^use[A-Z]/.test(v.name)) continue
    const alias = `useM3${v.name.slice(3)}`
    if (has(alias)) add(v.import, `${v.name} as ${alias}`)
  }
  const vue = VUE_AUTO_IMPORTS.filter(has)
  const nuxt = NUXT_STUB_NAMES.filter((n) => has(n) || (/^[A-Z]/.test(n) && new RegExp(`<${kebab(n)}[\\s/>]`).test(code)))
  const lines = [
    ...(vue.length ? [`import { ${vue.join(', ')} } from 'vue'`] : []),
    ...(nuxt.length ? [`import { ${nuxt.join(', ')} } from '${stubsUrl}'`] : []),
    ...[...byEntry].map(([entry, specs]) => `import { ${specs.join(', ')} } from '${entry}'`),
  ]
  const body = code.replace(/^\s*<!-- nuxt -->\s*\n/, '')
  if (!lines.length) return body
  const open = body.match(/<script\b[^>]*\bsetup\b[^>]*>/)
  if (open) return body.replace(open[0], `${open[0]}\n${lines.join('\n')}`)
  return `<script setup lang="ts">\n${lines.join('\n')}\n</script>\n${body}`
}

export async function ssrRenderExamples(blocks: any[], {
  tmpDir = path.join(TOOL_ROOT, '.cache', 'examples-tmp'),
  all = false,
} = {}): Promise<any> {
  const ssrDir = workspacePath(tmpDir, 'ssr')
  fs.rmSync(ssrDir, { recursive: true, force: true })
  fs.mkdirSync(ssrDir, { recursive: true })
  // With --ssr-all the Nuxt examples are rendered too, with the auto-imports added (nuxtAsPlain).
  const stubsFile = path.join(ssrDir, 'nuxt-stubs.mjs')
  fs.writeFileSync(stubsFile, NUXT_STUBS)
  const stubsUrl = pathToFileURL(stubsFile).href
  const api = all ? JSON.parse(fs.readFileSync(path.join(TOOL_ROOT, 'node_modules', '@m3ui-vue', 'm3ui-vue', 'dist', 'api.json'), 'utf8')) : null

  const candidateSet = new Set(SSR_COMPONENT_CANDIDATES)
  const byFile = new Map<string, any>()
  for (const b of blocks) {
    if (b.lang !== 'vue' || (b.nuxt && !all)) continue
    if (!all && !candidateSet.has(b.file) && !b.file.startsWith('recipes/')) continue
    if (/defineProps|defineModel|@vueuse|maplibre|pdfjs|xterm|codemirror|tiptap|chart\.js|vue-chartjs|jsbarcode|qrcode-generator|\.\//.test(b.code)) continue
    const key = all ? `${b.file}:${b.codeLine}` : b.file
    if (!byFile.has(key)) byFile.set(key, b)
  }

  const results: any[] = []
  const errors: any[] = []
  const selected = [...byFile.values()].sort((a, b) => cmp(a.file, b.file))

  for (const b of selected) {
    const id = `${b.file}${all ? `_${b.codeLine}` : ''}`.replace(/[^\w]/g, '_')
    try {
      const source = b.nuxt ? nuxtAsPlain(b.code, api, stubsUrl) : b.code
      const { descriptor } = parseSfc(source, { filename: `${id}.vue` })
      if (!descriptor.template) throw new Error('missing <template>')
      const script = descriptor.script || descriptor.scriptSetup
        ? compileScript(descriptor, { id, inlineTemplate: false })
        : { content: 'export default {}', bindings: {} }
      const tpl = compileTemplate({
        source: descriptor.template.content,
        filename: `${id}.vue`,
        id,
        ssr: true,
        ssrCssVars: descriptor.cssVars,
        compilerOptions: { bindingMetadata: script.bindings as any },
      })
      if (tpl.errors.length) {
        throw new Error(tpl.errors.map((e) => (typeof e === 'string' ? e : e.message)).join('; '))
      }
      const combined = [
        script.content.replace(/export default\s+/, 'const __sfc__ = '),
        tpl.code.replace(/export function ssrRender/, 'function ssrRender'),
        '__sfc__.ssrRender = ssrRender;',
        'export default __sfc__;',
      ].join('\n')
      const js = ts.transpileModule(combined, {
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
      }).outputText
      const out = path.join(ssrDir, `${id}.mjs`)
      fs.writeFileSync(out, js)

      const mod = await import(`${pathToFileURL(out).href}?t=${Date.now()}`)
      const app = createSSRApp(mod.default)
      const warnings: string[] = []
      app.config.warnHandler = (msg, _inst, trace) => {
        warnings.push(`${msg}${trace ? ` (${trace.trim()})` : ''}`)
      }
      app.use(createM3UI())
      const html = await renderToString(app)
      if (!html || !html.trim()) throw new Error('empty SSR output')
      if (warnings.length) {
        errors.push({ file: b.file, line: b.codeLine, warnings })
      }
      results.push({ file: b.file, line: b.codeLine, htmlBytes: html.length, warnings })
    } catch (err) {
      errors.push({ file: b.file, line: b.codeLine, error: err instanceof Error ? err.message : String(err) })
      results.push({ file: b.file, line: b.codeLine, htmlBytes: 0, warnings: [], error: err instanceof Error ? err.message : String(err) })
    }
  }

  return {
    renderedCount: results.filter((r) => !r.error && r.warnings.length === 0).length,
    totalAttempted: selected.length,
    errors,
    results,
  }
}

// ─── 5. Full run and CLI ──────────────────────────────────────────────────────────────────────────

export async function runExamplesCheck(options: Record<string, any> = {}): Promise<any> {
  const contentDir = options['contentDir'] ?? path.join(TOOL_ROOT, 'content')
  const dataDir = options['dataDir'] ?? path.join(TOOL_ROOT, 'data')
  const cacheDir = options['cacheDir'] ?? path.join(TOOL_ROOT, '.cache')
  const tmpDir = options['tmpDir'] ?? path.join(cacheDir, 'examples-tmp')

  const extracted = extractExampleBlocks(contentDir)
  const templates = checkVueTemplates(extracted.vueBlocks, { dataDir, cacheDir })
  const typecheck = typecheckExamples(extracted.blocks, { tmpDir })
  const ssr = await ssrRenderExamples(extracted.blocks, { tmpDir, all: Boolean(options['ssrAll']) })

  const checkTemplateErrors = templates.sfcErrors.length + templates.errors.length
  const typecheckErrors = typecheck.diagnostics.length
  const ssrErrors = ssr.errors.length
  const ok = checkTemplateErrors === 0 && typecheckErrors === 0 && ssrErrors === 0 && ssr.renderedCount >= 25 && extracted.unclosedFences.length === 0

  return {
    ok,
    totalBlocks: extracted.totalBlocks,
    vueBlocks: extracted.vueBlocks.length,
    tsBlocks: extracted.tsBlocks.length,
    skippedPseudo: extracted.skippedPseudo.length,
    unclosedFences: extracted.unclosedFences,
    checkTemplateErrors,
    checkTemplateWarnings: templates.warnings.length,
    typecheckErrors,
    ssrRenderedCount: ssr.renderedCount,
    ssrErrors,
    templates,
    typecheck,
    ssr,
  }
}

function formatHuman(res: any, { quiet = false } = {}): string {
  const lines = [
    `check-examples: ${res.ok ? 'PASS' : 'FAIL'}`,
    `  blocks       ${res.totalBlocks} (vue: ${res.vueBlocks}, ts: ${res.tsBlocks}, skipped pseudo: ${res.skippedPseudo})`,
    `  fences       ${res.unclosedFences.length} unclosed`,
    `  templates    ${res.checkTemplateErrors} errors (${res.checkTemplateWarnings} warnings)`,
    `  typecheck    ${res.typecheckErrors} errors (${res.typecheck.generatedFiles} temp files in .cache/examples-tmp/)`,
    `  ssr          ${res.ssrRenderedCount}/${res.ssr.totalAttempted} rendered without warnings (${res.ssrErrors} errors)`,
  ]
  if (!quiet) {
    for (const e of res.templates.sfcErrors) lines.push(`  [sfc] ${e.file}:${e.line} ${e.message}`)
    for (const e of res.templates.errors) lines.push(`  [template] ${e.file}:${e.line} [${e.code}] ${e.message}`)
    for (const d of res.typecheck.diagnostics) lines.push(`  [tsc] ${d.file}:${d.line}:${d.column} ${d.code}: ${d.message}`)
    for (const e of res.ssr.errors) lines.push(`  [ssr] ${e.file}:${e.line} ${e.error ?? e.warnings.join('; ')}`)
  }
  return lines.join('\n')
}

async function main(): Promise<number> {
  const args = process.argv.slice(2)
  const json = args.includes('--json')
  const quiet = args.includes('--quiet')
  const res = await runExamplesCheck({ ssrAll: args.includes('--ssr-all') })
  if (json) process.stdout.write(`${JSON.stringify(res, null, 1)}\n`)
  else console.log(formatHuman(res, { quiet }))
  return res.ok ? 0 : 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  // Exit explicitly once stdout is flushed: rendered examples can leave timers or intervals behind (setup code
  // that runs on the server), which would otherwise keep the process alive forever after the report is printed.
  const exit = (code: number) => process.stdout.write('', () => process.exit(code))
  main().then(
    exit,
    (err) => { console.error(`check-examples: ${(err as Error)?.stack ?? err}`); exit(2) },
  )
}
