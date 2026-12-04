#!/usr/bin/env node
// grade-tasks.ts: grades a stage-6 run. Each task's answer is <runDir>/<id>.vue (one SFC); an optional
// <runDir>/<id>.log.jsonl lists the MCP calls the agent made (scripts/mcp-call.ts with M3UI_MCP_LOG).
//
// A task passes when: the file exists, @vue/compiler-sfc parses it, check_template reports no errors, vue-tsc
// (with the library's real types; Nuxt files with auto-import declarations) reports no errors, and every `expect`
// group of tasks/tasks.json has at least one of its components in the template.
//
// Usage: node scripts/grade-tasks.ts <runDir> [--json]   writes <runDir>/report.md and report.json
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { parse as parseSfc } from '@vue/compiler-sfc'
import { TOOL_ROOT } from './build-index.ts'
import { typecheckExamples } from './check-examples.ts'
import { Store } from '../src/data.ts'
import { SearchEngine } from '../src/search.ts'
import { checkTemplate } from '../src/tools/check-template.ts'

export interface Task { id: string; framework: 'vue' | 'nuxt'; device: string; prompt: string; expect: string[][] }
export interface Problem { kind: 'missing' | 'sfc' | 'check_template' | 'vue-tsc' | 'expect'; line: number | null; message: string }
export interface Grade { id: string; framework: string; pass: boolean; problems: Problem[]; warnings: number; components: string[]; calls: number | null }

export function loadTasks(file = path.join(TOOL_ROOT, 'tasks', 'tasks.json')): { threshold: number; tasks: Task[] } {
  return JSON.parse(fs.readFileSync(file, 'utf8')) as { threshold: number; tasks: Task[] }
}

export function gradeRun(runDir: string, tasks: Task[]): Grade[] {
  const store = new Store()
  const ctx = { store, engine: new SearchEngine(store) }
  const grades: Grade[] = []
  const blocks: { file: string; lang: string; nuxt: boolean; code: string; line: number; codeLine: number; info: string }[] = []
  for (const t of tasks) {
    const file = path.join(runDir, `${t.id}.vue`)
    const log = path.join(runDir, `${t.id}.log.jsonl`)
    const calls = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).length : null
    const grade: Grade = { id: t.id, framework: t.framework, pass: false, problems: [], warnings: 0, components: [], calls }
    grades.push(grade)
    if (!fs.existsSync(file)) {
      grade.problems.push({ kind: 'missing', line: null, message: `no ${t.id}.vue` })
      continue
    }
    const code = fs.readFileSync(file, 'utf8')
    for (const e of parseSfc(code, { filename: `${t.id}.vue` }).errors) {
      const line = (e as { loc?: { start?: { line?: number } } }).loc?.start?.line ?? null
      grade.problems.push({ kind: 'sfc', line, message: String(e.message).split('\n')[0]! })
    }
    const res = checkTemplate(code, ctx, t.framework)
    grade.components = res.components
    for (const i of res.issues) {
      if (i.severity === 'error') grade.problems.push({ kind: 'check_template', line: i.line, message: `[${i.code}] ${i.message}` })
      else if (i.severity === 'warning') grade.warnings++
    }
    for (const group of t.expect) {
      // A component (capitalised) must be in the template; a composable (useM3Toast) must be called in the code
      const used = (c: string) => /^[A-Z]/.test(c) ? res.components.includes(c) : new RegExp(`\\b${c}\\s*\\(`).test(code)
      if (!group.some(used)) grade.problems.push({ kind: 'expect', line: null, message: `none of ${group.join(', ')} used` })
    }
    blocks.push({ file: t.id, lang: 'vue', nuxt: t.framework === 'nuxt', code, line: 1, codeLine: 1, info: '' })
  }
  if (blocks.length) {
    const tc = typecheckExamples(blocks, { tmpDir: path.join(TOOL_ROOT, '.cache', 'm3ui-examples-tasks') })
    for (const d of tc.diagnostics as { file: string; line: number; code: string; message: string }[]) {
      const problem: Problem = { kind: 'vue-tsc', line: d.line, message: `${d.code}: ${String(d.message).split('\n')[0]}` }
      const own = grades.find((g) => g.id === d.file)
      // A diagnostic outside the task files (the checker itself failed) fails every checked task: never a silent pass
      if (own) own.problems.push(problem)
      else for (const g of grades) if (g.problems.every((p) => p.kind !== 'missing')) g.problems.push(problem)
    }
  }
  for (const g of grades) g.pass = g.problems.length === 0
  return grades
}

export function reportMarkdown(grades: Grade[], threshold: number): string {
  const passed = grades.filter((g) => g.pass).length
  const lines = [`# Etap 6: wynik ${passed}/${grades.length} (próg ${threshold}) — ${passed >= threshold ? 'zaliczone' : 'niezaliczone'}`, '', '| Zadanie | Wynik | Wywołań MCP | Ostrzeżenia | Problemy |', '|---|---|---|---|---|']
  for (const g of grades) {
    const problems = g.problems.map((p) => `${p.kind}${p.line ? ` L${p.line}` : ''}: ${p.message}`.replace(/\|/g, '\\|')).join('<br>')
    lines.push(`| ${g.id} (${g.framework}) | ${g.pass ? 'OK' : 'BŁĄD'} | ${g.calls ?? '–'} | ${g.warnings} | ${problems} |`)
  }
  return `${lines.join('\n')}\n`
}

function main(): number {
  const args = process.argv.slice(2)
  const runDir = args.find((a) => !a.startsWith('--'))
  if (!runDir) {
    console.error('Usage: node scripts/grade-tasks.ts <runDir> [--json]')
    return 2
  }
  const { threshold, tasks } = loadTasks()
  const grades = gradeRun(path.resolve(runDir), tasks)
  const md = reportMarkdown(grades, threshold)
  fs.writeFileSync(path.join(runDir, 'report.md'), md)
  fs.writeFileSync(path.join(runDir, 'report.json'), `${JSON.stringify({ threshold, grades }, null, 1)}\n`)
  process.stdout.write(args.includes('--json') ? `${JSON.stringify(grades, null, 1)}\n` : md)
  return grades.filter((g) => g.pass).length >= threshold ? 0 : 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) process.exitCode = main()
