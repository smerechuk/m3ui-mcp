---
name: criticalPath
kind: function
entry: "@m3ui-vue/m3ui-vue/gantt"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [scheduleTasks, rollupSummaries, useGantt, workingDays, MGantt]
keywords: [critical path, slack, float, bottleneck, project end, deadline, delay, dependencies, longest chain, ścieżka krytyczna, luz, zapas czasu, wąskie gardło, termin zakończenia, opóźnienie, zależności, najdłuższy łańcuch]
sources:
  - "pkg:src/composables/ganttSchedule.ts"
  - "pkg:src/__tests__/ganttSchedule.test.ts"
  - "pkg:src/__tests__/MGantt.test.ts"
  - "pkg:src/components/MGantt.vue"
  - "pkg:src/gantt.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md:407"
  - "docs@b784151:src/pages/components/gantt/MGantt.vue"
  - "docs@b784151:src/pages/composables/useGantt.vue"
  - "https://m3ui.dev/components/gantt/mgantt.md"
  - "docs@b784151:src/examples/roadmap/RoadmapExample.vue"
verified: { by: "v06-gantt", at: "2026-11-28", method: "test-read" }
---

## Summary

Pure function that returns the critical path over the tasks' current dates: the tasks with no slack (a delay would delay the last task's end), the dependencies that hold them together, every task's slack in days, and the finish date (source: pkg:src/composables/ganttSchedule.ts:317-321; pkg:src/composables/ganttSchedule.ts:59-68).

## Usage

- Use it for "when does the plan really end and what must not slip" outside a chart (a KPI, a warning, a server check). Inside a chart, `useGantt().criticalPath` already holds the same result, computed over the chart's rolled-up tasks, whether or not the chart highlights it (source: pkg:src/components/MGantt.vue:342-343; pkg:src/components/MGantt.vue:1290).
- `<MGantt critical-path>` only highlights the tasks and dependencies; the slack values also feed the bar tooltip, which shows them only while `critical-path` is on (source: pkg:src/components/MGantt.vue:342; pkg:src/components/MGantt.vue:1670-1671; pkg:src/__tests__/MGantt.test.ts:114-124).
- It reads dates as they are. It does not reschedule: run `scheduleTasks` first if dependencies may be violated (the MGantt demo page's "without the chart" snippet does this order; the roadmap example calls `criticalPath` on `rollupSummaries` output instead) (source: pkg:src/composables/ganttSchedule.ts:322-324; docs@b784151:src/pages/components/gantt/MGantt.vue:230-234; docs@b784151:src/examples/roadmap/RoadmapExample.vue:59).

## Returns

| Field | Meaning |
|---|---|
| `tasks` | Ids with zero slack, plus summaries that contain such a task (source: pkg:src/composables/ganttSchedule.ts:394-398) |
| `dependencies` | `'<predecessor>><successor>'` keys of links where both ends are critical and the link is what holds the successor back (source: pkg:src/composables/ganttSchedule.ts:384-393) |
| `slack` | id to slack in days (rounded to 3 decimals); calendar days, or working days when a `calendar` is passed (source: pkg:src/composables/ganttSchedule.ts:377-383) |
| `finish` | End of the plan as a date string, or `''` for an empty list (source: pkg:src/composables/ganttSchedule.ts:327; pkg:src/composables/ganttSchedule.ts:395-402) |

## Lifecycle and SSR

- Pure and synchronous: safe on the server and in workers (source: pkg:src/composables/ganttSchedule.ts:1-4).
- Not auto-imported in Nuxt; import from `@m3ui-vue/m3ui-vue/gantt` (source: nuxt:dist/module.mjs:66-69).

## Behavior

- A backward pass from the latest end gives each task its latest start; slack is that minus the task's current start. A task is critical when its slack is below 1e-6 (source: pkg:src/composables/ganttSchedule.ts:359-383).
- All four dependency types and lags take part in the backward pass (source: pkg:src/composables/ganttSchedule.ts:369-374).
- Summaries are not computed from their own dates: a dependency from a summary is replaced by links from each of its tasks, a dependency onto one applies to each of its tasks, and the summary is listed as critical when any of its tasks is (source: pkg:src/composables/ganttSchedule.ts:349-351; pkg:src/composables/ganttSchedule.ts:394).
- With `calendar`, time is measured in working days so a weekend between two tasks is neither slack nor duration. Test: Friday task then Monday task is `['b']` critical without a calendar, `['a','b']` with `{}` (source: pkg:src/composables/ganttSchedule.ts:329-347; pkg:src/__tests__/ganttSchedule.test.ts:111-120). Weekend-crossing chains with a side task: slack `3` (source: pkg:src/__tests__/ganttSchedule.test.ts:122-135).
- Unlike a classic CPM tool it uses the dates the tasks already have, not an earliest-start computation, so a task parked late has slack counted from where it sits (inferred from source: pkg:src/composables/ganttSchedule.ts:348-352).

## Examples

### Minimal: slack of every task

```vue
<script setup lang="ts">
import { criticalPath, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks: GanttTask[] = [
  { id: 'a', name: 'A', start: '2026-01-01', end: '2026-01-02' },
  { id: 'b', name: 'B', start: '2026-01-03', end: '2026-01-10', dependencies: ['a'] },
  { id: 'c', name: 'C', start: '2026-01-03', end: '2026-01-04', dependencies: ['a'] },
  { id: 'd', name: 'D', start: '2026-01-11', end: '2026-01-11', dependencies: ['b', 'c'] },
]
const cp = criticalPath(tasks)
</script>

<template>
  <p>Koniec planu: {{ cp.finish }}</p>
  <ul>
    <li v-for="t in tasks" :key="t.id">
      {{ t.name }}: {{ cp.tasks.includes(t.id) ? 'krytyczne' : `luz ${cp.slack[t.id]} dni` }}
    </li>
  </ul>
</template>
```

### Typical: highlight in the chart and show the end date

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MGantt, MGanttControls, criticalPath, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks = ref<GanttTask[]>([])
const plan = computed(() => criticalPath(tasks.value, { calendar: {} }))
</script>

<template>
  <p v-if="plan.finish">Planowany koniec: {{ plan.finish }}</p>
  <MGantt v-model:tasks="tasks" critical-path schedule="auto" :calendar="{}" class="h-96">
    <MGanttControls />
  </MGantt>
</template>
```

### Advanced: warn when the end passes a deadline

Compare `finish` with an agreed date as strings: both are `YYYY-MM-DD`, so ordering is lexicographic. Works only when the last task is date-only; a datetime end returns a datetime string.

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { criticalPath, scheduleTasks, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ tasks: GanttTask[]; deadline: string }>()
const emit = defineEmits<{ replan: [GanttTask[]] }>()

const plan = computed(() => criticalPath(scheduleTasks(props.tasks, { calendar: {} }), { calendar: {} }))
const late = computed(() => plan.value.finish > props.deadline)
// the first critical dependency is the best place to look for time
const firstLink = computed(() => plan.value.dependencies[0])
</script>

<template>
  <p v-if="late" role="status">Plan kończy się po terminie ({{ plan.finish }} > {{ deadline }}). Zacznij od {{ firstLink }}.</p>
  <MButton variant="text" @click="emit('replan', scheduleTasks(tasks, { mode: 'asap', calendar: {} }))">Przesuń najwcześniej</MButton>
</template>
```

### Nuxt: reading it from the chart's template ref

```vue
<!-- nuxt -->
<script setup lang="ts">
import type { GanttCriticalPath, GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks = ref<GanttTask[]>([])
// the ref's exposed refs are unwrapped: no `.value` after `criticalPath`
const chart = ref<{ criticalPath: GanttCriticalPath } | null>(null)
const finish = computed(() => chart.value?.criticalPath.finish ?? '')
</script>

<template>
  <p>{{ finish }}</p>
  <MGantt ref="chart" v-model:tasks="tasks" class="h-80" />
</template>
```

### Scenario: end of the stocktake in a header chip

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MChip } from '@m3ui-vue/m3ui-vue'
import { criticalPath, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ tasks: GanttTask[] }>()
const finish = computed(() => criticalPath(props.tasks, { calendar: {} }).finish)
</script>

<template>
  <MChip v-if="finish">Koniec: {{ finish }}</MChip>
</template>
```

## Pitfalls

- `finish` is the last day of the first task (in array order) that ends at the latest instant. A trailing date-only milestone sits at the start of its day, so its finish can read one day earlier than the milestone: for `b` ending 8 March followed by a milestone on 9 March, `finish` was `2026-03-08` (checked by running; inferred from source: pkg:src/composables/ganttSchedule.ts:395-402).
- Omitting `calendar` counts weekends as slack: a task ending on Friday before one starting on Monday shows slack 2 and drops out of the path (checked by running; source: pkg:src/__tests__/ganttSchedule.test.ts:111-120).
- Pass the same `calendar` to the chart and to this function; the chart passes its own prop (source: pkg:src/components/MGantt.vue:342-343).
- Tasks with an unparsable `start` are left out of every result (source: pkg:src/composables/ganttSchedule.ts:326).
- Several chains that end together are all critical; `dependencies` lists every tight link, not one chain (source: pkg:src/composables/ganttSchedule.ts:384-393).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/gantt/MGantt.vue ; site: https://m3ui.dev/components/gantt/mgantt.
- Example apps that use it: `roadmap` (https://m3ui.dev/examples/roadmap).
