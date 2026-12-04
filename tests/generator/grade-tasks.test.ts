// Ocena etapu 6: poprawny plik przechodzi, a błędny jest łapany przez check_template, vue-tsc i listę oczekiwanych
// komponentów (vue-tsc na Windows zwraca CRLF: diagnostyki muszą trafić do właściwego pliku i linii).
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { gradeRun, loadTasks } from '../../scripts/grade-tasks.ts'

describe('grade-tasks', () => {
  it('ocenia plik poprawny, błędny i brakujący', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'm3ui-grade-'))
    fs.writeFileSync(path.join(dir, 'pin-verify.vue'), `<script setup lang="ts">
import { ref } from 'vue'
import { MPinInput, MCountdown } from '@m3ui-vue/m3ui-vue'
const code = ref('')
const deadline = Date.now() + 60_000
</script>
<template>
  <div>
    <MPinInput v-model="code" :length="6" />
    <MCountdown :to="deadline" />
  </div>
</template>
`)
    fs.writeFileSync(path.join(dir, 'login-form.vue'), `<template>
  <MTextField v-model="email" label="E-mail" variant="solid" />
  <MButton>Zaloguj</MButton>
</template>
`)
    const tasks = loadTasks().tasks.filter((t) => ['pin-verify', 'login-form', 'orders-table'].includes(t.id))
    const grades = new Map(gradeRun(dir, tasks).map((g) => [g.id, g]))
    expect(grades.get('pin-verify')).toMatchObject({ pass: true, problems: [] })
    const bad = grades.get('login-form')!
    expect(bad.pass).toBe(false)
    expect(bad.problems.map((p) => p.kind).sort()).toEqual(['check_template', 'expect', 'vue-tsc'])
    expect(bad.problems.find((p) => p.kind === 'vue-tsc')).toMatchObject({ line: 2 })
    expect(grades.get('orders-table')!.problems.map((p) => p.kind)).toEqual(['missing'])
  }, 120_000)

  it('zadania: 30 unikalnych, każde z oczekiwanymi komponentami, które istnieją', () => {
    const { tasks, threshold } = loadTasks()
    expect(tasks).toHaveLength(30)
    expect(new Set(tasks.map((t) => t.id)).size).toBe(30)
    expect(threshold).toBeLessThanOrEqual(30)
    const names = new Set((JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../../data/components.json'), 'utf8')) as { items: { name: string }[] }).items.map((c) => c.name))
    for (const t of tasks) for (const group of t.expect) for (const c of group) if (/^[A-Z]/.test(c)) expect(names.has(c), `${t.id}: ${c}`).toBe(true)
  })
})
