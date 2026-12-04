#!/usr/bin/env node
// Runs the check_template tool over every demo page and example app of the upstream docs repository (.cache/m3ui-vue-docs)
// and prints the findings grouped by rule. Use it after each library update (README, "Update procedure"):
//   node scripts/check-demos.ts [--target vue|nuxt] [--json] [--all] [--update-baseline]
//
// The findings of the last review are kept in scripts/check-demos.baseline.json (per target): a run prints only what is
// new or gone since then, so an update means reading a few lines, not all of them again. --all prints every finding,
// --update-baseline accepts the current findings after review. Exit code 1 when there are new findings.
//
// The upstream demos are written by the library authors, so a finding is one of three things:
//   1. a bug in the demo itself (a real typo upstream; nothing to do here),
//   2. a false positive of check_template (a dynamic slot, a prop that api.json cannot describe): fix src/tools/check-template.ts,
//   3. a real change in the library that the data/ index does not know yet: run `npm run build-index`.
// Findings on code samples that the docs print as text (inside <pre>/string literals) are expected noise.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createContext } from '../src/create-server.ts'
import { checkTemplate } from '../src/tools/check-template.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const docs = path.join(root, '.cache', 'm3ui-vue-docs', 'src')
const args = process.argv.slice(2)
const targetArg = args.indexOf('--target')
const target = (targetArg >= 0 ? args[targetArg + 1] : 'vue') as 'vue' | 'nuxt'
const asJson = args.includes('--json')
const showAll = args.includes('--all')
const updateBaseline = args.includes('--update-baseline')
const baselineFile = path.join(root, 'scripts', 'check-demos.baseline.json')

if (!fs.existsSync(docs)) {
  console.error('check-demos: .cache/m3ui-vue-docs is missing: run "npm run fetch-sources"')
  process.exit(1)
}
if (target !== 'vue' && target !== 'nuxt') {
  console.error('check-demos: --target must be "vue" or "nuxt"')
  process.exit(1)
}

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
}

const ctx = createContext({ dataDir: path.join(root, 'data'), cacheDir: path.join(root, '.cache') })
const files = [...walk(path.join(docs, 'pages')), ...walk(path.join(docs, 'examples'))].filter(f => f.endsWith('.vue'))

interface Finding { file: string, line: number, tag: string | null, message: string }
const groups = new Map<string, Finding[]>()
let filesWithErrors = 0
for (const file of files) {
  const result = checkTemplate(fs.readFileSync(file, 'utf8'), ctx, target)
  if (result.counts.error > 0) filesWithErrors++
  for (const issue of result.issues) {
    if (issue.severity === 'info') continue
    const key = `${issue.severity}:${issue.code}`
    const list = groups.get(key) ?? []
    list.push({ file: path.relative(docs, file).split(path.sep).join('/'), line: issue.line, tag: issue.tag, message: issue.message })
    groups.set(key, list)
  }
}

// A finding without its line number: a demo that only moved is not new
const findingKey = (rule: string, f: Finding) => `${rule} | ${f.file} | ${f.tag ?? ''} | ${f.message}`
const current = [...new Set([...groups].flatMap(([rule, list]) => list.map((f) => findingKey(rule, f))))].sort()
const baseline: Record<string, string[]> = fs.existsSync(baselineFile) ? JSON.parse(fs.readFileSync(baselineFile, 'utf8')) : {}
const known = new Set(baseline[target] ?? [])
const added = current.filter((k) => !known.has(k))
const gone = [...known].filter((k) => !current.includes(k))

if (updateBaseline) {
  fs.writeFileSync(baselineFile, JSON.stringify({ ...baseline, [target]: current }, null, 1) + '\n')
  console.log(`check-demos (target ${target}): baseline updated with ${current.length} findings`)
} else if (asJson) {
  console.log(JSON.stringify({ target, files: files.length, filesWithErrors, added, gone, groups: Object.fromEntries(groups) }, null, 2))
} else {
  console.log(`check-demos (target ${target}): ${files.length} files, ${filesWithErrors} with errors, ${current.length} findings (${added.length} new, ${gone.length} gone since the baseline)`)
  if (showAll || !baseline[target]) {
    for (const [key, list] of [...groups].sort((a, b) => b[1].length - a[1].length)) {
      console.log(`\n${key}  x${list.length}`)
      for (const f of list.slice(0, 8)) console.log(`  ${f.file}:${f.line} ${f.message}`)
      if (list.length > 8) console.log(`  … ${list.length - 8} more (use --json)`)
    }
  }
  if (added.length) console.log(`\nNew since the baseline (a false positive of check_template, or a real library change):\n${added.map((k) => `  + ${k}`).join('\n')}`)
  if (gone.length) console.log(`\nGone since the baseline:\n${gone.map((k) => `  - ${k}`).join('\n')}`)
  if (baseline[target] && (added.length || gone.length)) console.log('\nAfter review: node scripts/check-demos.ts --target ' + target + ' --update-baseline')
}
if (!updateBaseline && baseline[target] && added.length) process.exitCode = 1
