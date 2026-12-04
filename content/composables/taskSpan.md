---
name: taskSpan
kind: function
entry: "@m3ui-vue/m3ui-vue/gantt"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [scheduleTasks, rollupSummaries, workingDays, useGantt, MGantt, MResourceTimeline]
keywords: [task span, duration, start end, milliseconds, exclusive end, date only, milestone, overlap, position, bar, rozpiętość zadania, czas trwania, początek koniec, milisekundy, kamień milowy, nakładanie, pozycja paska]
sources:
  - "pkg:src/composables/ganttSchedule.ts"
  - "pkg:src/composables/_ganttTime.ts"
  - "pkg:src/components/MGantt.vue"
  - "pkg:src/components/MResourceTimeline.vue"
  - "pkg:src/gantt.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:412"
  - "docs@a6d865f:src/pages/components/gantt/MGantt.vue"
  - "https://m3ui.dev/components/gantt/mgantt.md"
verified: { by: "v06-gantt", at: "2026-11-28", method: "source-read" }
---

## Summary

Turns a task's `start`/`end`/`type` into `{ start, end, dateOnly }`, with times in epoch milliseconds and `end` exclusive: a date-only end runs to the next midnight, and a milestone (or a task without `end`) has a zero-length span (source: pkg:src/composables/ganttSchedule.ts:87-95).

## Usage

- Use it for your own arithmetic on tasks: durations, overlap tests, positioning something over the timeline. It is the normalisation `MGantt` itself uses for bars and `MResourceTimeline` for bookings (source: pkg:src/components/MGantt.vue:264-274; pkg:src/components/MResourceTimeline.vue:170-178).
- The argument is `Pick<GanttTask, 'start' | 'end' | 'type'>`, so a booking `{ start, end }` works too (source: pkg:src/composables/ganttSchedule.ts:88).

## Returns

| Field | Meaning |
|---|---|
| `start` | Epoch ms of `start` in local time (`NaN` when it is not a valid date) (source: pkg:src/composables/_ganttTime.ts:17-31) |
| `end` | Exclusive end in epoch ms; never before `start` (source: pkg:src/composables/ganttSchedule.ts:94) |
| `dateOnly` | `true` when `start` is `YYYY-MM-DD`; decided by `start` only (source: pkg:src/composables/ganttSchedule.ts:90) |

## Lifecycle and SSR

- Pure. Results depend on the runtime time zone, because dates are read as local times (source: pkg:src/composables/_ganttTime.ts:17-31).
- Not auto-imported in Nuxt; import from `@m3ui-vue/m3ui-vue/gantt` (source: nuxt:dist/module.mjs:66-69).

## Behavior

- `{ start: '2026-03-02', end: '2026-03-03' }` spans two whole days: from local midnight of the 2nd to midnight of the 4th (source: pkg:src/composables/ganttSchedule.ts:92-93).
- A datetime `end` is used as written; ISO strings with a zone are converted to the instant (source: pkg:src/composables/ganttSchedule.ts:93; pkg:src/composables/_ganttTime.ts:30).
- `end` before `start` is clamped to `start`, giving a zero-length span (checked by running; source: pkg:src/composables/ganttSchedule.ts:94).
- `type: 'milestone'` ignores `end`; no `end` at all does the same (source: pkg:src/composables/ganttSchedule.ts:91).
- The internal `taskDays` and `spanDates` helpers that build on it are not exported in the gantt entry export lists; use `end - start` over `86_400_000` for a length in days (inferred from source: pkg:src/composables/ganttSchedule.ts:98-113; pkg:src/gantt.ts:5-7).

## Examples

### Minimal: length in hours

```vue
<script setup lang="ts">
import { taskSpan } from '@m3ui-vue/m3ui-vue/gantt'

const span = taskSpan({ start: '2026-03-02T08:00', end: '2026-03-02T16:30' })
const hours = (span.end - span.start) / 3_600_000 // 8.5
</script>

<template>
  <p>{{ hours }} h</p>
</template>
```

### Typical: do two tasks overlap?

Spans are half-open `[start, end)`, so back-to-back tasks do not overlap.

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { taskSpan, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ a: GanttTask; b: GanttTask }>()
const overlap = computed(() => {
  const x = taskSpan(props.a)
  const y = taskSpan(props.b)
  return x.start < y.end && y.start < x.end
})
</script>

<template>
  <p>{{ overlap ? 'Nakładają się' : 'Rozłączne' }}</p>
</template>
```

### Advanced: a share-of-range marker for a custom view

Place something along a range with `taskSpan`, for example a thin bar showing how much of a week a task covers. Works for date-only and datetime tasks alike.

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { taskSpan, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ task: GanttTask; rangeStart: string; rangeEnd: string }>()
const style = computed(() => {
  const range = taskSpan({ start: props.rangeStart, end: props.rangeEnd })
  const span = taskSpan(props.task)
  const total = range.end - range.start || 1
  const left = Math.max(0, (span.start - range.start) / total)
  const right = Math.min(1, (span.end - range.start) / total)
  return { marginInlineStart: `${left * 100}%`, inlineSize: `${Math.max(0, right - left) * 100}%` }
})
</script>

<template>
  <div class="h-2 rounded-full bg-surface-container-highest">
    <div class="h-2 rounded-full bg-primary" :style="style" />
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { taskSpan } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ start: string; end?: string }>()
const days = computed(() => {
  const s = taskSpan({ start: props.start, end: props.end })
  return Math.round((s.end - s.start) / 86_400_000)
})
</script>

<template>
  <span>{{ days }} dni</span>
</template>
```

## Pitfalls

- `end` is exclusive in milliseconds, but a date-only `end` in the data is inclusive: the span of a one-day task (`end` equal to `start`) is 24 h, not 0 (source: pkg:src/composables/ganttSchedule.ts:92-93).
- `dateOnly` follows `start`; with a date-only `start` and a datetime `end` the end is taken as written (source: pkg:src/composables/ganttSchedule.ts:90-93).
- A 23 h or 25 h day on a daylight-saving change makes `(end - start) / 86_400_000` fractional; round it when you mean calendar days (inferred from source: pkg:src/composables/_ganttTime.ts:49-54).
- An invalid `start` returns `NaN` fields rather than throwing; test with `Number.isFinite(span.start)` as the chart does (source: pkg:src/composables/ganttSchedule.ts:326; pkg:src/composables/_ganttTime.ts:18-19).
- An unparsable `end` on a valid `start` gives `end: NaN` (it is not clamped to `start`, so "never before `start`" holds only for valid dates); check `Number.isFinite(span.end)` as well (checked by running; source: pkg:src/composables/ganttSchedule.ts:92-94).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/gantt/MGantt.vue ; site: https://m3ui.dev/components/gantt/mgantt (Functions list).
