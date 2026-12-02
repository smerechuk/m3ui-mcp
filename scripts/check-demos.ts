#!/usr/bin/env node
// Runs the check_template tool over every demo page and example app of the upstream docs repository (.cache/m3ui-vue-docs)
// and prints the findings grouped by rule. Use it after each library update (AUDIT_PROMPT.md step 9b):
//   node scripts/check-demos.ts [--target vue|nuxt] [--json]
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

if (asJson) {
  console.log(JSON.stringify({ target, files: files.length, filesWithErrors, groups: Object.fromEntries(groups) }, null, 2))
} else {
  console.log(`check-demos (target ${target}): ${files.length} files, ${filesWithErrors} with errors`)
  for (const [key, list] of [...groups].sort((a, b) => b[1].length - a[1].length)) {
    console.log(`\n${key}  x${list.length}`)
    for (const f of list.slice(0, 8)) console.log(`  ${f.file}:${f.line} ${f.message}`)
    if (list.length > 8) console.log(`  … ${list.length - 8} more (use --json)`)
  }
}
