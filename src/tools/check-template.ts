import { z } from 'zod'
import { commonShape, formatOf, jsonList, limitMarkdown, limitOf, text } from '../format.ts'
import type { AttrNode, DirNode, ElNode } from '../template.ts'
import { hasNuxtSignals, isElement, literalString, parseTemplate, scriptImports, simpleExp, staticArg, stringUnion, tagToPascal, walkElements } from '../template.ts'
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

/** Atrybuty przechodzące na element główny (fallthrough): nie są propami komponentu. */
const GLOBAL_ATTRS = new Set(['class', 'style', 'id', 'key', 'ref', 'is', 'slot', 'ref_for', 'ref_key', 'role', 'tabindex', 'title', 'hidden', 'name', 'lang', 'dir', 'part', 'inert', 'draggable', 'translate', 'spellcheck', 'enterkeyhint', 'inputmode', 'accesskey'])

/** Zdarzenia DOM, które komponent z jednym elementem głównym przekazuje dalej bez deklaracji. */
const NATIVE_EVENTS = new Set([
  'click', 'dblclick', 'contextmenu', 'mousedown', 'mouseup', 'mouseenter', 'mouseleave', 'mouseover', 'mouseout', 'mousemove',
  'pointerdown', 'pointerup', 'pointermove', 'pointerenter', 'pointerleave', 'pointercancel', 'touchstart', 'touchend', 'touchmove',
  'keydown', 'keyup', 'keypress', 'focus', 'blur', 'focusin', 'focusout', 'input', 'change', 'submit', 'scroll', 'wheel',
  'dragstart', 'dragend', 'dragover', 'drop', 'animationend', 'transitionend'
])

/** Wzorce ujawnione w źródłach pakietu; api.json nie potrafi zapisać nazw zależnych od kolumn, kroków czy typów węzłów. */
const DYNAMIC_SLOTS: Record<string, RegExp[]> = {
  MDataTable: [/^cell-.+$/],
  MTable: [/^cell-.+$/],
  MTreeTable: [/^cell-.+$/],
  MVirtualTable: [/^cell-.+$/],
  MStepper: [/^step-\d+$/],
  MFlow: [/^edge-.+$/, /^node-.+$/],
}

function hasSlot(c: ComponentRecord, name: string): boolean {
  return c.api.slots.some(s => s.name === name) || (DYNAMIC_SLOTS[c.name] ?? []).some(re => re.test(name))
}

function modelNames(c: ComponentRecord): Map<string, string> {
  const models = new Map((c.api.models ?? []).map(name => [compareKey(name), name]))
  // defineModel bez odpowiadającego propu może być widoczny w api.json tylko jako update:*.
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
  const values = stringUnion(def.type)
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
      // update:foo dla propu z modelem deklarowanym przez `model: true` też jest zdarzeniem komponentu.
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
      // v-slot na samym komponencie (slot domyślny z propsami).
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

  // Sloty: <template #name> wewnątrz komponentu.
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

function pushSlot(run: Run, node: { loc: { start: { line: number, column: number } } }, c: ComponentRecord, tag: string, name: string) {
  const near = closest(name, c.api.slots.map(s => s.name), 2)
  push(run, node, 'warning', 'unknown-slot', `${tag} has no slot "${name}". Slots: ${c.api.slots.map(s => s.name).join(', ') || 'none'}.`, near.length ? `Did you mean: ${near.join(', ')}?` : null, tag)
}

export function checkTemplate(code: string, ctx: Context, target: 'auto' | 'nuxt' | 'vue' = 'auto') {
  const store = ctx.store
  const parsed = parseTemplate(code)
  const run: Run = { issues: [], tagsSeen: new Map(), missingImports: new Map(), entriesNeeded: new Set() }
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
    const from = imported.get(tag) ?? (/^M[A-Z]/.test(tag) ? imported.get(c.name) : undefined)
    if (from && from !== c.entry) {
      push(run, el, 'error', 'wrong-entry', `${c.name} is exported from "${c.entry}", not "${from}".`, `import { ${c.name}${tag === c.name ? '' : ` as ${tag}`} } from '${c.entry}'`, tag)
    } else if (!from && mode === 'vue' && parsed.hasScript) {
      run.missingImports.set(c.name, c.entry)
      push(run, el, 'error', 'missing-import', `${tag} is used in the template but ${c.name} is not imported.`, `import { ${c.name}${tag === c.name ? '' : ` as ${tag}`} } from '${c.entry}'`, tag)
    }
    checkProps(run, el, c, tag)
  }

  // Composables w skrypcie: nazwy Vue vs aliasy Nuxt (useM3*).
  if (parsed.scriptBlocks.length) {
    const values = store.valueMap()
    const lowerValues = store.valueMapLower()
    const seen = new Set<string>()
    for (const block of parsed.scriptBlocks) {
      for (const m of block.content.matchAll(/\b(use[A-Z][A-Za-z0-9]*)\s*\(/g)) {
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

const SEVERITY_LABEL: Record<Severity, string> = { error: 'ERROR', warning: 'WARN', info: 'INFO' }

export default defineTool({
  name: 'check_template',
  title: 'Check a Vue template against the M3UI API',
  description:
    'Validate Vue SFC or template snippets against the real M3UI API before you show them: unknown components, unknown props, events and slots, values outside a prop\'s string union (e.g. variant="solid"), missing required props, wrong v-model, missing or wrong import entry point (`@m3ui-vue/m3ui-vue/chart`, …), Vue vs Nuxt composable names. Parsed with @vue/compiler-sfc; offline. Run it on every screen you write, fix the errors and run it again.',
  shape: {
    code: z.string().min(1).describe('Vue SFC (<template>/<script setup>) or a template fragment such as "<MButton variant=\\"filled\\">Save</MButton>".'),
    target: z.enum(['auto', 'vue', 'nuxt']).optional().describe('"vue": explicit imports required; "nuxt": auto-imports + useM3* composables. Default "auto": detects Nuxt from <!-- nuxt -->, useM3*, or Nuxt tags/macros, otherwise checks as Vue (skipping import checks on bare <template> fragments without <script>).'),
    ...commonShape
  },
  handler(args, ctx) {
    const format = formatOf(args)
    const r = checkTemplate(args.code, ctx, args.target ?? 'auto')
    const verdict = r.counts.error ? 'errors found' : r.counts.warning ? 'no errors, warnings to review' : 'ok'
    if (format === 'json') {
      return jsonList('template-check', { valid: r.counts.error === 0, verdict, mode: r.mode, counts: r.counts, components: r.components, entriesNeeded: r.entriesNeeded }, 'issues', r.issues, limitOf(args), () => null)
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
    for (const i of r.issues) {
      lines.push(`- L${i.line}:${i.column} ${SEVERITY_LABEL[i.severity]} [${i.code}] ${i.message}${i.suggestion ? ` → ${i.suggestion}` : ''}`)
    }
    if (!r.issues.length) lines.push('No problems found.')
    return text(limitMarkdown(lines.join('\n'), limitOf(args), null, 'Fix the first errors and run check_template again.'))
  }
})
