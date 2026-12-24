#!/usr/bin/env node
// check-coverage.ts: coverage and correctness of content/** against P1 (dist/api.json and package sources).
//
//   node scripts/check-coverage.ts                       full report (100% coverage, all files, data/ freshness)
//   node scripts/check-coverage.ts --batch MButton       only selected names, ids or groups, comma-separated:
//                                                         MButton,useTheme,vRipple ·
//                                                         foundations, expressive, nuxt, recipes, examples · form-validation
//   --json      result as JSON        --strict   warnings count as errors           --content <dir>   alternate content dir
//   --quiet     no warning list       --no-data  skip data/ freshness check
//   --pin-new   pin only the references without a fingerprint yet; the rest stay as last checked
//   --pin-refs  accept the code cited by every line reference as checked: rewrite refs.lock.json (after reviewing the
//               "ref-drift" errors that follow a library update; see scripts/rebase-refs.ts)
//
// Exit code: 0 no errors, 1 on errors (or warnings with --strict), 2 on script failure.
// No network: https:// URLs are validated syntactically; m3ui.dev links checked against llms.txt from .cache.

import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import {
  PSEUDO_RE,
  TOOL_ROOT,
  build,
  defaultPaths,
  diffFiles,
  kebab,
  parseArgs,
  readText,
  toPosix,
  uniqSorted,
  valueKind,
} from './build-index.ts'
import { REF_IN_TEXT } from './rebase-refs.ts'
import {
  EXPECTED_IDS,
  anchorsOf,
  checkRef,
  createContext,
  readCheckedAgainst,
  readPins,
  refsLockPath,
  splitUnion,
  unionLiterals,
} from './coverage/context.ts'
import { checkAuxJson, checkFrontmatter, checkMdTokens, checkSections } from './coverage/frontmatter.ts'
import { checkCodeBlock, checkProse, checkTemplateAst } from './coverage/template-prose.ts'
import type {
  BatchSelection,
  BuiltResult,
  CheckResult,
  ContentFile,
  CoverageContext,
  CoverageEntry,
  Paths,
} from './coverage/types.ts'
import { Report } from './coverage/types.ts'

function selectFiles(ctx: CoverageContext, batch: string | null): BatchSelection | null {
  if (!batch) return null
  const names = new Set<string>()
  const groups = new Set<string>()
  const unknown: string[] = []
  for (const token of batch.split(/[,\s]+/).filter(Boolean)) {
    if (['components', 'composables', 'directives', 'foundations', 'expressive', 'nuxt', 'recipes', 'examples', 'material-web'].includes(token)) groups.add(token)
    else names.add(token)
  }
  for (const n of names) {
    const known = ctx.components.has(n)
      || ctx.values.has(n)
      || Object.values(EXPECTED_IDS).some((l) => l.includes(n))
      || ctx.registry.has(n)
      || ctx.model.content.files.some((f) => f.stem === n)
    if (!known) unknown.push(n)
  }
  return { names, groups, unknown }
}

function inSelection(sel: BatchSelection | null, f: ContentFile): boolean {
  if (!sel) return true
  if (sel.groups.has(f.dir)) return true
  if (sel.names.has(f.stem)) return true
  if (f.kind === 'composable' && Array.isArray(f.frontmatter?.covers) && f.frontmatter.covers.some((n) => typeof n === 'string' && sel.names.has(n))) return true
  return false
}

export function checkCoverage(ctx: CoverageContext, report: Report, sel: BatchSelection | null): Record<string, CoverageEntry> {
  const { content } = ctx.model
  const files = content.files
  const has = (dir: string, stem: string) => files.some((f) => f.dir === dir && f.stem === stem)
  const want = (dir: string, name: string) => !sel || sel.groups.has(dir) || sel.names.has(name)
  const coverage: Record<string, CoverageEntry> = {}
  const tally = (key: string, total: number, done: number) => {
    coverage[key] = { total, done, missing: total - done }
  }

  const comps = ctx.api.components.filter((c) => want('components', c.name))
  let done = 0
  for (const c of comps) {
    if (has('components', c.name)) done++
    else report.error('coverage', `content/components/${c.name}.md`, null, `missing card for component ${c.name}`)
  }
  tally('components', comps.length, done)

  const covered = new Map<string, string[]>()
  for (const f of files.filter((x) => x.kind === 'composable' && x.frontmatter)) {
    const covers = Array.isArray(f.frontmatter?.covers) ? f.frontmatter.covers.filter((n): n is string => typeof n === 'string') : []
    for (const n of [f.stem, ...covers]) {
      if (!covered.has(n)) covered.set(n, [])
      covered.get(n)!.push(f.file)
    }
  }
  const vals = ctx.api.values.filter((v) => valueKind(v) !== 'directive' && want('composables', v.name))
  done = 0
  for (const v of vals) {
    const by = covered.get(v.name) ?? []
    if (by.length === 1) done++
    else if (!by.length) report.error('coverage', `content/composables/${v.name}.md`, null, `missing card for ${valueKind(v)} ${v.name} (own file or "covers" of another card)`)
    else report.error('coverage', by[0]!, null, `${v.name} is covered by more than one card: ${by.join(', ')}`)
  }
  tally('values', vals.length, done)

  const dirs = ctx.api.values.filter((v) => valueKind(v) === 'directive' && want('directives', v.name))
  done = 0
  for (const v of dirs) {
    if (has('directives', v.name)) done++
    else report.error('coverage', `content/directives/${v.name}.md`, null, `missing card for directive ${v.name}`)
  }
  tally('directives', dirs.length, done)

  if (!sel) {
    const allText = files.map((f) => f.body).join('\n')
    let typesDone = 0
    for (const t of ctx.model.types) {
      if (t.usedBy.length || new RegExp(`\\b${t.name}\\b`).test(allText)) typesDone++
      else report.warn('coverage', null, null, `type ${t.name} is not used by any API member nor mentioned in content`)
    }
    tally('types', ctx.model.types.length, typesDone)

    let entriesDone = 0
    for (const entry of ctx.api.entries) {
      const members: Array<[string, string]> = [
        ...ctx.api.components.filter((c) => c.import === entry).map((c): [string, string] => ['components', c.name]),
        ...ctx.api.values.filter((v) => v.import === entry).map((v): [string, string] => [valueKind(v) === 'directive' ? 'directives' : 'composables', v.name]),
      ]
      const missing = members.filter(([dir, n]) => (dir === 'composables' ? (covered.get(n) ?? []).length !== 1 : !has(dir, n)))
      if (!missing.length) entriesDone++
    }
    tally('entries', ctx.api.entries.length, entriesDone)
  }

  for (const [dir, ids] of Object.entries(EXPECTED_IDS)) {
    const list = ids.filter((id) => want(dir, id))
    done = 0
    for (const id of list) {
      if (has(dir, id)) done++
      else report.error('coverage', `content/${dir}/${id}.md`, null, `missing ${dir} file "${id}"`)
    }
    tally(dir, list.length, done)
  }

  const exampleIds = [...ctx.registry.keys()].filter((id) => want('examples', id))
  done = 0
  for (const id of exampleIds) {
    if (has('examples', id)) done++
    else report.error('coverage', `content/examples/${id}.md`, null, `missing summary of example app "${id}"`)
  }
  tally('examples', exampleIds.length, done)

  if (!sel || sel.groups.has('material-web')) {
    const specFiles = files.filter((f) => f.kind === 'spec')
    tally('specs', specFiles.length, specFiles.filter((f) => f.frontmatter && !f.fmError).length)
    if (!specFiles.length) report.error('coverage', 'content/material-web', null, 'no Material Web specification files (kind: spec)')
  }
  if (!sel) {
    if (!content.gaps) report.error('coverage', 'content/gaps.md', null, 'missing gaps.md')
    if (!content.synonyms.value && !content.synonyms.error) report.error('coverage', 'content/synonyms.json', null, 'missing synonyms.json')
  }
  return coverage
}

/** A letter outside A–Z: accented Latin, Cyrillic, Arabic, CJK… (symbols such as → or emoji are not letters). */
const NON_ASCII_LETTER = /(?![A-Za-z])\p{L}/u

/** Cards whose examples show another language on purpose (locale presets, plural rules, right-to-left, accent folding). */
const LOCALE_DEMOS = new Set(['recipes/app-locale.md', 'composables/useLocale.md', 'composables/defaultLocale.md', 'composables/createM3UI.md', 'composables/floorDecorName.md', 'foundations/i18n.md'])

/**
 * The cards are written in English, examples included. Headings and `//` comments with letters outside A–Z are errors,
 * and so is such a letter anywhere in a code block, except UI strings in the locale demos listed in LOCALE_DEMOS.
 */
export function checkLanguage(report: { error(code: string, file: string | null, line: number | null, message: string): void }, file: string, body: string, bodyLine: number, drafted = false): void {
  const posix = file.replace(/\\/g, '/')
  const localeDemo = [...LOCALE_DEMOS].some((d) => posix.endsWith(d))
  let code = false
  body.split('\n').forEach((l, i) => {
    if (/^\s*(```|~~~)/.test(l)) code = !code
    else if (code) {
      const comment = /(?:^|\s)\/\/(.*)$/.exec(l.replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`/g, '""'))?.[1]
      if (comment && !drafted && NON_ASCII_LETTER.test(comment)) report.error('language', file, bodyLine + i, `non-English code comment (write comments in English): ${l.trim().slice(0, 80)}`)
      else if (!localeDemo && !drafted && NON_ASCII_LETTER.test(l)) report.error('language', file, bodyLine + i, `non-English text in an example (UI strings are English too, except locale demos): ${l.trim().slice(0, 80)}`)
    } else if (/^#{1,6} /.test(l) && NON_ASCII_LETTER.test(l)) report.error('language', file, bodyLine + i, `non-English heading: ${l.trim().slice(0, 80)}`)
  })
}

/** .ts files under dir (relative, POSIX). */
function codeFiles(dir: string, base = dir): string[] {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const abs = path.join(dir, e.name)
    return e.isDirectory() ? codeFiles(abs, base) : e.name.endsWith('.ts') ? [path.relative(base, abs).split(path.sep).join('/')] : []
  })
}

export function runCheck(paths: Paths, { batch = null, checkData = true, pinRefs = false, pinNew = false }: { batch?: string | null; checkData?: boolean; pinRefs?: boolean; pinNew?: boolean } = {}): CheckResult {
  const built = build(paths) as BuiltResult
  const ctx = createContext(paths, built)
  if (pinRefs && batch) throw new Error('--pin-refs needs a full run (no --batch)')
  // Accepting the current code: no drift errors in this run, the fingerprints are written at the end
  if (pinRefs && !pinNew) ctx.refPins = null
  const report = new Report()
  const sel = selectFiles(ctx, batch)
  if (sel?.unknown.length) for (const n of sel.unknown) report.error('batch', null, null, `"${n}" is not a batch id, group or known name`)

  const coverage = checkCoverage(ctx, report, sel)
  const ids = new Map<string, string>()
  for (const f of ctx.model.content.files) {
    if (f.kind === 'guideline' && typeof f.frontmatter?.id === 'string') {
      if (ids.has(f.frontmatter.id)) report.error('frontmatter', f.file, 2, `id "${f.frontmatter.id}" is also used by ${ids.get(f.frontmatter.id)}`)
      else ids.set(f.frontmatter.id, f.file)
    }
    if (!inSelection(sel, f)) continue
    if (f.fmError) {
      report.error('frontmatter', f.file, 1, f.fmError)
      continue
    }
    checkFrontmatter(ctx, report, f)
    checkSections(ctx, report, f)
    for (const r of f.textRefs) checkRef(ctx, report, r.ref, f.file, r.line)
    // Plain m3ui.dev links in the body (Demo sections, prose) must point at a known page too.
    String(f.body).split('\n').forEach((text, i) => {
      for (const m of text.matchAll(/https:\/\/m3ui\.dev[^\s)`"'<>,;]*/g)) checkRef(ctx, report, m[0].replace(/\.$/, ''), f.file, f.bodyLine + i)
    })
    const stripLines = (s: string) => String(s).replace(/:\d+(?:-\d+)?(?:,\d+(?:-\d+)?)*$/, '')
    const listed = new Set((Array.isArray(f.frontmatter?.sources) ? f.frontmatter.sources : []).map((s) => stripLines(String(s))))
    for (const r of f.textRefs) {
      if (!listed.has(stripLines(r.ref))) report.warn('sources', f.file, r.line, `"${r.ref}" is cited in the text but its file is not in frontmatter sources`)
    }
    checkLanguage(report, f.file, String(f.body), f.bodyLine, (f.frontmatter as any)?.verified?.by === 'draft-cards')
    const own = f.kind === 'component' ? (ctx.components.get(f.stem) ?? null) : null
    // A drafted card quotes the library's own description
    if ((f.frontmatter as any)?.verified?.by !== 'draft-cards') checkProse(ctx, report, f.file, f.body, f.bodyLine, own)
    const localUses = new Set<string>()
    for (const block of f.allCode) {
      if (block.lang === 'ts' || block.lang === 'js') {
        for (const lm of block.code.matchAll(/(?:export\s+)?(?:function|const|let)\s+(use[A-Z]\w*)\b/g)) localUses.add(lm[1]!)
      }
    }
    // Blocks marked pseudo (`// pseudo …`, `<!-- pseudo … -->`) are skipped here as in check-examples: code that
    // needs a package outside this knowledge base (the Electron recipe's @m3ui-vue/electron) cannot be checked
    for (const block of f.allCode) if (!PSEUDO_RE.test(block.code)) checkCodeBlock(ctx, report, block, f.file, localUses)
  }
  if (!sel || sel.groups.has('material-web')) checkMdTokens(ctx, report)
  if (!sel) {
    checkAuxJson(ctx, report)
    const doc = ctx.model.content.gaps
    if (doc) {
      for (const r of [...doc.text.matchAll(/\((?:inferred from )?source:\s*([^)]*)\)/g)].flatMap((m) => m[1]!.split(';').map((x) => x.trim()).filter(Boolean))) {
        checkRef(ctx, report, r, doc.file, null)
      }
    }
    // Rules written from the library source live in the server code too (check_template's DYNAMIC_SLOTS and hazards,
    // get_setup texts): their references get the same checks and fingerprints as the cards'.
    const srcRoot = path.join(path.dirname(paths.lock), 'src')
    for (const rel of codeFiles(srcRoot)) {
      const text = fs.readFileSync(path.join(srcRoot, rel), 'utf8')
      const lines = text.split('\n')
      lines.forEach((l, i) => {
        for (const m of l.matchAll(REF_IN_TEXT)) checkRef(ctx, report, m[0], `src/${rel}`, i + 1)
      })
    }
    for (const w of built.warnings) report.warn('build', null, null, w)
    if (checkData) {
      const stale = diffFiles(paths.out, built.files)
      if (stale.length) report.error('data-stale', 'data/', null, `data/ differs from a fresh build (${stale.join(', ')}): run npm run build-index`)
    }
  }
  if (pinRefs) {
    // --pin-new keeps the fingerprints already there (their claims were not read again) and adds the references without one
    const old = pinNew ? readPins(refsLockPath(paths)) ?? {} : {}
    const pins = Object.fromEntries([...ctx.seenPins].map(([k, v]): [string, string] => [k, old[k] ?? v]).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
    const doc = { $comment: 'Fingerprints of the code each line reference cites, from the last review of its claim (with the library version in checkedAgainst, or a later one). Written by check-coverage --pin-refs; rebase-refs moves the keys.', checkedAgainst: pinNew ? readCheckedAgainst(refsLockPath(paths)) : ctx.model.p1.pkgJson.version, pins }
    fs.writeFileSync(refsLockPath(paths), JSON.stringify(doc, null, 1) + '\n')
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

function formatHuman(result: CheckResult, { quiet = false } = {}): string {
  const out: string[] = []
  out.push(`check-coverage (${result.mode}${result.batch ? `: ${result.batch}` : ''})`)
  for (const [k, v] of Object.entries(result.coverage)) {
    out.push(`  ${k.padEnd(12)} ${String(v.done).padStart(4)}/${String(v.total).padEnd(4)}${v.missing ? `  missing ${v.missing}` : ''}`)
  }
  const shown = quiet ? result.issues.filter((i) => i.severity === 'error') : result.issues
  let lastFile: string | null | undefined = undefined
  for (const i of shown) {
    if (i.file !== lastFile) {
      out.push('')
      out.push(i.file ?? '(general)')
      lastFile = i.file
    }
    out.push(`  ${i.severity === 'error' ? 'error  ' : 'warning'} ${i.line ? `${String(i.line).padStart(4)}: ` : '      '}[${i.code}] ${i.message}`)
  }
  out.push('')
  out.push(`${result.errors} errors, ${result.warnings} warnings`)
  return out.join('\n')
}

function main(): number {
  const args = parseArgs(process.argv.slice(2), { batch: 'string', json: 'boolean', strict: 'boolean', quiet: 'boolean', content: 'string', 'no-data': 'boolean', 'pin-refs': 'boolean', 'pin-new': 'boolean', help: 'boolean' })
  if (args.help) {
    console.log(readText(new URL(import.meta.url).pathname).split('\n').slice(1, 12).map((l: string) => l.replace(/^\/\/ ?/, '')).join('\n'))
    return 0
  }
  const paths = defaultPaths({ content: args.content && path.resolve(args.content) }) as Paths
  const result = runCheck(paths, { batch: args.batch ?? null, checkData: !args['no-data'] && !args.content, pinRefs: !!(args['pin-refs'] || args['pin-new']), pinNew: !!args['pin-new'] })
  if (args['pin-refs']) console.log(`check-coverage: refs.lock.json rewritten with the current code of every line reference`)
  if (args.strict && result.warnings) result.ok = false
  if (args.json) process.stdout.write(JSON.stringify(result, null, 1) + '\n')
  else console.log(formatHuman(result, { quiet: !!args.quiet }))
  return result.ok ? 0 : 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    process.exitCode = main()
  } catch (e) {
    console.error(`check-coverage: ${(e as Error).stack ?? (e as Error).message}`)
    process.exitCode = 2
  }
}

export {
  EXPECTED_IDS,
  PSEUDO_RE,
  TOOL_ROOT,
  anchorsOf,
  checkCodeBlock,
  checkFrontmatter,
  checkProse,
  checkRef,
  checkSections,
  checkTemplateAst,
  createContext,
  kebab,
  splitUnion,
  toPosix,
  unionLiterals,
  uniqSorted,
}
