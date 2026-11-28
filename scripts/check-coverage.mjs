#!/usr/bin/env node
// check-coverage.mjs: pokrycie i poprawność treści content/** względem P1 (dist/api.json i źródła pakietu).
//
//   node scripts/check-coverage.mjs                       pełny raport (pokrycie 100%, wszystkie pliki, aktualność data/)
//   node scripts/check-coverage.mjs --batch c10-buttons   tylko partia (id z PLAN.md 10/11), nazwy lub grupy, rozdzielone przecinkami:
//                                                         c10-buttons,v01-theme-color-adaptive · MButton,useTheme,vRipple ·
//                                                         foundations, expressive, nuxt, recipes, examples · form-validation
//   --json      wynik jako JSON      --strict   ostrzeżenia liczą się jak błędy      --content <dir>   inny katalog treści
//   --quiet     bez listy ostrzeżeń  --no-data  bez sprawdzania aktualności data/
//
// Kod wyjścia: 0 bez błędów, 1 przy błędach (lub ostrzeżeniach z --strict), 2 przy awarii skryptu.
// Bez sieci: adresy https:// sprawdzane są składniowo, a m3ui.dev względem llms.txt z .cache.

import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { parse as parseSfc } from '@vue/compiler-sfc'
import {
  build, defaultPaths, parseArgs, parseRef, readText, exists, cmp, uniqSorted, camelize, kebab, pascalize,
  SECTION_SPECS, CATEGORIES, LIB, SITE, valueKind, nuxtValueName, directiveAttr, diffFiles, toPosix, TOOL_ROOT,
} from './build-index.mjs'

// ─── Listy z PLAN.md (sekcja 12) ──────────────────────────────────────────────────────────────────

export const EXPECTED_IDS = {
  foundations: ['color', 'dynamic-color-and-palettes', 'typography', 'shape', 'elevation', 'motion', 'icons', 'layout-adaptive',
    'interaction-states', 'accessibility', 'dark-mode-and-contrast', 'i18n'],
  expressive: ['principles', 'emphasis-and-hierarchy', 'shape-morph', 'springs', 'expressive-components', 'when-not-to'],
  nuxt: ['module-options', 'ssr-and-hydration', 'cookies-and-theme-script', 'auto-imports', 'i18n-auto', 'pitfalls'],
  recipes: ['form-validation', 'confirm-destructive-action', 'snackbar-undo', 'list-search-empty-state', 'data-table',
    'list-detail-adaptive', 'adaptive-navigation', 'top-app-bar-search', 'bottom-sheet-actions', 'fab-and-fab-menu',
    'loading-states', 'settings-page', 'theme-palette-contrast', 'polish-locale', 'mobile-scan-screen', 'multi-step-wizard',
    'filter-chips', 'dashboard-stat-card'],
}
const VERIFIED_METHODS = ['source-read', 'test-read', 'demo-read', 'm3-docs', 'git-history', 'inferred']
const SSR_VALUES = ['ok', 'client-only', 'caveats']
const MECHANISM_KINDS = ['token', 'prop', 'component', 'composable', 'directive', 'class', 'css-var', 'option']
const TOKEN_GROUPS = ['color', 'typescale', 'radius', 'elevation', 'easing', 'duration']
const DEVICES = ['phone', 'tablet', 'desktop']
const RELEVANCE = ['high', 'medium', 'low']
const CONFIDENCE = ['exact', 'partial', 'none']

/** Atrybuty, które wolno podać komponentowi bez propu (przechodzą na element główny lub są specjalne w Vue). */
const GLOBAL_ATTRS = new Set(['class', 'style', 'id', 'key', 'ref', 'title', 'role', 'tabindex', 'hidden', 'dir', 'lang', 'inert', 'draggable', 'is', 'slot', 'translate', 'spellcheck', 'enterkeyhint', 'inputmode', 'accesskey'])
/** Zdarzenia DOM: nasłuch na komponencie trafia na element główny (fallthrough), więc nie musi być w `events`. */
const DOM_EVENTS = new Set(('click dblclick contextmenu auxclick mousedown mouseup mousemove mouseenter mouseleave mouseover mouseout wheel ' +
  'pointerdown pointerup pointermove pointerenter pointerleave pointerover pointerout pointercancel gotpointercapture lostpointercapture ' +
  'touchstart touchend touchmove touchcancel keydown keyup keypress focus blur focusin focusout input change submit reset invalid ' +
  'scroll scrollend resize select copy cut paste drag dragstart dragend dragenter dragleave dragover drop animationstart animationend ' +
  'animationiteration transitionstart transitionend transitionrun transitioncancel load error beforeinput compositionstart compositionend').split(' '))
const VUE_DIRECTIVES = new Set(['if', 'else', 'else-if', 'for', 'show', 'html', 'text', 'once', 'memo', 'cloak', 'pre', 'bind', 'on', 'model', 'slot'])
/** Composables spoza M3UI, które mogą się pojawić w treści (Vue, Nuxt, VueUse, Packio). Inne `use*` = ostrzeżenie. */
const KNOWN_EXTERNAL_USE = new Set(('useRoute useRouter useState useHead useSeoMeta useFetch useAsyncData useLazyFetch useCookie useNuxtApp useRuntimeConfig ' +
  'useRequestHeaders useRequestEvent useRequestURL useAppConfig useError useI18n useLocalePath useSwitchLocalePath useSlots useAttrs useTemplateRef ' +
  'useId useModel useCssModule useCssVars useSSRContext useHydration useShadowRoot useHost useStorage useLocalStorage useSessionStorage ' +
  'useDebounceFn useThrottleFn useEventListener useMediaQuery useBreakpoints useIntervalFn useTimeoutFn useElementSize useWindowSize ' +
  'useResizeObserver useIntersectionObserver useMutationObserver useClipboard useDark usePreferredDark useToggle useVModel useOnline ' +
  'useNow useDateFormat useTitle useScroll useInfiniteScroll useSwipe useVibrate useWarehouseData usePersistentState useScanQueue ' +
  'useDeviceId useCollapsed useConfirm useAutoFocus useSupabaseClient useSupabaseUser useColorMode useDocumentVisibility useFocus ' +
  'useMagicKeys useActiveElement useField useForm').split(' '))

// ─── Model pomocniczy ─────────────────────────────────────────────────────────────────────────────

export function createContext(paths, built) {
  const { model } = built
  const { p1, cache, content, lock } = model
  const api = p1.api
  const components = new Map(api.components.map((c) => [c.name, c]))
  const values = new Map(api.values.map((v) => [v.name, v]))
  const typesByName = new Map(api.types.map((t) => [t.name, t]))
  const internal = new Set([...p1.componentSources.keys()].filter((n) => !components.has(n)))
  const nuxtAliases = new Map(api.values.filter((v) => /^use[A-Z]/.test(v.name)).map((v) => [nuxtValueName(v.name, p1.nuxt.prefix), v.name]))
  const directivesByAttr = new Map(api.values.filter((v) => valueKind(v) === 'directive').map((v) => [directiveAttr(v.name), v.name]))
  const nuxtOptions = new Set(model.nuxt.options.map((o) => o.name).concat(['locale']))
  const pluginOptions = new Set(p1.m3uiOptions.map((o) => o.name))
  const tokenNames = new Map(Object.entries(model.tokenGroups).map(([g, list]) => [g, new Set(list.map((t) => t.name))]))
  const allTokenNames = new Set([...tokenNames.values()].flatMap((s) => [...s]))
  // Zmienne CSS istniejące w P1: definicje i odwołania w src/
  const cssVars = new Set()
  const cssClasses = new Set(['dark'])
  for (const rel of walkSrc(paths.pkg)) {
    const text = readText(path.join(paths.pkg, ...rel.split('/')))
    for (const m of text.matchAll(/(--[a-z][\w-]*)/g)) if (!m[1].endsWith('-')) cssVars.add(m[1])
    if (rel.endsWith('.css')) for (const m of text.matchAll(/\.([a-z][\w-]*)/g)) cssClasses.add(m[1])
  }
  for (const u of p1.theme.utilities) cssClasses.add(u.name)
  const knownIdentifiers = new Set([
    ...api.components.flatMap((c) => [...c.props.map((p) => p.name), ...c.events.map((e) => camelize(e.name.replace(/:/g, '-'))), ...c.slots.map((s) => camelize(s.name)), ...c.exposed.map((x) => x.name)]),
    ...api.values.map((v) => v.name), ...api.types.map((t) => t.name), ...api.locale.keys, ...api.locale.presets,
    ...nuxtOptions, ...pluginOptions, ...nuxtAliases.keys(),
    ...api.types.flatMap((t) => [...t.source.matchAll(/^\s*(?:readonly\s+)?(\w+)\??\s*[:(]/gm)].map((m) => m[1])),
    ...api.values.flatMap((v) => [...v.signature.matchAll(/(\w+)\??\s*:/g)].map((m) => m[1])),
  ])
  const gapAnchors = content.gaps ? anchorsOf(content.gaps.text) : new Set()
  const guidelineIds = new Set(model.guidelines.map((g) => g.id))
  const registry = new Map((cache?.registry ?? []).map((r) => [r.id, r]))
  const issues = new Map()
  for (const f of ['m3ui-vue', 'm3ui-vue-nuxt']) {
    const file = path.join(paths.cache, 'issues', `${f}.json`)
    if (exists(file)) { try { issues.set(`SrWither/${f}`, new Set(JSON.parse(readText(file)).map((i) => i.number))) } catch { /* pomijamy */ } }
  }
  const mwSha = ctx_lockSha(lock) ?? model.content.mdTokens?.value?.source?.sha ?? cloneHead(path.join(paths.cache, 'material-web'))
  const mdElementsInClone = scanMdElements(paths)
  return {
    mwSha7: mwSha ? mwSha.slice(0, 7) : null, mdElementsInClone,
    paths, built, model, api, components, values, typesByName, internal, nuxtAliases, directivesByAttr, nuxtOptions, pluginOptions,
    tokenNames, allTokenNames, cssVars, cssClasses, knownIdentifiers, gapAnchors, guidelineIds, registry, lock, cache, issues,
    peerPackages: new Set(Object.keys({ ...(p1.pkgJson.peerDependencies ?? {}), ...(p1.pkgJson.peerDependenciesMeta ?? {}) })),
    lineCounts: new Map(),
    mdOwners: new Map(),
  }
}

const ctx_lockSha = (lock) => lock?.repositories?.['material-web']?.sha ?? null

/** SHA HEAD klonu (ostatnia deska ratunku, gdy nie ma ani locka, ani tokens.json). */
function cloneHead(dir) {
  if (!exists(path.join(dir, '.git'))) return null
  try { return execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || null } catch { return null }
}

/** Tagi `md-*` zarejestrowane w klonie Material Web (`@customElement('md-…')`); `null`, gdy klonu brak. */
function scanMdElements(paths) {
  const root = path.join(paths.cache, 'material-web')
  if (!exists(root)) return null
  const tags = new Set()
  const visit = (rel) => {
    for (const e of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name
      if (e.isDirectory()) { if (!['node_modules', '.git', 'docs', 'tokens'].includes(e.name)) visit(r) }
      else if (e.name.endsWith('.ts') && !e.name.endsWith('.d.ts') && !e.name.endsWith('_test.ts')) {
        if (/^md-[\w-]+\.ts$/.test(e.name)) tags.add(e.name.replace(/\.ts$/, ''))
        for (const m of readText(path.join(root, r)).matchAll(/(?:customElement\(|customElements\.define\()\s*'(md-[\w-]+)'/g)) tags.add(m[1])
      }
    }
  }
  visit('')
  return tags
}

function walkSrc(pkgDir) {
  const out = []
  const visit = (rel) => {
    const abs = path.join(pkgDir, ...rel.split('/'))
    if (!exists(abs)) return
    for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
      const r = `${rel}/${e.name}`
      if (e.isDirectory()) { if (e.name !== '__tests__') visit(r) } else if (/\.(css|vue|ts)$/.test(e.name)) out.push(r)
    }
  }
  visit('src')
  return out.sort(cmp)
}

/** Kotwice nagłówków w stylu GitHuba oraz jawne `<a id="…">`. */
export function anchorsOf(markdown) {
  const out = new Set()
  for (const m of markdown.matchAll(/^#{1,6}\s+(.+?)\s*#*\s*$/gm)) {
    out.add(m[1].trim().toLowerCase().replace(/[`*_~[\]()<>!?.,:;"'„”/\\|{}=+&%$#@^]/g, '').replace(/\s/g, '-'))
  }
  for (const m of markdown.matchAll(/<a\s+(?:id|name)="([^"]+)"/g)) out.add(m[1])
  return out
}

// ─── Typy unii ────────────────────────────────────────────────────────────────────────────────────

/** Dzieli typ na człony najwyższego poziomu po `|`. */
export function splitUnion(type) {
  const parts = []
  let depth = 0
  let quote = null
  let cur = ''
  for (const c of type) {
    if (quote) { cur += c; if (c === quote) quote = null; continue }
    if (c === '"' || c === "'" || c === '`') { quote = c; cur += c; continue }
    if ('<([{'.includes(c)) depth++
    if ('>)]}'.includes(c)) depth--
    if (c === '|' && depth === 0) { parts.push(cur.trim()); cur = '' } else cur += c
  }
  if (cur.trim()) parts.push(cur.trim())
  return parts.filter(Boolean)
}

/** Dozwolone wartości napisowe typu albo `null`, gdy typ dopuszcza dowolny napis lub nie da się go ustalić. */
export function unionLiterals(type, resolveType, depth = 0) {
  if (!type || depth > 3) return null
  const literals = new Set()
  for (const part of splitUnion(type.replace(/^\s*\|/, ''))) {
    const lit = part.match(/^(["'])(.*)\1$/)
    if (lit) { literals.add(lit[2]); continue }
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

function typeResolver(ctx, component) {
  return (name) => {
    const local = component?.types.find((t) => t.name === name)
    const src = local?.source ?? ctx.typesByName.get(name)?.source
    if (!src) return null
    const m = src.match(new RegExp(`type\\s+${name}(?:<[^>]*>)?\\s*=\\s*([\\s\\S]+?);?\\s*$`))
    return m ? m[1].replace(/\s+/g, ' ') : null
  }
}

// ─── Wyniki ───────────────────────────────────────────────────────────────────────────────────────

class Report {
  constructor() { this.issues = [] }
  add(severity, code, file, line, message) { this.issues.push({ severity, code, file: file ?? null, line: line ?? null, message }) }
  error(code, file, line, message) { this.add('error', code, file, line, message) }
  warn(code, file, line, message) { this.add('warning', code, file, line, message) }
  sorted() {
    const seen = new Set()
    return this.issues
      .filter((i) => { const k = JSON.stringify(i); if (seen.has(k)) return false; seen.add(k); return true })
      .sort((a, b) => cmp(a.file ?? '', b.file ?? '') || (a.line ?? 0) - (b.line ?? 0) || cmp(a.code, b.code) || cmp(a.message, b.message))
  }
}

// ─── Odnośniki źródeł ─────────────────────────────────────────────────────────────────────────────

function countLines(ctx, key, read) {
  if (!ctx.lineCounts.has(key)) {
    let n = null
    try { const text = read(); n = text === null ? null : text.replace(/\n$/, '').split('\n').length } catch { n = null }
    ctx.lineCounts.set(key, n)
  }
  return ctx.lineCounts.get(key)
}

/** Sprawdza jeden odnośnik: składnia, SHA z locka, istnienie pliku, zakres wierszy. */
export function checkRef(ctx, report, ref, file, line) {
  const p = parseRef(ref)
  if (!p) { report.error('bad-ref', file, line, `invalid source reference "${ref}" (PLAN.md section 4)`); return }
  if (p.bad) { report.error('bad-ref', file, line, `invalid line range in "${ref}"`); return }
  const sha7 = (id) => ctx.lock?.repositories?.[id]?.sha?.slice(0, 7)
  const checkFile = (key, read, what) => {
    const n = countLines(ctx, key, read)
    if (n === null) { report.error('dead-link', file, line, `${what} does not exist: "${ref}"`); return }
    if (p.max != null && p.max > n) report.error('dead-link', file, line, `line ${p.max} out of range (file has ${n} lines): "${ref}"`)
  }
  const local = (base, rel) => () => {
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
    case 'pkg': return checkFile(`pkg:${p.path}`, local(ctx.paths.pkg, p.path), 'file of @m3ui-vue/m3ui-vue')
    case 'nuxt': return checkFile(`nuxt:${p.path}`, local(ctx.paths.nuxt, p.path), 'file of @m3ui-vue/nuxt')
    case 'packio': {
      if (ctx.paths.project === TOOL_ROOT) { report.warn('unverified-ref', file, line, `Packio repo not attached, cannot verify "${ref}"`); return }
      return checkFile(`packio:${p.path}`, local(ctx.paths.project, p.path), 'Packio file')
    }
    case 'lib': case 'nuxtrepo': case 'docs': {
      const id = { lib: 'm3ui-vue', nuxtrepo: 'm3ui-vue-nuxt', docs: 'm3ui-vue-docs' }[p.kind]
      if (p.sha !== sha7(id)) { report.error('bad-ref', file, line, `SHA ${p.sha} in "${ref}" differs from SOURCES.lock.json (${sha7(id) ?? 'none'})`); return }
      const base = path.join(ctx.paths.cache, id)
      if (!exists(base)) { report.warn('unverified-ref', file, line, `.cache/${id} missing, cannot verify "${ref}"`); return }
      return checkFile(`${p.kind}:${p.path}`, local(base, p.path), `file of ${id}@${p.sha}`)
    }
    case 'material-web': {
      const pinned = ctx.mwSha7
      if (pinned && p.sha !== pinned) { report.error('bad-ref', file, line, `SHA ${p.sha} in "${ref}" differs from the Material Web pin (${pinned}: SOURCES.lock.json or content/material-web/tokens.json)`); return }
      const base = path.join(ctx.paths.cache, 'material-web')
      if (!exists(base)) { report.warn('unverified-ref', file, line, `.cache/material-web missing, cannot verify "${ref}"`); return }
      return checkFile(`material-web:${p.path}`, local(base, p.path), `file of material-web@${p.sha}`)
    }
    case 'packio-git': {
      if (ctx.paths.project === TOOL_ROOT) { report.warn('unverified-ref', file, line, `Packio repo not attached, cannot verify "${ref}"`); return }
      return checkFile(`git:${p.sha}:${p.path}`, () => {
        try { return execFileSync('git', ['-C', ctx.paths.project, 'show', `${p.sha}:${p.path}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 }).replace(/\r\n/g, '\n') } catch { return null }
      }, `Packio file at ${p.sha}`)
    }
    default: return undefined
  }
}

/** Wzorzec z `*` w ostatnim segmencie ścieżki (`dir/_md-comp-button-*.scss`): istnieje co najmniej jeden pasujący plik. */
function globExists(base, rel) {
  const parts = rel.split('/')
  const dir = path.join(base, ...parts.slice(0, -1))
  if (!exists(dir) || parts.slice(0, -1).some((x) => x.includes('*'))) return false
  const re = new RegExp(`^${parts[parts.length - 1].split('*').map((x) => x.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`)
  return fs.readdirSync(dir).some((n) => re.test(n))
}

let siteRoutes = null
function knownSiteRoutes(ctx) {
  if (siteRoutes) return siteRoutes
  siteRoutes = new Set([SITE, `${SITE}/examples`])
  for (const c of ctx.model.components) if (c.demo?.site) siteRoutes.add(c.demo.site)
  for (const v of ctx.model.values) if (v.demo?.site) siteRoutes.add(v.demo.site)
  for (const e of ctx.model.examples) siteRoutes.add(e.source.site)
  for (const c of CATEGORIES) siteRoutes.add(`${SITE}/components/${c.id}`)
  for (const p of ['getting-started/setup', 'getting-started/nuxt', 'getting-started/i18n', 'styles/palettes', 'styles/colors', 'styles/typography',
    'styles/shapes', 'styles/motion', 'styles/palette-builder', 'composables', 'directives', 'changelog', 'about']) siteRoutes.add(`${SITE}/${p}`)
  return siteRoutes
}

// ─── Szablony Vue: komponenty, propy, zdarzenia, sloty, unie ─────────────────────────────────────

const normEvent = (name) => camelize(name.replace(/^on(?=[A-Z])/, '').replace(/:/g, '\u0000')).split('\u0000').map((s, i) => (i === 0 ? s.charAt(0).toLowerCase() + s.slice(1) : s)).join(':')

function literalValue(exp) {
  const m = exp?.trim().match(/^(['"`])([^'"`$]*)\1$/)
  return m ? m[2] : null
}

/** Sprawdza AST szablonu (z @vue/compiler-sfc). `at(loc)` przelicza wiersz w pliku treści. */
export function checkTemplateAst(ctx, report, root, file, at, used) {
  const visit = (node, parentComponent) => {
    if (!node || !Array.isArray(node.children)) return
    for (const child of node.children) {
      if (child.type !== 1) continue
      let comp = null
      const pascal = /^m-[a-z]/.test(child.tag) ? pascalize(child.tag) : child.tag
      if (/^M[A-Z]\w*$/.test(pascal)) {
        if (ctx.components.has(pascal)) { comp = ctx.components.get(pascal); used.components.add(pascal) }
        else if (ctx.internal.has(pascal) || pascal.startsWith('_M')) report.error('internal-component', file, at(child.loc), `<${child.tag}> is internal (not exported by ${LIB})`)
        else report.error('unknown-component', file, at(child.loc), `<${child.tag}> is not a component in api.json${suggest(pascal, ctx.components.keys())}`)
      }
      if (comp) checkComponentAttrs(ctx, report, comp, child, file, at)
      if (child.tag === 'template' && parentComponent) {
        for (const p of child.props) if (p.type === 7 && p.name === 'slot') checkSlot(ctx, report, parentComponent, p, file, at(p.loc))
      }
      for (const p of child.props) {
        if (p.type === 7 && !VUE_DIRECTIVES.has(p.name)) {
          const attr = `v-${p.name}`
          if (ctx.directivesByAttr.has(attr)) used.directives.add(ctx.directivesByAttr.get(attr))
          else report.warn('unknown-directive', file, at(p.loc), `${attr} is not a directive of ${LIB} (custom directive?)`)
        }
      }
      visit(child, comp ?? (child.tag === 'template' ? parentComponent : null))
    }
  }
  visit(root, null)
}

function checkSlot(ctx, report, comp, dir, file, line) {
  if (!dir.arg) { if (comp.slots.length && !comp.slots.some((s) => s.name === 'default')) report.error('unknown-slot', file, line, `${comp.name} has no default slot`); return }
  if (!dir.arg.isStatic) return
  const name = dir.arg.content
  if (comp.slots.some((s) => s.name === name)) return
  const dyn = dynamicSlots(ctx, comp.name)
  if (dyn.some((re) => re.test(name))) { report.warn('dynamic-slot', file, line, `#${name} matches a dynamic slot in the source of ${comp.name}, but api.json does not list it`); return }
  report.error('unknown-slot', file, line, `${comp.name} has no slot "${name}"${suggest(name, comp.slots.map((s) => s.name))}`)
}

const dynSlotCache = new Map()
function dynamicSlots(ctx, name) {
  if (!dynSlotCache.has(name)) {
    const src = ctx.model.p1.componentSources.get(name) ?? ''
    const patterns = [...src.matchAll(/<slot\s[^>]*:name="`([\w-]*)\$\{[^}]*\}([\w-]*)`"/g)].map((m) => new RegExp(`^${m[1]}.+${m[2]}$`))
    for (const m of src.matchAll(/\$?slots\[`([\w-]*)\$\{[^}]*\}([\w-]*)`\]/g)) {
      patterns.push(new RegExp(`^${m[1]}.+${m[2]}$`))
    }
    for (const m of src.matchAll(/\$?slots\['([\w-]+)'\]/g)) {
      patterns.push(new RegExp(`^${m[1]}$`))
    }
    dynSlotCache.set(name, patterns)
  }
  return dynSlotCache.get(name)
}

function checkComponentAttrs(ctx, report, comp, el, file, at) {
  const props = new Map(comp.props.map((p) => [p.name, p]))
  const resolve = typeResolver(ctx, comp)
  const checkUnion = (prop, value, line) => {
    if (value === null) return
    const allowed = unionLiterals(prop.type, resolve)
    if (allowed && !allowed.has(value)) report.error('invalid-union-value', file, line, `${comp.name} ${prop.name}="${value}" is not one of: ${[...allowed].map((v) => `"${v}"`).join(' | ')}`)
  }
  for (const p of el.props) {
    const line = at(p.loc)
    if (p.type === 6) {
      const name = camelize(p.name)
      if (props.has(name)) { checkUnion(props.get(name), p.value ? p.value.content : '', line); continue }
      if (GLOBAL_ATTRS.has(p.name) || /^(aria|data)-/.test(p.name)) continue
      report.error('unknown-prop', file, line, `${comp.name} has no prop "${p.name}"${suggest(name, props.keys())}`)
      continue
    }
    if (p.type !== 7) continue
    if (p.name === 'bind' && p.arg?.isStatic) {
      const raw = p.arg.content
      const name = camelize(raw)
      if (props.has(name)) { checkUnion(props.get(name), literalValue(p.exp?.content), line); continue }
      if (GLOBAL_ATTRS.has(raw) || /^(aria|data)-/.test(raw)) continue
      report.error('unknown-prop', file, line, `${comp.name} has no prop "${raw}"${suggest(name, props.keys())}`)
    } else if (p.name === 'on' && p.arg?.isStatic) {
      const name = normEvent(p.arg.content)
      if (comp.events.some((e) => normEvent(e.name) === name)) continue
      if (DOM_EVENTS.has(p.arg.content.toLowerCase())) continue
      if (/^update:/.test(name) && props.get(name.slice(7))?.model) continue
      report.error('unknown-event', file, line, `${comp.name} emits no "${p.arg.content}"${suggest(p.arg.content, comp.events.map((e) => e.name))}`)
    } else if (p.name === 'model') {
      const target = p.arg ? (p.arg.isStatic ? camelize(p.arg.content) : null) : 'modelValue'
      if (target === null) continue
      const prop = props.get(target)
      if (!prop || !prop.model) report.error('unknown-prop', file, line, `${comp.name} has no v-model${p.arg ? `:${p.arg.content}` : ''} (no prop "${target}" with model: true)`)
    } else if (p.name === 'slot') {
      checkSlot(ctx, report, comp, p, file, line)
    }
  }
}

function suggest(name, candidates) {
  const list = [...candidates]
  const lower = name.toLowerCase()
  const scored = list.map((c) => [c, distance(lower, c.toLowerCase())]).filter(([, d]) => d <= Math.max(2, Math.floor(name.length / 4))).sort((a, b) => a[1] - b[1] || cmp(a[0], b[0]))
  return scored.length ? `. Did you mean: ${scored.slice(0, 3).map(([c]) => c).join(', ')}?` : ''
}

function distance(a, b) {
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0]
    dp[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j]
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = tmp
    }
  }
  return dp[b.length]
}

// ─── Bloki kodu ───────────────────────────────────────────────────────────────────────────────────

/** Importy z pakietu w kodzie: { names: Map<nazwa, {entry, type, line}> }. */
function scanImports(code) {
  const out = new Map()
  for (const m of code.matchAll(/import\s+(type\s+)?\{([^}]*)\}\s*from\s*['"](@m3ui-vue\/m3ui-vue(?:\/[\w-]+)?)['"]/g)) {
    const line = code.slice(0, m.index).split('\n').length
    for (const part of m[2].split(',')) {
      const raw = part.trim()
      if (!raw) continue
      const isType = !!m[1] || raw.startsWith('type ')
      const name = raw.replace(/^type\s+/, '').split(/\s+as\s+/)[0].trim()
      out.set(name, { entry: m[3], type: isType, line, local: raw.split(/\s+as\s+/)[1]?.trim() ?? name })
    }
  }
  return out
}

function entryOf(ctx, name) {
  if (ctx.components.has(name)) return ctx.components.get(name).import
  if (ctx.values.has(name)) return ctx.values.get(name).import
  if (ctx.typesByName.has(name)) return ctx.typesByName.get(name).import
  if (ctx.api.locale.presets.includes(name) || name === 'M3Locale') return `${LIB}/locales`
  return null
}

export function checkCodeBlock(ctx, report, block, file, localUses = null) {
  const used = { components: new Set(), directives: new Set() }
  const imports = scanImports(block.code)
  const lineOf = (n) => block.codeLine + n - 1
  for (const [name, imp] of imports) {
    const expected = entryOf(ctx, name)
    if (!expected) { report.error('unknown-export', file, lineOf(imp.line), `"${name}" is not exported by ${imp.entry} (api.json)${suggest(name, [...ctx.components.keys(), ...ctx.values.keys()])}`); continue }
    if (expected !== imp.entry && !(imp.entry === LIB && ctx.typesByName.get(name)?.import === LIB)) {
      if (!(name === 'M3Locale' && imp.entry === LIB)) report.error('wrong-entry', file, lineOf(imp.line), `"${name}" comes from "${expected}", not "${imp.entry}"`)
    }
  }
  if (block.lang === 'vue') {
    const { descriptor, errors } = parseSfc(block.code, { filename: 'example.vue' })
    for (const e of errors) report.error('parse-error', file, lineOf(e.loc?.start?.line ?? 1), `example does not parse: ${String(e.message).split('\n')[0]}`)
    if (errors.length) return used
    const script = descriptor.scriptSetup ?? descriptor.script
    if (!block.nuxt && script && !(descriptor.scriptSetup && descriptor.scriptSetup.lang === 'ts')) report.warn('example-script', file, block.line, 'Vue example should use <script setup lang="ts">')
    if (descriptor.template?.ast) checkTemplateAst(ctx, report, descriptor.template.ast, file, (loc) => lineOf(loc.start.line), used)
    const scriptCode = script?.content ?? ''
    if (!block.nuxt) {
      for (const name of used.components) if (!imports.has(name)) report.error('missing-import', file, block.line, `<${name}> is used but not imported from "${ctx.components.get(name).import}" (Vue example without <!-- nuxt -->)`)
    } else {
      for (const [name, imp] of imports) {
        if (ctx.components.has(name)) report.warn('nuxt-import', file, lineOf(imp.line), `Nuxt example imports component ${name}: the module auto-imports components`)
        if (/^use[A-Z]/.test(name) && ctx.values.has(name)) report.warn('nuxt-import', file, lineOf(imp.line), `Nuxt example imports ${name}: the module auto-imports it as ${nuxtValueName(name, ctx.model.p1.nuxt.prefix)}`)
      }
    }
    checkScriptCalls(ctx, report, scriptCode, imports, block, file, script ? lineOf(script.loc.start.line) : block.line, localUses)
  } else if (block.lang === 'ts' || block.lang === 'js') {
    checkScriptCalls(ctx, report, block.code, imports, { ...block, tsOnly: true }, file, block.codeLine, localUses)
  }
  return used
}

function checkScriptCalls(ctx, report, code, imports, block, file, baseLine, localUses = null) {
  const imported = new Set([...imports.values()].map((i) => i.local))
  for (const m of code.matchAll(/(?<![\w.$])(use[A-Z]\w*|[a-z]\w*)\s*\(/g)) {
    const name = m[1]
    const line = baseLine + code.slice(0, m.index).split('\n').length - 1
    if (ctx.nuxtAliases.has(name)) {
      if (!block.nuxt && !block.tsOnly) report.error('missing-import', file, line, `${name}() is a Nuxt auto-import; in a Vue example import ${ctx.nuxtAliases.get(name)} from "${ctx.values.get(ctx.nuxtAliases.get(name)).import}" (or mark the example <!-- nuxt -->)`)
      continue
    }
    if (/^useM3[A-Z]/.test(name)) { report.error('unknown-composable', file, line, `${name}() does not map to any composable (module rule use${ctx.model.p1.nuxt.prefix}*)${suggest(name, ctx.nuxtAliases.keys())}`); continue }
    const v = ctx.values.get(name)
    if (!v) {
      if (/^use[A-Z]/.test(name) && !KNOWN_EXTERNAL_USE.has(name) && !imported.has(name) && !localUses?.has(name) && !new RegExp(`(?:function|const|let)\\s+${name}\\b`).test(code)) {
        report.warn('unknown-composable', file, line, `${name}() is neither in api.json nor a known Vue/Nuxt/VueUse/Packio composable${suggest(name, ctx.values.keys())}`)
      }
      continue
    }
    if (imported.has(name) || new RegExp(`(?:function|const|let)\\s+${name}\\b`).test(code)) continue
    if (block.tsOnly && !imports.size) continue
    if (block.nuxt && /^use[A-Z]/.test(name)) report.error('wrong-entry', file, line, `in Nuxt ${name}() is auto-imported as ${nuxtValueName(name, ctx.model.p1.nuxt.prefix)}(); import it explicitly or use the prefixed name`)
    else report.error('missing-import', file, line, `${name}() is used but not imported from "${v.import}"`)
  }
}

// ─── Proza: wzmianki o API ────────────────────────────────────────────────────────────────────────

/** Wiersze poza blokami kodu, z numerami. */
function proseLines(body, firstLine) {
  const out = []
  let fence = null
  body.split('\n').forEach((line, i) => {
    const f = line.match(/^\s*(`{3,}|~{3,})/)
    if (f) { if (!fence) fence = f[1]; else if (line.trim().startsWith(fence)) fence = null; return }
    if (!fence) out.push({ text: line, line: firstLine + i })
  })
  return out
}

export function checkProse(ctx, report, file, body, firstLine, ownComponent) {
  for (const { text, line } of proseLines(body, firstLine)) {
    const noRefs = text.replace(/\((?:inferred from )?source:[^)]*\)/g, '').replace(/https?:\/\/\S+/g, '')
    // Nazwy komponentów M* i composables useM3*
    for (const m of noRefs.matchAll(/(?<![\w$/.-])(_?M[A-Z][A-Za-z0-9]*[a-z][A-Za-z0-9]*)(?![\w-])/g)) {
      const name = m[1]
      if (ctx.components.has(name)) continue
      if (ctx.internal.has(name) || name.startsWith('_')) { report.warn('internal-component', file, line, `${name} is internal; mention it only to explain public behavior`); continue }
      if (ctx.typesByName.has(name) || ctx.values.has(name) || ctx.api.locale.presets.includes(name)) continue
      report.error('unknown-component', file, line, `${name} is not a component in api.json${suggest(name, ctx.components.keys())}`)
    }
    for (const m of noRefs.matchAll(/(?<![\w$])(useM3[A-Z]\w*)/g)) {
      if (!ctx.nuxtAliases.has(m[1])) report.error('unknown-composable', file, line, `${m[1]} does not map to any composable${suggest(m[1], ctx.nuxtAliases.keys())}`)
    }
    // Kod w linii
    for (const m of noRefs.matchAll(/`([^`]+)`/g)) {
      const code = m[1].trim()
      if (/^<M[A-Z]|^<m-[a-z]/.test(code)) { checkInlineTemplate(ctx, report, file, line, code); continue }
      const member = code.match(/^(M[A-Z]\w*)\.(\w[\w-]*)(?:\s*=\s*["']?([^"'\s]+)["']?)?$/)
      if (member && member[2] !== 'vue' && ctx.components.has(member[1])) { checkMember(ctx, report, file, line, ctx.components.get(member[1]), member[2], member[3] ?? null); continue }
      if (!ownComponent) continue
      const c = ownComponent
      let mm
      if ((mm = code.match(/^@([\w:-]+)$/))) {
        const name = normEvent(mm[1])
        if (!c.events.some((e) => normEvent(e.name) === name) && !DOM_EVENTS.has(mm[1])) report.error('unknown-event', file, line, `${c.name} emits no "${mm[1]}"${suggest(mm[1], c.events.map((e) => e.name))}`)
      } else if ((mm = code.match(/^#([\w-]+)$/))) {
        if (!c.slots.some((s) => s.name === mm[1]) && !dynamicSlots(ctx, c.name).some((re) => re.test(mm[1]))) report.error('unknown-slot', file, line, `${c.name} has no slot "${mm[1]}"${suggest(mm[1], c.slots.map((s) => s.name))}`)
      } else if ((mm = code.match(/^(?::|v-bind:)([\w-]+)(?:=.*)?$/))) {
        if (!c.props.some((p) => p.name === camelize(mm[1])) && !GLOBAL_ATTRS.has(mm[1])) report.error('unknown-prop', file, line, `${c.name} has no prop "${mm[1]}"${suggest(camelize(mm[1]), c.props.map((p) => p.name))}`)
      } else if ((mm = code.match(/^v-model(?::([\w-]+))?$/))) {
        const target = mm[1] ? camelize(mm[1]) : 'modelValue'
        if (!c.props.some((p) => p.name === target && p.model)) report.error('unknown-prop', file, line, `${c.name} has no ${code}`)
      } else if ((mm = code.match(/^([a-z][\w-]*)=["']([^"']*)["']$/))) {
        const prop = c.props.find((p) => p.name === camelize(mm[1]))
        if (!prop) { if (!GLOBAL_ATTRS.has(mm[1]) && !/^(aria|data)-/.test(mm[1])) report.error('unknown-prop', file, line, `${c.name} has no prop "${mm[1]}"${suggest(camelize(mm[1]), c.props.map((p) => p.name))}`) }
        else {
          const allowed = unionLiterals(prop.type, typeResolver(ctx, c))
          if (allowed && !allowed.has(mm[2])) report.error('invalid-union-value', file, line, `${c.name} ${mm[1]}="${mm[2]}" is not one of: ${[...allowed].map((v) => `"${v}"`).join(' | ')}`)
        }
      } else if (/^[a-z]+[A-Z][A-Za-z0-9]*$/.test(code) && !ctx.knownIdentifiers.has(code) && !KNOWN_EXTERNAL_USE.has(code)) {
        report.warn('unknown-identifier', file, line, `\`${code}\` is not a prop, event, slot, exposed member, value, type or locale key in api.json`)
      }
    }
  }
}

function checkMember(ctx, report, file, line, comp, member, value) {
  const name = camelize(member)
  const prop = comp.props.find((p) => p.name === name)
  if (prop) {
    if (value !== null) {
      const allowed = unionLiterals(prop.type, typeResolver(ctx, comp))
      if (allowed && !allowed.has(value)) report.error('invalid-union-value', file, line, `${comp.name}.${member}=${value} is not one of: ${[...allowed].map((v) => `"${v}"`).join(' | ')}`)
    }
    return
  }
  if (comp.events.some((e) => normEvent(e.name) === normEvent(member)) || comp.slots.some((s) => s.name === member) || comp.exposed.some((x) => x.name === member)) return
  report.error('unknown-prop', file, line, `${comp.name}.${member}: no such prop, event, slot or exposed member${suggest(name, [...comp.props.map((p) => p.name), ...comp.exposed.map((x) => x.name)])}`)
}

function checkInlineTemplate(ctx, report, file, line, code) {
  let src = code
  const tag = code.match(/^<([\w-]+)/)?.[1]
  if (!/\/>\s*$/.test(code) && !new RegExp(`</${tag}>\\s*$`).test(code)) src = code.replace(/\s*>\s*$/, ' />').replace(/([^/])>$/, '$1 />')
  const { descriptor, errors } = parseSfc(`<template>${src}</template>`, { filename: 'inline.vue' })
  if (errors.length || !descriptor.template?.ast) return
  checkTemplateAst(ctx, report, descriptor.template.ast, file, () => line, { components: new Set(), directives: new Set() })
}

// ─── Frontmatter ──────────────────────────────────────────────────────────────────────────────────

const isStr = (v) => typeof v === 'string' && v.length > 0
const isStrArr = (v) => Array.isArray(v) && v.every((x) => typeof x === 'string')
const ISO = /^\d{4}-\d{2}-\d{2}$/

const FIELDS = {
  component: ['name', 'category', 'entry', 'm3', 'since', 'ssr', 'peerDependencies', 'nuxt', 'related', 'keywords', 'sources', 'verified'],
  composable: ['name', 'kind', 'entry', 'nuxt', 'ssr', 'since', 'related', 'keywords', 'covers', 'sources', 'verified'],
  directive: ['name', 'directive', 'entry', 'globallyRegistered', 'ssr', 'related', 'keywords', 'sources', 'verified'],
  guideline: ['id', 'group', 'title', 'titlePl', 'summary', 'summaryPl', 'keywords', 'principles', 'tokens', 'sources', 'verified'],
  nuxt: ['id', 'title', 'titlePl', 'summary', 'keywords', 'options', 'sources', 'verified'],
  recipe: ['id', 'title', 'titlePl', 'devices', 'components', 'composables', 'guidelines', 'packio', 'keywords', 'sources', 'verified'],
  example: ['id', 'title', 'uses', 'components', 'composables', 'patterns', 'packioRelevance', 'source', 'keywords', 'sources', 'verified'],
  spec: ['id', 'kind', 'group', 'title', 'titlePl', 'summary', 'summaryPl', 'mdElements', 'mdStatus', 'm3ui', 'm3', 'keywords', 'sources', 'verified'],
}
const OPTIONAL_FIELDS = { composable: ['covers'], guideline: ['tokens'], spec: ['summaryPl', 'mdElements', 'mdStatus', 'm3ui', 'm3'] }

export function checkFrontmatter(ctx, report, f) {
  const fm = f.frontmatter
  const file = f.file
  const line = 2
  const E = (msg) => report.error('frontmatter', file, line, msg)
  const fields = FIELDS[f.kind]
  for (const k of Object.keys(fm)) if (!fields.includes(k)) E(`unknown field "${k}" (PLAN.md section 6)`)
  for (const k of fields) if (!(k in fm) && !(OPTIONAL_FIELDS[f.kind] ?? []).includes(k)) E(`missing field "${k}"`)

  // wspólne
  if (!Array.isArray(fm.sources) || fm.sources.length === 0) E('sources: at least one reference required')
  else fm.sources.forEach((s) => { if (typeof s !== 'string') E('sources: every item must be a string'); else checkRef(ctx, report, s, file, line) })
  const v = fm.verified
  if (!v || typeof v !== 'object') E('verified: { by, at, method } required')
  else {
    for (const k of Object.keys(v)) if (!['by', 'at', 'method'].includes(k)) E(`verified: unknown field "${k}"`)
    if (!isStr(v.by)) E('verified.by must be an agent id')
    if (!(typeof v.at === 'string' && ISO.test(v.at)) && !(v.at instanceof Date)) E('verified.at must be an ISO date (YYYY-MM-DD, quoted)')
    if (!VERIFIED_METHODS.includes(v.method)) E(`verified.method must be one of ${VERIFIED_METHODS.join(' | ')}`)
  }
  if ('keywords' in fm) {
    if (!isStrArr(fm.keywords)) E('keywords must be a list of strings')
    else {
      if (fm.keywords.length < 4 || fm.keywords.length > 20) E(`keywords: 4–20 items required (has ${fm.keywords.length})`)
      const bad = fm.keywords.filter((k) => k !== k.toLowerCase())
      if (bad.length) E(`keywords must be lowercase: ${bad.join(', ')}`)
      if (new Set(fm.keywords).size !== fm.keywords.length) E('keywords contain duplicates')
    }
  }
  const nameExists = (n) => ctx.components.has(n) || ctx.values.has(n)
  const checkRelated = () => {
    if (!isStrArr(fm.related)) { E('related must be a list of names'); return }
    for (const n of fm.related) if (!nameExists(n)) E(`related: "${n}" is not a component or value in api.json${suggest(n, [...ctx.components.keys(), ...ctx.values.keys()])}`)
    if (fm.related.includes(fm.name)) E('related must not include the item itself')
  }
  const checkSsr = () => { if (!SSR_VALUES.includes(fm.ssr)) E(`ssr must be one of ${SSR_VALUES.join(' | ')}`) }
  const checkSince = () => { if (fm.since !== null && !(typeof fm.since === 'string' && /^\d+\.\d+\.\d+$/.test(fm.since))) E('since must be "x.y.z" (quoted) or null') }

  if (f.kind === 'component') {
    const c = ctx.components.get(fm.name)
    if (fm.name !== f.stem) E(`name "${fm.name}" must equal the file name "${f.stem}"`)
    if (!c) { E(`name "${fm.name}" is not a component in api.json`); return }
    const d = ctx.model.demos.get(c.name)
    if (fm.category !== d.category) E(`category "${fm.category}" must be "${d.category}" (${d.categorySource === 'own' ? 'demo path' : d.categorySource === 'host' ? `host page ${d.demo?.host}` : 'leader decision'})`)
    if (fm.entry !== c.import) E(`entry "${fm.entry}" must be "${c.import}" (api.json)`)
    if (fm.m3 !== null) {
      if (!fm.m3 || typeof fm.m3 !== 'object') E('m3 must be { component, url, expressive } or null')
      else {
        for (const k of Object.keys(fm.m3)) if (!['component', 'url', 'expressive'].includes(k)) E(`m3: unknown field "${k}"`)
        if (!isStr(fm.m3.component)) E('m3.component must be a string')
        if (!(typeof fm.m3.url === 'string' && fm.m3.url.startsWith('https://m3.material.io/'))) E('m3.url must be a https://m3.material.io/ page')
        if (typeof fm.m3.expressive !== 'boolean') E('m3.expressive must be true or false')
      }
    }
    checkSince(); checkSsr()
    if (!isStrArr(fm.peerDependencies)) E('peerDependencies must be a list')
    else {
      for (const p of fm.peerDependencies) if (!ctx.peerPackages.has(p)) E(`peerDependencies: "${p}" is not a peer dependency of ${LIB}`)
      const need = ctx.model.p1.nuxt.optionalEntries[c.import]
      if (need && !fm.peerDependencies.includes(need)) E(`peerDependencies must include "${need}" (entry ${c.import})`)
    }
    if (!fm.nuxt || fm.nuxt.autoImport !== true || fm.nuxt.name !== c.name || Object.keys(fm.nuxt).some((k) => !['autoImport', 'name'].includes(k))) E(`nuxt must be { autoImport: true, name: ${c.name} } (module registers every component under its name)`)
    checkRelated()
  } else if (f.kind === 'composable') {
    const v = ctx.values.get(fm.name)
    if (fm.name !== f.stem) E(`name "${fm.name}" must equal the file name "${f.stem}"`)
    if (!v) { E(`name "${fm.name}" is not a value in api.json`); return }
    const kind = valueKind(v)
    if (kind === 'directive') E(`${fm.name} is a directive: its card belongs in content/directives/`)
    if (fm.kind !== kind) E(`kind "${fm.kind}" must be "${kind}" (PLAN.md 8.2 rule)`)
    if (fm.entry !== v.import) E(`entry "${fm.entry}" must be "${v.import}"`)
    const nuxtName = nuxtValueName(v.name, ctx.model.p1.nuxt.prefix)
    if (!fm.nuxt || fm.nuxt.autoImport !== !!nuxtName || fm.nuxt.name !== nuxtName) E(`nuxt must be { autoImport: ${!!nuxtName}, name: ${nuxtName ?? 'null'} }`)
    checkSsr(); checkSince(); checkRelated()
    if ('covers' in fm) {
      if (!isStrArr(fm.covers)) E('covers must be a list of value names')
      else for (const n of fm.covers) {
        const cv = ctx.values.get(n)
        if (!cv) E(`covers: "${n}" is not a value in api.json`)
        else if (valueKind(cv) === 'directive') E(`covers: "${n}" is a directive`)
        else if (cv.import !== v.import) report.warn('frontmatter', file, line, `covers: "${n}" comes from another entry point (${cv.import})`)
      }
    }
  } else if (f.kind === 'directive') {
    const v = ctx.values.get(fm.name)
    if (fm.name !== f.stem) E(`name "${fm.name}" must equal the file name "${f.stem}"`)
    if (!v || valueKind(v) !== 'directive') { E(`name "${fm.name}" is not a directive in api.json`); return }
    if (fm.directive !== directiveAttr(v.name)) E(`directive must be "${directiveAttr(v.name)}"`)
    if (fm.entry !== v.import) E(`entry "${fm.entry}" must be "${v.import}"`)
    const reg = ctx.model.p1.globalDirectives.has(v.name)
    if (fm.globallyRegistered !== reg) E(`globallyRegistered must be ${reg} (pkg:src/plugin.ts)`)
    checkSsr(); checkRelated()
  } else if (f.kind === 'guideline') {
    if (fm.id !== f.stem) E(`id "${fm.id}" must equal the file name`)
    if (fm.group !== f.dir) E(`group must be "${f.dir}"`)
    for (const k of ['title', 'titlePl', 'summary', 'summaryPl']) if (!isStr(fm[k])) E(`${k} must be a non-empty string`)
    if (!Array.isArray(fm.principles) || !fm.principles.length) E('principles: at least one principle required')
    else {
      const ids = new Set()
      fm.principles.forEach((p, i) => {
        const P = (msg) => E(`principles[${i}]${p?.id ? ` (${p.id})` : ''}: ${msg}`)
        if (!p || typeof p !== 'object') { P('must be a mapping'); return }
        for (const k of Object.keys(p)) if (!['id', 'statement', 'statementPl', 'url', 'mechanisms', 'gap'].includes(k)) P(`unknown field "${k}"`)
        if (!(typeof p.id === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id))) P('id must be kebab-case')
        else if (ids.has(p.id)) P('duplicate id'); else ids.add(p.id)
        if (!isStr(p.statement)) P('statement required')
        if (!isStr(p.statementPl)) P('statementPl required')
        if (!(typeof p.url === 'string' && /^https:\/\/\S+$/.test(p.url))) P('url must be a concrete https:// page')
        else checkRef(ctx, report, p.url, file, line)
        const mech = Array.isArray(p.mechanisms) ? p.mechanisms : []
        if (!Array.isArray(p.mechanisms)) P('mechanisms must be a list')
        if (!mech.length && !p.gap) P('needs at least one mechanism or a gap')
        if (p.gap != null) {
          const g = String(p.gap).match(/^gaps\.md#([\w-]+)$/)
          if (!g) P('gap must be "gaps.md#<anchor>" or null')
          else if (ctx.model.content.gaps && !ctx.gapAnchors.has(g[1])) P(`gap anchor "#${g[1]}" not found in content/gaps.md`)
          else if (!ctx.model.content.gaps) report.warn('frontmatter', file, line, `principles[${i}]: content/gaps.md does not exist yet (gap ${p.gap})`)
        }
        mech.forEach((m, j) => checkMechanism(ctx, report, file, line, m, `principles[${i}].mechanisms[${j}]`))
      })
    }
    if ('tokens' in fm) {
      if (!Array.isArray(fm.tokens)) E('tokens must be a list')
      else fm.tokens.forEach((t, i) => {
        if (!t || !TOKEN_GROUPS.includes(t.group)) { E(`tokens[${i}]: group must be one of ${TOKEN_GROUPS.join(' | ')}`); return }
        if (!ctx.tokenNames.get(t.group)?.has(t.token)) E(`tokens[${i}]: "${t.token}" is not a ${t.group} token in api.json theme${suggest(String(t.token), ctx.tokenNames.get(t.group) ?? [])}`)
        if (!isStr(t.use) || !isStr(t.usePl)) E(`tokens[${i}]: use and usePl required`)
        for (const k of Object.keys(t)) if (!['token', 'group', 'use', 'usePl'].includes(k)) E(`tokens[${i}]: unknown field "${k}"`)
      })
    }
  } else if (f.kind === 'spec') {
    if (fm.id !== `material-web-${f.stem.split('/').pop().toLowerCase()}`) E(`id "${fm.id}" must be "material-web-${f.stem.split('/').pop().toLowerCase()}"`)
    if (fm.kind !== 'spec') E('kind must be "spec"')
    if (fm.group !== 'material-web') E('group must be "material-web"')
    for (const k of ['title', 'titlePl', 'summary']) if (!isStr(fm[k])) E(`${k} must be a non-empty string`)
    if ('mdElements' in fm) {
      if (!isStrArr(fm.mdElements) || !fm.mdElements.length || fm.mdElements.some((n) => !/^md-[a-z][a-z0-9-]*$/.test(n))) E('mdElements must be a non-empty list of md-* tag names')
      else for (const n of fm.mdElements) {
        if (ctx.mdElementsInClone && !ctx.mdElementsInClone.has(n)) E(`mdElements: "${n}" is not registered with @customElement in .cache/material-web`)
        const owner = ctx.mdOwners.get(n)
        if (owner && owner !== f.file) E(`mdElements: "${n}" is also described by ${owner}`)
        ctx.mdOwners.set(n, f.file)
      }
    }
    if ('m3ui' in fm) {
      if (!isStrArr(fm.m3ui)) E('m3ui must be a list of M3UI names')
      else for (const n of fm.m3ui) if (!nameExists(n)) E(`m3ui: "${n}" is not a component or value in api.json${suggest(n, [...ctx.components.keys(), ...ctx.values.keys()])}`)
    }
    if ('mdElements' in fm && !('m3ui' in fm)) E('component spec needs m3ui (use [] when M3UI has no counterpart)')
    if (fm.m3 != null) {
      if (typeof fm.m3 !== 'object') E('m3 must be { component, url, expressive } or null')
      else {
        for (const k of Object.keys(fm.m3)) if (!['component', 'url', 'expressive'].includes(k)) E(`m3: unknown field "${k}"`)
        if (!isStr(fm.m3.component)) E('m3.component must be a string')
        if (!(typeof fm.m3.url === 'string' && fm.m3.url.startsWith('https://m3.material.io/'))) E('m3.url must be a https://m3.material.io/ page')
        if (typeof fm.m3.expressive !== 'boolean') E('m3.expressive must be true or false')
      }
    }
  } else if (f.kind === 'nuxt') {
    if (fm.id !== f.stem) E(`id "${fm.id}" must equal the file name`)
    for (const k of ['title', 'titlePl', 'summary']) if (!isStr(fm[k])) E(`${k} must be a non-empty string`)
    if (!isStrArr(fm.options)) E('options must be a list')
    else for (const o of fm.options) if (!ctx.nuxtOptions.has(o)) E(`options: "${o}" is not a ModuleOptions key${suggest(o, ctx.nuxtOptions)}`)
  } else if (f.kind === 'recipe') {
    if (fm.id !== f.stem) E(`id "${fm.id}" must equal the file name`)
    for (const k of ['title', 'titlePl']) if (!isStr(fm[k])) E(`${k} must be a non-empty string`)
    if (!isStrArr(fm.devices) || !fm.devices.length || fm.devices.some((d) => !DEVICES.includes(d))) E(`devices must be a non-empty list of ${DEVICES.join(' | ')}`)
    if (!isStrArr(fm.components)) E('components must be a list'); else for (const n of fm.components) if (!ctx.components.has(n)) E(`components: "${n}" is not in api.json${suggest(n, ctx.components.keys())}`)
    if (!isStrArr(fm.composables)) E('composables must be a list'); else for (const n of fm.composables) if (!ctx.values.has(n)) E(`composables: "${n}" is not a value in api.json${suggest(n, ctx.values.keys())}`)
    if (!isStrArr(fm.guidelines)) E('guidelines must be a list')
    else for (const g of fm.guidelines) if (!ctx.guidelineIds.has(g) && ![...EXPECTED_IDS.foundations, ...EXPECTED_IDS.expressive].includes(g)) E(`guidelines: "${g}" is not a guideline id`)
    if (typeof fm.packio !== 'boolean') E('packio must be true or false')
  } else if (f.kind === 'example') {
    if (fm.id !== f.stem) E(`id "${fm.id}" must equal the file name`)
    const reg = ctx.registry.get(fm.id)
    if (ctx.cache && !reg) E(`id "${fm.id}" is not in docs registry.ts`)
    if (reg) {
      if (fm.title !== reg.title) E(`title must be "${reg.title}" (registry.ts)`)
      if (!isStrArr(fm.uses) || fm.uses.join(',') !== reg.uses.join(',')) E(`uses must equal registry.ts: [${reg.uses.join(', ')}]`)
    }
    if (!isStrArr(fm.components)) E('components must be a list')
    else {
      for (const n of fm.components) if (!ctx.components.has(n)) E(`components: "${n}" is not in api.json`)
      const scan = ctx.cache?.exampleScan.get(fm.id)
      if (scan) {
        const extra = fm.components.filter((n) => !scan.components.includes(n))
        if (extra.length) E(`components not found in src/examples/${fm.id}: ${extra.join(', ')}`)
        const missing = scan.components.filter((n) => !fm.components.includes(n))
        if (missing.length) report.warn('frontmatter', file, line, `components used in src/examples/${fm.id} but not listed: ${missing.join(', ')}`)
      }
    }
    if (!isStrArr(fm.composables)) E('composables must be a list'); else for (const n of fm.composables) if (!ctx.values.has(n)) E(`composables: "${n}" is not a value in api.json`)
    if (!isStrArr(fm.patterns) || fm.patterns.some((p) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p))) E('patterns must be kebab-case tags')
    if (!RELEVANCE.includes(fm.packioRelevance)) E(`packioRelevance must be one of ${RELEVANCE.join(' | ')}`)
    const s = fm.source
    if (!s || typeof s !== 'object') E('source: { path, github, site } required')
    else {
      const sha = ctx.lock?.repositories?.['m3ui-vue-docs']?.sha
      if (s.path !== `src/examples/${fm.id}`) E(`source.path must be "src/examples/${fm.id}"`)
      if (sha && s.github !== `https://github.com/SrWither/m3ui-vue-docs/tree/${sha}/src/examples/${fm.id}`) E(`source.github must point at docs@${sha.slice(0, 7)}`)
      if (s.site !== `${SITE}/examples/${fm.id}`) E(`source.site must be "${SITE}/examples/${fm.id}"`)
      for (const k of Object.keys(s)) if (!['path', 'github', 'site'].includes(k)) E(`source: unknown field "${k}"`)
    }
  }
}

function tailwindClassExists(ctx, cls) {
  const colors = ctx.tokenNames.get('color')
  let m
  if ((m = cls.match(/^(?:bg|text|border(?:-[trblxyse])?|fill|stroke|ring|ring-offset|outline|divide|from|via|to|decoration|accent|caret|placeholder|shadow|inset-shadow)-([a-z-]+?)(?:\/\d+)?$/)) && colors.has(m[1])) return true
  if ((m = cls.match(/^text-([a-z-]+)$/)) && ctx.tokenNames.get('typescale').has(m[1])) return true
  if ((m = cls.match(/^rounded(?:-(?:[trbl]|[se]|tl|tr|bl|br|ss|se|es|ee))?-([a-z-]+)$/)) && ctx.tokenNames.get('radius').has(m[1])) return true
  if ((m = cls.match(/^shadow-([a-z0-9-]+)$/)) && ctx.tokenNames.get('elevation').has(m[1])) return true
  if ((m = cls.match(/^ease-([a-z-]+)$/)) && ctx.tokenNames.get('easing').has(m[1])) return true
  if ((m = cls.match(/^(?:duration|delay)-\(--duration-([a-z0-9-]+)\)$/)) && ctx.tokenNames.get('duration').has(m[1])) return true
  if (/^font-(sans|mono)$/.test(cls)) return true
  if (/^rounded(?:-(?:[trbl]|[se]|tl|tr|bl|br|ss|es|ee))?-(?:full|none)$/.test(cls)) return true // własne klasy Tailwinda
  return false
}

function checkMechanism(ctx, report, file, line, m, where) {
  const E = (msg) => report.error('mechanism', file, line, `${where}: ${msg}`)
  if (!m || typeof m !== 'object') { E('must be { kind, ref, note }'); return }
  for (const k of Object.keys(m)) if (!['kind', 'ref', 'note'].includes(k)) E(`unknown field "${k}"`)
  if (!MECHANISM_KINDS.includes(m.kind)) { E(`kind must be one of ${MECHANISM_KINDS.join(' | ')}`); return }
  if (!isStr(m.ref)) { E('ref required'); return }
  if (typeof m.note !== 'string') E('note must be a string')
  const ref = m.ref.trim()
  const ok = (() => {
    switch (m.kind) {
      case 'token': return ctx.allTokenNames.has(ref) || tailwindClassExists(ctx, ref) || ctx.cssVars.has(ref)
      case 'class': return tailwindClassExists(ctx, ref) || ctx.cssClasses.has(ref.replace(/^\./, ''))
      case 'css-var': return ctx.cssVars.has(ref)
      case 'component': return ctx.components.has(ref)
      case 'composable': return ctx.values.has(ref.replace(/\(\)$/, '')) || ctx.nuxtAliases.has(ref.replace(/\(\)$/, ''))
      case 'directive': return ctx.directivesByAttr.has(ref) || (ctx.values.has(ref) && valueKind(ctx.values.get(ref)) === 'directive')
      case 'prop': {
        const pm = ref.match(/^(M[A-Z]\w*)\.([\w-]+)(?:=(.+))?$/)
        if (!pm || !ctx.components.has(pm[1])) return false
        const c = ctx.components.get(pm[1])
        const prop = c.props.find((p) => p.name === camelize(pm[2]))
        if (!prop) return false
        if (pm[3]) {
          const allowed = unionLiterals(prop.type, typeResolver(ctx, c))
          if (allowed && !allowed.has(pm[3].replace(/^["']|["']$/g, ''))) return false
        }
        return true
      }
      case 'option': {
        const om = ref.match(/^(m3ui|createM3UI|M3UIOptions|ModuleOptions)\.(\w+)/)
        if (!om) return false
        return om[1] === 'm3ui' || om[1] === 'ModuleOptions' ? ctx.nuxtOptions.has(om[2]) : ctx.pluginOptions.has(om[2]) || om[2] === 'locale'
      }
      default: return false
    }
  })()
  if (!ok) E(`${m.kind} "${ref}" does not exist in P1`)
}

// ─── Sekcje i przykłady ───────────────────────────────────────────────────────────────────────────

export function checkSections(ctx, report, f) {
  const spec = SECTION_SPECS[f.kind]
  if (spec.free) {
    const seenKeys = new Set()
    for (const s of f.sections) {
      if (!s.text) report.warn('section', f.file, s.line, `section "## ${s.heading}" is empty (omit it instead)`)
      if (s.key && seenKeys.has(s.key)) report.error('section', f.file, s.line, `duplicate section "## ${s.heading}"`)
      seenKeys.add(s.key)
    }
    if (!f.sections.some((s) => s.key === 'summary' && s.text)) report.error('section', f.file, null, 'required section "## Summary" is missing')
    return
  }
  const order = spec.headings.map(([h]) => h)
  let last = -1
  const seen = new Set()
  for (const p of f.preamble) {
    if (/^#\s/.test(p.text)) continue
    report.warn('section', f.file, p.line, 'text before the first ## section')
    break
  }
  for (const s of f.sections) {
    const i = order.indexOf(s.heading)
    if (i < 0) { report.error('section', f.file, s.line, `unknown section "## ${s.heading}"; allowed: ${order.join(', ')}`); continue }
    if (seen.has(s.heading)) report.error('section', f.file, s.line, `duplicate section "## ${s.heading}"`)
    if (i < last) report.error('section', f.file, s.line, `section "## ${s.heading}" is out of order (expected: ${order.join(' · ')})`)
    seen.add(s.heading)
    last = Math.max(last, i)
    if (!s.text) report.warn('section', f.file, s.line, `section "## ${s.heading}" is empty (omit it instead)`)
  }
  for (const key of spec.required) {
    const heading = spec.headings.find(([, k]) => k === key)[0]
    if (!f.sections.some((s) => s.heading === heading && s.text)) report.error('section', f.file, null, `required section "## ${heading}" is missing`)
  }
  if (spec.codeSection) {
    const minimum = f.kind === 'component' ? 3 : spec.required.includes(spec.codeSection) ? 1 : 0
    const code = f.examples.filter((e) => ['vue', 'ts', 'js'].includes(e.lang))
    if (code.length < minimum) report.error('examples', f.file, null, `at least ${minimum} code example(s) required in ## ${spec.headings.find(([, k]) => k === spec.codeSection)[0]} (has ${code.length})`)
    for (const e of f.examples) if (!e.title) report.error('examples', f.file, e.line, 'every example needs a ### title above it')
    for (const e of f.examples) if (!['vue', 'ts', 'js', 'css', 'bash', 'sh', 'json', 'html', 'text'].includes(e.lang)) report.warn('examples', f.file, e.line, `unexpected code block language "${e.lang}"`)
  }
}

// ─── Pokrycie ─────────────────────────────────────────────────────────────────────────────────────

/** Partie z PLAN.md (sekcje 10 i 11): id → nazwy. */
export function readBatches(planFile) {
  const out = new Map()
  if (!exists(planFile)) return out
  for (const line of readText(planFile).split('\n')) {
    const m = line.match(/^\|\s*`([cvd]\d\d-[\w-]+)`(?:\s*\(\d+\))?\s*\|(.*)\|\s*$/)
    if (!m) continue
    const cells = m[2].split('|').map((c) => c.trim())
    const names = cells[cells.length - 1].split(/\s+/).filter((n) => /^[A-Za-z_]\w*$/.test(n))
    out.set(m[1], names)
  }
  return out
}

function selectFiles(ctx, batch) {
  if (!batch) return null
  const batches = readBatches(ctx.paths.plan)
  const names = new Set()
  const groups = new Set()
  const unknown = []
  for (const token of batch.split(/[,\s]+/).filter(Boolean)) {
    if (batches.has(token)) for (const n of batches.get(token)) names.add(n)
    else if (['components', 'composables', 'directives', 'foundations', 'expressive', 'nuxt', 'recipes', 'examples', 'material-web'].includes(token)) groups.add(token)
    else names.add(token)
  }
  for (const n of names) {
    const known = ctx.components.has(n) || ctx.values.has(n) || Object.values(EXPECTED_IDS).some((l) => l.includes(n)) || ctx.registry.has(n) ||
      ctx.model.content.files.some((f) => f.stem === n)
    if (!known) unknown.push(n)
  }
  return { names, groups, unknown }
}

function inSelection(sel, f) {
  if (!sel) return true
  if (sel.groups.has(f.dir)) return true
  if (sel.names.has(f.stem)) return true
  if (f.kind === 'composable' && Array.isArray(f.frontmatter?.covers) && f.frontmatter.covers.some((n) => sel.names.has(n))) return true
  return false
}

export function checkCoverage(ctx, report, sel) {
  const { content } = ctx.model
  const files = content.files
  const has = (dir, stem) => files.some((f) => f.dir === dir && f.stem === stem)
  const want = (dir, name) => !sel || sel.groups.has(dir) || sel.names.has(name)
  const coverage = {}
  const tally = (key, total, done) => { coverage[key] = { total, done, missing: total - done } }

  // komponenty
  const comps = ctx.api.components.filter((c) => want('components', c.name))
  let done = 0
  for (const c of comps) { if (has('components', c.name)) done++; else report.error('coverage', `content/components/${c.name}.md`, null, `missing card for component ${c.name}`) }
  tally('components', comps.length, done)

  // wartości (composables / funkcje / stałe): nazwa pliku albo covers, dokładnie raz
  const covered = new Map()
  for (const f of files.filter((x) => x.kind === 'composable' && x.frontmatter)) {
    for (const n of [f.stem, ...(Array.isArray(f.frontmatter.covers) ? f.frontmatter.covers : [])]) {
      if (!covered.has(n)) covered.set(n, [])
      covered.get(n).push(f.file)
    }
  }
  const vals = ctx.api.values.filter((v) => valueKind(v) !== 'directive' && want('composables', v.name))
  done = 0
  for (const v of vals) {
    const by = covered.get(v.name) ?? []
    if (by.length === 1) done++
    else if (!by.length) report.error('coverage', `content/composables/${v.name}.md`, null, `missing card for ${valueKind(v)} ${v.name} (own file or "covers" of another card)`)
    else report.error('coverage', by[0], null, `${v.name} is covered by more than one card: ${by.join(', ')}`)
  }
  tally('values', vals.length, done)

  const dirs = ctx.api.values.filter((v) => valueKind(v) === 'directive' && want('directives', v.name))
  done = 0
  for (const v of dirs) { if (has('directives', v.name)) done++; else report.error('coverage', `content/directives/${v.name}.md`, null, `missing card for directive ${v.name}`) }
  tally('directives', dirs.length, done)

  // typy: wpis generowany zawsze jest; pokrycie = użyty w API albo wspomniany w treści
  if (!sel) {
    const allText = files.map((f) => f.body).join('\n')
    let typesDone = 0
    for (const t of ctx.model.types) {
      if (t.usedBy.length || new RegExp(`\\b${t.name}\\b`).test(allText)) typesDone++
      else report.warn('coverage', null, null, `type ${t.name} is not used by any API member nor mentioned in content`)
    }
    tally('types', ctx.model.types.length, typesDone)

    // punkty wejścia: każdy ma wszystkie komponenty i wartości opisane
    let entriesDone = 0
    for (const entry of ctx.api.entries) {
      const members = [...ctx.api.components.filter((c) => c.import === entry).map((c) => ['components', c.name]),
        ...ctx.api.values.filter((v) => v.import === entry).map((v) => [valueKind(v) === 'directive' ? 'directives' : 'composables', v.name])]
      const missing = members.filter(([dir, n]) => (dir === 'composables' ? (covered.get(n) ?? []).length !== 1 : !has(dir, n)))
      if (!missing.length) entriesDone++
    }
    tally('entries', ctx.api.entries.length, entriesDone)
  }

  for (const [dir, ids] of Object.entries(EXPECTED_IDS)) {
    const list = ids.filter((id) => want(dir, id))
    done = 0
    for (const id of list) { if (has(dir, id)) done++; else report.error('coverage', `content/${dir}/${id}.md`, null, `missing ${dir} file "${id}" (PLAN.md section 12)`) }
    tally(dir, list.length, done)
  }
  const exampleIds = [...ctx.registry.keys()].filter((id) => want('examples', id))
  done = 0
  for (const id of exampleIds) { if (has('examples', id)) done++; else report.error('coverage', `content/examples/${id}.md`, null, `missing summary of example app "${id}"`) }
  tally('examples', exampleIds.length, done)

  if (!sel || sel.groups.has('material-web')) {
    const specFiles = files.filter((f) => f.kind === 'spec')
    tally('specs', specFiles.length, specFiles.filter((f) => f.frontmatter && !f.fmError).length)
    if (!specFiles.length) report.error('coverage', 'content/material-web', null, 'no Material Web specification files (kind: spec)')
  }
  if (!sel) {
    if (!content.gaps) report.error('coverage', 'content/gaps.md', null, 'missing gaps.md')
    if (!content.conflicts) report.error('coverage', 'content/conflicts.md', null, 'missing conflicts.md')
    if (!content.synonyms.value && !content.synonyms.error) report.error('coverage', 'content/synonyms.json', null, 'missing synonyms.json')
  }
  return coverage
}

// ─── Tokeny Material Web i pliki pomocnicze ────────────────────────────────────────────────────────

function checkMdTokens(ctx, report) {
  const t = ctx.model.content.mdTokens
  if (t.error) { report.error('json', t.file, null, `invalid JSON: ${t.error}`); return }
  if (!t.value) return
  const v = t.value
  if (v.schemaVersion !== 1) report.error('md-tokens', t.file, null, 'schemaVersion must be 1')
  for (const g of ['color', 'typescale', 'shape', 'elevation', 'motion', 'state']) if (!v[g] || typeof v[g] !== 'object') report.error('md-tokens', t.file, null, `group "${g}" is missing`)
  if (!/^[0-9a-f]{40}$/.test(String(v.source?.sha ?? ''))) report.error('md-tokens', t.file, null, 'source.sha must be a 40-character commit SHA')
  else if (ctx.lock?.repositories?.['material-web']?.sha && ctx.lock.repositories['material-web'].sha !== v.source.sha) report.error('md-tokens', t.file, null, 'source.sha differs from SOURCES.lock.json')
  for (const r of Array.isArray(v.source?.files) ? v.source.files : []) checkRef(ctx, report, String(r), t.file, null)
}

function checkAuxJson(ctx, report) {
  const { synonyms, iconsPl } = ctx.model.content
  if (synonyms.error) report.error('json', synonyms.file, null, `invalid JSON: ${synonyms.error}`)
  else if (synonyms.value) {
    const s = synonyms.value
    if (s.schemaVersion !== 1 || !Array.isArray(s.groups)) report.error('synonyms', synonyms.file, null, '{ schemaVersion: 1, groups: [[...], ...] } required')
    else {
      const firsts = s.groups.map((g) => (Array.isArray(g) ? String(g[0]) : ''))
      if (firsts.join('\n') !== [...firsts].sort(cmp).join('\n')) report.error('synonyms', synonyms.file, null, 'groups must be sorted by their first element')
      s.groups.forEach((g, i) => {
        if (!isStrArr(g) || g.length < 2) report.error('synonyms', synonyms.file, null, `groups[${i}] must list at least two strings`)
        else if (g.some((x) => x !== x.toLowerCase())) report.error('synonyms', synonyms.file, null, `groups[${i}] must be lowercase`)
      })
    }
  }
  if (iconsPl.error) report.error('json', iconsPl.file, null, `invalid JSON: ${iconsPl.error}`)
  else if (iconsPl.value) {
    const known = new Set(ctx.model.icons.items.map((i) => i.name))
    if (iconsPl.value.schemaVersion !== 1 || typeof iconsPl.value.icons !== 'object') report.error('icons-pl', iconsPl.file, null, '{ schemaVersion: 1, icons: { name: [...] } } required')
    else for (const [name, list] of Object.entries(iconsPl.value.icons)) {
      if (known.size && !known.has(name)) report.error('icons-pl', iconsPl.file, null, `icon "${name}" is not in Material Symbols metadata`)
      if (!isStrArr(list)) report.error('icons-pl', iconsPl.file, null, `icons.${name} must be a list of strings`)
    }
  }
}

// ─── Przebieg ─────────────────────────────────────────────────────────────────────────────────────

export function runCheck(paths, { batch = null, checkData = true } = {}) {
  const built = build(paths)
  const ctx = createContext(paths, built)
  const report = new Report()
  const sel = selectFiles(ctx, batch)
  if (sel?.unknown.length) for (const n of sel.unknown) report.error('batch', null, null, `"${n}" is not a batch id, group or known name`)

  const coverage = checkCoverage(ctx, report, sel)
  const ids = new Map()
  for (const f of ctx.model.content.files) {
    if (f.kind === 'guideline' && f.frontmatter?.id) {
      if (ids.has(f.frontmatter.id)) report.error('frontmatter', f.file, 2, `id "${f.frontmatter.id}" is also used by ${ids.get(f.frontmatter.id)}`)
      else ids.set(f.frontmatter.id, f.file)
    }
    if (!inSelection(sel, f)) continue
    if (f.fmError) { report.error('frontmatter', f.file, 1, f.fmError); continue }
    checkFrontmatter(ctx, report, f)
    checkSections(ctx, report, f)
    for (const r of f.textRefs) checkRef(ctx, report, r.ref, f.file, r.line)
    const stripLines = (s) => String(s).replace(/:\d+(?:-\d+)?(?:,\d+(?:-\d+)?)*$/, '')
    const listed = new Set((Array.isArray(f.frontmatter.sources) ? f.frontmatter.sources : []).map(stripLines))
    for (const r of f.textRefs) {
      if (!listed.has(stripLines(r.ref))) report.warn('sources', f.file, r.line, `"${r.ref}" is cited in the text but its file is not in frontmatter sources`)
    }
    const own = f.kind === 'component' ? ctx.components.get(f.stem) : null
    checkProse(ctx, report, f.file, f.body, f.bodyLine, own)
    const localUses = new Set()
    for (const block of f.allCode) {
      if (block.lang === 'ts' || block.lang === 'js') {
        for (const lm of block.code.matchAll(/(?:export\s+)?(?:function|const|let)\s+(use[A-Z]\w*)\b/g)) localUses.add(lm[1])
      }
    }
    for (const block of f.allCode) checkCodeBlock(ctx, report, block, f.file, localUses)
  }
  if (!sel || sel.groups.has('material-web')) checkMdTokens(ctx, report)
  if (!sel) {
    checkAuxJson(ctx, report)
    for (const extra of ['gaps', 'conflicts']) {
      const doc = ctx.model.content[extra]
      if (doc) for (const r of [...doc.text.matchAll(/\((?:inferred from )?source:\s*([^)]*)\)/g)].flatMap((m) => m[1].split(';').map((x) => x.trim()).filter(Boolean))) checkRef(ctx, report, r, doc.file, null)
    }
    for (const w of built.warnings) report.warn('build', null, null, w)
    if (checkData) {
      const stale = diffFiles(paths.out, built.files)
      if (stale.length) report.error('data-stale', 'data/', null, `data/ differs from a fresh build (${stale.join(', ')}): run npm run build-index`)
    }
  }
  const issues = report.sorted()
  return {
    ok: !issues.some((i) => i.severity === 'error'),
    mode: sel ? 'batch' : 'full',
    batch: batch ?? null,
    coverage,
    errors: issues.filter((i) => i.severity === 'error').length,
    warnings: issues.filter((i) => i.severity === 'warning').length,
    issues,
  }
}

function formatHuman(result, { quiet = false } = {}) {
  const out = []
  out.push(`check-coverage (${result.mode}${result.batch ? `: ${result.batch}` : ''})`)
  for (const [k, v] of Object.entries(result.coverage)) out.push(`  ${k.padEnd(12)} ${String(v.done).padStart(4)}/${String(v.total).padEnd(4)}${v.missing ? `  missing ${v.missing}` : ''}`)
  const shown = quiet ? result.issues.filter((i) => i.severity === 'error') : result.issues
  let lastFile = undefined
  for (const i of shown) {
    if (i.file !== lastFile) { out.push(''); out.push(i.file ?? '(general)'); lastFile = i.file }
    out.push(`  ${i.severity === 'error' ? 'error  ' : 'warning'} ${i.line ? `${String(i.line).padStart(4)}: ` : '      '}[${i.code}] ${i.message}`)
  }
  out.push('')
  out.push(`${result.errors} errors, ${result.warnings} warnings`)
  return out.join('\n')
}

function main() {
  const args = parseArgs(process.argv.slice(2), { batch: 'string', json: 'boolean', strict: 'boolean', quiet: 'boolean', content: 'string', 'no-data': 'boolean', help: 'boolean' })
  if (args.help) { console.log(readText(new URL(import.meta.url)).split('\n').slice(1, 12).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')); return 0 }
  const paths = defaultPaths({ content: args.content && path.resolve(args.content) })
  const result = runCheck(paths, { batch: args.batch ?? null, checkData: !args['no-data'] && !args.content })
  if (args.strict && result.warnings) result.ok = false
  if (args.json) process.stdout.write(JSON.stringify(result, null, 1) + '\n')
  else console.log(formatHuman(result, { quiet: !!args.quiet }))
  return result.ok ? 0 : 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { process.exitCode = main() } catch (e) { console.error(`check-coverage: ${e.stack ?? e.message}`); process.exitCode = 2 }
}

export { toPosix, TOOL_ROOT, uniqSorted, kebab }
