---
name: MResourceTimeline
category: gantt
entry: "@m3ui-vue/m3ui-vue/gantt"
m3: null
since: "1.3.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MResourceTimeline }
related: [MGantt, MGanttControls, useResourceTimeline, MTimePicker, MDatePicker]
keywords: [resource timeline, schedule, shifts, bookings, roster, capacity, conflicts, lanes]
sources:
  - "pkg:src/components/MResourceTimeline.vue:1-112"
  - "pkg:src/components/MResourceTimeline.vue:117-270"
  - "pkg:src/components/MResourceTimeline.vue:272-445"
  - "pkg:src/components/MResourceTimeline.vue:446-702"
  - "pkg:src/components/MResourceTimeline.vue:704-889"
  - "pkg:src/components/MResourceTimeline.vue:891-1057"
  - "pkg:src/composables/useResourceTimeline.ts:1-76"
  - "pkg:src/__tests__/MResourceTimeline.test.ts:38-118"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:71-76"
  - "lib@cdd6293:CHANGELOG.md:892-904"
  - "lib@cdd6293:CHANGELOG.md:1121"
  - "docs@e5c48b9:src/pages/components/gantt/MResourceTimeline.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MResourceTimeline` displays one row per resource (people, loading docks, packing stations, tables, or machines) grouped under collapsible headers, with draggable and resizable bookings arranged into non-overlapping lanes and flagged when exceeding resource `capacity` (source: pkg:src/components/MResourceTimeline.vue:1-30; pkg:src/components/MResourceTimeline.vue:172-262).

## Usage

### When to use

- Shift planning, dock/gate booking calendars, packing station assignments, or table reservation timelines where multiple bookings belong to resources and overlaps must be stacked or prevented (source: pkg:src/components/MResourceTimeline.vue:4-14; docs@e5c48b9:src/pages/components/gantt/MResourceTimeline.vue).
- Interactive drag-to-create time ranges (`creatable` emitting `create`), cross-resource reassignment, and `workHours` / `calendar` shading (source: pkg:src/components/MResourceTimeline.vue:62-72).

### When not to use

- Dependent task trees with milestones, rolled-up summary tasks, or critical path analysis: use `MGantt`.
- Week/month calendar grids without a horizontal resource list: use `MScheduler` or `MCalendar`.

## Anatomy and variants

- **Root layout**: `<div class="m3-resource-timeline flex flex-col overflow-hidden rounded-md bg-surface text-on-surface">` with `#default` (`{ timeline }`) above a synchronized scroller (source: pkg:src/components/MResourceTimeline.vue:892-902).
- **Resource column**: sticky left column (`listWidth`, default `220` px, `0` hides it, resizable via a splitter handle) containing collapsible group headers (`group` slot) and resource rows (`resource` slot receiving `{ resource, events, hours }` with total booked hours) (source: pkg:src/components/MResourceTimeline.vue:904-965).
- **Timeline grid and booking blocks**: synchronized time header and off-time background (shading non-working days and hours outside `workHours`), plus positioned booking blocks (`#event` slot receiving `{ event, resource, selected, conflict }`) with a colored leading accent bar, resize handles (`start`/`end`), and (in the default content, when the block is wider than 72 px) a warning icon when conflicting (source: pkg:src/components/MResourceTimeline.vue:968-1050).
- **Empty state**: `#empty` slot centered in the visible timeline when `resources` is empty (source: pkg:src/components/MResourceTimeline.vue:1046-1050).

## Behavior

- **Lanes and conflicts**: overlapping bookings on the same resource automatically stack into separate vertical lanes (`laneHeight`, expanding the row beyond `rowHeight`), and any booking participating in a sweep exceeding `resource.capacity` (default `1`) is added to `conflicts` and outlined in `error` (source: pkg:src/components/MResourceTimeline.vue:188-244; pkg:src/__tests__/MResourceTimeline.test.ts:39-46).
- **Drag, resize, and `overlap="prevent"`**: dragging a booking moves it along time (snapped to `snap` minutes, default 15 when `pxPerDay >= 192`, or whole days for date-only bookings) and across resource rows; when `overlap="prevent"`, dropping onto a conflicting span cancels the move and emits `conflict` (source: pkg:src/components/MResourceTimeline.vue:441-444; pkg:src/components/MResourceTimeline.vue:565-660; pkg:src/__tests__/MResourceTimeline.test.ts:48-70).
- **Creating and panning**: with `creatable`, dragging across empty time (or 350ms long-press on touch) draws a dashed preview and emits `create` with `{ resourceId, start, end }`; clicking empty time emits `slot-click`; dragging on `readonly` or `draggable: false` bookings pans the timeline with a grabbing cursor (source: pkg:src/components/MResourceTimeline.vue:458-553; pkg:src/components/MResourceTimeline.vue:616-630; pkg:src/__tests__/MResourceTimeline.test.ts:72-117).
- **Undo/redo and spring transitions**: tracks up to 100 edits (`undo`, `redo`, Ctrl/Cmd + Z / Y) and animates non-dragged booking layout shifts (such as lane changes) via springs unless reduced motion is preferred (source: pkg:src/components/MResourceTimeline.vue:122-151; pkg:src/components/MResourceTimeline.vue:339-390).

## Styling

- Set an explicit height (for example `h-[460px]`) on `<MResourceTimeline>` so the internal scroller constrains height and row/event virtualization works (inferred from source: pkg:src/components/MResourceTimeline.vue:892-902).
- Booking tones (`primary`, `secondary`, `tertiary`, `error`, `success`, `neutral`) resolve from `event.color` first, falling back to `resource.color`, then `primary` (source: pkg:src/components/MResourceTimeline.vue:802-811).
- **Height contract**: same as `MGantt`: the root is `m3-resource-timeline flex flex-col overflow-hidden rounded-md` with a `min-h-0 flex-1` scroller; without a height on the root it grows to its content and never scrolls vertically, so give it `h-[460px]` (or `flex-1 min-h-0` in a sized flex parent) for the sticky header and vertical scroll. The default slot receives `{ timeline }` and renders above the scroller (the place for controls) (source: pkg:src/components/MResourceTimeline.vue:892-894).

## Accessibility

- Resource rows use `role="list"` / `role="listitem"`; group toggle buttons expose `aria-expanded`; each booking block is `role="button"` with `tabindex="0"`, `aria-pressed`, and a descriptive `aria-label` combining title, resource name, and time range (source: pkg:src/components/MResourceTimeline.vue:916-937; pkg:src/components/MResourceTimeline.vue:1003-1007).
- Keyboard controls on a focused booking: Left/Right move by one snap step, Shift + Left/Right resize end, Up/Down move to the adjacent resource row, Enter emits `event-dblclick`, Delete/Backspace removes (respecting `beforeDelete`), and Ctrl/Cmd + Z / Y undoes/redoes (source: pkg:src/components/MResourceTimeline.vue:745-784; pkg:src/__tests__/MResourceTimeline.test.ts:84-94).

## SSR / Nuxt

- Marked `ssr: caveats`: `extent` and the current-time line default to `Date.now()` when `start` / `now` are omitted, and initial horizontal scroll runs on mount (source: pkg:src/components/MResourceTimeline.vue:275; pkg:src/components/MResourceTimeline.vue:872-880).
- Auto-imported in Nuxt as `<MResourceTimeline>` from `@m3ui-vue/m3ui-vue/gantt` with no external peer dependencies (source: nuxt:dist/module.mjs:71-76).
- No `<ClientOnly>` is required: browser-only work (non-passive `touchmove` listener and the initial `scrollLeft` jump to `start`, today or the first event) is in `onMounted`, so the server HTML starts at scroll 0; pass `start` (and `now`) explicitly so server and client agree on the extent and the now line across time zones (source: pkg:src/components/MResourceTimeline.vue:872-880; pkg:src/components/MResourceTimeline.vue:275).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MResourceTimeline, type TimelineEvent, type TimelineResource } from '@m3ui-vue/m3ui-vue/gantt'

const resources = ref<TimelineResource[]>([
  { id: 'r1', name: 'Dock 1' },
  { id: 'r2', name: 'Dock 2' },
])
const events = ref<TimelineEvent[]>([
  { id: 'e1', resourceId: 'r1', start: '2026-12-01T08:00', end: '2026-12-01T10:30', title: 'DHL delivery' },
])
</script>

<template>
  <MResourceTimeline v-model:events="events" :resources="resources" start="2026-12-01T06:00" class="h-72 border border-outline-variant" />
</template>
```

### Typical: grouped resources, capacity, work hours, and creatable bookings

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MGanttControls, MResourceTimeline, type TimelineEvent, type TimelineResource } from '@m3ui-vue/m3ui-vue/gantt'

const resources = ref<TimelineResource[]>([
  { id: 'd1', name: 'Dock A', subtitle: 'Cold store', group: 'Receiving', icon: 'local_shipping' },
  { id: 'd2', name: 'Dock B', subtitle: 'Standard', group: 'Receiving', icon: 'local_shipping', capacity: 2 },
  { id: 'p1', name: 'Table 1', group: 'Packing', icon: 'package_2', color: 'tertiary' },
])
const events = ref<TimelineEvent[]>([
  { id: 'b1', resourceId: 'd1', start: '2026-12-01T08:00', end: '2026-12-01T11:00', title: 'EUR pallets' },
  { id: 'b2', resourceId: 'd2', start: '2026-12-01T09:00', end: '2026-12-01T12:00', title: 'Box S' },
  { id: 'b3', resourceId: 'd2', start: '2026-12-01T10:00', end: '2026-12-01T13:00', title: 'Box M' },
])

function onCreate(payload: { resourceId: string; start: string; end: string }) {
  events.value = [
    ...events.value,
    { id: `b${events.value.length + 1}`, title: 'New slot', ...payload },
  ]
}
</script>

<template>
  <MResourceTimeline
    v-model:events="events"
    :resources="resources"
    :work-hours="[6, 18]"
    start="2026-12-01T06:00"
    now="2026-12-01T09:30"
    overlap="prevent"
    creatable
    class="h-96 border border-outline-variant"
    @create="onCreate"
  >
    <MGanttControls :scales="['hour', 'day', 'week']" />
  </MResourceTimeline>
</template>
```

### Advanced: shift roster with custom resource hours and conflict notice in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const resources = ref([
  { id: 'u1', name: 'Anna Smith', subtitle: 'Picking', group: 'Shift 1', color: 'primary' as const },
  { id: 'u2', name: 'Peter Smith', subtitle: 'Forklifts', group: 'Shift 1', color: 'secondary' as const },
])
const events = ref([
  { id: 's1', resourceId: 'u1', start: '2026-12-01T06:00', end: '2026-12-01T14:00', title: 'Zone A' },
  { id: 's2', resourceId: 'u2', start: '2026-12-01T08:00', end: '2026-12-01T16:00', title: 'High-bay storage' },
])
const conflictMsg = ref('')
</script>

<template>
  <div class="flex flex-col gap-2">
    <p v-if="conflictMsg" class="text-body-small text-error">{{ conflictMsg }}</p>
    <MResourceTimeline
      v-model:events="events"
      :resources="resources"
      start="2026-12-01T05:00"
      now="2026-12-01T10:00"
      overlap="prevent"
      class="h-80 border border-outline-variant"
      @conflict="({ event }) => { conflictMsg = `Conflict for the shift: ${event.title}` }"
    >
      <MGanttControls :scales="['hour', 'day']" />
      <template #resource="{ resource, hours }">
        <div class="min-w-0 flex-1">
          <div class="truncate text-body-medium text-on-surface">{{ resource.name }}</div>
          <div class="text-label-small text-on-surface-variant">{{ hours }} h planned</div>
        </div>
      </template>
    </MResourceTimeline>
  </div>
</template>
```

## Pitfalls

- When `creatable` is enabled and `readonly` is false, dragging on empty timeline space starts a new booking instead of panning; users pan via scrollbars, wheel, or dragging non-draggable bookings (source: pkg:src/components/MResourceTimeline.vue:464-478; pkg:src/components/MResourceTimeline.vue:970).
- Pass explicit `start` and `now` props in SSR/test setups; omitting both uses `Date.now()`, which can produce different initial scroll extents between server and client (source: pkg:src/components/MResourceTimeline.vue:275).
- When `overlap="prevent"`, dropping a booking onto an occupied resource only prevents the drop and emits `conflict`; if initial `events` already violate `capacity`, those conflicts still appear in `conflicts` and render with an error outline (source: pkg:src/components/MResourceTimeline.vue:217-224; pkg:src/components/MResourceTimeline.vue:649-656).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/gantt/MResourceTimeline.vue; site: https://m3ui.dev/components/gantt/mresourcetimeline.
- Example apps that use it: `shifts` (https://m3ui.dev/examples).
