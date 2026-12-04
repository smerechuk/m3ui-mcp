// Validation of Vue templates, code blocks, and API mentions in prose.
import { parse as parseSfc } from '@vue/compiler-sfc'
import { LIB, camelize, nuxtValueName, pascalize } from '../build-index.ts'
import { INPUT_ATTRS, INPUT_FIELDS } from '../../src/input-attrs.ts'
import {
  DOM_EVENTS,
  GLOBAL_ATTRS,
  KNOWN_EXTERNAL_USE,
  KNOWN_WEB_IDENTIFIERS,
  VUE_DIRECTIVES,
  normEvent,
  suggest,
  typeResolver,
  unionLiterals,
} from './context.ts'
import type {
  ApiComponent,
  AstLoc,
  CodeBlock,
  CoverageContext,
  DirAstNode,
  ElAstNode,
  Report,
  RootAstNode,
  TplAstNode,
} from './types.ts'

interface ImportedSymbol {
  entry: string
  type: boolean
  line: number
  local: string
}

interface UsedSymbols {
  components: Set<string>
  directives: Set<string>
}

function literalValue(exp: string | undefined): string | null {
  const m = exp?.trim().match(/^(['"`])([^'"`$]*)\1$/)
  return m ? m[2]! : null
}

const dynSlotCache = new WeakMap<CoverageContext, Map<string, RegExp[]>>()
function dynamicSlots(ctx: CoverageContext, name: string): RegExp[] {
  let patterns = dynSlotCache.get(ctx)
  if (!patterns) {
    patterns = new Map()
    dynSlotCache.set(ctx, patterns)
  }
  if (!patterns.has(name)) {
    const src = ctx.model.p1.componentSources.get(name) ?? ''
    const slotPatterns: RegExp[] = [...src.matchAll(/<slot\s[^>]*:name="`([\w-]*)\$\{[^}]*\}([\w-]*)`"/g)].map((m) => new RegExp(`^${m[1]}.+${m[2]}$`))
    for (const m of src.matchAll(/\$?slots\[`([\w-]*)\$\{[^}]*\}([\w-]*)`\]/g)) {
      slotPatterns.push(new RegExp(`^${m[1]}.+${m[2]}$`))
    }
    for (const m of src.matchAll(/\$?slots\['([\w-]+)'\]/g)) {
      slotPatterns.push(new RegExp(`^${m[1]}$`))
    }
    patterns.set(name, slotPatterns)
  }
  return patterns.get(name)!
}

function checkSlot(ctx: CoverageContext, report: Report, comp: ApiComponent, dir: DirAstNode, file: string, line: number): void {
  if (!dir.arg) {
    if (comp.slots.length && !comp.slots.some((s) => s.name === 'default')) report.error('unknown-slot', file, line, `${comp.name} has no default slot`)
    return
  }
  if (dir.arg.type !== 4 || !dir.arg.isStatic) return
  const name = dir.arg.content
  if (comp.slots.some((s) => s.name === name)) return
  const dyn = dynamicSlots(ctx, comp.name)
  if (dyn.some((re) => re.test(name))) return
  report.error('unknown-slot', file, line, `${comp.name} has no slot "${name}"${suggest(name, comp.slots.map((s) => s.name))}`)
}

function checkComponentAttrs(ctx: CoverageContext, report: Report, comp: ApiComponent, el: ElAstNode, file: string, at: (loc: AstLoc) => number): void {
  const props = new Map(comp.props.map((p) => [p.name, p]))
  const resolve = typeResolver(ctx, comp)
  const checkUnion = (prop: { name: string; type: string }, value: string | null, line: number) => {
    if (value === null) return
    // `<MList dividers>`: Vue casts the empty attribute to true when the prop accepts a boolean (boolean | 'inset').
    if (value === '' && /\bboolean\b/.test(prop.type)) return
    const allowed = unionLiterals(prop.type, resolve)
    if (allowed && !allowed.has(value)) {
      report.error('invalid-union-value', file, line, `${comp.name} ${prop.name}="${value}" is not one of: ${[...allowed].map((v) => `"${v}"`).join(' | ')}`)
    }
  }
  for (const p of el.props) {
    const line = at(p.loc)
    if (p.type === 6) {
      const name = camelize(p.name)
      const prop = props.get(name)
      if (prop) {
        checkUnion(prop, p.value ? p.value.content : '', line)
        continue
      }
      if (GLOBAL_ATTRS.has(p.name) || /^(aria|data)-/.test(p.name)) continue
      if (INPUT_FIELDS.has(comp.name) && INPUT_ATTRS.has(p.name.toLowerCase())) continue
      report.error('unknown-prop', file, line, `${comp.name} has no prop "${p.name}"${suggest(name, props.keys())}`)
      continue
    }
    if (p.name === 'bind' && p.arg?.type === 4 && p.arg.isStatic) {
      const raw = p.arg.content
      const name = camelize(raw)
      const prop = props.get(name)
      if (prop) {
        checkUnion(prop, literalValue(p.exp?.type === 4 ? p.exp.content : undefined), line)
        continue
      }
      if (GLOBAL_ATTRS.has(raw) || /^(aria|data)-/.test(raw)) continue
      if (INPUT_FIELDS.has(comp.name) && INPUT_ATTRS.has(raw.toLowerCase())) continue
      report.error('unknown-prop', file, line, `${comp.name} has no prop "${raw}"${suggest(name, props.keys())}`)
    } else if (p.name === 'on' && p.arg?.type === 4 && p.arg.isStatic) {
      const name = normEvent(p.arg.content)
      if (comp.events.some((e) => normEvent(e.name) === name)) continue
      if (DOM_EVENTS.has(p.arg.content.toLowerCase())) continue
      if (/^update:/.test(name) && props.get(name.slice(7))?.model) continue
      report.error('unknown-event', file, line, `${comp.name} emits no "${p.arg.content}"${suggest(p.arg.content, comp.events.map((e) => e.name))}`)
    } else if (p.name === 'model') {
      const target = p.arg ? (p.arg.type === 4 && p.arg.isStatic ? camelize(p.arg.content) : null) : 'modelValue'
      if (target === null) continue
      const prop = props.get(target)
      if (!prop || !prop.model) {
        report.error('unknown-prop', file, line, `${comp.name} has no v-model${p.arg?.type === 4 ? `:${p.arg.content}` : ''} (no prop "${target}" with model: true)`)
      }
    } else if (p.name === 'slot') {
      checkSlot(ctx, report, comp, p, file, line)
    }
  }
}

/** Validates the template AST (from @vue/compiler-sfc). `at(loc)` translates the location to a line in the content file. */
export function checkTemplateAst(
  ctx: CoverageContext,
  report: Report,
  root: RootAstNode,
  file: string,
  at: (loc: AstLoc) => number,
  used: UsedSymbols,
): void {
  const visitChildren = (children: TplAstNode[], parentComponent: ApiComponent | null) => {
    for (const child of children) {
      if (child.type === 1) {
        let comp: ApiComponent | null = null
        const pascal = /^m-[a-z]/.test(child.tag) ? pascalize(child.tag) : child.tag
        if (/^M[A-Z]\w*$/.test(pascal)) {
          if (ctx.components.has(pascal)) {
            comp = ctx.components.get(pascal)!
            used.components.add(pascal)
          } else if (ctx.internal.has(pascal) || pascal.startsWith('_M')) {
            report.error('internal-component', file, at(child.loc), `<${child.tag}> is internal (not exported by ${LIB})`)
          } else {
            report.error('unknown-component', file, at(child.loc), `<${child.tag}> is not a component in api.json${suggest(pascal, ctx.components.keys())}`)
          }
        }
        if (comp) checkComponentAttrs(ctx, report, comp, child, file, at)
        if (child.tag === 'template' && parentComponent) {
          for (const p of child.props) if (p.type === 7 && p.name === 'slot') checkSlot(ctx, report, parentComponent, p, file, at(p.loc))
        }
        for (const p of child.props) {
          if (p.type === 7 && !VUE_DIRECTIVES.has(p.name)) {
            const attr = `v-${p.name}`
            if (ctx.directivesByAttr.has(attr)) used.directives.add(ctx.directivesByAttr.get(attr)!)
            else report.warn('unknown-directive', file, at(p.loc), `${attr} is not a directive of ${LIB} (custom directive?)`)
          }
        }
        visitChildren(child.children, comp ?? (child.tag === 'template' ? parentComponent : null))
      } else if (child.type === 11) {
        visitChildren(child.children, parentComponent)
      } else if (child.type === 9) {
        for (const b of child.branches) visitChildren(b.children, parentComponent)
      }
    }
  }
  visitChildren(root.children, null)
}

function scanImports(code: string): Map<string, ImportedSymbol> {
  const out = new Map<string, ImportedSymbol>()
  for (const m of code.matchAll(/import\s+(type\s+)?\{([^}]*)\}\s*from\s*['"](@m3ui-vue\/m3ui-vue(?:\/[\w-]+)?)['"]/g)) {
    const line = code.slice(0, m.index).split('\n').length
    for (const part of (m[2] ?? '').split(',')) {
      const raw = part.trim()
      if (!raw) continue
      const isType = !!m[1] || raw.startsWith('type ')
      const name = raw.replace(/^type\s+/, '').split(/\s+as\s+/)[0]!.trim()
      out.set(name, { entry: m[3]!, type: isType, line, local: raw.split(/\s+as\s+/)[1]?.trim() ?? name })
    }
  }
  return out
}

function entryOf(ctx: CoverageContext, name: string): string | null {
  if (ctx.components.has(name)) return ctx.components.get(name)!.import
  if (ctx.values.has(name)) return ctx.values.get(name)!.import
  if (ctx.typesByName.has(name)) return ctx.typesByName.get(name)!.import
  if (ctx.declarationTypes.has(name)) return ctx.declarationTypes.get(name)!
  if (ctx.api.locale.presets.includes(name) || name === 'M3Locale') return `${LIB}/locales`
  return null
}

function checkScriptCalls(
  ctx: CoverageContext,
  report: Report,
  code: string,
  imports: Map<string, ImportedSymbol>,
  block: CodeBlock & { tsOnly?: boolean },
  file: string,
  baseLine: number,
  localUses: Set<string> | null = null,
): void {
  const imported = new Set([...imports.values()].map((i) => i.local))
  for (const m of code.matchAll(/(?<![\w.$])(use[A-Z]\w*|[a-z]\w*)\s*\(/g)) {
    const name = m[1]!
    const line = baseLine + code.slice(0, m.index).split('\n').length - 1
    if (ctx.nuxtAliases.has(name)) {
      if (!block.nuxt && !block.tsOnly) {
        const canon = ctx.nuxtAliases.get(name)!
        report.error('missing-import', file, line, `${name}() is a Nuxt auto-import; in a Vue example import ${canon} from "${ctx.values.get(canon)!.import}" (or mark the example <!-- nuxt -->)`)
      }
      continue
    }
    if (/^useM3[A-Z]/.test(name)) {
      report.error('unknown-composable', file, line, `${name}() does not map to any composable (module rule use${ctx.model.p1.nuxt.prefix}*)${suggest(name, ctx.nuxtAliases.keys())}`)
      continue
    }
    const v = ctx.values.get(name)
    if (!v) {
      if (/^use[A-Z]/.test(name) && !KNOWN_EXTERNAL_USE.has(name) && !imported.has(name) && !localUses?.has(name) && !new RegExp(`(?:function|const|let)\\s+${name}\\b`).test(code)) {
        report.warn('unknown-composable', file, line, `${name}() is neither in api.json nor a known Vue/Nuxt/VueUse composable${suggest(name, ctx.values.keys())}`)
      }
      continue
    }
    if (imported.has(name) || new RegExp(`(?:function|const|let)\\s+${name}\\b`).test(code)) continue
    if (block.tsOnly && !imports.size) continue
    if (block.nuxt && /^use[A-Z]/.test(name)) {
      report.error('wrong-entry', file, line, `in Nuxt ${name}() is auto-imported as ${nuxtValueName(name, ctx.model.p1.nuxt.prefix)}(); import it explicitly or use the prefixed name`)
    } else {
      report.error('missing-import', file, line, `${name}() is used but not imported from "${v.import}"`)
    }
  }
}

export function checkCodeBlock(ctx: CoverageContext, report: Report, block: CodeBlock, file: string, localUses: Set<string> | null = null): UsedSymbols {
  const used: UsedSymbols = { components: new Set(), directives: new Set() }
  const imports = scanImports(block.code)
  const lineOf = (n: number) => block.codeLine + n - 1
  for (const [name, imp] of imports) {
    const expected = entryOf(ctx, name)
    if (!expected) {
      report.error('unknown-import', file, lineOf(imp.line), `"${name}" is not exported by ${LIB}`)
      continue
    }
    if (imp.entry !== expected) {
      report.error('wrong-entry', file, lineOf(imp.line), `"${name}" is exported from "${expected}", not "${imp.entry}"`)
    }
  }
  if (block.lang === 'vue') {
    const hasTemplate = /<template[\s>]/.test(block.code)
    const src = hasTemplate ? block.code : `<template>\n${block.code}\n</template>`
    const offset = hasTemplate ? 0 : -1
    const { descriptor, errors } = parseSfc(src, { filename: `${file}.vue` })
    if (errors.length) {
      for (const e of errors) {
        const loc = 'loc' in e ? e.loc : undefined
        report.error('vue-syntax', file, lineOf((loc?.start.line ?? 1) + offset), e.message)
      }
      return used
    }
    if (descriptor.template?.ast) {
      checkTemplateAst(ctx, report, descriptor.template.ast, file, (loc) => lineOf(loc.start.line + offset), used)
    }
    if (!block.nuxt) {
      for (const name of used.components) {
        if (!imports.has(name)) {
          report.error('missing-import', file, block.codeLine, `<${name}> is used but not imported from "${ctx.components.get(name)!.import}"`)
        }
      }
    }
    const scriptText = [descriptor.scriptSetup?.content, descriptor.script?.content].filter(Boolean).join('\n')
    const scriptLine = descriptor.scriptSetup ? lineOf(descriptor.scriptSetup.loc.start.line - 1) : descriptor.script ? lineOf(descriptor.script.loc.start.line - 1) : block.codeLine
    if (scriptText) checkScriptCalls(ctx, report, scriptText, imports, block, file, scriptLine, localUses)
  } else if (block.lang === 'ts' || block.lang === 'js') {
    checkScriptCalls(ctx, report, block.code, imports, { ...block, tsOnly: true }, file, block.codeLine, localUses)
  }
  return used
}

function proseLines(body: string, firstLine: number): Array<{ text: string; line: number }> {
  const out: Array<{ text: string; line: number }> = []
  let fence: string | null = null
  body.split('\n').forEach((line, i) => {
    const f = line.match(/^\s*(`{3,}|~{3,})/)
    if (f) {
      if (!fence) fence = f[1] ?? null
      else if (line.trim().startsWith(fence)) fence = null
      return
    }
    if (!fence) out.push({ text: line, line: firstLine + i })
  })
  return out
}

function checkMember(ctx: CoverageContext, report: Report, file: string, line: number, comp: ApiComponent, member: string, value: string | null): void {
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

function checkInlineTemplate(ctx: CoverageContext, report: Report, file: string, line: number, code: string): void {
  let src = code
  const tag = code.match(/^<([\w-]+)/)?.[1]
  if (!/\/>\s*$/.test(code) && !new RegExp(`</${tag}>\\s*$`).test(code)) src = code.replace(/\s*>\s*$/, ' />').replace(/([^/])>$/, '$1 />')
  const { descriptor, errors } = parseSfc(`<template>${src}</template>`, { filename: 'inline.vue' })
  if (errors.length || !descriptor.template?.ast) return
  checkTemplateAst(ctx, report, descriptor.template.ast, file, () => line, { components: new Set(), directives: new Set() })
}

export function checkProse(ctx: CoverageContext, report: Report, file: string, body: string, firstLine: number, ownComponent: ApiComponent | null): void {
  for (const { text, line } of proseLines(body, firstLine)) {
    const noRefs = text.replace(/\((?:inferred from )?source:[^)]*\)/g, '').replace(/https?:\/\/\S+/g, '')
    for (const m of noRefs.matchAll(/(?<![\w$/.-])(_?M[A-Z][A-Za-z0-9]*[a-z][A-Za-z0-9]*)(?![\w-])/g)) {
      const name = m[1]!
      if (ctx.components.has(name)) continue
      if (ctx.internal.has(name) || name.startsWith('_')) {
        report.warn('internal-component', file, line, `${name} is internal; mention it only to explain public behavior`)
        continue
      }
      if (ctx.typesByName.has(name) || ctx.values.has(name) || ctx.api.locale.presets.includes(name)) continue
      report.error('unknown-component', file, line, `${name} is not a component in api.json${suggest(name, ctx.components.keys())}`)
    }
    for (const m of noRefs.matchAll(/(?<![\w$])(useM3[A-Z]\w*)/g)) {
      if (!ctx.nuxtAliases.has(m[1]!)) report.error('unknown-composable', file, line, `${m[1]} does not map to any composable${suggest(m[1]!, ctx.nuxtAliases.keys())}`)
    }
    for (const m of noRefs.matchAll(/`([^`]+)`/g)) {
      const code = m[1]!.trim()
      if (/^<M[A-Z]|^<m-[a-z]/.test(code)) {
        checkInlineTemplate(ctx, report, file, line, code)
        continue
      }
      const member = code.match(/^(M[A-Z]\w*)\.(\w[\w-]*)(?:\s*=\s*["']?([^"'\s]+)["']?)?$/)
      if (member && member[2] !== 'vue' && ctx.components.has(member[1]!)) {
        checkMember(ctx, report, file, line, ctx.components.get(member[1]!)!, member[2]!, member[3] ?? null)
        continue
      }
      if (!ownComponent) continue
      const c = ownComponent
      let mm: RegExpMatchArray | null
      if ((mm = code.match(/^@([\w:-]+)$/))) {
        const name = normEvent(mm[1]!)
        if (!c.events.some((e) => normEvent(e.name) === name) && !DOM_EVENTS.has(mm[1]!)) {
          report.error('unknown-event', file, line, `${c.name} emits no "${mm[1]}"${suggest(mm[1]!, c.events.map((e) => e.name))}`)
        }
      } else if ((mm = code.match(/^#([\w-]+)$/))) {
        if (!c.slots.some((s) => s.name === mm![1]) && !dynamicSlots(ctx, c.name).some((re) => re.test(mm![1]!))) {
          report.error('unknown-slot', file, line, `${c.name} has no slot "${mm[1]}"${suggest(mm[1]!, c.slots.map((s) => s.name))}`)
        }
      } else if ((mm = code.match(/^(?::|v-bind:)([\w-]+)(?:=.*)?$/))) {
        if (!c.props.some((p) => p.name === camelize(mm![1]!)) && !GLOBAL_ATTRS.has(mm[1]!)) {
          report.error('unknown-prop', file, line, `${c.name} has no prop "${mm[1]}"${suggest(camelize(mm[1]!), c.props.map((p) => p.name))}`)
        }
      } else if ((mm = code.match(/^v-model(?::([\w-]+))?$/))) {
        const target = mm[1] ? camelize(mm[1]) : 'modelValue'
        if (!c.props.some((p) => p.name === target && p.model)) report.error('unknown-prop', file, line, `${c.name} has no ${code}`)
      } else if ((mm = code.match(/^([a-z][\w-]*)=["']([^"']*)["']$/))) {
        const prop = c.props.find((p) => p.name === camelize(mm![1]!))
        if (!prop) {
          if (!GLOBAL_ATTRS.has(mm[1]!) && !/^(aria|data)-/.test(mm[1]!)) {
            report.error('unknown-prop', file, line, `${c.name} has no prop "${mm[1]}"${suggest(camelize(mm[1]!), c.props.map((p) => p.name))}`)
          }
        } else {
          const allowed = unionLiterals(prop.type, typeResolver(ctx, c))
          if (allowed && !allowed.has(mm[2]!)) report.error('invalid-union-value', file, line, `${c.name} ${mm[1]}="${mm[2]}" is not one of: ${[...allowed].map((v) => `"${v}"`).join(' | ')}`)
        }
      } else if (/^[a-z]+[A-Z][A-Za-z0-9]*$/.test(code) && !ctx.knownIdentifiers.has(code) && !KNOWN_EXTERNAL_USE.has(code) && !KNOWN_WEB_IDENTIFIERS.has(code)) {
        report.warn('unknown-identifier', file, line, `\`${code}\` is not a prop, event, slot, exposed member, value, type or locale key in api.json`)
      }
    }
  }
}
