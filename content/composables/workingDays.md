---
name: workingDays
kind: function
entry: "@m3ui-vue/m3ui-vue/gantt"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [addWorkingDays, scheduleTasks, criticalPath, taskSpan, MGantt, MResourceTimeline]
keywords: [working days, business days, workdays, count days, holidays, calendar, duration, lead time, dni robocze, liczba dni roboczych, weekend, święta, kalendarz, czas realizacji, ile dni]
sources:
  - "pkg:src/composables/ganttSchedule.ts"
  - "pkg:src/composables/_ganttTime.ts"
  - "pkg:src/__tests__/ganttSchedule.test.ts"
  - "pkg:src/gantt.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md:407"
  - "docs@b784151:src/pages/components/gantt/MGantt.vue"
  - "https://m3ui.dev/components/gantt/mgantt.md"
verified: { by: "v06-gantt", at: "2026-11-28", method: "test-read" }
---

## Summary

Counts the working days from `start` to `end`, both dates included (`YYYY-MM-DD`), skipping the days off of a `GanttCalendar` (Monday to Friday and no holidays by default) (source: pkg:src/composables/ganttSchedule.ts:172-179; pkg:src/composables/ganttSchedule.ts:46-50).

## Usage

- Use it for lead times and durations in business days, outside a chart or in a task list column (`GanttColumn.format`). Its sibling `addWorkingDays` moves a date by working days.
- The calendar shape is the same object you pass to `<MGantt :calendar>` and to `scheduleTasks`/`criticalPath`: `workingDays` lists weekdays (0 Sunday to 6 Saturday), `holidays` lists `YYYY-MM-DD` dates (source: pkg:src/composables/ganttSchedule.ts:46-50).
- Only whole dates matter: a datetime is cut to its day (source: pkg:src/composables/ganttSchedule.ts:176-177).

## Lifecycle and SSR

- Synchronous, no Vue, safe on the server. It loops day by day, so a span of many years is a loop of that many iterations (source: pkg:src/composables/ganttSchedule.ts:177).
- Not auto-imported in Nuxt; import from `@m3ui-vue/m3ui-vue/gantt` (source: nuxt:dist/module.mjs:66-69).

## Behavior

- Both ends are included: Friday 2026-03-06 to Monday 2026-03-09 is 2 working days (source: pkg:src/__tests__/ganttSchedule.test.ts:26-30).
- `start` later than `end` gives 0 (the loop never runs); a calendar with `workingDays: []` gives 0 too (checked by running; source: pkg:src/composables/ganttSchedule.ts:176-178).
- A holiday on a working weekday is not counted; a holiday on a weekend changes nothing (source: pkg:src/composables/ganttSchedule.ts:169; pkg:src/composables/ganttSchedule.ts:177).
- Dates are parsed in local time, which is exact for date-only strings (source: pkg:src/composables/_ganttTime.ts:20-23).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { workingDays } from '@m3ui-vue/m3ui-vue/gantt'

const n = workingDays('2026-03-06', '2026-03-09') // 2: Friday and Monday
</script>

<template>
  <p>{{ n }} dni robocze</p>
</template>
```

### Typical: a custom week and holidays

A warehouse that also works on Saturday: `workingDays` takes weekday numbers. The holiday list comes from settings, not from the code.

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { workingDays, type GanttCalendar } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ from: string; to: string; holidays: string[] }>()
const calendar = computed<GanttCalendar>(() => ({ workingDays: [1, 2, 3, 4, 5, 6], holidays: props.holidays }))
const days = computed(() => workingDays(props.from, props.to, calendar.value))
</script>

<template>
  <span>{{ days }} dni pracy</span>
</template>
```

### Advanced: a column in the task list

A custom `format` for MGantt's column shows each task's working days instead of calendar days. `task.end` is missing for milestones, so the cell falls back to an empty string.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MGantt, workingDays, type GanttColumn, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks = ref<GanttTask[]>([])
const columns: GanttColumn[] = [
  { key: 'name', label: 'Zadanie' },
  {
    key: 'work',
    label: 'Dni rob.',
    width: 90,
    align: 'end',
    format: (t) => (t.end ? String(workingDays(t.start, t.end)) : ''),
  },
]
</script>

<template>
  <MGantt v-model:tasks="tasks" :columns="columns" :calendar="{}" class="h-96" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { workingDays } from '@m3ui-vue/m3ui-vue/gantt'

const from = ref('2026-03-02')
const to = ref('2026-03-13')
const days = computed(() => workingDays(from.value, to.value))
</script>

<template>
  <p>{{ days }}</p>
</template>
```

### Scenario: working days left to a shipping deadline

A helper in a composable; the holidays are an argument, not a constant.

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { workingDays } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ today: string; deadline: string; holidays: string[] }>()
const left = computed(() => Math.max(0, workingDays(props.today, props.deadline, { holidays: props.holidays }) - 1))
</script>

<template>
  <span>{{ left }} dni roboczych do terminu</span>
</template>
```

## Pitfalls

- Inclusive on both sides: the same day twice is 1 when it is a working day. Subtract 1 for "days between" (source: pkg:src/__tests__/ganttSchedule.test.ts:29).
- Passing the dates in the wrong order returns 0, not a negative number (checked by running; source: pkg:src/composables/ganttSchedule.ts:176-178).
- `{ workingDays: [...] }` lists weekdays, not a count: `[1, 2, 3, 4, 5]` is Monday to Friday, `0` is Sunday (source: pkg:src/composables/ganttSchedule.ts:46-50).
- It does not know a country's holidays; supply them yourself as `YYYY-MM-DD` strings (source: pkg:src/composables/ganttSchedule.ts:168-170).
- Not for durations of datetime tasks: those are fractions of a day (use `taskSpan` and divide) (source: pkg:src/composables/ganttSchedule.ts:109-113).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/gantt/MGantt.vue ; site: https://m3ui.dev/components/gantt/mgantt (Functions list).
- Example apps that use it: `roadmap` schedules with a Monday to Friday calendar (https://m3ui.dev/examples/roadmap).
