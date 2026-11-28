---
name: toGanttCsv
kind: function
entry: "@m3ui-vue/m3ui-vue/gantt"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [parseGanttCsv, toGanttJson, toMsProjectXml, MGantt]
keywords: [export, csv, spreadsheet, excel, download, tasks to csv, separator, semicolon, eksport, arkusz kalkulacyjny, pobierz, zadania do csv, średnik, plan do pliku]
sources:
  - "pkg:src/composables/ganttFormats.ts"
  - "pkg:src/__tests__/ganttFormats.test.ts"
  - "pkg:src/composables/ganttSchedule.ts"
  - "pkg:src/gantt.ts"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md:269"
  - "docs@51b7fdc:src/pages/components/gantt/MGantt.vue"
  - "docs@51b7fdc:src/examples/roadmap/RoadmapExample.vue"
  - "https://m3ui.dev/components/gantt/mgantt.md"
verified: { by: "v06-gantt", at: "2026-11-28", method: "test-read" }
---

## Summary

Writes tasks as CSV text, one row per task with a header row of `id,name,start,end,progress,type,parent,dependencies,color,baselineStart,baselineEnd` (source: pkg:src/composables/ganttFormats.ts:32; pkg:src/composables/ganttFormats.ts:42-53).

## Usage

- Use it to hand a plan to a spreadsheet. For a lossless copy use `toGanttJson`; for planning tools use `toMsProjectXml`.
- It returns a string only: building the download (Blob, anchor) is yours, and so is reading a file back with `parseGanttCsv`.
- `options.separator` defaults to `,`; use `;` for a locale whose spreadsheet expects it (source: pkg:src/composables/ganttFormats.ts:27-30; pkg:src/composables/ganttFormats.ts:43).
- Packio: the project decided against a CSV export of its own data, so treat this card as reference for imports and tools, and do not add an export button because the function exists.

## Lifecycle and SSR

- Pure string building, safe on the server (source: pkg:src/composables/ganttFormats.ts:1-4).
- Not auto-imported in Nuxt; import from `@m3ui-vue/m3ui-vue/gantt` (source: nuxt:dist/module.mjs:61-64).

## Behavior

- Cells that contain the separator, a quote or a line break are wrapped in quotes with inner quotes doubled; lines end with `\n` including the last one (source: pkg:src/composables/ganttFormats.ts:34-36; pkg:src/composables/ganttFormats.ts:52). Test: `"Launch, phase 1"` and `"Design ""v2"""` (source: pkg:src/__tests__/ganttFormats.test.ts:13-18).
- `dependencies` become one cell, `a; b SS+2`: the id, the type when it is not `FS` or there is a lag, then the signed lag in days (source: pkg:src/composables/ganttFormats.ts:9-12; pkg:src/__tests__/ganttFormats.test.ts:18).
- Only the 11 columns are written. `data`, `class`, `draggable`, `resizable`, `linkable`, `deletable` and `selectable` are not; the docs for the function say to keep `data` in JSON (source: pkg:src/composables/ganttFormats.ts:38-41; pkg:src/composables/ganttFormats.ts:46-49).
- Missing `end`, `progress`, `type`, `parentId`, `color` and baseline become empty cells (source: pkg:src/composables/ganttFormats.ts:47-48).
- Round trip: `parseGanttCsv(toGanttCsv(tasks))` equals the input for tasks that use only the written fields and have an `end` or `type: 'milestone'` (source: pkg:src/__tests__/ganttFormats.test.ts:19). Two exceptions (checked by running): a task with neither `end` nor `type` comes back with `type: 'milestone'`, and a `progress` between 0 and 1 with a decimal point (`0.5`) is read back as a fraction (`50`) (source: pkg:src/composables/ganttFormats.ts:137-141).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { toGanttCsv, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks: GanttTask[] = [
  { id: 'a', name: 'Projekt', start: '2026-03-02', end: '2026-03-06', progress: 100 },
  { id: 'b', name: 'Budowa, etap 1', start: '2026-03-09', end: '2026-03-13', dependencies: ['a'] },
]
const csv = toGanttCsv(tasks)
</script>

<template>
  <pre>{{ csv }}</pre>
</template>
```

### Typical: download a file (browser only)

The file is built in a click handler, so nothing runs on the server. A semicolon is used for spreadsheets that split on it.

```vue
<script setup lang="ts">
import { MButton } from '@m3ui-vue/m3ui-vue'
import { toGanttCsv, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ tasks: GanttTask[]; filename?: string }>()

function download() {
  const blob = new Blob([toGanttCsv(props.tasks, { separator: ';' })], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = props.filename ?? 'plan.csv'
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <MButton variant="outlined" icon="download" @click="download">Pobierz CSV</MButton>
</template>
```

### Advanced: export the chart's tasks with their rolled-up summaries

Inside the chart, `useGantt().tasks` already holds the summaries as drawn, so the file matches the screen. Put the component in the chart's default slot.

```vue
<script setup lang="ts">
import { MButton } from '@m3ui-vue/m3ui-vue'
import { toGanttCsv, useGantt } from '@m3ui-vue/m3ui-vue/gantt'

const gantt = useGantt()

async function copyCsv() {
  await navigator.clipboard.writeText(toGanttCsv(gantt.tasks.value))
}
</script>

<template>
  <MButton variant="text" icon="content_copy" @click="copyCsv">Kopiuj jako CSV</MButton>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { toGanttCsv, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks = ref<GanttTask[]>([])
const csv = computed(() => toGanttCsv(tasks.value))
</script>

<template>
  <MGantt v-model:tasks="tasks" class="h-80" />
  <pre>{{ csv }}</pre>
</template>
```

## Pitfalls

- Time-less and timed tasks are written as they are (`2026-03-02` or `2026-03-02T08:00`); the file does not carry a time zone (source: pkg:src/composables/ganttFormats.ts:47).
- `end` of a date-only task is the last day, inclusive, in the file too: other tools may read an end date as exclusive (inferred from source: pkg:src/composables/ganttSchedule.ts:20-21).
- Dependency ids that contain `;` or `,` make the dependency cell ambiguous when read back (inferred from source: pkg:src/composables/ganttFormats.ts:13-15).
- No BOM is written; a spreadsheet may need a `﻿` prefix to open UTF-8 text (such as Polish letters) correctly. Add it yourself if you target one (inferred from source: pkg:src/composables/ganttFormats.ts:44-52).
- Custom data lives in `task.data` and is dropped: use `toGanttJson` when you need it back (source: pkg:src/composables/ganttFormats.ts:157-160).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/gantt/MGantt.vue ; site: https://m3ui.dev/components/gantt/mgantt (Import and Export demo).
- Example apps that use it: `roadmap` exports CSV, JSON or Microsoft Project from its top bar (https://m3ui.dev/examples/roadmap).
