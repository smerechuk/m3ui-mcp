#!/usr/bin/env node
// task-prompt.ts: the stage-6 agent prompt for one task (tasks/AGENT_PROMPT.md filled from tasks/tasks.json).
// Usage: node scripts/task-prompt.ts <runDir> <taskId>
import fs from 'node:fs'
import path from 'node:path'
import { TOOL_ROOT } from './build-index.ts'
import { loadTasks } from './grade-tasks.ts'

const [runDir, id] = process.argv.slice(2)
const task = loadTasks().tasks.find((t) => t.id === id)
if (!runDir || !task) {
  console.error('Usage: node scripts/task-prompt.ts <runDir> <taskId>')
  process.exit(2)
}
const template = fs.readFileSync(path.join(TOOL_ROOT, 'tasks', 'AGENT_PROMPT.md'), 'utf8').split('\n---\n')[1]!.trim()
const posix = (p: string) => path.resolve(p).split(path.sep).join('/')
const values: Record<string, string> = {
  out: posix(path.join(runDir, `${task.id}.vue`)),
  log: posix(path.join(runDir, `${task.id}.log.jsonl`)),
  notes: posix(path.join(runDir, `${task.id}.notes.md`)),
  framework: task.framework,
  device: task.device,
  prompt: task.prompt,
  frameworkRule: task.framework === 'nuxt'
    ? 'Nuxt: rely on the auto-imports of Vue, Nuxt and the M3UI module (no import lines for them).'
    : 'Plain Vue 3: import every component and composable explicitly from its M3UI entry.',
}
process.stdout.write(`${template.replace(/\{(\w+)\}/g, (m, k: string) => values[k] ?? m)}\n`)
