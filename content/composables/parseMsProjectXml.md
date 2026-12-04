---
name: parseMsProjectXml
kind: function
entry: "@m3ui-vue/m3ui-vue/gantt"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [toMsProjectXml, parseGanttCsv, parseGanttJson, scheduleTasks, MGantt]
keywords: [import, microsoft project, mspdi, xml, projectlibre, ganttproject, outline, predecessors, baseline, dates auto, parse, wczytaj plik projektu, import xml, hierarchia zadań, poprzednicy, linia bazowa, daty, odczyt]
sources:
  - "pkg:src/composables/ganttFormats.ts"
  - "pkg:src/composables/_ganttTime.ts"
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

Reads a Microsoft Project XML file (MSPDI) and returns `{ name?, tasks }`: summaries from outline levels, names, start and finish, percent complete, milestones, predecessors with type and lag in days, and the first baseline (source: pkg:src/composables/ganttFormats.ts:298-366).

## Usage

- Use it to import a plan saved from Project, ProjectLibre or GanttProject, or one written by `toMsProjectXml` (source: pkg:src/composables/ganttFormats.ts:1-3).
- The return value is an object, not an array: use `.tasks` for the chart and `.name` for the project's title (it is the only reader with this shape) (source: pkg:src/composables/ganttFormats.ts:304; pkg:src/composables/ganttFormats.ts:364-365).
- `options.dates`: `'auto'` (default) reads a plan whose tasks all start at the day's working hours and finish at the end of one as whole days; `'date'` always gives whole days; `'datetime'` keeps the times (source: pkg:src/composables/ganttFormats.ts:325-326).
- A file that has no `<Project>` element throws `SyntaxError('Not a Microsoft Project XML file (no <Project>)')` (source: pkg:src/composables/ganttFormats.ts:306-307; pkg:src/__tests__/ganttFormats.test.ts:74).

## Lifecycle and SSR

- It reads the XML with its own small parser, so it needs no `DOMParser` and works on the server and in workers (source: pkg:src/composables/ganttFormats.ts:1-3; pkg:src/composables/ganttFormats.ts:190-210).
- Not auto-imported in Nuxt; import from `@m3ui-vue/m3ui-vue/gantt` (source: nuxt:dist/module.mjs:66-69).

## Behavior

- Tasks: `UID` becomes `id`, outline levels give `parentId` (a task one level deeper than the previous task at that level), and `Summary` 1 sets `type: 'summary'` (source: pkg:src/composables/ganttFormats.ts:337-348).
- Skipped: tasks without a `UID` or `Start`, `IsNull` tasks and Project's own task 0 (`UID` 0, outline level 0 or less) (source: pkg:src/composables/ganttFormats.ts:319-324; pkg:src/__tests__/ganttFormats.test.ts:63-74).
- A milestone has no `end`. With whole-day dates a finish exactly at midnight belongs to the day before (source: pkg:src/composables/ganttFormats.ts:331-336; pkg:src/composables/ganttFormats.ts:340-343).
- Predecessors: `Type` 0 FF, 1 FS, 2 SF, 3 SS (default FS), `LinkLag` in tenths of a minute divided by 4800 (an 8 hour day) and rounded to two decimals; a plain `FS` without lag is written as the id alone (source: pkg:src/composables/ganttFormats.ts:214-217; pkg:src/composables/ganttFormats.ts:353-361).
- Baseline: the one numbered 0 gives `baselineStart` and `baselineEnd` (end not for milestones) (source: pkg:src/composables/ganttFormats.ts:320; pkg:src/composables/ganttFormats.ts:349-352).
- XML detail: namespace prefixes are stripped (`p:Project` works), entities and CDATA are decoded, attributes and comments are ignored (source: pkg:src/composables/ganttFormats.ts:182-210; pkg:src/__tests__/ganttFormats.test.ts:63-72).
- Project's title: `Title`, else `Name`; absent when neither exists (source: pkg:src/composables/ganttFormats.ts:364-365).
- Checked by running: a night shift `22:00` to `06:00` stays a datetime task under `'auto'`, and a `toMsProjectXml` file with only whole-day tasks reads back as whole days.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { parseMsProjectXml } from '@m3ui-vue/m3ui-vue/gantt'

const xml = `<Project xmlns="http://schemas.microsoft.com/project"><Name>Plan</Name><Tasks>
  <Task><UID>1</UID><Name>Projekt</Name><OutlineLevel>1</OutlineLevel><Start>2026-03-02T08:00:00</Start><Finish>2026-03-06T17:00:00</Finish></Task>
</Tasks></Project>`
const { name, tasks } = parseMsProjectXml(xml)
</script>

<template>
  <p>{{ name }}: {{ tasks.length }}</p>
</template>
```

### Typical: import into the chart

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MGantt, parseMsProjectXml, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'
import { useToast } from '@m3ui-vue/m3ui-vue'

const tasks = ref<GanttTask[]>([])
const projectName = ref('')
const toast = useToast()

async function onFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  try {
    const result = parseMsProjectXml(await file.text())
    tasks.value = result.tasks
    projectName.value = result.name ?? file.name
  } catch (err) {
    toast.error(err instanceof SyntaxError ? err.message : 'Nie udało się wczytać pliku')
  }
}
</script>

<template>
  <input type="file" accept=".xml,application/xml" @change="onFile">
  <h2 v-if="projectName">{{ projectName }}</h2>
  <MGantt v-model:tasks="tasks" class="h-96" />
</template>
```

### Advanced: keep the times of a shift plan

Under `'auto'` a file whose tasks are not all working-hour days is read with times anyway; force `'datetime'` when a plan is made of shifts that happen to line up with working hours.

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MGantt, parseMsProjectXml, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ xml: string }>()
const tasks = computed<GanttTask[]>(() => {
  try {
    return parseMsProjectXml(props.xml, { dates: 'datetime' }).tasks
  } catch {
    return []
  }
})
</script>

<template>
  <MGantt :tasks="tasks" scale="hour" readonly class="h-80" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { parseMsProjectXml, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks = ref<GanttTask[]>([])
async function load(file: File) {
  tasks.value = parseMsProjectXml(await file.text()).tasks
}
</script>

<template>
  <input type="file" accept=".xml" @change="load(($event.target as HTMLInputElement).files![0]!)">
  <MGantt v-model:tasks="tasks" class="h-80" />
</template>
```

## Pitfalls

- The result is `{ name, tasks }`; passing it straight to `v-model:tasks` fails. Pick `.tasks` (source: pkg:src/composables/ganttFormats.ts:304).
- Project's `.mpp` is not supported, only XML saved by "Save as XML" (MSPDI) (inferred from source: pkg:src/composables/ganttFormats.ts:306-307).
- Ids are Project's UIDs (as strings), not your original ids (source: pkg:src/composables/ganttFormats.ts:340; pkg:src/__tests__/ganttFormats.test.ts:51-52).
- `'auto'` decides on every task: one task at an odd hour keeps the whole file as datetimes, so a mixed file can read as `T08:00` times when you expected days. Force `'date'` for day planning (source: pkg:src/composables/ganttFormats.ts:325-326).
- Lags are converted with an 8 hour day, and the calendar, resources and constraints of the file are not read: dependencies and dates come in as written (source: pkg:src/composables/ganttFormats.ts:217; pkg:src/composables/ganttFormats.ts:309-322).
- The parser reads text tokens with a regular expression and decodes only the five predefined entities and numeric references; it does not expand DTD entities (inferred from source: pkg:src/composables/ganttFormats.ts:182-195).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/gantt/MGantt.vue ; site: https://m3ui.dev/components/gantt/mgantt (Import and Export demo).
- Example apps that use it: `roadmap` (https://m3ui.dev/examples/roadmap).
