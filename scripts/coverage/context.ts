// Check context, domain constants, union resolution, and source reference verification.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  CATEGORIES,
  LIB,
  SITE,
  camelize,
  cmp,
  directiveAttr,
  exists,
  nuxtValueName,
  parseRef,
  readText,
  valueKind,
} from '../build-index.ts'
import type {
  ApiComponent,
  BuiltResult,
  CoverageContext,
  LockFile,
  Paths,
  Report,
} from './types.ts'

export const EXPECTED_IDS: Record<string, string[]> = {
  foundations: [
    'color', 'dynamic-color-and-palettes', 'typography', 'shape', 'elevation', 'motion', 'icons', 'layout-adaptive',
    'interaction-states', 'accessibility', 'dark-mode-and-contrast', 'i18n',
  ],
  expressive: ['principles', 'emphasis-and-hierarchy', 'shape-morph', 'springs', 'expressive-components', 'when-not-to'],
  nuxt: [
    'module-options', 'ssr-and-hydration', 'cookies-and-theme-script', 'auto-imports', 'i18n-auto', 'pitfalls',
    'optional-peers', 'fonts-and-icons', 'server-state', 'app-structure',
  ],
  recipes: [
    'form-validation', 'confirm-destructive-action', 'snackbar-undo', 'list-search-empty-state', 'data-table',
    'list-detail-adaptive', 'adaptive-navigation', 'top-app-bar-search', 'bottom-sheet-actions', 'fab-and-fab-menu',
    'loading-states', 'settings-page', 'theme-palette-contrast', 'app-locale', 'mobile-scan-screen', 'multi-step-wizard',
    'filter-chips', 'dashboard-stat-card', 'otp-verification', 'kanban-board', 'chat-conversation', 'onboarding-carousel',
    'editor-toolbar', 'detail-tabs', 'chart-report', 'loading-error-empty', 'swipe-to-delete-list', 'pos-checkout',
    'product-grid', 'login-password-toggle', 'booking-date-time', 'profile-edit', 'search-url-sync', 'invoice-line-items', 'store-locator-map',
    'electron-desktop-app',
    'tauri-desktop-app',
  ],
}

export const VERIFIED_METHODS = ['source-read', 'test-read', 'demo-read', 'm3-docs', 'git-history', 'inferred']
export const SSR_VALUES = ['ok', 'client-only', 'caveats']
export const MECHANISM_KINDS = ['token', 'prop', 'component', 'composable', 'directive', 'class', 'css-var', 'option']
export const TOKEN_GROUPS = ['color', 'typescale', 'radius', 'elevation', 'easing', 'duration', 'spacing']
export const DEVICES = ['phone', 'tablet', 'desktop']
export const RELEVANCE = ['high', 'medium', 'low']

/** Attributes that may be passed to a component without a matching prop (fall through to the root element or are special in Vue). */
export const GLOBAL_ATTRS = new Set([
  'class', 'style', 'id', 'key', 'ref', 'title', 'role', 'tabindex', 'hidden', 'dir', 'lang',
  'inert', 'draggable', 'is', 'slot', 'translate', 'spellcheck', 'enterkeyhint', 'inputmode', 'accesskey',
])

/** DOM events: a listener on a component falls through to the root element, so they don't need to be in `events`. */
export const DOM_EVENTS = new Set((
  'click dblclick contextmenu auxclick mousedown mouseup mousemove mouseenter mouseleave mouseover mouseout wheel '
  + 'pointerdown pointerup pointermove pointerenter pointerleave pointerover pointerout pointercancel gotpointercapture lostpointercapture '
  + 'touchstart touchend touchmove touchcancel keydown keyup keypress focus blur focusin focusout input change submit reset invalid '
  + 'scroll scrollend resize select copy cut paste drag dragstart dragend dragenter dragleave dragover drop animationstart animationend '
  + 'animationiteration transitionstart transitionend transitionrun transitioncancel load error beforeinput compositionstart compositionend'
).split(' '))

export const VUE_DIRECTIVES = new Set(['if', 'else', 'else-if', 'for', 'show', 'html', 'text', 'once', 'memo', 'cloak', 'pre', 'bind', 'on', 'model', 'slot'])

/** Composables from outside M3UI that may appear in content (Vue, Nuxt, VueUse and recipe helpers). Any other `use*` triggers a warning. */
export const KNOWN_EXTERNAL_USE = new Set((
  'useRoute useRouter useState useHead useSeoMeta useFetch useAsyncData useLazyFetch useCookie useNuxtApp useRuntimeConfig '
  + 'useRequestHeaders useRequestEvent useRequestURL useAppConfig useError useI18n useLocalePath useSwitchLocalePath useSlots useAttrs useTemplateRef '
  + 'useId useModel useCssModule useCssVars useSSRContext useHydration useShadowRoot useHost useStorage useLocalStorage useSessionStorage '
  + 'useDebounceFn useThrottleFn useEventListener useMediaQuery useBreakpoints useIntervalFn useTimeoutFn useElementSize useWindowSize '
  + 'useResizeObserver useIntersectionObserver useMutationObserver useClipboard useDark usePreferredDark useToggle useVModel useOnline '
  + 'useNow useDateFormat useTitle useScroll useInfiniteScroll useSwipe useVibrate useMySettings useUndoable '
  + 'useDeviceId useCollapsed useConfirm useAutoFocus useSupabaseClient useSupabaseUser useColorMode useDocumentVisibility useFocus '
  + 'useMagicKeys useActiveElement useField useForm'
).split(' '))

/** Standard Vue, DOM, CSS and Router API identifiers mentioned in prose (not part of api.json). */
export const KNOWN_WEB_IDENTIFIERS = new Set((
  'onMounted onUnmounted onBeforeUnmount onBeforeUpdate onUpdated onActivated markRaw '
  + 'requestAnimationFrame setAttribute matchMedia clearTimeout setTimeout preventDefault offsetWidth offsetHeight scrollTop currentColor '
  + 'beforeEach afterEach onError jumpTo doubleClickZoom createSSRApp strictTemplates peerDependencies peerDependenciesMeta'
).split(' '))

export const normEvent = (name: string): string =>
  camelize(name.replace(/^on(?=[A-Z])/, '').replace(/:/g, '\u0000'))
    .split('\u0000')
    .map((s, i) => (i === 0 ? s.charAt(0).toLowerCase() + s.slice(1) : s))
    .join(':')

function scanDeclarationTypes(paths: Paths, entries: string[]): Map<string, string> {
  const out = new Map<string, string>()
  for (const entry of [LIB, ...entries]) {
    const name = entry === LIB ? 'index' : entry.slice(LIB.length + 1)
    const file = path.join(paths.pkg, 'dist', `${name}.d.ts`)
    if (!exists(file)) continue
    const dts = readText(file)
    const add = (name: string) => {
      if (!out.has(name)) out.set(name, entry)
    }
    for (const m of dts.matchAll(/^\s*export\s+type\s*\{([^}]+)\}/gm)) {
      for (const part of m[1]!.split(',')) {
        const names = part.trim().split(/\s+as\s+/)
        const exported = names[names.length - 1]!.trim()
        if (exported) add(exported)
      }
    }
    for (const m of dts.matchAll(/^\s*export\s+(?:type|interface)\s+(\w+)/gm)) add(m[1]!)
  }
  return out
}

export function createContext(paths: Paths, built: BuiltResult): CoverageContext {
  const { model } = built
  const { p1, cache, content, lock } = model
  const api = p1.api
  const components = new Map(api.components.map((c) => [c.name, c]))
  const values = new Map(api.values.map((v) => [v.name, v]))
  const typesByName = new Map(api.types.map((t) => [t.name, t]))
  const internal = new Set([...p1.componentSources.keys()].filter((n) => !components.has(n)))
  const nuxtAliases = new Map(
    api.values
      .filter((v) => /^use[A-Z]/.test(v.name))
      .map((v) => [nuxtValueName(v.name, p1.nuxt.prefix) as string, v.name]),
  )
  const directivesByAttr = new Map(
    api.values
      .filter((v) => valueKind(v) === 'directive')
      .map((v) => [directiveAttr(v.name), v.name]),
  )
  const nuxtOptions = new Set(model.nuxt.options.map((o) => o.name).concat(['locale']))
  const pluginOptions = new Set(p1.m3uiOptions.map((o) => o.name))
  const tokenNames = new Map(Object.entries(model.tokenGroups).map(([g, list]) => [g, new Set(list.map((t) => t.name))]))
  const allTokenNames = new Set([...tokenNames.values()].flatMap((s) => [...s]))

  const cssVars = new Set<string>()
  const cssClasses = new Set<string>(['dark'])
  // camelCase names present in the package source (internal composables, helpers, component state, options it
  // passes to Tiptap or MapLibre, browser APIs it calls), so prose explaining internals is checked against the code
  const srcDeclared: string[] = []
  for (const rel of walkSrc(paths.pkg)) {
    const text = readText(path.join(paths.pkg, ...rel.split('/')))
    for (const m of text.matchAll(/(--[a-z][\w-]*)/g)) if (!m[1]!.endsWith('-')) cssVars.add(m[1]!)
    if (rel.endsWith('.css')) for (const m of text.matchAll(/\.([a-z][\w-]*)/g)) cssClasses.add(m[1]!)
    else for (const m of text.matchAll(/\b([a-z]+[A-Z][A-Za-z0-9]*)\b/g)) srcDeclared.push(m[1]!)
  }
  for (const u of p1.theme.utilities) cssClasses.add(u.name)

  const dtsIdentifiers: string[] = []
  const distDir = path.join(paths.pkg, 'dist')
  if (exists(distDir)) {
    const walkDist = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, e.name)
        if (e.isDirectory()) walkDist(full)
        else if (e.name.endsWith('.d.ts') || e.name.endsWith('.d.mts')) {
          const dts = readText(full)
          for (const m of dts.matchAll(/^\s*(?:readonly\s+)?(\w+)\??\s*[:(]/gm)) dtsIdentifiers.push(m[1]!)
        }
      }
    }
    walkDist(distDir)
  }

  const knownIdentifiers = new Set([
    ...api.components.flatMap((c) => [
      ...c.props.map((p) => p.name),
      ...c.events.map((e) => camelize(e.name.replace(/:/g, '-'))),
      ...c.slots.map((s) => camelize(s.name)),
      ...c.slots.flatMap((s) => [...String(s.bindings ?? '').matchAll(/(\w+)\??\s*:/g)].map((m) => m[1]!)),
      ...c.exposed.map((x) => x.name),
    ]),
    ...api.values.map((v) => v.name),
    ...api.types.map((t) => t.name),
    ...api.locale.keys,
    ...api.locale.presets,
    ...nuxtOptions,
    ...pluginOptions,
    ...nuxtAliases.keys(),
    ...api.types.flatMap((t) => [...t.source.matchAll(/^\s*(?:readonly\s+)?(\w+)\??\s*[:(]/gm)].map((m) => m[1]!)),
    ...api.values.flatMap((v) => [...v.signature.matchAll(/(\w+)\??\s*:/g)].map((m) => m[1]!)),
    ...dtsIdentifiers,
    ...srcDeclared,
  ])

  const gapAnchors = content.gaps ? anchorsOf(content.gaps.text) : new Set<string>()
  const guidelineIds = new Set(model.guidelines.map((g) => g.id))
  const registry = new Map((cache?.registry ?? []).map((r) => [r.id, r]))
  const issues = new Map<string, Set<number>>()
  for (const f of ['m3ui-vue', 'm3ui-vue-nuxt']) {
    const file = path.join(paths.cache, 'issues', `${f}.json`)
    if (exists(file)) {
      try {
        const parsed = JSON.parse(readText(file)) as Array<{ number: number }>
        issues.set(`m3ui-vue/${f}`, new Set(parsed.map((i) => i.number)))
      } catch {
        // skip corrupted issues cache
      }
    }
  }
  const mwSha = ctxLockSha(lock) ?? model.content.mdTokens?.value?.source?.sha ?? cloneHead(path.join(paths.cache, 'material-web'))
  const mdElementsInClone = scanMdElements(paths)
  return {
    mwSha7: mwSha ? mwSha.slice(0, 7) : null,
    mdElementsInClone,
    paths,
    built,
    model,
    api,
    components,
    values,
    typesByName,
    declarationTypes: scanDeclarationTypes(paths, api.entries),
    internal,
    nuxtAliases,
    directivesByAttr,
    nuxtOptions,
    pluginOptions,
    tokenNames,
    allTokenNames,
    cssVars,
    cssClasses,
    knownIdentifiers,
    gapAnchors,
    guidelineIds,
    registry,
    lock,
    cache,
    issues,
    peerPackages: new Set(Object.keys({ ...(p1.pkgJson.peerDependencies ?? {}), ...(p1.pkgJson.peerDependenciesMeta ?? {}) })),
    lineCounts: new Map(),
    fileTexts: new Map(),
    refPins: readPins(refsLockPath(paths)),
    seenPins: new Map(),
    mdOwners: new Map(),
  }
}

/** refs.lock.json sits next to SOURCES.lock.json. */
export function refsLockPath(paths: Paths): string {
  return path.join(path.dirname(paths.lock), 'refs.lock.json')
}

function readPins(file: string): Record<string, string> | null {
  try {
    return (JSON.parse(fs.readFileSync(file, 'utf8')) as { pins?: Record<string, string> }).pins ?? {}
  } catch {
    return null
  }
}

/** Fingerprint of the cited lines of a reference (ranges `a-b,c-d`), trailing spaces and line endings ignored. */
export function linesFingerprint(text: string, lines: string): string {
  const all = text.replace(/\r\n/g, '\n').split('\n')
  const picked = lines.split(',').flatMap((r) => {
    const [a, b] = r.split('-').map(Number) as [number, number | undefined]
    return all.slice(a - 1, b ?? a).map((l) => l.trimEnd())
  })
  return createHash('sha1').update(picked.join('\n')).digest('hex').slice(0, 12)
}

const ctxLockSha = (lock: LockFile | null): string | null => lock?.repositories?.['material-web']?.sha ?? null

function cloneHead(dir: string): string | null {
  if (!exists(path.join(dir, '.git'))) return null
  try {
    return execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || null
  } catch {
    return null
  }
}

/** `md-*` tags registered in the Material Web clone (`@customElement('md-…')`); `null` when the clone is absent. */
function scanMdElements(paths: Paths): Set<string> | null {
  const root = path.join(paths.cache, 'material-web')
  if (!exists(root)) return null
  const tags = new Set<string>()
  const visit = (rel: string) => {
    for (const e of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name
      if (e.isDirectory()) {
        if (!['node_modules', '.git', 'docs', 'tokens'].includes(e.name)) visit(r)
      } else if (e.name.endsWith('.ts') && !e.name.endsWith('.d.ts') && !e.name.endsWith('_test.ts')) {
        if (/^md-[\w-]+\.ts$/.test(e.name)) tags.add(e.name.replace(/\.ts$/, ''))
        for (const m of readText(path.join(root, r)).matchAll(/(?:customElement\(|customElements\.define\()\s*'(md-[\w-]+)'/g)) tags.add(m[1]!)
      }
    }
  }
  visit('')
  return tags
}

function walkSrc(pkgDir: string): string[] {
  const out: string[] = []
  const visit = (rel: string) => {
    const abs = path.join(pkgDir, ...rel.split('/'))
    if (!exists(abs)) return
    for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
      const r = `${rel}/${e.name}`
      if (e.isDirectory()) {
        if (e.name !== '__tests__') visit(r)
      } else if (/\.(css|vue|ts)$/.test(e.name)) out.push(r)
    }
  }
  visit('src')
  return out.sort(cmp)
}

/** GitHub-style heading anchors and explicit `<a id="…">` elements. */
export function anchorsOf(markdown: string): Set<string> {
  const out = new Set<string>()
  for (const m of markdown.matchAll(/^#{1,6}\s+(.+?)\s*#*\s*$/gm)) {
    out.add(m[1]!.trim().toLowerCase().replace(/[`*_~[\]()<>!?.,:;"'„"/\\|{}=+&%$#@^]/g, '').replace(/\s/g, '-'))
  }
  for (const m of markdown.matchAll(/<a\s+(?:id|name)="([^"]+)"/g)) out.add(m[1]!)
  return out
}

/** Splits a type into top-level members separated by `|`. */
export function splitUnion(type: string): string[] {
  const parts: string[] = []
  let depth = 0
  let quote: string | null = null
  let cur = ''
  for (const c of type) {
    if (quote) {
      cur += c
      if (c === quote) quote = null
      continue
    }
    if (c === '"' || c === "'" || c === '`') {
      quote = c
      cur += c
      continue
    }
    if ('<([{'.includes(c)) depth++
    if ('>)]}'.includes(c)) depth--
    if (c === '|' && depth === 0) {
      parts.push(cur.trim())
      cur = ''
    } else cur += c
  }
  if (cur.trim()) parts.push(cur.trim())
  return parts.filter(Boolean)
}

/** Allowed string literals of a type, or `null` when the type accepts any string or cannot be resolved. */
export function unionLiterals(type: string | null | undefined, resolveType: (name: string) => string | null, depth = 0): Set<string> | null {
  if (!type || depth > 3) return null
  const literals = new Set<string>()
  for (const part of splitUnion(type.replace(/^\s*\|/, ''))) {
    const lit = part.match(/^(["'])(.*)\1$/)
    if (lit) {
      literals.add(lit[2]!)
      continue
    }
    if (/^(string|any|unknown)\b/.test(part) || /^\(?string\s*&/.test(part) || /^`/.test(part)) return null
    if (/^(number|boolean|true|false|null|undefined|\d+|object|Record<|\w+\[\]|Array<|\(|\{|Date|Function)/.test(part)) continue
    const alias = resolveType(part)
    if (alias) {
      const inner = unionLiterals(alias, resolveType, depth + 1)
      if (inner === null) return null
      for (const v of inner) literals.add(v)
      continue
    }
    return null
  }
  return literals.size ? literals : null
}

export function typeResolver(ctx: CoverageContext, component: ApiComponent | null): (name: string) => string | null {
  return (name: string) => {
    const local = component?.types.find((t) => t.name === name)
    const src = local?.source ?? ctx.typesByName.get(name)?.source
    if (!src) return null
    const m = src.match(new RegExp(`type\\s+${name}(?:<[^>]*>)?\\s*=\\s*([\\s\\S]+?);?\\s*$`))
    return m ? m[1]!.replace(/\s+/g, ' ') : null
  }
}

export function suggest(name: string, candidates: Iterable<string>): string {
  const list = [...candidates]
  const lower = name.toLowerCase()
  const scored = list
    .map((c) => [c, distance(lower, c.toLowerCase())] as [string, number])
    .filter(([, d]) => d <= Math.max(2, Math.floor(name.length / 4)))
    .sort((a, b) => a[1] - b[1] || cmp(a[0], b[0]))
  return scored.length ? `. Did you mean: ${scored.slice(0, 3).map(([c]) => c).join(', ')}?` : ''
}

function distance(a: string, b: string): number {
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0]!
    dp[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j]!
      dp[j] = Math.min(dp[j]! + 1, dp[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = tmp
    }
  }
  return dp[b.length]!
}

function countLines(ctx: CoverageContext, key: string, read: () => string | null): number | null {
  if (!ctx.lineCounts.has(key)) {
    let n: number | null
    try {
      const text = read()
      ctx.fileTexts.set(key, text)
      n = text === null ? null : text.replace(/\n$/, '').split('\n').length
    } catch {
      n = null
    }
    ctx.lineCounts.set(key, n)
  }
  return ctx.lineCounts.get(key) ?? null
}

/** Validates a single source reference: syntax, SHA from the lock file, file existence, line range. */
export function checkRef(ctx: CoverageContext, report: Report, ref: string, file: string | null, line: number | null): void {
  const p = parseRef(ref)
  if (!p) {
    report.error('bad-ref', file, line, `invalid source reference "${ref}"`)
    return
  }
  if (p.bad) {
    report.error('bad-ref', file, line, `invalid line range in "${ref}"`)
    return
  }
  const sha7 = (id: string) => ctx.lock?.repositories?.[id]?.sha?.slice(0, 7)
  const checkFile = (key: string, read: () => string | null, what: string) => {
    const n = countLines(ctx, key, read)
    if (n === null) {
      report.error('dead-link', file, line, `${what} does not exist: "${ref}"`)
      return
    }
    if (p.max != null && p.max > n) {
      report.error('dead-link', file, line, `line ${p.max} out of range (file has ${n} lines): "${ref}"`)
      return
    }
    // The cited lines are pinned in refs.lock.json: a different fingerprint means the code under the claim changed since
    // it was checked (a new library version; rebase-refs moved the numbers but cannot judge the claim). A whole-file
    // reference (1-N, the file list of a card) is not pinned.
    const lines = /:(\d+(?:-\d+)?(?:,\d+(?:-\d+)?)*)$/.exec(ref)?.[1]
    const text = ctx.fileTexts.get(key)
    if (!lines || text == null || (p.from === 1 && p.max === n)) return
    const print = linesFingerprint(text, lines)
    ctx.seenPins.set(ref, print)
    const pinned = ctx.refPins?.[ref]
    if (pinned && pinned !== print) report.error('ref-drift', file, line, `the code cited by "${ref}" changed since the claim was checked: read it, fix the claim if needed, then run npm run check-coverage -- --pin-refs`)
  }
  const local = (base: string, rel: string) => () => {
    if (rel.includes('*')) return globExists(base, rel) ? '\n' : null
    const abs = path.join(base, ...rel.split('/'))
    return exists(abs) && fs.statSync(abs).isFile() ? readText(abs) : null
  }
  switch (p.kind) {
    case 'url': {
      if (p.url.startsWith(`${SITE}/`) && ctx.cache) {
        const u = p.url.replace(/[#?].*$/, '').replace(/\/$/, '')
        const known = u === `${SITE}/llms.txt` || u === `${SITE}/llms-full.txt` || ctx.cache.llmsLinks.has(u) || ctx.cache.llmsLinks.has(`${u}.md`) || knownSiteRoutes(ctx).has(u)
        if (!known) report.warn('unknown-url', file, line, `m3ui.dev page not found in llms.txt or docs routes: ${p.url}`)
      }
      return
    }
    case 'issue': {
      const set = ctx.issues.get(p.repo)
      if (!set) report.warn('unverified-ref', file, line, `issues of ${p.repo} are not in .cache/issues: "${ref}"`)
      else if (!set.has(p.number)) report.error('dead-link', file, line, `issue #${p.number} not found in .cache/issues (${p.repo})`)
      return
    }
    case 'pkg':
      return checkFile(`pkg:${p.path}`, local(ctx.paths.pkg, p.path), 'file of @m3ui-vue/m3ui-vue')
    case 'nuxt':
      return checkFile(`nuxt:${p.path}`, local(ctx.paths.nuxt, p.path), 'file of @m3ui-vue/nuxt')
    case 'lib':
    case 'nuxtrepo':
    case 'docs': {
      const id = ({ lib: 'm3ui-vue', nuxtrepo: 'm3ui-vue-nuxt', docs: 'm3ui-vue-docs' } as Record<string, string>)[p.kind]!
      if (p.sha !== sha7(id)) {
        report.error('bad-ref', file, line, `SHA ${p.sha} in "${ref}" differs from SOURCES.lock.json (${sha7(id) ?? 'none'})`)
        return
      }
      const base = path.join(ctx.paths.cache, id)
      if (!exists(base)) {
        report.warn('unverified-ref', file, line, `.cache/${id} missing, cannot verify "${ref}"`)
        return
      }
      return checkFile(`${p.kind}:${p.path}`, local(base, p.path), `file of ${id}@${p.sha}`)
    }
    case 'material-web': {
      const pinned = ctx.mwSha7
      if (pinned && p.sha !== pinned) {
        report.error('bad-ref', file, line, `SHA ${p.sha} in "${ref}" differs from the Material Web pin (${pinned}: SOURCES.lock.json or content/material-web/tokens.json)`)
        return
      }
      const base = path.join(ctx.paths.cache, 'material-web')
      if (!exists(base)) {
        report.warn('unverified-ref', file, line, `.cache/material-web missing, cannot verify "${ref}"`)
        return
      }
      return checkFile(`material-web:${p.path}`, local(base, p.path), `file of material-web@${p.sha}`)
    }
    default:
      return
  }
}

function globExists(base: string, rel: string): boolean {
  const parts = rel.split('/')
  const dir = path.join(base, ...parts.slice(0, -1))
  if (!exists(dir) || parts.slice(0, -1).some((x) => x.includes('*'))) return false
  const re = new RegExp(`^${parts[parts.length - 1]!.split('*').map((x) => x.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`)
  return fs.readdirSync(dir).some((n) => re.test(n))
}

const siteRoutes = new WeakMap<CoverageContext, Set<string>>()
function knownSiteRoutes(ctx: CoverageContext): Set<string> {
  if (siteRoutes.has(ctx)) return siteRoutes.get(ctx)!
  const routes = new Set<string>([SITE, `${SITE}/examples`])
  for (const c of ctx.model.components) if (c.demo?.site) routes.add(c.demo.site)
  for (const v of ctx.model.values) if (v.demo?.site) routes.add(v.demo.site)
  for (const e of ctx.model.examples) routes.add(e.source.site)
  for (const c of CATEGORIES) routes.add(`${SITE}/components/${c.id}`)
  for (const p of [
    'getting-started/setup', 'getting-started/nuxt', 'getting-started/i18n', 'styles/palettes', 'styles/colors', 'styles/typography',
    'styles/shapes', 'styles/motion', 'styles/palette-builder', 'composables', 'directives', 'changelog', 'about',
  ]) routes.add(`${SITE}/${p}`)
  // Explicit routes of the pinned docs site (new pages such as getting-started/rtl appear here before llms.txt lists them).
  const router = path.join(ctx.paths.cache, 'm3ui-vue-docs', 'src', 'router.ts')
  if (exists(router)) for (const m of readText(router).matchAll(/\bpath:\s*'(\/[a-z0-9/-]*)'/g)) routes.add(`${SITE}${m[1]}`.replace(/\/$/, ''))
  siteRoutes.set(ctx, routes)
  return routes
}
