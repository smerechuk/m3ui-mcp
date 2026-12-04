---
name: useResourceTimeline
kind: composable
entry: "@m3ui-vue/m3ui-vue/gantt"
nuxt: { autoImport: true, name: useM3ResourceTimeline }
ssr: caveats
since: "1.3.0"
related: [MResourceTimeline, MGanttControls, useGantt, taskSpan]
keywords: [resource timeline, bookings, shifts, conflicts, capacity, schedule rows, drag and drop, template ref, injection, undo, add event, grafik zmian, rezerwacje, konflikty, pojemność, zasoby, stanowiska, dodaj rezerwację, cofnij, przeciągnij i upuść]
sources:
  - "pkg:src/composables/_useTimeAxis.ts"
  - "pkg:src/composables/useResourceTimeline.ts"
  - "pkg:src/components/MResourceTimeline.vue"
  - "pkg:src/components/MGantt.vue"
  - "pkg:src/__tests__/MResourceTimeline.test.ts"
  - "pkg:src/gantt.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:411"
  - "docs@a6d865f:src/pages/composables/useGantt.vue"
  - "docs@a6d865f:src/pages/components/gantt/MResourceTimeline.vue"
  - "https://m3ui.dev/composables/usegantt.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

Injects the enclosing `<MResourceTimeline>`'s state and controls (`ResourceTimelineContext`) into a component rendered in its default slot; it throws `useResourceTimeline() must be called inside <MResourceTimeline>` anywhere else (source: pkg:src/composables/useResourceTimeline.ts:43-76).

## Usage

- Use it for panels inside the timeline: a conflicts strip, a "jump to the next clash" button, a quick-add form, an undo bar. The same context is available as the default slot prop `{ timeline }` and through the template ref (source: pkg:src/components/MResourceTimeline.vue:891; pkg:src/components/MResourceTimeline.vue:851; pkg:src/components/MResourceTimeline.vue:886).
- The component that renders `<MResourceTimeline>` itself cannot call it (it is the provider's parent); use the template ref there, which exposes the same members with refs unwrapped (source: pkg:src/components/MResourceTimeline.vue:851; docs@a6d865f:src/pages/composables/useGantt.vue:43-45).
- It is the resource counterpart of `useGantt`, documented on the same page upstream (source: docs@a6d865f:src/pages/composables/useGantt.vue:74-75).
- The context has bookings, not resources: the list of rows is the `resources` prop you already hold (source: pkg:src/composables/useResourceTimeline.ts:43-67).

## Returns

Grouped; the exact signature is generated from the library.

- State (computed refs): `events` (as drawn, with the live preview while a booking is dragged), `selection`, `conflicts` (a `Set` of event ids), `scale`, `canUndo`, `canRedo`; `pxPerDay` as a readonly ref (source: pkg:src/components/MResourceTimeline.vue:119; pkg:src/components/MResourceTimeline.vue:823-835).
- View: `zoomIn`, `zoomOut`, `setScale`, `scrollToDate`, `scrollToEvent` (source: pkg:src/components/MResourceTimeline.vue:836-838).
- Editing, each an undoable step: `addEvents`, `updateEvent` (partial or function), `removeEvents`; plus `undo`, `redo` and `setSelection` (selection itself is not in the history) (source: pkg:src/components/MResourceTimeline.vue:127-140; pkg:src/components/MResourceTimeline.vue:156-160; pkg:src/components/MResourceTimeline.vue:724-737).
- Geometry: `dateAt(clientX)` returns the time under a page x as a local datetime, snapped to the timeline's snap step; `resourceAt(clientY)` returns the resource row under a page y (source: pkg:src/components/MResourceTimeline.vue:842-849).

## Lifecycle and SSR

- A plain `inject`: call it synchronously in a descendant's `setup`, before any `await` (source: pkg:src/composables/useResourceTimeline.ts:72-76).
- Nothing to dispose; the timeline owns the state and an undo history of up to 100 steps (source: pkg:src/components/MResourceTimeline.vue:127-131).
- `dateAt` and `resourceAt` read the pointer position against the DOM and make sense only in the browser (inferred from source: pkg:src/components/MResourceTimeline.vue:842-849).
- Hydration: the today line uses `Date.now()` taken in setup unless you pass the `now` prop (a fixed string gives stable markup, `:now="null"` hides the line), and the start of the view falls back to `Date.now()` without `start` or `now`. Time labels go through `Intl.DateTimeFormat` with the chart's language, so the server and the browser must agree on the time zone for a datetime without a zone to print the same (source: pkg:src/composables/_useTimeAxis.ts:50-55; pkg:src/components/MResourceTimeline.vue:273; pkg:src/components/MResourceTimeline.vue:289; pkg:src/components/MResourceTimeline.vue:718) (inferred: the mismatch itself was not run).
- Cleanup belongs to the component: its `touchmove` listener, window pointer listeners, spring frame and the axis interval and `ResizeObserver` are removed on unmount; the context itself holds nothing (source: pkg:src/components/MResourceTimeline.vue:879-884; pkg:src/composables/_useTimeAxis.ts:219-224).
- Nuxt: auto-imported as `useM3ResourceTimeline` (source: nuxt:dist/module.mjs:66-69).

## Behavior

- `conflicts` holds every booking in a resource's row that is running together with more than that resource's `capacity` (default 1); a sweep over start times, so all the overlapping bookings are flagged, not only the later one (source: pkg:src/components/MResourceTimeline.vue:203-222). Test: two overlapping bookings of a resource with capacity 1 are flagged, those of a capacity 2 resource are not (source: pkg:src/__tests__/MResourceTimeline.test.ts:39-46).
- A date-only booking `end` is the last day, inclusive; a datetime `end` is the moment it ends, as in `taskSpan` (source: pkg:src/composables/useResourceTimeline.ts:11-12; pkg:src/components/MResourceTimeline.vue:172-178).
- `addEvents` and `updateEvent` commit directly. The `overlap="prevent"` refusal belongs to drags and keys, so the API can create a conflict that the user could not (inferred from source: pkg:src/components/MResourceTimeline.vue:596; pkg:src/components/MResourceTimeline.vue:724-729).
- `removeEvents` skips bookings with `deletable: false`, asks `beforeDelete` first and is `async` at runtime although typed `void` (source: pkg:src/components/MResourceTimeline.vue:730-737).
- `scrollToEvent(id)` unfolds the group that hides the booking's resource, then scrolls to it (source: pkg:src/components/MResourceTimeline.vue:783-790).

## Examples

### Minimal: a conflicts strip

```vue
<!-- ConflictsStrip.vue -->
<script setup lang="ts">
import { useResourceTimeline } from '@m3ui-vue/m3ui-vue/gantt'

const timeline = useResourceTimeline()
</script>

<template>
  <p class="px-4 py-2 text-body-medium" role="status">
    {{ timeline.conflicts.value.size ? `Konflikty: ${timeline.conflicts.value.size}` : 'Brak konfliktów' }}
  </p>
</template>
```

The host:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MResourceTimeline, MGanttControls, type TimelineEvent, type TimelineResource } from '@m3ui-vue/m3ui-vue/gantt'
import ConflictsStrip from './ConflictsStrip.vue'

defineProps<{ resources: TimelineResource[] }>()
const events = ref<TimelineEvent[]>([])
</script>

<template>
  <MResourceTimeline v-model:events="events" :resources="resources" class="h-96">
    <MGanttControls />
    <ConflictsStrip />
  </MResourceTimeline>
</template>
```

### Typical: jump to the next conflict

```vue
<!-- NextConflict.vue -->
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { useResourceTimeline } from '@m3ui-vue/m3ui-vue/gantt'

const timeline = useResourceTimeline()
const at = ref(0)

function next() {
  const ids = [...timeline.conflicts.value]
  if (!ids.length) return
  at.value = (at.value + 1) % ids.length
  const id = ids[at.value]!
  timeline.setSelection([id])
  timeline.scrollToEvent(id)
}
</script>

<template>
  <MButton variant="text" icon="warning" :disabled="!timeline.conflicts.value.size" @click="next">Następny konflikt</MButton>
</template>
```

### Advanced: drop a job from a list onto the timeline

The host drives the timeline through the template ref, using `dateAt` and `resourceAt` to turn the drop point into a booking.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MResourceTimeline, type TimelineEvent, type TimelineResource } from '@m3ui-vue/m3ui-vue/gantt'

const props = defineProps<{ resources: TimelineResource[]; jobs: { id: string; title: string; hours: number }[] }>()
const events = ref<TimelineEvent[]>([])
const timeline = ref<InstanceType<typeof MResourceTimeline> | null>(null)

const pad = (n: number) => String(n).padStart(2, '0')
function plusHours(local: string, hours: number) {
  const d = new Date(local)                 // 'YYYY-MM-DDTHH:mm' is read as local time
  d.setHours(d.getHours() + hours)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function onDrop(e: DragEvent) {
  const job = props.jobs.find((j) => j.id === e.dataTransfer?.getData('text/plain'))
  const resource = timeline.value?.resourceAt(e.clientY)
  const start = timeline.value?.dateAt(e.clientX)
  if (!job || !resource || !start) return
  timeline.value?.addEvents({ id: crypto.randomUUID(), resourceId: resource.id, start, end: plusHours(start, job.hours), title: job.title })
}
</script>

<template>
  <ul>
    <li v-for="j in jobs" :key="j.id" draggable="true" @dragstart="$event.dataTransfer?.setData('text/plain', j.id)">{{ j.title }}</li>
  </ul>
  <div @dragover.prevent @drop.prevent="onDrop">
    <MResourceTimeline ref="timeline" v-model:events="events" :resources="resources" class="h-96" />
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<!-- BookedCount.vue -->
<script setup lang="ts">
const timeline = useM3ResourceTimeline()
</script>

<template>
  <p>Rezerwacji: {{ timeline.events.value.length }}</p>
</template>
```

### Scenario: shift plan of packing stations

The manager plans who or what staffs each station. Rows are stations from settings; the strip only reads clashes (a station that holds one shift at a time).

```vue
<!-- StationConflicts.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import { MChip } from '@m3ui-vue/m3ui-vue'
import { useResourceTimeline } from '@m3ui-vue/m3ui-vue/gantt'

const timeline = useResourceTimeline()
const count = computed(() => timeline.conflicts.value.size)
</script>

<template>
  <MChip v-if="count" tone="error" icon="warning">Nakładające się zmiany: {{ count }}</MChip>
</template>
```

## Pitfalls

- Not usable in the component that renders `<MResourceTimeline>`, nor after an `await` in `setup`; it throws. Use a child, `v-slot="{ timeline }"` or the template ref (source: pkg:src/composables/useResourceTimeline.ts:72-76).
- `conflicts` flags nothing for bookings with an unparsable `start` (they are left out of the layout) (source: pkg:src/components/MResourceTimeline.vue:170-178).
- `events` is the live preview during a drag; persist from `update:events`, not from this field (source: pkg:src/components/MResourceTimeline.vue:119).
- There is no `fit` or `resources` member in this context; zooming to everything is `MGanttControls`' button, which uses a separate injection (source: pkg:src/composables/useResourceTimeline.ts:43-67; pkg:src/components/MResourceTimeline.vue:852-883).
- `dateAt` returns a datetime (`YYYY-MM-DDTHH:mm`), while `useGantt().dateAt` returns a whole day; a date-only booking needs the first 10 characters (source: pkg:src/components/MResourceTimeline.vue:842-845; pkg:src/components/MGantt.vue:614-618).
- `addEvents` does not generate ids and does not check for duplicates or for `overlap="prevent"` (inferred from source: pkg:src/components/MResourceTimeline.vue:724-726).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/composables/useGantt.vue (the `useResourceTimeline()` table) ; site: https://m3ui.dev/composables/usegantt.
- Component page: https://m3ui.dev/components/gantt/mresourcetimeline. The `shifts` example app uses `MResourceTimeline` (https://m3ui.dev/examples/shifts).
