---
name: useGantt
kind: composable
entry: "@m3ui-vue/m3ui-vue/gantt"
nuxt: { autoImport: true, name: useM3Gantt }
ssr: caveats
since: "1.3.0"
related: [MGantt, MGanttControls, useResourceTimeline, scheduleTasks, criticalPath, rollupSummaries]
keywords: [gantt, chart state, controls, injection, undo, redo, zoom, scroll to task, selection, add task, link tasks, template ref, stan wykresu, sterowanie wykresem, cofnij, ponów, zaznaczenie, dodaj zadanie, ścieżka krytyczna]
sources:
  - "pkg:src/composables/_useTimeAxis.ts"
  - "pkg:src/composables/useGantt.ts"
  - "pkg:src/components/MGantt.vue"
  - "pkg:src/components/MGanttControls.vue"
  - "pkg:src/components/MResourceTimeline.vue"
  - "pkg:src/gantt.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:411"
  - "docs@a6d865f:src/pages/composables/useGantt.vue"
  - "docs@a6d865f:src/components/demos/GanttStatusBar.vue"
  - "https://m3ui.dev/composables/usegantt.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

Injects the enclosing `<MGantt>`'s state and controls (`GanttContext`) into a component rendered in its default slot; it throws `useGantt() must be called inside <MGantt>` anywhere else (source: pkg:src/composables/useGantt.ts:97-105).

## Usage

- Use it for your own panels inside the chart: a status strip, extra toolbar buttons, a task editor that reads the selection and calls `updateTask`. The chart gives the same object three ways: this composable (from a descendant), the default slot prop `{ gantt }`, and the template ref (`defineExpose`) (source: pkg:src/components/MGantt.vue:1328; pkg:src/components/MGantt.vue:1296; pkg:src/components/MGantt.vue:1323).
- From the component that renders `<MGantt>` itself the composable cannot work, because the chart is the provider and that component is its parent: use the template ref or `<MGantt v-slot="{ gantt }">` there (inferred from source: pkg:src/components/MGantt.vue:1296; pkg:src/composables/useGantt.ts:101-103).
- Through the template ref the refs are unwrapped (`chart.value.tasks` is an array); from the composable they are `ComputedRef`s (`gantt.tasks.value`) (source: docs@a6d865f:src/pages/composables/useGantt.vue:43-45; pkg:src/composables/useGantt.ts:23-67).
- `MGanttControls` is built on the same state through a second injection key, which `MResourceTimeline` provides too; this composable is MGantt-only (source: pkg:src/components/MGanttControls.vue:39-41; pkg:src/components/MGantt.vue:1297-1303).

## Returns

Grouped; the exact signature is generated from the library.

- State (computed refs): `tasks` (as drawn: summaries rolled up, and the live preview while a bar is dragged), `selection`, `scale`, `readonly`, `canUndo`, `canRedo`, `collapsed`, `gridCollapsed`, `criticalPath`; plus `pxPerDay` as a readonly ref (source: pkg:src/components/MGantt.vue:146; pkg:src/components/MGantt.vue:1264-1294).
- View: `zoomIn`, `zoomOut`, `setScale`, `fit`, `scrollToDate`, `scrollToTask`, `toggle`, `expandAll`, `collapseAll`, `setGridCollapsed` (source: pkg:src/components/MGantt.vue:1264-1294).
- Editing, each an undoable step: `addTasks`, `updateTask`, `removeTasks`, `link`, `unlink`, `schedule`, `undo`, `redo`, `setSelection` (selection itself is not in the history) (source: pkg:src/components/MGantt.vue:155-171; pkg:src/components/MGantt.vue:576-613).
- `dateAt(clientX)`: the day (`YYYY-MM-DD`, snapped to whole days) under a page x, for drops (source: pkg:src/components/MGantt.vue:614-618).

## Lifecycle and SSR

- It is a plain `inject`: call it synchronously in `setup` of a descendant, before any `await`; outside setup Vue warns and the error above is thrown (checked by running: the `[Vue warn]` and the error text) (source: pkg:src/composables/useGantt.ts:101-103).
- No side effects and nothing to clean up; the chart owns the state. History is kept in the chart and capped at 100 steps (source: pkg:src/components/MGantt.vue:155-160).
- On the server it works the same as long as the chart is rendered above; the pixel-based helpers (`dateAt`, `scrollTo*`, `fit`) are for the browser after mount (inferred from source: pkg:src/components/MGantt.vue:614-618; pkg:src/components/MGantt.vue:300-302).
- Hydration: the chart reads the clock in setup. The today line comes from `Date.now()` taken when the axis is created (a different instant on the server and in the browser), and the extent of an empty chart is today too. Without `today` the line's `left` can differ between server HTML and client render; pass a fixed `today` string (or `:today="null"` to hide the line) for markup that is stable across SSR, and render the chart inside `<ClientOnly>` if it must show the real "now". Short dates in the task list add the year only when it differs from `new Date().getFullYear()` (source: pkg:src/composables/_useTimeAxis.ts:50-55; pkg:src/components/MGantt.vue:93-94; pkg:src/components/MGantt.vue:277; pkg:src/components/MGantt.vue:1047-1054) (inferred: the mismatch itself was not run).
- The context is built in setup and holds no timers; the chart removes its own listeners in `onBeforeUnmount`, and the axis clears its 60 s "now" interval and `ResizeObserver` (source: pkg:src/components/MGantt.vue:1315-1321; pkg:src/composables/_useTimeAxis.ts:210-224).
- Nuxt: auto-imported as `useM3Gantt` (source: nuxt:dist/module.mjs:66-69).

## Behavior

- Every editing call goes through the chart's own commit: summaries are rolled up, `update:tasks` is emitted with a new array, and the step lands in the undo history (source: pkg:src/components/MGantt.vue:155-162).
- `updateTask(id, patch)` takes a partial task or a function `(task) => task`; with `schedule="auto"` it then re-runs `scheduleTasks` (source: pkg:src/components/MGantt.vue:588-592).
- `addTasks(tasks, { after })` inserts after a task and its whole subtree, or appends; it does not re-run the scheduler (source: pkg:src/components/MGantt.vue:576-587).
- `removeTasks(ids)` also removes children and the dependencies pointing at removed tasks, asks `beforeDelete` first, skips tasks with `deletable: false` and emits `delete`; it is `async` at runtime although typed `void` (source: pkg:src/components/MGantt.vue:593-610).
- `link(from, to, type?, lag?)` makes `to` depend on `from`, and quietly does nothing when the link is not allowed: same task, a task and its descendants, a duplicate, a cycle, a task with `linkable: false`, or a `readonly` chart; it emits `link` on success (source: pkg:src/components/MGantt.vue:554-572).
- `schedule(options)` runs `scheduleTasks` once with the chart's `calendar`, merged with `options` (source: pkg:src/components/MGantt.vue:611-613).
- `scrollToTask(id)` unfolds the collapsed parents that hide the task, then scrolls row and bar into view (smoothly unless reduced motion is asked) (source: pkg:src/components/MGantt.vue:309-332).
- `criticalPath` is always computed, so reading it does not require the `critical-path` prop (source: pkg:src/components/MGantt.vue:342-343).

## Examples

### Minimal: a status strip

Place the component in the chart's default slot.

```vue
<!-- GanttStatus.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import { useGantt } from '@m3ui-vue/m3ui-vue/gantt'

const gantt = useGantt()
const selected = computed(() => gantt.tasks.value.find((t) => t.id === gantt.selection.value[0]))
</script>

<template>
  <p class="px-4 py-2 text-body-medium">
    Koniec planu: {{ gantt.criticalPath.value.finish || '–' }}
    <span v-if="selected"> · {{ selected.name }}: luz {{ gantt.criticalPath.value.slack[selected.id] }} dni</span>
  </p>
</template>
```

The host:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MGantt, MGanttControls, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'
import GanttStatus from './GanttStatus.vue'

const tasks = ref<GanttTask[]>([])
</script>

<template>
  <MGantt v-model:tasks="tasks" class="h-96">
    <MGanttControls />
    <GanttStatus />
  </MGantt>
</template>
```

### Typical: toolbar buttons that edit the plan

```vue
<!-- GanttActions.vue -->
<script setup lang="ts">
import { MButton } from '@m3ui-vue/m3ui-vue'
import { useGantt } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ today: string }>()
const gantt = useGantt()

function addAfterSelection() {
  const id = crypto.randomUUID()
  gantt.addTasks({ id, name: 'Nowe zadanie', start: props.today, end: props.today }, { after: gantt.selection.value[0] })
  gantt.setSelection([id])
  gantt.scrollToTask(id)
}
</script>

<template>
  <div class="flex flex-wrap gap-2 px-4 py-2">
    <MButton variant="tonal" icon="add" :disabled="gantt.readonly.value" @click="addAfterSelection">Dodaj zadanie</MButton>
    <MButton variant="text" icon="event_repeat" :disabled="gantt.readonly.value" @click="gantt.schedule({ mode: 'asap' })">Przelicz</MButton>
    <MButton variant="text" icon="undo" :disabled="!gantt.canUndo.value" @click="gantt.undo()">Cofnij</MButton>
  </div>
</template>
```

### Advanced: from outside the chart, with the template ref

The host cannot call the composable, so it reads the exposed context. `ref` values are already unwrapped here.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MGantt, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks = ref<GanttTask[]>([])
const chart = ref<InstanceType<typeof MGantt> | null>(null)

function showBottleneck() {
  const id = chart.value?.criticalPath.tasks[0]
  if (!id) return
  chart.value?.setSelection([id])
  chart.value?.scrollToTask(id)
}
</script>

<template>
  <MButton variant="outlined" icon="priority_high" @click="showBottleneck">Pokaż wąskie gardło</MButton>
  <MGantt ref="chart" v-model:tasks="tasks" critical-path class="h-96" />
</template>
```

### The slot prop instead of a child component

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MGantt, MGanttControls, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks = ref<GanttTask[]>([])
</script>

<template>
  <MGantt v-slot="{ gantt }" v-model:tasks="tasks" class="h-96">
    <MGanttControls />
    <MButton variant="text" icon="fit_screen" @click="gantt.fit()">Dopasuj</MButton>
  </MGantt>
</template>
```

### Nuxt

The composable is `useM3Gantt`; the component that calls it must still be a descendant of `<MGantt>`.

```vue
<!-- nuxt -->
<!-- GanttCount.vue -->
<script setup lang="ts">
const gantt = useM3Gantt()
const done = computed(() => gantt.tasks.value.filter((t) => (t.progress ?? 0) >= 100).length)
</script>

<template>
  <p>Zakończone: {{ done }} z {{ gantt.tasks.value.length }}</p>
</template>
```

### Scenario: slack of the selected stocktake zone

A thin panel in the manager's planning page; it only reads the chart's state.

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { useGantt } from '@m3ui-vue/m3ui-vue/gantt'

const gantt = useGantt()
const zone = computed(() => gantt.tasks.value.find((t) => t.id === gantt.selection.value[0]))
const slack = computed(() => (zone.value ? gantt.criticalPath.value.slack[zone.value.id] : undefined))
</script>

<template>
  <p v-if="zone" role="status">
    {{ zone.name }}: {{ slack === 0 ? 'na ścieżce krytycznej' : `zapas ${slack} dni` }}
  </p>
</template>
```

## Pitfalls

- Called from the component that renders `<MGantt>`, or after an `await`, it throws. Use a child component, `v-slot="{ gantt }"` or the template ref (source: pkg:src/composables/useGantt.ts:101-103).
- Remember `.value` on the composable's fields, in templates too: `gantt` is a plain object, so Vue does not unwrap the refs inside it (`gantt.tasks.value`) (inferred from source: pkg:src/composables/useGantt.ts:23-67).
- `tasks` is the preview during a drag and is not what the chart last emitted; persist from `update:tasks` (source: pkg:src/components/MGantt.vue:146; pkg:src/components/MGantt.vue:839).
- `addTasks`, `updateTask` and `removeTasks` do not check `readonly`; only `link` does. Disable your own buttons with `gantt.readonly.value` (inferred from source: pkg:src/components/MGantt.vue:554-556; pkg:src/components/MGantt.vue:576-610).
- Ids are yours: `addTasks` does not generate or check them. A duplicate id makes selection and dependencies ambiguous (inferred from source: pkg:src/components/MGantt.vue:576-587).
- `dateAt` always returns a whole day, even in hour scale; `useResourceTimeline().dateAt` returns a datetime (source: pkg:src/components/MGantt.vue:614-618; pkg:src/components/MResourceTimeline.vue:842-845).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/composables/useGantt.vue ; site: https://m3ui.dev/composables/usegantt.
- Example apps that use it: none (checked in the `roadmap` and `shifts` sources).
