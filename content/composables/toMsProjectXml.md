---
name: toMsProjectXml
kind: function
entry: "@m3ui-vue/m3ui-vue/gantt"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [parseMsProjectXml, toGanttCsv, toGanttJson, MGantt]
keywords: [export, microsoft project, mspdi, xml, projectlibre, ganttproject, mpp, outline, predecessors, baseline, eksport, plan projektu, plik xml, poprzednicy, linia bazowa, hierarchia zadań]
sources:
  - "pkg:src/composables/ganttFormats.ts"
  - "pkg:src/composables/ganttSchedule.ts"
  - "pkg:src/__tests__/ganttFormats.test.ts"
  - "pkg:src/gantt.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:412"
  - "docs@a6d865f:src/pages/components/gantt/MGantt.vue"
  - "docs@a6d865f:src/examples/roadmap/RoadmapExample.vue"
  - "https://m3ui.dev/components/gantt/mgantt.md"
verified: { by: "v06-gantt", at: "2026-11-28", method: "test-read" }
---

## Summary

Writes tasks as a Microsoft Project XML (MSPDI) string: outline levels for summaries, start and finish, duration, percent complete, milestones, predecessors with type and lag, and the first baseline; upstream says Project, ProjectLibre and GanttProject open it (source: pkg:src/composables/ganttFormats.ts:237-296; pkg:src/composables/ganttFormats.ts:1-3). That compatibility is upstream's claim and was not tried against those programs here.

## Usage

- Use it to hand a plan to people who plan in desktop tools. For a lossless copy use `toGanttJson`; for a spreadsheet `toGanttCsv`.
- Options `GanttXmlOptions`: `name` (project name, written as `Name` and `Title`), `dayStart` and `dayEnd` (working hours that a date-only task's days run from and to; default 8 and 17) (source: pkg:src/composables/ganttFormats.ts:219-225; pkg:src/composables/ganttFormats.ts:243-244; pkg:src/composables/ganttFormats.ts:270-271).
- It returns text only; building the file is yours (see `toGanttCsv` for a download).

## Lifecycle and SSR

- Pure string building with no DOM, safe on the server (source: pkg:src/composables/ganttFormats.ts:1-4).
- Not auto-imported in Nuxt; import from `@m3ui-vue/m3ui-vue/gantt` (source: nuxt:dist/module.mjs:66-69).

## Behavior

- Tasks are written in outline order: each task followed by its children, siblings in array order. A `parentId` that is not in the list makes the task a root (source: pkg:src/composables/ganttFormats.ts:246-260).
- UIDs and IDs are sequential numbers in that order, so task ids are replaced; `parseMsProjectXml` returns the numbers as ids (source: pkg:src/composables/ganttFormats.ts:261; pkg:src/composables/ganttFormats.ts:276; pkg:src/__tests__/ganttFormats.test.ts:51-52).
- A date-only task runs from `dayStart` of its first day to `dayEnd` of its last; datetimes are written as they are (seconds `:00`). `Duration` is `PT<hours>H<min>M0S`, with `(dayEnd - dayStart)` hours per day, so five default days are `PT45H0M0S` (source: pkg:src/composables/ganttFormats.ts:228-235; pkg:src/composables/ganttFormats.ts:262-268; pkg:src/__tests__/ganttFormats.test.ts:45-47).
- Milestones (type `milestone` or no `end`) are written with `Milestone` 1 and zero duration; tasks that have children get `Summary` 1 (source: pkg:src/composables/ganttFormats.ts:274-281).
- Predecessors become `PredecessorLink` with `Type` 0 FF, 1 FS, 2 SF, 3 SS and a `LinkLag` in tenths of a minute on an 8 hour day, `LagFormat` 7 (days); dependencies on ids not in the list are dropped (source: pkg:src/composables/ganttFormats.ts:214-217; pkg:src/composables/ganttFormats.ts:287-291; pkg:src/__tests__/ganttFormats.test.ts:48).
- A baseline is written as `Baseline` number 0 when `baselineStart` is set (source: pkg:src/composables/ganttFormats.ts:283-286).
- Not written: `color`, `data`, the per-task flags and `class` (the round trip test removes `color` before comparing) (source: pkg:src/composables/ganttFormats.ts:272-292; pkg:src/__tests__/ganttFormats.test.ts:59).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { toMsProjectXml, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks: GanttTask[] = [
  { id: 'a', name: 'Projekt', start: '2026-03-02', end: '2026-03-06' },
  { id: 'b', name: 'Budowa', start: '2026-03-09', end: '2026-03-13', dependencies: ['a'] },
]
const xml = toMsProjectXml(tasks, { name: 'Plan wdrożenia' })
</script>

<template>
  <pre>{{ xml }}</pre>
</template>
```

### Typical: download a project file

```vue
<script setup lang="ts">
import { MButton } from '@m3ui-vue/m3ui-vue'
import { toMsProjectXml, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ tasks: GanttTask[]; projectName: string }>()

function download() {
  const blob = new Blob([toMsProjectXml(props.tasks, { name: props.projectName })], { type: 'application/xml' })
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: `${props.projectName}.xml` })
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <MButton variant="outlined" icon="download" @click="download">Pobierz plik projektu</MButton>
</template>
```

### Advanced: the site's own working hours

A site that works 6 to 14 sets `dayStart` and `dayEnd` so durations in the exported file are 8 hours per day, not 9.

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { toMsProjectXml, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ tasks: GanttTask[]; name: string; shift: [number, number] }>()

const xml = computed(() =>
  toMsProjectXml(props.tasks, { name: props.name, dayStart: props.shift[0], dayEnd: props.shift[1] }),
)
</script>

<template>
  <textarea :value="xml" readonly rows="8" aria-label="Plan w formacie Microsoft Project" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { toMsProjectXml, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks = ref<GanttTask[]>([])
const xml = computed(() => toMsProjectXml(tasks.value, { name: 'Plan' }))
</script>

<template>
  <MGantt v-model:tasks="tasks" class="h-80" />
  <pre>{{ xml.length }} znaków</pre>
</template>
```

## Pitfalls

- With default hours the file stores 9 hours per day for durations but lags use 8 hour days; set `dayStart`/`dayEnd` to an 8 hour window (for example 8 and 16) if the receiving tool shows odd durations (inferred from source: pkg:src/composables/ganttFormats.ts:217; pkg:src/composables/ganttFormats.ts:262-268).
- Ids do not survive: the importer returns `1..n` in outline order (source: pkg:src/__tests__/ganttFormats.test.ts:51-52).
- Colours are lost; the chart's `color` has no MSPDI counterpart in this writer (source: pkg:src/composables/ganttFormats.ts:272-292).
- No calendar is written, so the receiving tool applies its own working week and holidays; a plan made with a custom MGantt `calendar` may show different finish dates there (inferred from source: pkg:src/composables/ganttFormats.ts:269-271).
- Only the first baseline is exported, and only when `baselineStart` is set (source: pkg:src/composables/ganttFormats.ts:283-286).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/gantt/MGantt.vue ; site: https://m3ui.dev/components/gantt/mgantt (Import and Export demo).
- Example apps that use it: `roadmap` (https://m3ui.dev/examples/roadmap).
