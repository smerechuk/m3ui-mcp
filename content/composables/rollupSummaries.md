---
name: rollupSummaries
kind: function
entry: "@m3ui-vue/m3ui-vue/gantt"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [scheduleTasks, criticalPath, taskSpan, useGantt, MGantt]
keywords: [rollup, summary task, parent task, phase, wbs, progress, weighted progress, hierarchy, subtasks, zadanie nadrzędne, podsumowanie, faza, postęp ważony, podzadania, hierarchia, struktura prac]
sources:
  - "pkg:src/composables/ganttSchedule.ts"
  - "pkg:src/__tests__/ganttSchedule.test.ts"
  - "pkg:src/components/MGantt.vue"
  - "pkg:src/gantt.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md:403"
  - "docs@b784151:src/pages/components/gantt/MGantt.vue"
  - "docs@b784151:src/examples/roadmap/RoadmapExample.vue"
  - "https://m3ui.dev/components/gantt/mgantt.md"
verified: { by: "v06-gantt", at: "2026-11-28", method: "test-read" }
---

## Summary

Pure function that gives every summary task (one that has children through `parentId`) the span of its children, deepest summaries first, and a progress weighted by duration; it returns the same array when nothing changes (source: pkg:src/composables/ganttSchedule.ts:115-164).

## Usage

- `MGantt` already rolls summaries up for what it draws and for every array it emits, so you do not call this to feed the chart (source: pkg:src/components/MGantt.vue:145-146; pkg:src/components/MGantt.vue:155-157).
- Use it when you show or store tasks outside the chart: a progress figure, a report, saving after an import, or before `criticalPath` on tasks that did not come from the chart (the roadmap demo rolls up before computing the finish) (source: docs@b784151:src/examples/roadmap/RoadmapExample.vue:47; docs@b784151:src/examples/roadmap/RoadmapExample.vue:59).
- A task is a summary when another task names it as `parentId`, or when its `type` is `'summary'` (source: pkg:src/composables/ganttSchedule.ts:75-81).

## Lifecycle and SSR

- No Vue or DOM, safe on the server (source: pkg:src/composables/ganttSchedule.ts:1-4).
- Not auto-imported in Nuxt; import from `@m3ui-vue/m3ui-vue/gantt` (source: nuxt:dist/module.mjs:66-69).

## Behavior

- Start is the earliest child start and end the latest child end, at any depth; the result is date-only only if every child is date-only, else datetimes (source: pkg:src/composables/ganttSchedule.ts:131-151). Test: a nested summary gets `2026-01-05` to `2026-01-12`, its parent `2026-01-05` to `2026-01-21` (source: pkg:src/__tests__/ganttSchedule.test.ts:38-48).
- Progress is a rounded integer, the duration-weighted average of the children's progress (a child with no progress counts as 0; a milestone has weight 0, other tasks at least 1 ms) (source: pkg:src/composables/ganttSchedule.ts:143-145; pkg:src/composables/ganttSchedule.ts:152). Test: a 100 % child of 2 days with a 0 % child of 6 days gives `25` (source: pkg:src/__tests__/ganttSchedule.test.ts:42-47).
- A summary that has the `'summary'` type but no children is left as it is, and so is one whose children have no valid start (source: pkg:src/composables/ganttSchedule.ts:127; pkg:src/composables/ganttSchedule.ts:148).
- A cycle in `parentId` does not loop forever: the task being visited is returned as it is (source: pkg:src/composables/ganttSchedule.ts:129).
- Unchanged tasks keep their identity, and when none changes the input array itself comes back, so `rollupSummaries(rollupSummaries(x)) === rollupSummaries(x)` (source: pkg:src/composables/ganttSchedule.ts:153; pkg:src/composables/ganttSchedule.ts:157-163; pkg:src/__tests__/ganttSchedule.test.ts:49-52).

## Examples

### Minimal: derive the dates of a phase

```vue
<script setup lang="ts">
import { rollupSummaries, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks: GanttTask[] = [
  { id: 'phase', name: 'Faza 1', start: '2026-01-01', end: '2026-01-01' },
  { id: 'a', name: 'A', start: '2026-01-05', end: '2026-01-06', parentId: 'phase', progress: 100 },
  { id: 'b', name: 'B', start: '2026-01-07', end: '2026-01-12', parentId: 'phase', progress: 0 },
]
const phase = rollupSummaries(tasks).find((t) => t.id === 'phase')!
</script>

<template>
  <p>{{ phase.name }}: {{ phase.start }} – {{ phase.end }}, {{ phase.progress }}%</p>
</template>
```

### Typical: overall progress next to a read-only chart

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MProgressBar } from '@m3ui-vue/m3ui-vue'
import { MGantt, rollupSummaries, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ tasks: GanttTask[] }>()
const rolled = computed(() => rollupSummaries(props.tasks))
// summaries at the top carry the weighted figure of their branch; this is a plain average of those roots
const roots = computed(() => rolled.value.filter((t) => !t.parentId))
const overall = computed(() => {
  const list = roots.value.filter((t) => t.progress !== undefined)
  return list.length ? Math.round(list.reduce((sum, t) => sum + (t.progress ?? 0), 0) / list.length) : 0
})
</script>

<template>
  <MProgressBar :value="overall" />
  <MGantt :tasks="rolled" readonly class="h-80" />
</template>
```

### Advanced: save only when something really changed

Because the same array comes back when nothing changed, an identity check avoids a needless write after an import or a manual edit of task dates.

```vue
<script setup lang="ts">
import { watch } from 'vue'
import { rollupSummaries, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks = defineModel<GanttTask[]>({ required: true })
const emit = defineEmits<{ save: [GanttTask[]] }>()

watch(tasks, (current) => {
  const next = rollupSummaries(current)
  if (next === current) return          // dates and progress of phases already match
  tasks.value = next
  emit('save', next)
})
</script>

<template>
  <slot />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { rollupSummaries, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const { data } = await useFetch<GanttTask[]>('/api/plan', { default: () => [] })
const tasks = computed(() => rollupSummaries(data.value))
</script>

<template>
  <MGantt :tasks="tasks" readonly class="h-80" />
</template>
```

### Scenario: phase progress in a list

Each zone of a stocktake is a phase; the header shows its weighted progress without a second source of truth.

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { rollupSummaries, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ tasks: GanttTask[] }>()
const phases = computed(() => {
  const rolled = rollupSummaries(props.tasks)
  const parents = new Set(rolled.map((t) => t.parentId).filter(Boolean))
  return rolled.filter((t) => parents.has(t.id))
})
</script>

<template>
  <ul>
    <li v-for="p in phases" :key="p.id">{{ p.name }}: {{ p.progress ?? 0 }}%</li>
  </ul>
</template>
```

## Pitfalls

- A summary ends the day before a trailing date-only milestone: for a child ending 5 January and a milestone on 9 January, a phase got `end: '2026-01-08'` (checked by running; inferred from source: pkg:src/composables/ganttSchedule.ts:139-151, because a milestone span is zero-length at midnight and the end is exclusive).
- Progress is rounded to an integer and a child without `progress` counts as 0, so an unreported child pulls the average down (source: pkg:src/composables/ganttSchedule.ts:145; pkg:src/composables/ganttSchedule.ts:152).
- It does not read `dependencies`: moving a summary's children by links is `scheduleTasks`' job (source: pkg:src/composables/ganttSchedule.ts:119-164).
- The summary's own `start`/`end`/`progress` in your data are overwritten in the output whenever its children disagree; do not treat them as editable inputs (source: pkg:src/composables/ganttSchedule.ts:153).
- `parentId` pointing to a missing id leaves the task a plain top-level task, and a missing parent is never created (inferred from source: pkg:src/composables/ganttSchedule.ts:75-78).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/gantt/MGantt.vue ; site: https://m3ui.dev/components/gantt/mgantt.
- Example apps that use it: `roadmap` (https://m3ui.dev/examples/roadmap).
