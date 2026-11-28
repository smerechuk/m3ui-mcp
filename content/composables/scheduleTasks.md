---
name: scheduleTasks
kind: function
entry: "@m3ui-vue/m3ui-vue/gantt"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [criticalPath, rollupSummaries, addWorkingDays, workingDays, taskSpan, useGantt, MGantt]
keywords: [schedule, reschedule, dependencies, predecessor, successor, lag, as soon as possible, asap, working days, calendar, holidays, planowanie, harmonogram, zależności, następnik, poprzednik, dni robocze, święta, przelicz plan]
sources:
  - "pkg:src/composables/ganttSchedule.ts"
  - "pkg:src/composables/_ganttTime.ts"
  - "pkg:src/__tests__/ganttSchedule.test.ts"
  - "pkg:src/components/MGantt.vue"
  - "pkg:src/gantt.ts"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md:269"
  - "docs@51b7fdc:src/pages/components/gantt/MGantt.vue"
  - "docs@51b7fdc:src/examples/roadmap/useProject.ts"
  - "https://m3ui.dev/components/gantt/mgantt.md"
verified: { by: "v06-gantt", at: "2026-11-28", method: "test-read" }
---

## Summary

Pure function that moves tasks so that every dependency holds, keeping each task's duration; by default it only moves tasks later (`'push'`), or with `mode: 'asap'` it also pulls them back to the earliest date they can start; a `calendar` makes durations and lags count in working days (source: pkg:src/composables/ganttSchedule.ts:233-237; pkg:src/composables/ganttSchedule.ts:52-57).

## Usage

- Use it to plan outside the chart (server job, import clean-up, "recalculate" button) or to preview what `<MGantt schedule="auto">` would do; the chart calls the same function in push mode after a drag, resize, link or `updateTask` (source: pkg:src/components/MGantt.vue:568; pkg:src/components/MGantt.vue:588-591; pkg:src/components/MGantt.vue:838).
- Inside a chart, `useGantt().schedule(options)` runs it once over the chart's tasks with the chart's `calendar` and records an undoable step; `options` override that calendar (source: pkg:src/components/MGantt.vue:611-613).
- Tasks are immutable input: changed tasks come back as new objects, untouched ones keep their identity, and the generic keeps your own task type (`T extends GanttTask`) (source: pkg:src/composables/ganttSchedule.ts:238; pkg:src/composables/ganttSchedule.ts:307-313).
- It only fixes dates. There are no constraint dates, deadlines or resource levelling (inferred from source: pkg:src/composables/ganttSchedule.ts:238-315).

## Lifecycle and SSR

- No Vue, DOM or timers: safe on the server and outside components (source: pkg:src/composables/ganttSchedule.ts:1-4).
- Dates are read and written in local time (`YYYY-MM-DD` as local midnight), so the result depends on the runtime's time zone for datetimes (source: pkg:src/composables/_ganttTime.ts:17-31; pkg:src/composables/_ganttTime.ts:35-42).
- Not auto-imported in Nuxt (the module only imports `use*` names); import it from `@m3ui-vue/m3ui-vue/gantt` (source: nuxt:dist/module.mjs:61-64).

## Behavior

- The earliest allowed start of a task is the maximum over its predecessors: `FS` from the predecessor's end, `SS` from its start, `FF` and `SF` back-computed so the task's end meets the predecessor's end (`FF`) or its start (`SF`), each plus `lag` days (source: pkg:src/composables/ganttSchedule.ts:283-289). A negative lag overlaps the two (source: pkg:src/composables/ganttSchedule.ts:11-12).
- `'push'` (default) never moves a task earlier than it is; `'asap'` moves every task that has an incoming dependency to its earliest start. Tasks with no predecessors are never touched in either mode (source: pkg:src/composables/ganttSchedule.ts:277; pkg:src/composables/ganttSchedule.ts:292; pkg:src/__tests__/ganttSchedule.test.ts:69-71).
- Date-only tasks stay whole days with the same number of days; datetime tasks keep their exact length in ms. The result keeps each task's own date format (source: pkg:src/composables/ganttSchedule.ts:293-300; pkg:src/composables/ganttSchedule.ts:98-107). Checked by running: an `FS` successor of a `08:00-12:00` task starts at `12:00`.
- With a `calendar`, a date-only task starts on a working day and lasts as many working days as before; lags of date-only links count in working days (source: pkg:src/composables/ganttSchedule.ts:262-265; pkg:src/composables/ganttSchedule.ts:295-299; pkg:src/__tests__/ganttSchedule.test.ts:75-88).
- A dependency onto a summary applies to each of that summary's tasks (as MS Project does); a dependency from a summary is resolved against the span of its tasks. Summaries are never moved directly: they follow their tasks through `rollupSummaries` (source: pkg:src/composables/ganttSchedule.ts:199-200; pkg:src/composables/ganttSchedule.ts:249-260; pkg:src/composables/ganttSchedule.ts:308-314).
- Cycles are cut instead of throwing; dependencies on unknown ids and on the task itself are ignored (source: pkg:src/composables/ganttSchedule.ts:211; pkg:src/composables/ganttSchedule.ts:218; pkg:src/__tests__/ganttSchedule.test.ts:89-92).
- Returns the very same array when nothing moves and no summary changes (source: pkg:src/composables/ganttSchedule.ts:306; pkg:src/composables/ganttSchedule.ts:163).

## Examples

### Minimal: push a successor past its predecessor

```vue
<script setup lang="ts">
import { scheduleTasks, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks: GanttTask[] = [
  { id: 'a', name: 'Przyjęcie dostawy', start: '2026-03-02', end: '2026-03-04' },
  { id: 'b', name: 'Rozmieszczenie', start: '2026-03-03', end: '2026-03-04', dependencies: ['a'] },
]
const planned = scheduleTasks(tasks)
</script>

<template>
  <ul>
    <li v-for="t in planned" :key="t.id">{{ t.name }}: {{ t.start }} – {{ t.end }}</li>
  </ul>
</template>
```

### Typical: working days, holidays and a "recalculate" button

The same `calendar` goes to the chart and to the function, so both count days alike. Pass `{}` for Monday to Friday without holidays; leaving `calendar` out means calendar days.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MGantt, MGanttControls, scheduleTasks, type GanttCalendar, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ initial: GanttTask[]; holidays: string[] }>()

const tasks = ref<GanttTask[]>(props.initial)
const calendar: GanttCalendar = { workingDays: [1, 2, 3, 4, 5], holidays: props.holidays }

function pullIn() {
  tasks.value = scheduleTasks(tasks.value, { mode: 'asap', calendar })
}
</script>

<template>
  <MButton variant="tonal" icon="event_repeat" @click="pullIn">Przelicz od nowa</MButton>
  <MGantt v-model:tasks="tasks" schedule="auto" :calendar="calendar" class="h-96">
    <MGanttControls />
  </MGantt>
</template>
```

### Advanced: which tasks did the plan move?

Unchanged tasks keep their identity, so comparing positions finds the moved ones (the output has the same order as the input). Summaries whose span changed also show up.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, useToast } from '@m3ui-vue/m3ui-vue'
import { scheduleTasks, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks = defineModel<GanttTask[]>({ required: true })
const toast = useToast()
const lastMoved = ref<string[]>([])

function replan() {
  const next = scheduleTasks(tasks.value, { mode: 'push', calendar: {} })
  if (next === tasks.value) {
    toast.info('Plan jest już spójny')
    return
  }
  lastMoved.value = next.filter((t, i) => t !== tasks.value[i]).map((t) => t.name)
  tasks.value = next
  toast.success(`Przesunięto: ${lastMoved.value.length}`)
}
</script>

<template>
  <MButton icon="auto_fix_high" @click="replan">Sprawdź i popraw zależności</MButton>
  <p v-if="lastMoved.length">{{ lastMoved.join(', ') }}</p>
</template>
```

### Nuxt

`MGantt` is auto-registered; the function is not, so it is imported from the entry.

```vue
<!-- nuxt -->
<script setup lang="ts">
import { scheduleTasks, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks = ref<GanttTask[]>([
  { id: 'a', name: 'A', start: '2026-03-02', end: '2026-03-03' },
  { id: 'b', name: 'B', start: '2026-03-02', end: '2026-03-03', dependencies: ['a'] },
])
const planned = computed(() => scheduleTasks(tasks.value, { calendar: {} }))
</script>

<template>
  <MGantt :tasks="planned" readonly class="h-80" />
</template>
```

### Scenario: stocktake plan in the manager panel

The manager arranges zones of a stocktake; the dates are recalculated around days off passed in from settings (no dates or holidays hard-coded).

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MGantt, MGanttControls, scheduleTasks, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ tasks: GanttTask[]; holidays: string[] }>()
const emit = defineEmits<{ 'update:tasks': [GanttTask[]] }>()

const calendar = computed(() => ({ workingDays: [1, 2, 3, 4, 5], holidays: props.holidays }))
const planned = computed(() => scheduleTasks(props.tasks, { calendar: calendar.value }))
</script>

<template>
  <MGantt
    :tasks="planned"
    schedule="auto"
    :calendar="calendar"
    label="Plan inwentaryzacji"
    class="h-96"
    @update:tasks="emit('update:tasks', $event)"
  >
    <MGanttControls />
  </MGantt>
</template>
```

## Pitfalls

- `calendar: undefined` (calendar days) and `calendar: {}` (Monday to Friday, no holidays) differ. Without a calendar an `FS` successor of a task ending on Friday starts on Saturday (checked by running); with `{}` it starts on Monday (source: pkg:src/composables/ganttSchedule.ts:168-170).
- `'asap'` pulls back every task that has a predecessor, including ones you placed later on purpose; use `'push'` to keep them (source: pkg:src/composables/ganttSchedule.ts:292).
- With a calendar, a date-only task that covers no working days (for example a Saturday-Sunday task) is moved to the next working day and treated as zero-length by the tasks after it, but the returned strings read as a one-day task (`start` equal to `end`, because an inclusive date-only end cannot express zero days) (checked by running; source: pkg:src/composables/ganttSchedule.ts:297-299; pkg:src/composables/ganttSchedule.ts:101-105).
- A date-only task's `end` is the last day, inclusive, so "ends on 6 March" followed by an `FS` successor starts on the 7th (source: pkg:src/composables/ganttSchedule.ts:20-21; pkg:src/composables/ganttSchedule.ts:87-95).
- In the chart, only `updateTask`, `link`, drags and keyboard moves (Alt + arrows) re-run it under `schedule="auto"`; `addTasks` and `removeTasks` commit as they are, so run `schedule()` yourself after adding tasks that have dependencies (source: pkg:src/components/MGantt.vue:568; pkg:src/components/MGantt.vue:576-586; pkg:src/components/MGantt.vue:588-591; pkg:src/components/MGantt.vue:838; pkg:src/components/MGantt.vue:1152).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/gantt/MGantt.vue ; site: https://m3ui.dev/components/gantt/mgantt (Functions list and the auto scheduling demo).
- Example apps that use it: `roadmap` (https://m3ui.dev/examples/roadmap).
