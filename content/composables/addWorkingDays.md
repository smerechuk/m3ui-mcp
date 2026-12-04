---
name: addWorkingDays
kind: function
entry: "@m3ui-vue/m3ui-vue/gantt"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [workingDays, scheduleTasks, criticalPath, taskSpan, MGantt]
keywords: [add working days, business days, due date, deadline, next working day, previous working day, holidays, calendar, termin, dodaj dni robocze, następny dzień roboczy, poprzedni dzień roboczy, święta, kalendarz, data realizacji]
sources:
  - "pkg:src/composables/ganttSchedule.ts"
  - "pkg:src/composables/_ganttTime.ts"
  - "pkg:src/__tests__/ganttSchedule.test.ts"
  - "pkg:src/gantt.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:412"
  - "docs@a6d865f:src/pages/components/gantt/MGantt.vue"
  - "https://m3ui.dev/components/gantt/mgantt.md"
verified: { by: "v06-gantt", at: "2026-11-28", method: "test-read" }
---

## Summary

Returns the date `n` working days after `date` (before it when `n` is negative) as `YYYY-MM-DD`, skipping weekends and holidays of a `GanttCalendar`; with `n = 0` a day off moves to the next working day (source: pkg:src/composables/ganttSchedule.ts:181-193).

## Usage

- Use it for due dates and "ready by" dates counted in business days, and to normalise a start date to a working day (`addWorkingDays(date, 0, calendar)`), the way `scheduleTasks` does with a calendar (source: pkg:src/composables/ganttSchedule.ts:298).
- Same calendar object as `<MGantt :calendar>`: `workingDays` (0 Sunday to 6 Saturday, default Monday to Friday) and `holidays` (`YYYY-MM-DD`) (source: pkg:src/composables/ganttSchedule.ts:46-50; pkg:src/composables/ganttSchedule.ts:168-170).
- It returns a date-only string, even when you pass a datetime; the one exception is a calendar with an empty `workingDays`, which hands back the argument untouched (checked by running; source: pkg:src/composables/ganttSchedule.ts:184-185; pkg:src/composables/ganttSchedule.ts:192).

## Lifecycle and SSR

- Synchronous and free of Vue, safe on the server (source: pkg:src/composables/ganttSchedule.ts:1-4).
- Not auto-imported in Nuxt; import from `@m3ui-vue/m3ui-vue/gantt` (source: nuxt:dist/module.mjs:66-69).

## Behavior

- The start date is first moved forward to a working day (also for negative `n`), then the function steps one day at a time in the direction of `n` and counts only working days (source: pkg:src/composables/ganttSchedule.ts:185-191).
- Tests: Friday 2026-03-06 plus 1 is Monday 2026-03-09; Saturday plus 0 is Monday; with a holiday on that Monday the result is Tuesday; Monday minus 1 is the Friday before (source: pkg:src/__tests__/ganttSchedule.test.ts:27-34).
- A calendar with an empty `workingDays` list returns the date unchanged (instead of looping forever) (source: pkg:src/composables/ganttSchedule.ts:184).
- A non-integer `n` is rounded in effect up: the loop runs while more than 0 steps remain, so `1.5` counts as 2 working days (inferred from source: pkg:src/composables/ganttSchedule.ts:188-191).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { addWorkingDays } from '@m3ui-vue/m3ui-vue/gantt'

const due = addWorkingDays('2026-03-06', 1) // Friday + 1 working day = '2026-03-09'
</script>

<template>
  <p>Termin: {{ due }}</p>
</template>
```

### Typical: due date with holidays from settings

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { addWorkingDays } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ orderedAt: string; leadDays: number; holidays: string[] }>()
const due = computed(() => addWorkingDays(props.orderedAt, props.leadDays, { holidays: props.holidays }))
</script>

<template>
  <span>Gotowe do: {{ due }}</span>
</template>
```

### Advanced: lay out a chain of tasks by hand

When tasks do not need a dependency graph, step through working days directly and build date-only tasks (the `end` is inclusive, so a task of `d` days ends `d - 1` working days after its start).

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MGantt, addWorkingDays, type GanttCalendar, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ start: string; steps: { id: string; name: string; days: number }[] }>()
const calendar: GanttCalendar = { workingDays: [1, 2, 3, 4, 5] }

const tasks = computed<GanttTask[]>(() => {
  let cursor = addWorkingDays(props.start, 0, calendar)
  return props.steps.map((s) => {
    const end = addWorkingDays(cursor, s.days - 1, calendar)
    const task: GanttTask = { id: s.id, name: s.name, start: cursor, end }
    cursor = addWorkingDays(end, 1, calendar)
    return task
  })
})
</script>

<template>
  <MGantt :tasks="tasks" :calendar="calendar" readonly class="h-80" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { addWorkingDays } from '@m3ui-vue/m3ui-vue/gantt'

const from = ref('2026-03-02')
const plus = ref(5)
const result = computed(() => addWorkingDays(from.value, plus.value))
</script>

<template>
  <p>{{ result }}</p>
</template>
```

### Scenario: planned shipping day

The cut-off hour and the holiday list are decided elsewhere; this only turns "N working days" into a date for display.

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { addWorkingDays } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ packedOn: string; transitDays: number; holidays: string[] }>()
const eta = computed(() => addWorkingDays(props.packedOn, props.transitDays, { holidays: props.holidays }))
</script>

<template>
  <span>Dostawa do {{ eta }}</span>
</template>
```

## Pitfalls

- The input is normalised to a working day first, so `addWorkingDays('2026-03-07', 1)` (a Saturday) is Tuesday, not Monday: Saturday becomes Monday with `n` ignored, then one working day is added (inferred from source: pkg:src/composables/ganttSchedule.ts:185-191).
- A holiday must be written exactly `YYYY-MM-DD`; other shapes are silently not matched (inferred from source: pkg:src/composables/ganttSchedule.ts:169).
- The result is a date string with no time: do not feed it back as a datetime task start unless you accept midnight (source: pkg:src/composables/ganttSchedule.ts:192).
- For a task's length use `end = addWorkingDays(start, days - 1)`, because task `end` is the last day included (source: pkg:src/composables/ganttSchedule.ts:20-21; pkg:src/composables/ganttSchedule.ts:299).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/gantt/MGantt.vue ; site: https://m3ui.dev/components/gantt/mgantt (Functions list).
- Example apps that use it: `roadmap` (https://m3ui.dev/examples/roadmap).
