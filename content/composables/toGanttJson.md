---
name: toGanttJson
kind: function
entry: "@m3ui-vue/m3ui-vue/gantt"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [parseGanttJson, toGanttCsv, toMsProjectXml, MGantt]
keywords: [export, json, serialize, save plan, backup, lossless, tasks to json, data field, eksport, zapis planu, kopia zapasowa, bez utraty danych, zadania do json, serializacja]
sources:
  - "pkg:src/composables/ganttFormats.ts"
  - "pkg:src/__tests__/ganttFormats.test.ts"
  - "pkg:src/components/MGantt.vue"
  - "pkg:src/gantt.ts"
  - "nuxt:dist/module.mjs"
  - "packio:CLAUDE.md"
  - "lib@9a05736:CHANGELOG.md:269"
  - "docs@51b7fdc:src/pages/components/gantt/MGantt.vue"
  - "docs@51b7fdc:src/examples/roadmap/RoadmapExample.vue"
  - "https://m3ui.dev/components/gantt/mgantt.md"
verified: { by: "v06-gantt", at: "2026-11-28", method: "test-read" }
---

## Summary

Serialises tasks as the JSON envelope `{ "format": "m3ui-gantt", "version": 1, "tasks": [...] }`, with every field of every task, including `data` (source: pkg:src/composables/ganttFormats.ts:157-160).

## Usage

- Use it for a lossless copy of a plan: a file, a backup, a request body. CSV drops `data` and the per-task flags; Microsoft Project XML drops `color` and renumbers ids; JSON keeps them (source: pkg:src/composables/ganttFormats.ts:38-41; pkg:src/__tests__/ganttFormats.test.ts:59).
- `options.space` is the indent for `JSON.stringify` (default 2); `0` gives one compact line (source: pkg:src/composables/ganttFormats.ts:158-159).
- It is `JSON.stringify` over your objects: values JSON cannot hold (functions, `undefined`, `Date` objects in `data`) are lost or turned into strings.
- For a database or a request you often want the array only; `JSON.stringify(tasks)` is also read back by `parseGanttJson`, which accepts a bare array (source: pkg:src/composables/ganttFormats.ts:162-170).

## Lifecycle and SSR

- Pure, safe on the server (source: pkg:src/composables/ganttFormats.ts:1-4).
- Not auto-imported in Nuxt; import from `@m3ui-vue/m3ui-vue/gantt` (source: nuxt:dist/module.mjs:61-64).

## Behavior

- Tasks are written in the array order you pass, unfiltered and unsorted (source: pkg:src/composables/ganttFormats.ts:159).
- Round trip with `parseGanttJson` returns equal tasks for JSON-safe input (source: pkg:src/__tests__/ganttFormats.test.ts:33).
- The envelope's `format` and `version` are informational: the reader does not check them (source: pkg:src/composables/ganttFormats.ts:166-175).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { toGanttJson, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks: GanttTask[] = [{ id: 'a', name: 'Przyjęcie', start: '2026-03-02', end: '2026-03-03' }]
const json = toGanttJson(tasks)
</script>

<template>
  <pre>{{ json }}</pre>
</template>
```

### Typical: compact JSON in a request body

```vue
<script setup lang="ts">
import { MButton } from '@m3ui-vue/m3ui-vue'
import { toGanttJson, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ tasks: GanttTask[]; planId: string }>()

async function save() {
  await fetch(`/api/plans/${props.planId}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: toGanttJson(props.tasks, { space: 0 }),
  })
}
</script>

<template>
  <MButton icon="save" @click="save">Zapisz plan</MButton>
</template>
```

### Advanced: keep your own data, and download

Task `data` travels with the file, so an app can store its own fields (owner, zone, color code) beside the dates. Keep `data` plain: strings, numbers, booleans, arrays and objects.

```vue
<script setup lang="ts">
import { MButton } from '@m3ui-vue/m3ui-vue'
import { toGanttJson, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

interface Zone { zone: string; owner?: string }
const props = defineProps<{ tasks: GanttTask<Zone>[] }>()

function download() {
  const url = URL.createObjectURL(new Blob([toGanttJson(props.tasks)], { type: 'application/json' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: 'plan.json' })
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <MButton variant="outlined" icon="download" @click="download">Pobierz JSON</MButton>
</template>
```

### Nuxt: send to a server route

```vue
<!-- nuxt -->
<script setup lang="ts">
import { toGanttJson, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks = ref<GanttTask[]>([])
async function save() {
  await $fetch('/api/plan', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: toGanttJson(tasks.value, { space: 0 }) })
}
</script>

<template>
  <MGantt v-model:tasks="tasks" class="h-80" />
  <MButton @click="save">Zapisz</MButton>
</template>
```

## Pitfalls

- `useGantt().tasks` shows the live preview while a bar is being dragged; save from the array the chart emits through `update:tasks` instead of reading it mid-drag (source: pkg:src/components/MGantt.vue:146; pkg:src/components/MGantt.vue:839).
- Summaries are saved with the dates you pass; arrays the chart emits are already rolled up, and the chart recomputes them on load anyway (source: pkg:src/components/MGantt.vue:145-146; pkg:src/components/MGantt.vue:155-157).
- A task that holds a circular reference in `data` makes `JSON.stringify` throw a `TypeError`; the function does not guard against it (inferred from source: pkg:src/composables/ganttFormats.ts:159).
- Device-local storage in Packio goes through `usePersistentState` with a Zod schema, not through a file or `localStorage`; use this function for the payload only (source: packio:CLAUDE.md).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/gantt/MGantt.vue ; site: https://m3ui.dev/components/gantt/mgantt (Import and Export demo).
- Example apps that use it: `roadmap` (https://m3ui.dev/examples/roadmap).
