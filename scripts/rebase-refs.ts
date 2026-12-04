#!/usr/bin/env node
// rebase-refs.ts: after a library or source update, moves every line reference in the cards (`pkg:src/x.vue:74-82`,
// `lib@63e26b0:CHANGELOG.md:1198`, …) to the same code in the new version, and lists the references whose cited lines
// really changed: only those claims need a human look.
//
// Usage:
//   node scripts/rebase-refs.ts [--from <git-rev>] [--dry-run] [--report <file>]
//
//   --from     git revision whose SOURCES.lock.json describes the versions the cards were written against (default HEAD:
//              run it after `fetch-sources --update` and `npm install`, before committing the new lock)
//   --dry-run  only report, do not rewrite files
//   --report   where to write the review list (default .cache/rebase-refs.md)
//   --root     directory with content/, src/ and scripts/ to rewrite (default: this repository; for trying it on an old export)
//
// Old file contents come from `npm pack <package>@<old version>` (pkg:, nuxt:) and from `git fetch <old sha>` in the
// .cache clones (lib@, nuxtrepo@, docs@, material-web@). Line numbers are moved with `git diff --no-index -U0`.
// Scanned: content/ (cards, recipes, guidelines, gaps), src/ and scripts/ (rules written from the library source).

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { defaultPaths, TOOL_ROOT, toPosix } from './build-index.ts'
import type { Paths } from './build-index.ts'

// ─── Line mapping (pure) ─────────────────────────────────────────────────────────────────────────

export interface Hunk { oldStart: number; oldCount: number; newStart: number; newCount: number }

/** Hunks of `git diff -U0` output. */
export function parseHunks(diff: string): Hunk[] {
  const out: Hunk[] = []
  for (const m of diff.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)) {
    out.push({ oldStart: Number(m[1]), oldCount: m[2] == null ? 1 : Number(m[2]), newStart: Number(m[3]), newCount: m[4] == null ? 1 : Number(m[4]) })
  }
  return out
}

/** New number of old line `line`; `changed` when the line itself was edited or removed. */
export function mapLine(hunks: Hunk[], line: number): { line: number; changed: boolean } {
  let offset = 0
  for (const h of hunks) {
    if (h.oldCount === 0) {
      // Pure insertion after old line oldStart
      if (line <= h.oldStart) return { line: line + offset, changed: false }
    } else {
      if (line < h.oldStart) return { line: line + offset, changed: false }
      if (line < h.oldStart + h.oldCount) {
        const inside = h.newCount === 0 ? 0 : Math.min(line - h.oldStart, h.newCount - 1)
        return { line: Math.max(1, h.newStart + inside), changed: true }
      }
    }
    offset += h.newCount - h.oldCount
  }
  return { line: line + offset, changed: false }
}

/** Moves a range; `changed` when a cited line was edited or code was inserted inside the range. */
export function mapRange(hunks: Hunk[], from: number, to: number, oldLength: number, newLength: number): { from: number; to: number; changed: boolean } {
  // A whole-file citation (1-N) stays whole-file; it is the file list of a card, not a claim about some lines, so it is
  // not put on the review list (the narrower references in the text are)
  if (from === 1 && to === oldLength) return { from: 1, to: newLength, changed: false }
  const a = mapLine(hunks, from)
  const b = mapLine(hunks, to)
  const touched = hunks.some((h) => h.oldCount === 0 ? h.oldStart >= from && h.oldStart < to : h.oldStart <= to && h.oldStart + h.oldCount - 1 >= from)
  return { from: a.line, to: Math.max(a.line, b.line), changed: a.changed || b.changed || touched }
}

// ─── References in text ──────────────────────────────────────────────────────────────────────────

const PREFIX = '(pkg|nuxt|lib@[0-9a-f]{7}|nuxtrepo@[0-9a-f]{7}|docs@[0-9a-f]{7}|material-web@[0-9a-f]{7})'
export const REF_IN_TEXT = new RegExp(`(?<![\\w@/-])${PREFIX}:([\\w./*\\[\\]+-]+?)(?::(\\d+(?:-\\d+)?(?:,\\d+(?:-\\d+)?)*))?(?=$|[\\s;,)\`"'\\]]|\\.(?:$|\\s))`, 'gm')

export interface RefUse { prefix: string; file: string; lines: string | null }
export type Resolution =
  | { status: 'same' }
  | { status: 'moved' | 'changed'; text: string }
  | { status: 'removed' | 'unknown'; text?: undefined }

export interface Finding { file: string; line: number; old: string; now: string | null; status: 'changed' | 'removed' | 'unknown'; context: string }

/** Rewrites the references of one file; `resolve` gives the new form of a reference (or why it has none). */
export function rewriteText(text: string, file: string, resolve: (use: RefUse) => Resolution): { text: string; findings: Finding[]; moved: number; renames: Map<string, string> } {
  const findings: Finding[] = []
  let moved = 0
  const renames = new Map<string, string>()
  const lineStarts = [0]
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') lineStarts.push(i + 1)
  const lineOf = (index: number) => {
    let lo = 0, hi = lineStarts.length - 1
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (lineStarts[mid]! <= index) lo = mid; else hi = mid - 1 }
    return lo + 1
  }
  const out = text.replace(REF_IN_TEXT, (whole: string, prefix: string, refFile: string, lines: string | undefined, index: number) => {
    const r = resolve({ prefix, file: refFile, lines: lines ?? null })
    if (r.status === 'same') return whole
    const line = lineOf(index)
    const context = text.slice(lineStarts[line - 1], lineStarts[line] ?? text.length).trim().slice(0, 220)
    if (r.status === 'moved' || r.status === 'changed') {
      if (r.text !== whole) {
        moved++
        renames.set(whole, r.text)
      }
      if (r.status === 'changed') findings.push({ file, line, old: whole, now: r.text, status: 'changed', context })
      return r.text
    }
    findings.push({ file, line, old: whole, now: null, status: r.status, context })
    return whole
  })
  return { text: out, findings, moved, renames }
}

// ─── Old and new file contents ───────────────────────────────────────────────────────────────────

interface Side { read(file: string): string | null }
interface Source { id: string; old: Side; now: Side; newPrefix: string; changedFiles(): string[] }

function git(cwd: string, ...args: string[]): string {
  return execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] })
}

function readOrNull(abs: string): string | null {
  try { return fs.statSync(abs).isFile() ? fs.readFileSync(abs, 'utf8') : null } catch { return null }
}

function dirSide(dir: string): Side {
  return { read: (file) => readOrNull(path.join(dir, ...file.split('/'))) }
}

function listFiles(dir: string, base = dir): string[] {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const abs = path.join(dir, e.name)
    return e.isDirectory() ? listFiles(abs, base) : [toPosix(path.relative(base, abs))]
  })
}

/** The old version of an npm package, unpacked under .cache/prev (kept between runs). */
function packedPackage(name: string, version: string, cache: string): string {
  const dir = path.join(cache, 'prev', `${name.replace(/[@/]/g, '_')}-${version}`)
  const pkg = path.join(dir, 'package')
  if (fs.existsSync(path.join(pkg, 'package.json'))) return pkg
  fs.mkdirSync(dir, { recursive: true })
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
  const tgz = execFileSync(npm, ['pack', `${name}@${version}`, '--pack-destination', dir, '--silent'], { encoding: 'utf8', shell: process.platform === 'win32' }).trim().split(/\r?\n/).pop()!
  execFileSync('tar', ['-xzf', path.basename(tgz)], { cwd: dir })
  return pkg
}

/** A file of an old commit in a shallow .cache clone (the commit is fetched once). */
function commitSide(repoDir: string, sha: string): Side {
  let ready = false
  return {
    read(file) {
      if (!ready) {
        try { git(repoDir, 'cat-file', '-e', `${sha}^{commit}`) } catch { git(repoDir, 'fetch', '--quiet', '--depth', '1', 'origin', sha) }
        ready = true
      }
      try { return git(repoDir, 'show', `${sha}:${file}`) } catch { return null }
    },
  }
}

const REPO_PREFIX: Record<string, string> = { 'm3ui-vue': 'lib', 'm3ui-vue-nuxt': 'nuxtrepo', 'm3ui-vue-docs': 'docs', 'material-web': 'material-web' }

/** The parts of SOURCES.lock.json this script reads (an older lock may lack either). */
interface SourcesLock {
  packages?: Record<string, { version?: string }>
  repositories?: Record<string, { sha?: string }>
}

function sources(oldLock: SourcesLock | null, newLock: SourcesLock | null, paths: Paths): Source[] {
  const out: Source[] = []
  const pkgs: Array<[string, string, string]> = [['pkg', '@m3ui-vue/m3ui-vue', paths.pkg], ['nuxt', '@m3ui-vue/nuxt', paths.nuxt]]
  for (const [prefix, name, dir] of pkgs) {
    const before = oldLock?.packages?.[name]?.version
    const after = newLock?.packages?.[name]?.version
    if (!before || !after || before === after) continue
    let oldDir: string | null = null
    const oldPkg = () => (oldDir ??= packedPackage(name, before, paths.cache))
    out.push({
      id: prefix,
      old: { read: (f) => readOrNull(path.join(oldPkg(), ...f.split('/'))) },
      now: dirSide(dir),
      newPrefix: prefix,
      changedFiles: () => {
        const a = new Set(listFiles(path.join(oldPkg(), 'src')).map((f) => `src/${f}`))
        const b = listFiles(path.join(dir, 'src')).map((f) => `src/${f}`)
        return [...new Set([...a, ...b])].filter((f) => readOrNull(path.join(oldPkg(), ...f.split('/'))) !== readOrNull(path.join(dir, ...f.split('/'))))
      },
    })
  }
  for (const [id, prefix] of Object.entries(REPO_PREFIX)) {
    const before = oldLock?.repositories?.[id]?.sha
    const after = newLock?.repositories?.[id]?.sha
    if (!before || !after || before === after) continue
    const repoDir = path.join(paths.cache, id)
    if (!fs.existsSync(path.join(repoDir, '.git'))) {
      console.warn(`  ${id}: no clone in .cache (run fetch-sources); its references are left as they are`)
      continue
    }
    out.push({ id: `${prefix}@${before.slice(0, 7)}`, old: commitSide(repoDir, before), now: dirSide(repoDir), newPrefix: `${prefix}@${after.slice(0, 7)}`, changedFiles: () => [] })
  }
  return out
}

// ─── Resolving one reference ─────────────────────────────────────────────────────────────────────

function diffHunks(oldText: string, newText: string, tmp: string): Hunk[] {
  if (oldText === newText) return []
  const a = path.join(tmp, 'a'), b = path.join(tmp, 'b')
  fs.writeFileSync(a, oldText)
  fs.writeFileSync(b, newText)
  try {
    git(tmp, '-c', 'core.autocrlf=false', 'diff', '--no-index', '--no-color', '-U0', a, b)
    return []
  } catch (e) {
    // git diff --no-index exits with 1 when the files differ
    const failed = e as { status?: number, stdout?: unknown }
    if (failed.status === 1) return parseHunks(String(failed.stdout))
    throw e
  }
}

const lineCount = (s: string) => (s.endsWith('\n') ? s.slice(0, -1) : s).split('\n').length

export function makeResolver(list: Source[], tmp: string): (use: RefUse) => Resolution {
  const bySource = new Map(list.map((s) => [s.id, s]))
  const cache = new Map<string, { hunks: Hunk[]; oldLength: number; newLength: number } | null>()
  return (use) => {
    const src = bySource.get(use.prefix)
    if (!src) return { status: 'same' }
    const key = `${src.id}|${use.file}`
    if (!cache.has(key)) {
      if (use.file.includes('*')) cache.set(key, { hunks: [], oldLength: 0, newLength: 0 })
      else {
        const before = src.old.read(use.file)
        const after = src.now.read(use.file)
        cache.set(key, after == null ? null : before == null ? { hunks: [], oldLength: -1, newLength: lineCount(after) } : { hunks: diffHunks(before, after, tmp), oldLength: lineCount(before), newLength: lineCount(after) })
      }
    }
    const d = cache.get(key)
    if (d === null || d === undefined) return { status: 'removed' }
    const head = `${src.newPrefix}:${use.file}`
    if (!use.lines) return { status: 'moved', text: head }
    // The old file is unknown (the reference did not match the old version): keep the numbers, ask for a look
    if (d.oldLength < 0) return { status: 'unknown' }
    let changed = false
    const ranges = use.lines.split(',').map((r) => {
      const [x, y] = r.split('-').map(Number) as [number, number | undefined]
      const m = mapRange(d.hunks, x, y ?? x, d.oldLength, d.newLength)
      changed ||= m.changed
      return y == null || m.from === m.to ? String(m.from) : `${m.from}-${m.to}`
    })
    return { status: changed ? 'changed' : 'moved', text: `${head}:${ranges.join(',')}` }
  }
}

/** Moves fingerprints to the renamed references (sorted, like check-coverage --pin-refs writes them). */
export function carryPins(pins: Record<string, string>, renames: Map<string, string>): Record<string, string> {
  const out = new Map(Object.entries(pins))
  for (const [from, to] of renames) {
    const print = pins[from]
    if (print === undefined) continue
    out.delete(from)
    if (!out.has(to)) out.set(to, print)
  }
  return Object.fromEntries([...out].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
}

// ─── CLI ─────────────────────────────────────────────────────────────────────────────────────────

const SCAN = ['content', 'src', 'scripts']
const SCAN_EXT = /\.(md|json|ts)$/

function scanFiles(root: string): string[] {
  return SCAN.flatMap((d) => listFiles(path.join(root, d)).map((f) => `${d}/${f}`))
    .filter((f) => SCAN_EXT.test(f) && f !== 'scripts/rebase-refs.ts' && !f.startsWith('content/icons'))
}

function report(findings: Finding[], uncited: Array<{ source: string; file: string }>, summary: string): string {
  const lines = ['# References to review after the update', '', summary, '']
  const group = (status: Finding['status'], title: string, note: string) => {
    const items = findings.filter((f) => f.status === status)
    if (!items.length) return
    lines.push(`## ${title} (${items.length})`, '', note, '')
    for (const f of items) lines.push(`- ${f.file}:${f.line} \`${f.old}\`${f.now ? ` → \`${f.now}\`` : ''}`, `  > ${f.context}`)
    lines.push('')
  }
  group('changed', 'Cited code changed', 'The reference was moved, but the cited lines were edited: check that the claim is still true.')
  group('removed', 'File gone', 'The cited file does not exist in the new version (removed or renamed).')
  group('unknown', 'Not in the old version', 'The file was not found in the old version, so the lines could not be moved: check them by hand.')
  if (uncited.length) {
    lines.push(`## Changed files no card cites (${uncited.length})`, '', 'Read their diff: a new behaviour here is not described anywhere yet.', '')
    for (const u of uncited) lines.push(`- ${u.source}:${u.file}`)
  }
  return lines.join('\n') + '\n'
}

function main(): number {
  const args = process.argv.slice(2)
  const opt = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined }
  const from = opt('--from') ?? 'HEAD'
  const dry = args.includes('--dry-run')
  const paths = defaultPaths()
  const reportFile = path.resolve(opt('--report') ?? path.join(paths.cache, 'rebase-refs.md'))
  const root = path.resolve(opt('--root') ?? TOOL_ROOT)
  const newLock = JSON.parse(fs.readFileSync(paths.lock, 'utf8'))
  const oldLock = JSON.parse(git(TOOL_ROOT, 'show', `${from}:SOURCES.lock.json`))
  const list = sources(oldLock, newLock, paths)
  if (!list.length) {
    console.log(`rebase-refs: SOURCES.lock.json at ${from} names the same versions as now; nothing to move.`)
    return 0
  }
  console.log(`rebase-refs: ${list.map((s) => `${s.id} → ${s.newPrefix}`).join(', ')}`)
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rebase-refs-'))
  const resolve = makeResolver(list, tmp)
  const findings: Finding[] = []
  const cited = new Set<string>()
  let moved = 0, files = 0
  const renames = new Map<string, string>()
  for (const rel of scanFiles(root)) {
    const abs = path.join(root, ...rel.split('/'))
    const text = fs.readFileSync(abs, 'utf8')
    const r = rewriteText(text, rel, (use) => { cited.add(`${use.prefix}:${use.file}`); return resolve(use) })
    findings.push(...r.findings)
    moved += r.moved
    for (const [a, b] of r.renames) renames.set(a, b)
    if (r.text !== text) {
      files++
      if (!dry) fs.writeFileSync(abs, r.text)
    }
  }
  fs.rmSync(tmp, { recursive: true, force: true })
  // refs.lock.json: the fingerprint of the old reference goes to its new form. For moved code it still matches; for
  // changed code it does not, so check-coverage reports "ref-drift" until the claim is reviewed and pinned again.
  const pinsFile = path.join(root, 'refs.lock.json')
  if (fs.existsSync(pinsFile) && !dry) {
    const doc = JSON.parse(fs.readFileSync(pinsFile, 'utf8'))
    fs.writeFileSync(pinsFile, JSON.stringify({ ...doc, pins: carryPins(doc.pins ?? {}, renames) }, null, 1) + '\n')
  }
  const uncited = list.flatMap((s) => s.changedFiles().filter((f) => !cited.has(`${s.id}:${f}`)).map((file) => ({ source: s.id, file })))
  const summary = `${moved} references rewritten in ${files} files${dry ? ' (dry run: nothing written)' : ''}; ${findings.filter((f) => f.status === 'changed').length} cite changed code, ${findings.filter((f) => f.status !== 'changed').length} could not be moved; ${uncited.length} changed files are cited nowhere.`
  fs.mkdirSync(path.dirname(reportFile), { recursive: true })
  fs.writeFileSync(reportFile, report(findings, uncited, summary))
  console.log(`rebase-refs: ${summary}`)
  console.log(`rebase-refs: review list in ${toPosix(path.relative(TOOL_ROOT, reportFile))}`)
  return 0
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exit(main())
