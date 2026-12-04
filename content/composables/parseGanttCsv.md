---
name: parseGanttCsv
kind: function
entry: "@m3ui-vue/m3ui-vue/gantt"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [toGanttCsv, parseGanttJson, parseMsProjectXml, scheduleTasks, MGantt]
keywords: [import, csv, spreadsheet, excel, parse, read file, headers, predecessors, day first, date format, separator, import csv, arkusz, odczyt pliku, nagłówki, poprzednicy, format daty, dzień pierwszy, średnik, wczytaj plan]
sources:
  - "pkg:src/composables/ganttFormats.ts"
  - "pkg:src/__tests__/ganttFormats.test.ts"
  - "pkg:src/composables/ganttSchedule.ts"
  - "pkg:src/gantt.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:412"
  - "docs@a6d865f:src/pages/components/gantt/MGantt.vue"
  - "docs@a6d865f:src/examples/roadmap/RoadmapExample.vue"
  - "https://m3ui.dev/components/gantt/mgantt.md"
verified: { by: "v06-gantt", at: "2026-11-28", method: "test-read" }
---

## Summary

Reads tasks from CSV text that has a header row: the columns `toGanttCsv` writes or the names other tools use (`Task Name`, `Start Date`, `Finish`, `% Complete`, `Predecessors`), detecting the separator and reading day-first dates by default (source: pkg:src/composables/ganttFormats.ts:112-117).

## Usage

- Use it to import a plan from a spreadsheet or another planning tool; pass the file's text (`await file.text()`). Reading from disk, the file picker and error display are yours.
- The header needs at least a name and a start column, else it throws a `SyntaxError` (source: pkg:src/composables/ganttFormats.ts:123-124; pkg:src/__tests__/ganttFormats.test.ts:27).
- `options.dayFirst` (default `true`) decides `03/04/2026`: the 3rd of April when true, March 4th when false (source: pkg:src/composables/ganttFormats.ts:95-107; pkg:src/composables/ganttFormats.ts:125).
- `options.separator` forces the separator; otherwise `,`, `;` and tab are tried and the one that splits the header line into most cells wins (source: pkg:src/composables/ganttFormats.ts:119).
- To read the result into a chart, assign it to the `v-model:tasks` array; to fix dependency dates afterwards run `scheduleTasks`.

## Lifecycle and SSR

- Pure and synchronous; safe on the server (source: pkg:src/composables/ganttFormats.ts:1-4).
- Not auto-imported in Nuxt; import from `@m3ui-vue/m3ui-vue/gantt` (source: nuxt:dist/module.mjs:66-69).

## Behavior

- Header names are matched case-insensitively with spaces, `_` and `-` removed, against an alias list: `id/uid/key/#`, `name/task/taskname/title/summary`, `start/startdate/begin/from`, `end/finish/enddate/finishdate/due/duedate/to`, `progress/percentcomplete/%complete/complete/done`, `type/kind`, `parent/parentid`, `dependencies/predecessors/dependson/depends`, `color`, `baselinestart`, `baselineend/baselinefinish`; unknown columns are ignored (source: pkg:src/composables/ganttFormats.ts:81-93; pkg:src/composables/ganttFormats.ts:123).
- Dates: ISO `YYYY-MM-DD`, optionally with `HH:mm` after `T` or a space (a time makes it a datetime task); `d/m/y`, `d.m.y` and `d-m-y` with a 2 or 4 digit year (two digits mean 20xx); anything else goes to `Date.parse` (source: pkg:src/composables/ganttFormats.ts:95-110).
- A row whose start does not parse is skipped without an error (source: pkg:src/composables/ganttFormats.ts:132-133).
- A row without an id gets `t<row number>`, numbered from 1 over all data rows including skipped ones; without an end the task becomes a milestone, and a `type` of `task`, `milestone` or `summary` is kept (source: pkg:src/composables/ganttFormats.ts:134-141).
- Progress: a `%` sign is dropped; a value with a decimal point between 0 and 1 and no `%` is a fraction and is multiplied by 100 (`0.5` becomes 50) (source: pkg:src/composables/ganttFormats.ts:137-138). Checked by running: `0.5` is 50, `1.0` is 100, but a plain `1` stays 1.
- Dependencies: parts split on `;` or `,`, each `id`, optionally `FS|SS|FF|SF` and a signed lag, for example `t1 SS+2` or `t1 FF-1` (source: pkg:src/composables/ganttFormats.ts:13-23; pkg:src/__tests__/ganttFormats.test.ts:25).
- `color` is kept only when it is one of the six roles; a leading BOM is removed; blank lines are ignored; empty input gives `[]` (source: pkg:src/composables/ganttFormats.ts:120; pkg:src/composables/ganttFormats.ts:144-145).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { parseGanttCsv } from '@m3ui-vue/m3ui-vue/gantt'

const tasks = parseGanttCsv('Task Name;Start Date;Finish;% Complete\nPlan;03/04/2026;05/04/2026;50%\n')
// [{ id: 't1', name: 'Plan', start: '2026-04-03', end: '2026-04-05', progress: 50 }]
</script>

<template>
  <ul>
    <li v-for="t in tasks" :key="t.id">{{ t.name }}: {{ t.start }} – {{ t.end }}</li>
  </ul>
</template>
```

### Typical: import from a file picker, with errors shown

```vue
<script setup lang="ts">
import { MGantt, parseGanttCsv, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'
import { useToast } from '@m3ui-vue/m3ui-vue'
import { ref } from 'vue'

const tasks = ref<GanttTask[]>([])
const toast = useToast()

async function onFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  try {
    tasks.value = parseGanttCsv(await file.text())
    toast.success(`Wczytano zadań: ${tasks.value.length}`)
  } catch (err) {
    // a SyntaxError says what is missing (name and start columns)
    toast.error(err instanceof Error ? err.message : 'Nie udało się wczytać pliku')
  }
}
</script>

<template>
  <input type="file" accept=".csv,text/csv" @change="onFile">
  <MGantt v-model:tasks="tasks" class="h-96" />
</template>
```

### Advanced: month-first files and rows that were dropped

The parser drops rows with no readable start without telling you. Count the data rows to report what was lost.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { parseGanttCsv, scheduleTasks, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const text = defineModel<string>({ required: true })
const props = defineProps<{ dayFirst?: boolean }>()
const tasks = ref<GanttTask[]>([])
const skipped = ref(0)

function read() {
  const parsed = parseGanttCsv(text.value, { dayFirst: props.dayFirst ?? true })
  const dataRows = text.value.split(/\r?\n/).filter((l) => l.trim()).length - 1 // approximate: quoted line breaks add rows
  skipped.value = Math.max(0, dataRows - parsed.length)
  tasks.value = scheduleTasks(parsed, { calendar: {} })
}
</script>

<template>
  <button type="button" @click="read">Wczytaj</button>
  <p v-if="skipped" role="status">Pominięto wierszy bez daty startu: {{ skipped }}</p>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { parseGanttCsv, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks = ref<GanttTask[]>([])
async function load(file: File) {
  tasks.value = parseGanttCsv(await file.text(), { separator: ';' })
}
</script>

<template>
  <input type="file" accept=".csv" @change="load(($event.target as HTMLInputElement).files![0]!)">
  <MGantt v-model:tasks="tasks" class="h-80" />
</template>
```

## Pitfalls

- Rows without a parsable start disappear silently, and the `t<n>` ids of other rows do not shift, so ids can have gaps (source: pkg:src/composables/ganttFormats.ts:132-134).
- Day-first is the default: a US file with `03/04/2026` reads as 3 April unless you pass `dayFirst: false` (source: pkg:src/composables/ganttFormats.ts:125).
- Progress `1` means 1 %, not 100 %; a spreadsheet that exports fractions must write them with a decimal point (`1.0`) or `%` (source: pkg:src/composables/ganttFormats.ts:137-138).
- A column named `Summary` is treated as the name column (alias), not as a task type (source: pkg:src/composables/ganttFormats.ts:84).
- Dependencies are not checked: ids that do not exist stay in `dependencies` and are ignored later by `scheduleTasks`/`criticalPath` (inferred from source: pkg:src/composables/ganttFormats.ts:143; pkg:src/composables/ganttSchedule.ts:211).
- The `parent` column only sets `parentId`; a task becomes a summary because others name it as parent, and its dates are then replaced by the roll-up of its children, whatever the file said (source: pkg:src/composables/ganttFormats.ts:142; pkg:src/composables/ganttSchedule.ts:75-81; pkg:src/composables/ganttSchedule.ts:153).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/gantt/MGantt.vue ; site: https://m3ui.dev/components/gantt/mgantt (Import and Export demo).
- Example apps that use it: `roadmap` (https://m3ui.dev/examples/roadmap).
