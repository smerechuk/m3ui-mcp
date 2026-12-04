import { z } from 'zod'
import { commonShape, formatOf, jsonList, limitMarkdown, limitOf, text } from '../format.ts'
import type { AttrNode, DirNode, ElNode } from '../template.ts'
import { aliasUnion, hasNuxtSignals, isElement, literalString, parseTemplate, scriptImports, simpleExp, staticArg, stringUnion, tagToPascal, walkElements } from '../template.ts'
import { closest, kebab, looseKey } from '../text.ts'
import type { Context } from '../tool.ts'
import { MAIN_ENTRY, defineTool } from '../tool.ts'
import type { ComponentRecord } from '../types.ts'

type Severity = 'error' | 'warning' | 'info'

interface Issue {
  severity: Severity
  code: string
  line: number
  column: number
  tag: string | null
  message: string
  suggestion: string | null
}

/** Attributes that fall through to the root element: they are not component props. */
const GLOBAL_ATTRS = new Set(['class', 'style', 'id', 'key', 'ref', 'is', 'slot', 'ref_for', 'ref_key', 'role', 'tabindex', 'title', 'hidden', 'name', 'lang', 'dir', 'part', 'inert', 'draggable', 'translate', 'spellcheck', 'enterkeyhint', 'inputmode', 'accesskey'])

/** DOM events that a single-root component forwards without an explicit declaration. */
const NATIVE_EVENTS = new Set([
  'click', 'dblclick', 'contextmenu', 'mousedown', 'mouseup', 'mouseenter', 'mouseleave', 'mouseover', 'mouseout', 'mousemove',
  'pointerdown', 'pointerup', 'pointermove', 'pointerenter', 'pointerleave', 'pointercancel', 'touchstart', 'touchend', 'touchmove',
  'keydown', 'keyup', 'keypress', 'focus', 'blur', 'focusin', 'focusout', 'input', 'change', 'submit', 'scroll', 'wheel',
  'dragstart', 'dragend', 'dragover', 'drop', 'animationend', 'transitionend'
])

/** Patterns exposed in the package source; api.json cannot encode names that depend on columns, steps, or node types. */
// Each entry cites the code that names the slot at run time: check-coverage pins those lines (refs.lock.json), so a
// library update that renames or drops such a slot shows up as "ref-drift" instead of a silent false negative.
export const DYNAMIC_SLOTS: Record<string, RegExp[]> = {
  MDataTable: [/^cell-.+$/], // source: pkg:src/components/MDataTable.vue:559
  MTable: [/^cell-.+$/], // source: pkg:src/components/MTable.vue:433
  MTreeTable: [/^cell-.+$/], // source: pkg:src/components/MTreeTable.vue:158,163
  MVirtualTable: [/^cell-.+$/], // source: pkg:src/components/MVirtualTable.vue:149
  MGantt: [/^cell-.+$/], // source: pkg:src/components/MGantt.vue:1429
  MFormRenderer: [/^field-.+$/], // source: pkg:src/components/MFormRenderer.vue:296
  MTimeline: [/^item-\d+$/], // source: pkg:src/components/MTimeline.vue:95
  MStepper: [/^step-\d+$/], // source: pkg:src/components/MStepper.vue:166-167
  MFlow: [/^edge-.+$/, /^node-.+$/], // source: pkg:src/components/MFlow.vue:41-42
  // MTree forwards every slot to its recursive nodes (_MTreeNode renders `label` and `trailing`); api.json lists none.
  MTree: [/^(label|trailing)$/], // source: pkg:src/components/_MTreeNode.vue:134; pkg:src/components/_MTreeNode.vue:146
}

function hasSlot(c: ComponentRecord, name: string): boolean {
  return c.api.slots.some(s => s.name === name) || (DYNAMIC_SLOTS[c.name] ?? []).some(re => re.test(name))
}

function modelNames(c: ComponentRecord): Map<string, string> {
  const models = new Map((c.api.models ?? []).map(name => [compareKey(name), name]))
  // defineModel without a corresponding prop may appear in api.json only as update:*.
  for (const e of c.api.events) {
    const match = /^update:(.+)$/.exec(e.name)
    if (match && !models.has(compareKey(match[1]!))) models.set(compareKey(match[1]!), match[1]!)
  }
  return models
}

function compareKey(value: string): string {
  return looseKey(value)
}

interface Run {
  issues: Issue[]
  tagsSeen: Map<string, number>
  missingImports: Map<string, string>
  entriesNeeded: Set<string>
  /** Source of a named type (library types.json), for props typed with an alias of a string union. */
  typeSource: (name: string) => string | undefined
}

function push(run: Run, el: ElNode | { loc: { start: { line: number, column: number } } }, severity: Severity, code: string, message: string, suggestion: string | null = null, tag: string | null = null) {
  run.issues.push({ severity, code, line: el.loc.start.line, column: el.loc.start.column, tag, message, suggestion })
}

function checkBoundProp(
  run: Run,
  node: AttrNode | DirNode,
  c: ComponentRecord,
  tag: string,
  props: Map<string, ComponentRecord['api']['props'][number]>,
  given: Set<string>,
  name: string,
  literalValue: string | null,
) {
  if (/^(data-|aria-)/.test(name)) return
  const def = props.get(compareKey(name))
  if (!def) {
    if (GLOBAL_ATTRS.has(name)) return
    const near = closest(name, c.api.props.map(x => kebab(x.name)), 2)
    push(run, node, 'warning', 'unknown-prop', `${tag} has no prop "${name}" (unknown attributes fall through to the root element).`, near.length ? `Did you mean: ${near.join(', ')}?` : null, tag)
    return
  }
  given.add(compareKey(def.name))
  const values = stringUnion(def.type) ?? aliasUnion(def.type, (n) => c.api.types?.find(t => t.name === n)?.source ?? run.typeSource(n))
  if (values && literalValue !== null && !values.includes(literalValue)) {
    push(run, node, 'error', 'bad-value', `${tag} prop "${def.name}" does not accept "${literalValue}". Allowed: ${values.join(', ')}.`, closest(literalValue, values, 1)[0] ?? null, tag)
  }
}

function checkProps(run: Run, el: ElNode, c: ComponentRecord, tag: string) {
  const props = new Map(c.api.props.map(p => [compareKey(p.name), p]))
  const events = new Set(c.api.events.map(e => compareKey(e.name)))
  const models = modelNames(c)
  const given = new Set<string>()
  let spread = false

  for (const p of el.props) {
    if (p.type === 6) {
      const a = p as AttrNode
      checkBoundProp(run, p, c, tag, props, given, a.name, a.value ? a.value.content : null)
      continue
    }
    const d = p as DirNode
    if (d.name === 'bind') {
      if (!d.arg) {
        spread = true
        continue
      }
      const arg = staticArg(d)
      if (!arg) continue
      checkBoundProp(run, p, c, tag, props, given, arg, literalString(simpleExp(d.exp)))
      continue
    }
    if (d.name === 'model') {
      const arg = staticArg(d, 'modelValue')
      if (arg === null) continue
      const def = props.get(compareKey(arg))
      const isModel = models.has(compareKey(arg))
      if (!def && !isModel) {
        push(run, p, 'error', 'bad-model', `${tag} has no v-model "${arg}"${models.size ? `; its models: ${[...models.values()].join(', ')}` : '; it has no v-model at all'}.`, models.size ? `Use ${[...models.values()].map(m => (m === 'modelValue' ? 'v-model' : `v-model:${m}`)).join(' or ')}.` : null, tag)
      } else if (def && !c.api.models.some(m => compareKey(m) === compareKey(arg))) {
        push(run, p, 'warning', 'bad-model', `${tag} prop "${arg}" is not declared as a v-model (model: true); it is a one-way prop.`, `Use ${[...models.values()].map(m => (m === 'modelValue' ? 'v-model' : `v-model:${m}`)).join(' or ')}.`, tag)
      } else given.add(compareKey(arg))
      continue
    }
    if (d.name === 'on') {
      const name = staticArg(d)
      if (!name) continue
      if (events.has(compareKey(name))) continue
      // update:foo for a prop declared with `model: true` is also a component event.
      const upd = /^update:(.+)$/.exec(name)
      if (upd && models.has(compareKey(upd[1]!))) continue
      if (NATIVE_EVENTS.has(name)) {
        push(run, p, 'info', 'native-event', `${tag} does not declare "${name}"; it works only as a native DOM listener falling through to the root element.`, null, tag)
        continue
      }
      const near = closest(name, c.api.events.map(e => kebab(e.name)), 2)
      push(run, p, 'warning', 'unknown-event', `${tag} does not emit "${name}". Events: ${c.api.events.map(e => e.name).join(', ') || 'none'}.`, near.length ? `Did you mean: ${near.join(', ')}?` : null, tag)
      continue
    }
    if (d.name === 'slot') {
      // v-slot on the component itself (default slot with bindings).
      const name = staticArg(d, 'default')
      if (name !== null && !hasSlot(c, name)) pushSlot(run, p, c, tag, name)
    }
  }

  if (!spread) {
    for (const p of c.api.props) {
      if (p.required && !given.has(compareKey(p.name))) {
        push(run, el, 'error', 'missing-required', `${tag} requires the prop "${p.name}" (${p.type}).`, `Add :${kebab(p.name)}="…".`, tag)
      }
    }
  }

  // Slots: <template #name> inside the component.
  let hasDefaultContent = false
  for (const child of el.children) {
    if (isElement(child) && child.tagType === 3) {
      const sd = child.props.find((x): x is DirNode => x.type === 7 && x.name === 'slot')
      if (!sd) {
        hasDefaultContent = true
        continue
      }
      const name = staticArg(sd, 'default')
      if (name === null) continue
      if (name === 'default') hasDefaultContent = true
      if (!hasSlot(c, name)) pushSlot(run, sd, c, tag, name)
    } else if (child.type === 2 ? String((child as { content?: unknown }).content ?? '').trim() !== '' : child.type === 1 || child.type === 5) {
      hasDefaultContent = true
    }
  }
  if (hasDefaultContent && c.api.slots.length > 0 && !hasSlot(c, 'default')) {
    push(run, el, 'warning', 'no-default-slot', `${tag} has no default slot, so its content is ignored. Slots: ${c.api.slots.map(s => s.name).join(', ')}.`, null, tag)
  } else if (hasDefaultContent && c.api.slots.length === 0 && el.children.some(ch => ch.type === 2 || (isElement(ch) && ch.tagType !== 3))) {
    push(run, el, 'warning', 'no-slots', `${tag} declares no slots, so the content between the tags is ignored.`, null, tag)
  }
}

/** `true` when the attribute or binding is present and not a literal false; the literal value (or null for a dynamic one) is returned in `value`. */
function propState(el: ElNode, name: string): { present: boolean, value: string | null } {
  for (const p of el.props) {
    if (p.type === 6) {
      const a = p as AttrNode
      if (compareKey(a.name) === compareKey(name)) return { present: true, value: a.value ? a.value.content : '' }
    } else {
      const d = p as DirNode
      if (d.name === 'bind' && d.arg && staticArg(d) !== null && compareKey(staticArg(d)!) === compareKey(name)) {
        return { present: true, value: literalString(simpleExp(d.exp)) ?? simpleExp(d.exp) ?? null }
      }
    }
  }
  return { present: false, value: null }
}

const isFalse = (s: { present: boolean, value: string | null }) => !s.present || s.value === 'false'

/**
 * Library behaviours that api.json cannot express and that break at run time (each rule cites the code it was read from and
 * names the card with the details). They are warnings: the template is valid, the result is not what it looks like.
 */
function checkHazards(run: Run, el: ElNode, c: ComponentRecord, tag: string, mode: 'nuxt' | 'vue') {
  // Grouped expressive menus re-render their VNodes through `<component :is="() => group">`: Nuxt SSR reports a hydration mismatch (MMenu card, Pitfalls).
  // source: pkg:src/components/MMenu.vue:439; pkg:src/components/MContextMenu.vue:360
  if ((c.name === 'MMenu' || c.name === 'MContextMenu') && mode === 'nuxt' && propState(el, 'variant').value === 'expressive') {
    const gapped = [...walkElements(el.children)].find(child => child.tagType === 1 && tagToPascal(child.tag) === 'MMenuDivider' && !isFalse(propState(child, 'gap')))
    if (gapped) {
      push(run, gapped, 'warning', 'ssr-hydration-risk', `<MMenuDivider gap> inside ${tag} variant="expressive" makes the menu render its groups through a render function: a Nuxt project reported "Hydration node mismatch" after the first click (the exact cause is not confirmed).`, 'Use a plain <MMenuDivider /> (no gap) or variant="standard"; see get_api({"name":"MMenu","sections":["pitfalls"]}).', 'MMenuDivider')
    }
  }
  // An untyped MChip is one <button> when clickable, and removable adds a second <button> inside it: invalid HTML, the parser closes the outer one while hydrating.
  // source: pkg:src/components/MChip.vue:239-240; pkg:src/components/MChip.vue:257-258
  if (c.name === 'MChip' && !propState(el, 'type').present && !isFalse(propState(el, 'clickable')) && !isFalse(propState(el, 'removable'))) {
    push(run, el, 'warning', 'nested-interactive', `${tag} with both clickable and removable renders a <button> inside a <button> (invalid HTML; hydration mismatch in SSR).`, 'Use type="input" (separate remove button) or drop clickable.', tag)
  }
}

function pushSlot(run: Run, node: { loc: { start: { line: number, column: number } } }, c: ComponentRecord, tag: string, name: string) {
  const near = closest(name, c.api.slots.map(s => s.name), 2)
  push(run, node, 'warning', 'unknown-slot', `${tag} has no slot "${name}". Slots: ${c.api.slots.map(s => s.name).join(', ') || 'none'}.`, near.length ? `Did you mean: ${near.join(', ')}?` : null, tag)
}

export function checkTemplate(code: string, ctx: Context, target: 'auto' | 'nuxt' | 'vue' = 'auto') {
  const store = ctx.store
  const parsed = parseTemplate(code)
  const run: Run = { issues: [], tagsSeen: new Map(), missingImports: new Map(), entriesNeeded: new Set(), typeSource: (name) => store.typeMap().get(name)?.source }
  for (const e of parsed.errors) run.issues.push({ severity: 'error', code: 'syntax', line: e.line, column: e.column, tag: null, message: `Syntax: ${e.message}`, suggestion: null })

  const imports = scriptImports(parsed.script)
  const imported = new Map<string, string>()
  const componentByTag = new Map<string, ComponentRecord>()
  const map = store.componentMap()
  for (const imp of imports) {
    for (const name of imp.names) {
      const original = imp.originals[name] ?? name
      const component = map.get(original)
      if (component) componentByTag.set(name, component)
    }
  }
  for (const imp of imports) {
    for (const n of imp.names) imported.set(n, imp.from)
    if (imp.defaultName && imp.from.startsWith(MAIN_ENTRY) && !/[?#]/.test(imp.from)) {
      run.issues.push({
        severity: 'error',
        code: 'invalid-default-import',
        line: 1,
        column: 1,
        tag: null,
        message: `"${imp.from}" has no default export (${imp.defaultName}).`,
        suggestion: `Use named import: import { ${imp.defaultName} } from '${imp.from}'`,
      })
    }
  }
  const nuxtDetected = hasNuxtSignals(code, parsed.script)
  const mode: 'nuxt' | 'vue' = target !== 'auto' ? target : nuxtDetected ? 'nuxt' : 'vue'

  // Elements already wrapped in <ClientOnly>: client-only components are fine there.
  const insideClientOnly = new Set<ElNode>()
  for (const el of walkElements(parsed.nodes)) {
    if (tagToPascal(el.tag) === 'ClientOnly') for (const inner of walkElements(el.children)) insideClientOnly.add(inner)
  }
  const peerNoted = new Set<string>()

  const used = new Set<string>()
  for (const el of walkElements(parsed.nodes)) {
    if (el.tagType !== 1) continue
    const tag = tagToPascal(el.tag)
    const c = componentByTag.get(tag) ?? (/^M[A-Z]/.test(tag) ? map.get(tag) : undefined)
    if (!c) {
      if (!/^M[A-Z]/.test(tag)) continue
      const near = closest(tag, map.keys(), 3)
      const hit = ctx.engine.search(tag, { kind: 'component', limit: 3 }).map(h => h.name)
      const guess = [...new Set([...near, ...hit])].slice(0, 3)
      const version = store.manifest()?.packages?.[MAIN_ENTRY]
      push(
        run,
        el,
        'error',
        'unknown-component',
        `Unknown component ${tag} (not in ${MAIN_ENTRY}${version ? ` ${version}` : ''}).`,
        guess.length ? `Did you mean: ${guess.join(', ')}?` : `Find it with search({"query":"${tag}","kind":"component"}).`,
        tag,
      )
      continue
    }
    used.add(c.name)
    run.tagsSeen.set(c.name, (run.tagsSeen.get(c.name) ?? 0) + 1)
    if (c.entry !== MAIN_ENTRY) run.entriesNeeded.add(c.entry)
    if (mode === 'nuxt') {
      // The module registers a component of an optional entry point only when its peer package resolves at build time
      // (@m3ui-vue/nuxt dist/module.mjs: OPTIONAL_ENTRIES, isAvailable); otherwise the tag stays an unknown element.
      if (c.entry !== MAIN_ENTRY && c.peerDependencies.length && !peerNoted.has(c.entry)) {
        peerNoted.add(c.entry)
        push(run, el, 'info', 'nuxt-optional-peer', `In Nuxt, ${c.name} (${c.entry}) is auto-imported only when ${c.peerDependencies.join(', ')} is installed in the app; without it the module skips the whole entry point and <${tag}> renders as an unknown element.`, `npm i ${c.peerDependencies.join(' ')} and restart nuxt dev (the module checks at build time); see get_setup({"target":"nuxt","topic":"optional-peers"}).`, tag)
      }
      // MQRScanner differs between server and client only when no `detector` is passed (MQRScanner.vue: `supported` reads window.BarcodeDetector).
      // source: pkg:src/components/MQRScanner.vue:66
      const ssrSafe = c.name === 'MQRScanner' && propState(el, 'detector').present
      if (c.ssr === 'client-only' && !ssrSafe && !insideClientOnly.has(el)) {
        push(run, el, 'warning', 'ssr-client-only', `${tag} is marked client-only: rendered on the server it can produce different HTML from the first client render (hydration mismatch).`, `Wrap it in <ClientOnly> or read get_api({"name":"${c.name}","sections":["ssr"]}) for the exact condition.`, tag)
      }
    }
    const from = imported.get(tag) ?? (/^M[A-Z]/.test(tag) ? imported.get(c.name) : undefined)
    if (from && from !== c.entry) {
      push(run, el, 'error', 'wrong-entry', `${c.name} is exported from "${c.entry}", not "${from}".`, `import { ${c.name}${tag === c.name ? '' : ` as ${tag}`} } from '${c.entry}'`, tag)
    } else if (!from && mode === 'vue' && parsed.hasScript) {
      run.missingImports.set(c.name, c.entry)
      push(run, el, 'error', 'missing-import', `${tag} is used in the template but ${c.name} is not imported.`, `import { ${c.name}${tag === c.name ? '' : ` as ${tag}`} } from '${c.entry}'`, tag)
    }
    checkProps(run, el, c, tag)
    checkHazards(run, el, c, tag, mode)
  }

  // Composables in the script: Vue names vs Nuxt aliases (useM3*).
  if (parsed.scriptBlocks.length) {
    const values = store.valueMap()
    const lowerValues = store.valueMapLower()
    const nuxtAliases = new Map<string, string>()
    for (const v of values.values()) if (v.kind === 'composable' && v.nuxt?.name) nuxtAliases.set(v.nuxt.name, v.name)
    const seen = new Set<string>()
    for (const block of parsed.scriptBlocks) {
      // A call written in a comment or a string ("defaults come from useLocale()") is text, not code
      for (const m of codeOnly(block.content).matchAll(/\b(use[A-Z][A-Za-z0-9]*)\s*\(/g)) {
        const name = m[1]!
        if (seen.has(name) || imported.has(name)) continue
        seen.add(name)
        const idx = m.index ?? 0
        const before = block.content.slice(0, idx)
        const lines = before.split('\n')
        const line = block.startLine + lines.length - 1
        const column = lines.length === 1 ? block.startColumn + idx : (lines[lines.length - 1]?.length ?? 0) + 1
        const v = values.get(name)
        if (v && v.kind === 'composable' && mode === 'vue') {
          run.issues.push({ severity: 'error', code: 'missing-import', line, column, tag: null, message: `${name}() is used but not imported.`, suggestion: `import { ${name} } from '${v.entry}'` })
        } else if (!v && mode === 'vue' && /^useM3[A-Z]/.test(name)) {
          const canon = lowerValues.get(name.toLowerCase())
          if (canon && canon.kind === 'composable') {
            run.issues.push({ severity: 'error', code: 'vue-nuxt-composable', line, column, tag: null, message: `${name}() is a Nuxt auto-import alias and is not exported directly for Vue.`, suggestion: `import { ${canon.name} } from '${canon.entry}' and call ${canon.name}()` })
          }
        } else if (!v && mode === 'nuxt' && /^useM3[A-Z]/.test(name) && !nuxtAliases.has(name)) {
          const near = closest(name, nuxtAliases.keys(), 3)
          run.issues.push({ severity: 'error', code: 'unknown-composable', line, column, tag: null, message: `${name}() is not a composable the module auto-imports (no use${name.slice(5)} in ${MAIN_ENTRY}, or its optional peer is missing).`, suggestion: near.length ? `Did you mean: ${near.map(n => `${n}()`).join(', ')}?` : 'search({"kind":"composable"}) lists the composables with their Nuxt names.' })
        } else if (v && v.kind === 'composable' && mode === 'nuxt' && v.nuxt?.name && v.nuxt.name !== name) {
          run.issues.push({ severity: 'warning', code: 'nuxt-composable-name', line, column, tag: null, message: `In Nuxt the module auto-imports ${name} as ${v.nuxt.name}().`, suggestion: `Use ${v.nuxt.name}() (or import { ${name} } from '${v.entry}').` })
        }
      }
    }
  }

  const counts = {
    error: run.issues.filter(i => i.severity === 'error').length,
    warning: run.issues.filter(i => i.severity === 'warning').length,
    info: run.issues.filter(i => i.severity === 'info').length
  }
  run.issues.sort((a, b) => a.line - b.line || a.column - b.column)
  return { mode, hasScript: parsed.hasScript, components: [...used].sort(), entriesNeeded: [...run.entriesNeeded].sort(), issues: run.issues, counts, parsedTemplate: parsed.hasTemplate || parsed.nodes.length > 0 }
}

/**
 * Script with comments and string contents blanked (same length, newlines kept, so offsets and lines still match).
 * `${…}` inside template literals stays: it is code. Regex literals are not recognized (a rare false positive).
 */
export function codeOnly(src: string): string {
  const out = src.split('')
  const blank = (from: number, to: number) => {
    for (let k = from; k < to; k++) if (out[k] !== '\n') out[k] = ' '
  }
  let i = 0
  const scanTemplate = (): void => {
    // i is just after the opening backtick
    let start = i
    while (i < src.length) {
      const ch = src[i]
      if (ch === '\\') { i += 2; continue }
      if (ch === '`') { blank(start, i); i++; return }
      if (ch === '$' && src[i + 1] === '{') {
        blank(start, i)
        i += 2
        scanCode('}')
        start = i
        continue
      }
      i++
    }
    blank(start, i)
  }
  const scanCode = (until: string | null): void => {
    let depth = 0
    while (i < src.length) {
      const ch = src[i]!
      const nx = src[i + 1]
      if (ch === '/' && nx === '/') {
        const end = src.indexOf('\n', i)
        const stop = end < 0 ? src.length : end
        blank(i, stop)
        i = stop
      } else if (ch === '/' && nx === '*') {
        const end = src.indexOf('*/', i + 2)
        const stop = end < 0 ? src.length : end + 2
        blank(i, stop)
        i = stop
      } else if (ch === '"' || ch === "'") {
        let j = i + 1
        while (j < src.length && src[j] !== ch && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1
        blank(i + 1, j)
        i = j + 1
      } else if (ch === '`') {
        i++
        scanTemplate()
      } else {
        if (until && ch === '{') depth++
        if (until && ch === '}') {
          if (depth === 0) { i++; return }
          depth--
        }
        i++
      }
    }
  }
  scanCode(null)
  return out.join('')
}

const SEVERITY_LABEL: Record<Severity, string> = { error: 'ERROR', warning: 'WARN', info: 'INFO' }
const SEVERITY_ORDER: Record<Severity, number> = { error: 0, warning: 1, info: 2 }

export default defineTool({
  name: 'check_template',
  title: 'Check a Vue template against the M3UI API',
  description:
    'Validate Vue SFC or template snippets against the real M3UI API before you show them: unknown components, unknown props, events and slots, values outside a prop\'s string union (e.g. variant="solid"), missing required props, wrong v-model, missing or wrong import entry point (`@m3ui-vue/m3ui-vue/chart`, …), Vue vs Nuxt composable names (unknown useM3* aliases), Nuxt-only checks (optional-entry components that the module registers only with their peer package installed, client-only components outside <ClientOnly>), and a few known run-time hazards that are valid templates (SSR hydration mismatch of a grouped expressive MMenu, a clickable removable MChip). Parsed with @vue/compiler-sfc; offline. Run it on every screen you write, fix the errors and run it again.',
  shape: {
    code: z.string().min(1).describe('Vue SFC (<template>/<script setup>) or a template fragment such as "<MButton variant=\\"filled\\">Save</MButton>".'),
    target: z.enum(['auto', 'vue', 'nuxt']).optional().describe('"vue": explicit imports required; "nuxt": auto-imports + useM3* composables. Default "auto": detects Nuxt from <!-- nuxt -->, useM3*, or Nuxt tags/macros, otherwise checks as Vue (skipping import checks on bare <template> fragments without <script>).'),
    ...commonShape
  },
  handler(args, ctx) {
    const format = formatOf(args)
    const r = checkTemplate(args.code, ctx, args.target ?? 'auto')
    const verdict = r.counts.error ? 'errors found' : r.counts.warning ? 'no errors, warnings to review' : 'ok'
    // Errors first, then warnings, then notes (each by line), so a long list of notes never pushes an error past maxChars.
    const issues = [...r.issues].sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || a.line - b.line || a.column - b.column)
    if (format === 'json') {
      return jsonList('template-check', { valid: r.counts.error === 0, verdict, mode: r.mode, counts: r.counts, components: r.components, entriesNeeded: r.entriesNeeded }, 'issues', issues, limitOf(args), () => null)
    }
    const modeLabel = !r.hasScript && (args.target ?? 'auto') === 'auto' && r.mode === 'vue'
      ? 'Template fragment (no <script>)'
      : r.mode === 'nuxt'
        ? 'Nuxt (auto-imports)'
        : 'Vue (explicit imports)'
    const lines = [`# Template check: ${verdict}`, `Mode: ${modeLabel} · components: ${r.components.join(', ') || 'none'} · ${r.counts.error} errors, ${r.counts.warning} warnings, ${r.counts.info} notes`]
    if (r.entriesNeeded.length) lines.push(`Optional entry points used: ${r.entriesNeeded.join(', ')} (install their peer packages: get_setup).`)
    if (!r.parsedTemplate && !r.counts.error) lines.push('No <template> found: nothing to check.')
    lines.push('')
    // Identical notes (e.g. @click on twenty MButtons) collapse into one line listing their positions.
    const notes = new Map<string, { first: (typeof issues)[number], at: string[] }>()
    for (const i of issues) {
      if (i.severity === 'info') {
        const key = `${i.code}\n${i.message}\n${i.suggestion ?? ''}`
        const n = notes.get(key)
        if (n) n.at.push(`L${i.line}:${i.column}`)
        else notes.set(key, { first: i, at: [`L${i.line}:${i.column}`] })
        continue
      }
      lines.push(`- L${i.line}:${i.column} ${SEVERITY_LABEL[i.severity]} [${i.code}] ${i.message}${i.suggestion ? ` → ${i.suggestion}` : ''}`)
    }
    for (const { first: i, at } of notes.values()) {
      const where = at.length > 1 ? `${at.length}× at ${at.slice(0, 12).join(', ')}${at.length > 12 ? ', …' : ''}` : at[0]
      lines.push(`- ${where} ${SEVERITY_LABEL[i.severity]} [${i.code}] ${i.message}${i.suggestion ? ` → ${i.suggestion}` : ''}`)
    }
    if (!r.issues.length) lines.push('No problems found.')
    return text(limitMarkdown(lines.join('\n'), limitOf(args), null, 'Fix the first errors and run check_template again.'))
  }
})
