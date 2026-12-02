// Validation of frontmatter, Markdown sections, M3 mechanisms, and auxiliary JSON files.
import {
  LIB,
  SECTION_SPECS,
  SITE,
  camelize,
  cmp,
  directiveAttr,
  nuxtValueName,
  valueKind,
} from '../build-index.ts'
import {
  DEVICES,
  EXPECTED_IDS,
  MECHANISM_KINDS,
  RELEVANCE,
  SSR_VALUES,
  TOKEN_GROUPS,
  VERIFIED_METHODS,
  checkRef,
  suggest,
  typeResolver,
  unionLiterals,
} from './context.ts'
import type { ContentFile, CoverageContext, Report } from './types.ts'

const isStr = (v: unknown): v is string => typeof v === 'string' && v.length > 0
const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string')
const isRecord = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === 'object' && !Array.isArray(v)
const ISO = /^\d{4}-\d{2}-\d{2}$/

const FIELDS: Record<string, string[]> = {
  component: ['name', 'category', 'entry', 'm3', 'since', 'ssr', 'peerDependencies', 'nuxt', 'related', 'keywords', 'sources', 'verified'],
  composable: ['name', 'kind', 'entry', 'nuxt', 'ssr', 'since', 'related', 'keywords', 'covers', 'sources', 'verified'],
  directive: ['name', 'directive', 'entry', 'globallyRegistered', 'ssr', 'related', 'keywords', 'sources', 'verified'],
  guideline: ['id', 'group', 'title', 'titlePl', 'summary', 'summaryPl', 'keywords', 'principles', 'tokens', 'sources', 'verified'],
  nuxt: ['id', 'title', 'titlePl', 'summary', 'keywords', 'options', 'sources', 'verified'],
  recipe: ['id', 'title', 'titlePl', 'devices', 'components', 'composables', 'guidelines', 'keywords', 'sources', 'verified'],
  example: ['id', 'title', 'uses', 'components', 'composables', 'patterns', 'relevance', 'source', 'keywords', 'sources', 'verified'],
  spec: ['id', 'kind', 'group', 'title', 'titlePl', 'summary', 'summaryPl', 'mdElements', 'mdStatus', 'm3ui', 'm3', 'keywords', 'sources', 'verified'],
}
const OPTIONAL_FIELDS: Record<string, string[]> = { composable: ['covers'], guideline: ['tokens'], spec: ['summaryPl', 'mdElements', 'mdStatus', 'm3ui', 'm3'] }

function tailwindClassExists(ctx: CoverageContext, cls: string): boolean {
  const colors = ctx.tokenNames.get('color')
  let m: RegExpMatchArray | null
  if ((m = cls.match(/^(?:bg|text|border(?:-[trblxyse])?|fill|stroke|ring|ring-offset|outline|divide|from|via|to|decoration|accent|caret|placeholder|shadow|inset-shadow)-([a-z-]+?)(?:\/\d+)?$/)) && colors?.has(m[1]!)) return true
  if ((m = cls.match(/^text-([a-z-]+)$/)) && ctx.tokenNames.get('typescale')?.has(m[1]!)) return true
  if ((m = cls.match(/^rounded(?:-(?:[trbl]|[se]|tl|tr|bl|br|ss|se|es|ee))?-([a-z-]+)$/)) && ctx.tokenNames.get('radius')?.has(m[1]!)) return true
  if ((m = cls.match(/^shadow-([a-z0-9-]+)$/)) && ctx.tokenNames.get('elevation')?.has(m[1]!)) return true
  if ((m = cls.match(/^ease-([a-z-]+)$/)) && ctx.tokenNames.get('easing')?.has(m[1]!)) return true
  if ((m = cls.match(/^(?:duration|delay)-\(--duration-([a-z0-9-]+)\)$/)) && ctx.tokenNames.get('duration')?.has(m[1]!)) return true
  if ((m = cls.match(/^-?[a-z]+(?:-[xy])?-(space-\d+)$/)) && ctx.tokenNames.get('spacing')?.has(m[1]!)) return true
  if (/^font-(sans|mono)$/.test(cls)) return true
  if (/^rounded(?:-(?:[trbl]|[se]|tl|tr|bl|br|ss|se|es|ee))?-(?:full|none)$/.test(cls)) return true
  return false
}

function checkMechanism(ctx: CoverageContext, report: Report, file: string, line: number, m: unknown, where: string): void {
  const E = (msg: string) => report.error('mechanism', file, line, `${where}: ${msg}`)
  if (!isRecord(m)) {
    E('must be { kind, ref, note }')
    return
  }
  for (const k of Object.keys(m)) if (!['kind', 'ref', 'note'].includes(k)) E(`unknown field "${k}"`)
  if (!isStr(m.kind) || !MECHANISM_KINDS.includes(m.kind)) {
    E(`kind must be one of ${MECHANISM_KINDS.join(' | ')}`)
    return
  }
  if (!isStr(m.ref)) {
    E('ref required')
    return
  }
  if (typeof m.note !== 'string') E('note must be a string')
  const ref = m.ref.trim()
  const ok = (() => {
    switch (m.kind) {
      case 'token':
        return ctx.allTokenNames.has(ref) || tailwindClassExists(ctx, ref) || ctx.cssVars.has(ref)
      case 'class':
        return tailwindClassExists(ctx, ref) || ctx.cssClasses.has(ref.replace(/^\./, ''))
      case 'css-var':
        return ctx.cssVars.has(ref)
      case 'component':
        return ctx.components.has(ref)
      case 'composable':
        return ctx.values.has(ref.replace(/\(\)$/, '')) || ctx.nuxtAliases.has(ref.replace(/\(\)$/, ''))
      case 'directive': {
        const val = ctx.values.get(ref)
        return ctx.directivesByAttr.has(ref) || (val !== undefined && valueKind(val) === 'directive')
      }
      case 'prop': {
        const pm = ref.match(/^(M[A-Z]\w*)\.([\w-]+)(?:=(.+))?$/)
        if (!pm) return false
        const c = ctx.components.get(pm[1]!)
        if (!c) return false
        const prop = c.props.find((p) => p.name === camelize(pm[2]!))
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
        return om[1] === 'm3ui' || om[1] === 'ModuleOptions' ? ctx.nuxtOptions.has(om[2]!) : ctx.pluginOptions.has(om[2]!) || om[2] === 'locale'
      }
      default:
        return false
    }
  })()
  if (!ok) E(`${m.kind} "${ref}" does not exist in P1`)
}

export function checkFrontmatter(ctx: CoverageContext, report: Report, f: ContentFile): void {
  const fm = f.frontmatter ?? {}
  const file = f.file
  const line = 2
  const E = (msg: string) => report.error('frontmatter', file, line, msg)
  const fields = FIELDS[f.kind]!
  for (const k of Object.keys(fm)) if (!fields.includes(k)) E(`unknown field "${k}"`)
  for (const k of fields) if (!(k in fm) && !(OPTIONAL_FIELDS[f.kind] ?? []).includes(k)) E(`missing field "${k}"`)

  if (!Array.isArray(fm.sources) || fm.sources.length === 0) E('sources: at least one reference required')
  else fm.sources.forEach((s) => { if (typeof s !== 'string') E('sources: every item must be a string'); else checkRef(ctx, report, s, file, line) })
  const v = fm.verified
  if (!isRecord(v)) E('verified: { by, at, method } required')
  else {
    for (const k of Object.keys(v)) if (!['by', 'at', 'method'].includes(k)) E(`verified: unknown field "${k}"`)
    if (!isStr(v.by)) E('verified.by must be an agent id')
    if (!(typeof v.at === 'string' && ISO.test(v.at)) && !(v.at instanceof Date)) E('verified.at must be an ISO date (YYYY-MM-DD, quoted)')
    if (!isStr(v.method) || !VERIFIED_METHODS.includes(v.method)) E(`verified.method must be one of ${VERIFIED_METHODS.join(' | ')}`)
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
  const nameExists = (n: string) => ctx.components.has(n) || ctx.values.has(n)
  const checkRelated = () => {
    if (!isStrArr(fm.related)) {
      E('related must be a list of names')
      return
    }
    for (const n of fm.related) if (!nameExists(n)) E(`related: "${n}" is not a component or value in api.json${suggest(n, [...ctx.components.keys(), ...ctx.values.keys()])}`)
    if (typeof fm.name === 'string' && fm.related.includes(fm.name)) E('related must not include the item itself')
  }
  const checkSsr = () => { if (!isStr(fm.ssr) || !SSR_VALUES.includes(fm.ssr)) E(`ssr must be one of ${SSR_VALUES.join(' | ')}`) }
  const checkSince = () => { if (fm.since !== null && !(typeof fm.since === 'string' && /^\d+\.\d+\.\d+$/.test(fm.since))) E('since must be "x.y.z" (quoted) or null') }

  if (f.kind === 'component') {
    const c = isStr(fm.name) ? ctx.components.get(fm.name) : undefined
    if (fm.name !== f.stem) E(`name "${String(fm.name)}" must equal the file name "${f.stem}"`)
    if (!c) {
      E(`name "${String(fm.name)}" is not a component in api.json`)
      return
    }
    const d = ctx.model.demos.get(c.name)!
    if (fm.category !== d.category) E(`category "${String(fm.category)}" must be "${d.category}" (${d.categorySource === 'own' ? 'demo path' : d.categorySource === 'host' ? `host page ${d.demo?.host}` : 'leader decision'})`)
    if (fm.entry !== c.import) E(`entry "${String(fm.entry)}" must be "${c.import}" (api.json)`)
    if (fm.m3 !== null) {
      if (!isRecord(fm.m3)) E('m3 must be { component, url, expressive } or null')
      else {
        for (const k of Object.keys(fm.m3)) if (!['component', 'url', 'expressive'].includes(k)) E(`m3: unknown field "${k}"`)
        if (!isStr(fm.m3.component)) E('m3.component must be a string')
        if (!(typeof fm.m3.url === 'string' && fm.m3.url.startsWith('https://m3.material.io/'))) E('m3.url must be a https://m3.material.io/ page')
        if (typeof fm.m3.expressive !== 'boolean') E('m3.expressive must be true or false')
      }
    }
    checkSince()
    checkSsr()
    if (!isStrArr(fm.peerDependencies)) E('peerDependencies must be a list')
    else {
      for (const p of fm.peerDependencies) if (!ctx.peerPackages.has(p)) E(`peerDependencies: "${p}" is not a peer dependency of ${LIB}`)
      const need = ctx.model.p1.nuxt.optionalEntries[c.import]
      if (need && !fm.peerDependencies.includes(need)) E(`peerDependencies must include "${need}" (entry ${c.import})`)
    }
    if (!isRecord(fm.nuxt) || fm.nuxt.autoImport !== true || fm.nuxt.name !== c.name || Object.keys(fm.nuxt).some((k) => !['autoImport', 'name'].includes(k))) {
      E(`nuxt must be { autoImport: true, name: ${c.name} } (module registers every component under its name)`)
    }
    checkRelated()
  } else if (f.kind === 'composable') {
    const v = isStr(fm.name) ? ctx.values.get(fm.name) : undefined
    if (fm.name !== f.stem) E(`name "${String(fm.name)}" must equal the file name "${f.stem}"`)
    if (!v) {
      E(`name "${String(fm.name)}" is not a value in api.json`)
      return
    }
    const kind = valueKind(v)
    if (kind === 'directive') E(`${String(fm.name)} is a directive: its card belongs in content/directives/`)
    if (fm.kind !== kind) E(`kind "${String(fm.kind)}" must be "${kind}"`)
    if (fm.entry !== v.import) E(`entry "${String(fm.entry)}" must be "${v.import}"`)
    const nuxtName = nuxtValueName(v.name, ctx.model.p1.nuxt.prefix)
    if (!isRecord(fm.nuxt) || fm.nuxt.autoImport !== !!nuxtName || fm.nuxt.name !== nuxtName) E(`nuxt must be { autoImport: ${!!nuxtName}, name: ${nuxtName ?? 'null'} }`)
    checkSsr()
    checkSince()
    checkRelated()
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
    const v = isStr(fm.name) ? ctx.values.get(fm.name) : undefined
    if (fm.name !== f.stem) E(`name "${String(fm.name)}" must equal the file name "${f.stem}"`)
    if (!v || valueKind(v) !== 'directive') {
      E(`name "${String(fm.name)}" is not a directive in api.json`)
      return
    }
    if (fm.directive !== directiveAttr(v.name)) E(`directive must be "${directiveAttr(v.name)}"`)
    if (fm.entry !== v.import) E(`entry "${String(fm.entry)}" must be "${v.import}"`)
    const reg = ctx.model.p1.globalDirectives.has(v.name)
    if (fm.globallyRegistered !== reg) E(`globallyRegistered must be ${reg} (pkg:src/plugin.ts)`)
    checkSsr()
    checkRelated()
  } else if (f.kind === 'guideline') {
    if (fm.id !== f.stem) E(`id "${String(fm.id)}" must equal the file name`)
    if (fm.group !== f.dir) E(`group must be "${f.dir}"`)
    for (const k of ['title', 'titlePl', 'summary', 'summaryPl']) if (!isStr(fm[k])) E(`${k} must be a non-empty string`)
    if (!Array.isArray(fm.principles) || !fm.principles.length) E('principles: at least one principle required')
    else {
      const ids = new Set<string>()
      fm.principles.forEach((p, i) => {
        const pid = isRecord(p) && typeof p.id === 'string' ? p.id : ''
        const P = (msg: string) => E(`principles[${i}]${pid ? ` (${pid})` : ''}: ${msg}`)
        if (!isRecord(p)) {
          P('must be a mapping')
          return
        }
        for (const k of Object.keys(p)) if (!['id', 'statement', 'statementPl', 'url', 'mechanisms', 'gap'].includes(k)) P(`unknown field "${k}"`)
        if (!(typeof p.id === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id))) P('id must be kebab-case')
        else if (ids.has(p.id)) P('duplicate id')
        else ids.add(p.id)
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
          else if (ctx.model.content.gaps && !ctx.gapAnchors.has(g[1]!)) P(`gap anchor "#${g[1]}" not found in content/gaps.md`)
          else if (!ctx.model.content.gaps) report.warn('frontmatter', file, line, `principles[${i}]: content/gaps.md does not exist yet (gap ${String(p.gap)})`)
        }
        mech.forEach((m, j) => checkMechanism(ctx, report, file, line, m, `principles[${i}].mechanisms[${j}]`))
      })
    }
    if ('tokens' in fm) {
      if (!Array.isArray(fm.tokens)) E('tokens must be a list')
      else fm.tokens.forEach((t, i) => {
        if (!isRecord(t) || !isStr(t.group) || !TOKEN_GROUPS.includes(t.group)) {
          E(`tokens[${i}]: group must be one of ${TOKEN_GROUPS.join(' | ')}`)
          return
        }
        if (!isStr(t.token) || !ctx.tokenNames.get(t.group)?.has(t.token)) {
          E(`tokens[${i}]: "${String(t.token)}" is not a ${t.group} token in api.json theme${suggest(String(t.token), ctx.tokenNames.get(t.group) ?? [])}`)
        }
        if (!isStr(t.use) || !isStr(t.usePl)) E(`tokens[${i}]: use and usePl required`)
        for (const k of Object.keys(t)) if (!['token', 'group', 'use', 'usePl'].includes(k)) E(`tokens[${i}]: unknown field "${k}"`)
      })
    }
  } else if (f.kind === 'spec') {
    const base = f.stem.split('/').pop()!.toLowerCase()
    if (fm.id !== `material-web-${base}`) E(`id "${String(fm.id)}" must be "material-web-${base}"`)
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
      if (!isRecord(fm.m3)) E('m3 must be { component, url, expressive } or null')
      else {
        for (const k of Object.keys(fm.m3)) if (!['component', 'url', 'expressive'].includes(k)) E(`m3: unknown field "${k}"`)
        if (!isStr(fm.m3.component)) E('m3.component must be a string')
        if (!(typeof fm.m3.url === 'string' && fm.m3.url.startsWith('https://m3.material.io/'))) E('m3.url must be a https://m3.material.io/ page')
        if (typeof fm.m3.expressive !== 'boolean') E('m3.expressive must be true or false')
      }
    }
  } else if (f.kind === 'nuxt') {
    if (fm.id !== f.stem) E(`id "${String(fm.id)}" must equal the file name`)
    for (const k of ['title', 'titlePl', 'summary']) if (!isStr(fm[k])) E(`${k} must be a non-empty string`)
    if (!isStrArr(fm.options)) E('options must be a list')
    else for (const o of fm.options) if (!ctx.nuxtOptions.has(o)) E(`options: "${o}" is not a ModuleOptions key${suggest(o, ctx.nuxtOptions)}`)
  } else if (f.kind === 'recipe') {
    if (fm.id !== f.stem) E(`id "${String(fm.id)}" must equal the file name`)
    for (const k of ['title', 'titlePl']) if (!isStr(fm[k])) E(`${k} must be a non-empty string`)
    if (!isStrArr(fm.devices) || !fm.devices.length || fm.devices.some((d) => !DEVICES.includes(d))) E(`devices must be a non-empty list of ${DEVICES.join(' | ')}`)
    if (!isStrArr(fm.components)) E('components must be a list')
    else for (const n of fm.components) if (!ctx.components.has(n)) E(`components: "${n}" is not in api.json${suggest(n, ctx.components.keys())}`)
    if (!isStrArr(fm.composables)) E('composables must be a list')
    else for (const n of fm.composables) if (!ctx.values.has(n)) E(`composables: "${n}" is not a value in api.json${suggest(n, ctx.values.keys())}`)
    if (!isStrArr(fm.guidelines)) E('guidelines must be a list')
    else for (const g of fm.guidelines) if (!ctx.guidelineIds.has(g) && ![...EXPECTED_IDS['foundations']!, ...EXPECTED_IDS['expressive']!].includes(g)) E(`guidelines: "${g}" is not a guideline id`)
  } else if (f.kind === 'example') {
    if (fm.id !== f.stem) E(`id "${String(fm.id)}" must equal the file name`)
    const reg = isStr(fm.id) ? ctx.registry.get(fm.id) : undefined
    if (ctx.cache && !reg) E(`id "${String(fm.id)}" is not in docs registry.ts`)
    if (reg) {
      if (fm.title !== reg.title) E(`title must be "${reg.title}" (registry.ts)`)
      if (!isStrArr(fm.uses) || fm.uses.join(',') !== reg.uses.join(',')) E(`uses must equal registry.ts: [${reg.uses.join(', ')}]`)
    }
    if (!isStrArr(fm.components)) E('components must be a list')
    else {
      for (const n of fm.components) if (!ctx.components.has(n)) E(`components: "${n}" is not in api.json`)
      const scan = isStr(fm.id) ? ctx.cache?.exampleScan.get(fm.id) : undefined
      if (scan) {
        const comps = fm.components
        const extra = comps.filter((n) => !scan.components.includes(n))
        if (extra.length) E(`components not found in src/examples/${String(fm.id)}: ${extra.join(', ')}`)
        const missing = scan.components.filter((n) => !comps.includes(n))
        if (missing.length) report.warn('frontmatter', file, line, `components used in src/examples/${String(fm.id)} but not listed: ${missing.join(', ')}`)
      }
    }
    if (!isStrArr(fm.composables)) E('composables must be a list')
    else for (const n of fm.composables) if (!ctx.values.has(n)) E(`composables: "${n}" is not a value in api.json`)
    if (!isStrArr(fm.patterns) || fm.patterns.some((p) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p))) E('patterns must be kebab-case tags')
    if (!isStr(fm.relevance) || !RELEVANCE.includes(fm.relevance)) E(`relevance must be one of ${RELEVANCE.join(' | ')}`)
    const s = fm.source
    if (!isRecord(s)) E('source: { path, github, site } required')
    else {
      const sha = ctx.lock?.repositories?.['m3ui-vue-docs']?.sha
      const idStr = String(fm.id)
      if (s.path !== `src/examples/${idStr}`) E(`source.path must be "src/examples/${idStr}"`)
      if (sha && s.github !== `https://github.com/SrWither/m3ui-vue-docs/tree/${sha}/src/examples/${idStr}`) E(`source.github must point at docs@${sha.slice(0, 7)}`)
      if (s.site !== `${SITE}/examples/${idStr}`) E(`source.site must be "${SITE}/examples/${idStr}"`)
      for (const k of Object.keys(s)) if (!['path', 'github', 'site'].includes(k)) E(`source: unknown field "${k}"`)
    }
  }
}

export function checkSections(ctx: CoverageContext, report: Report, f: ContentFile): void {
  void ctx
  const spec = SECTION_SPECS[f.kind] as { headings: [string, string][]; free?: boolean; required: string[]; codeSection: string | null }
  if (spec.free) {
    const seenKeys = new Set<string>()
    for (const s of f.sections) {
      if (!s.text) report.warn('section', f.file, s.line, `section "## ${s.heading}" is empty (omit it instead)`)
      if (s.key && seenKeys.has(s.key)) report.error('section', f.file, s.line, `duplicate section "## ${s.heading}"`)
      if (s.key) seenKeys.add(s.key)
    }
    if (!f.sections.some((s) => s.key === 'summary' && s.text)) report.error('section', f.file, null, 'required section "## Summary" is missing')
    return
  }
  const order = spec.headings.map(([h]) => h)
  let last = -1
  const seen = new Set<string>()
  for (const p of f.preamble) {
    if (/^#\s/.test(p.text)) continue
    report.warn('section', f.file, p.line, 'text before the first ## section')
    break
  }
  for (const s of f.sections) {
    const i = order.indexOf(s.heading)
    if (i < 0) {
      report.error('section', f.file, s.line, `unknown section "## ${s.heading}"; allowed: ${order.join(', ')}`)
      continue
    }
    if (seen.has(s.heading)) report.error('section', f.file, s.line, `duplicate section "## ${s.heading}"`)
    if (i < last) report.error('section', f.file, s.line, `section "## ${s.heading}" is out of order (expected: ${order.join(' · ')})`)
    seen.add(s.heading)
    last = Math.max(last, i)
    if (!s.text) report.warn('section', f.file, s.line, `section "## ${s.heading}" is empty (omit it instead)`)
  }
  for (const key of spec.required) {
    const heading = spec.headings.find(([, k]) => k === key)![0]
    if (!f.sections.some((s) => s.heading === heading && s.text)) report.error('section', f.file, null, `required section "## ${heading}" is missing`)
  }
  if (spec.codeSection) {
    const minimum = f.kind === 'component' ? 3 : spec.required.includes(spec.codeSection) ? 1 : 0
    const code = f.examples.filter((e) => ['vue', 'ts', 'js'].includes(e.lang))
    if (code.length < minimum) {
      report.error('examples', f.file, null, `at least ${minimum} code example(s) required in ## ${spec.headings.find(([, k]) => k === spec.codeSection)![0]} (has ${code.length})`)
    }
    for (const e of f.examples) if (!e.title) report.error('examples', f.file, e.line, 'every example needs a ### title above it')
    for (const e of f.examples) if (!['vue', 'ts', 'js', 'css', 'bash', 'sh', 'json', 'html', 'text'].includes(e.lang)) report.warn('examples', f.file, e.line, `unexpected code block language "${e.lang}"`)
  }
}

export function checkMdTokens(ctx: CoverageContext, report: Report): void {
  const t = ctx.model.content.mdTokens
  if (t.error) {
    report.error('json', t.file, null, `invalid JSON: ${t.error}`)
    return
  }
  if (!t.value) return
  const v = t.value
  if (v.schemaVersion !== 1) report.error('md-tokens', t.file, null, 'schemaVersion must be 1')
  for (const g of ['color', 'typescale', 'shape', 'elevation', 'motion', 'state']) {
    if (!v[g] || typeof v[g] !== 'object') report.error('md-tokens', t.file, null, `group "${g}" is missing`)
  }
  if (!/^[0-9a-f]{40}$/.test(String(v.source?.sha ?? ''))) report.error('md-tokens', t.file, null, 'source.sha must be a 40-character commit SHA')
  else if (ctx.lock?.repositories?.['material-web']?.sha && ctx.lock.repositories['material-web'].sha !== v.source?.sha) {
    report.error('md-tokens', t.file, null, 'source.sha differs from SOURCES.lock.json')
  }
  for (const r of Array.isArray(v.source?.files) ? v.source.files : []) checkRef(ctx, report, String(r), t.file, null)
}

export function checkAuxJson(ctx: CoverageContext, report: Report): void {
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
    if (iconsPl.value.schemaVersion !== 1 || typeof iconsPl.value.icons !== 'object' || iconsPl.value.icons === null) {
      report.error('icons-pl', iconsPl.file, null, '{ schemaVersion: 1, icons: { name: [...] } } required')
    } else for (const [name, list] of Object.entries(iconsPl.value.icons)) {
      if (known.size && !known.has(name)) report.error('icons-pl', iconsPl.file, null, `icon "${name}" is not in Material Symbols metadata`)
      if (!isStrArr(list)) report.error('icons-pl', iconsPl.file, null, `icons.${name} must be a list of strings`)
    }
  }
}
