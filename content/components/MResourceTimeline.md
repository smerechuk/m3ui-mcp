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
keywords: [resource timeline, schedule, shifts, bookings, roster, capacity, conflicts, lanes, harmonogram zasobów, zmiany, rezerwacje, obłożenie, konflikty]
sources:
  - "pkg:src/components/MResourceTimeline.vue:1-110"
  - "pkg:src/components/MResourceTimeline.vue:115-268"
  - "pkg:src/components/MResourceTimeline.vue:270-443"
  - "pkg:src/components/MResourceTimeline.vue:444-700"
  - "pkg:src/components/MResourceTimeline.vue:702-887"
  - "pkg:src/components/MResourceTimeline.vue:889-1055"
  - "pkg:src/composables/useResourceTimeline.ts:1-76"
  - "pkg:src/__tests__/MResourceTimeline.test.ts:38-118"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@5999b7c:CHANGELOG.md:175-187"
  - "lib@5999b7c:CHANGELOG.md:404"
  - "docs@b784151:src/pages/components/gantt/MResourceTimeline.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MResourceTimeline` displays one row per resource (people, loading docks, packing stations, tables, or machines) grouped under collapsible headers, with draggable and resizable bookings arranged into non-overlapping lanes and flagged when exceeding resource `capacity` (source: pkg:src/components/MResourceTimeline.vue:1-29; pkg:src/components/MResourceTimeline.vue:170-260).

## Usage

### When to use

- Shift planning, dock/gate booking calendars, packing station assignments, or table reservation timelines where multiple bookings belong to resources and overlaps must be stacked or prevented (source: pkg:src/components/MResourceTimeline.vue:3-13; docs@b784151:src/pages/components/gantt/MResourceTimeline.vue).
- Interactive drag-to-create time ranges (`creatable` emitting `create`), cross-resource reassignment, and `workHours` / `calendar` shading (source: pkg:src/components/MResourceTimeline.vue:60-70).

### When not to use

- Dependent task trees with milestones, rolled-up summary tasks, or critical path analysis: use `MGantt`.
- Week/month calendar grids without a horizontal resource list: use `MScheduler` or `MCalendar`.

## Anatomy and variants

- **Root layout**: `<div class="m3-resource-timeline flex flex-col overflow-hidden rounded-md bg-surface text-on-surface">` with `#default` (`{ timeline }`) above a synchronized scroller (source: pkg:src/components/MResourceTimeline.vue:890-900).
- **Resource column**: sticky left column (`listWidth`, default `220` px, `0` hides it, resizable via a splitter handle) containing collapsible group headers (`group` slot) and resource rows (`resource` slot receiving `{ resource, events, hours }` with total booked hours) (source: pkg:src/components/MResourceTimeline.vue:902-963).
- **Timeline grid and booking blocks**: synchronized time header and off-time background (shading non-working days and hours outside `workHours`), plus positioned booking blocks (`#event` slot receiving `{ event, resource, selected, conflict }`) with a colored leading accent bar, resize handles (`start`/`end`), and (in the default content, when the block is wider than 72 px) a warning icon when conflicting (source: pkg:src/components/MResourceTimeline.vue:966-1048).
- **Empty state**: `#empty` slot centered in the visible timeline when `resources` is empty (source: pkg:src/components/MResourceTimeline.vue:1044-1048).

## Behavior

- **Lanes and conflicts**: overlapping bookings on the same resource automatically stack into separate vertical lanes (`laneHeight`, expanding the row beyond `rowHeight`), and any booking participating in a sweep exceeding `resource.capacity` (default `1`) is added to `conflicts` and outlined in `error` (source: pkg:src/components/MResourceTimeline.vue:186-242; pkg:src/__tests__/MResourceTimeline.test.ts:39-46).
- **Drag, resize, and `overlap="prevent"`**: dragging a booking moves it along time (snapped to `snap` minutes, default 15 when `pxPerDay >= 192`, or whole days for date-only bookings) and across resource rows; when `overlap="prevent"`, dropping onto a conflicting span cancels the move and emits `conflict` (source: pkg:src/components/MResourceTimeline.vue:439-442; pkg:src/components/MResourceTimeline.vue:563-658; pkg:src/__tests__/MResourceTimeline.test.ts:48-70).
- **Creating and panning**: with `creatable`, dragging across empty time (or 350ms long-press on touch) draws a dashed preview and emits `create` with `{ resourceId, start, end }`; clicking empty time emits `slot-click`; dragging on `readonly` or `draggable: false` bookings pans the timeline with a grabbing cursor (source: pkg:src/components/MResourceTimeline.vue:456-551; pkg:src/components/MResourceTimeline.vue:614-628; pkg:src/__tests__/MResourceTimeline.test.ts:72-117).
- **Undo/redo and spring transitions**: tracks up to 100 edits (`undo`, `redo`, Ctrl/Cmd + Z / Y) and animates non-dragged booking layout shifts (such as lane changes) via springs unless reduced motion is preferred (source: pkg:src/components/MResourceTimeline.vue:120-149; pkg:src/components/MResourceTimeline.vue:337-388).

## Styling

- Set an explicit height (for example `h-[460px]`) on `<MResourceTimeline>` so the internal scroller constrains height and row/event virtualization works (inferred from source: pkg:src/components/MResourceTimeline.vue:890-900).
- Booking tones (`primary`, `secondary`, `tertiary`, `error`, `success`, `neutral`) resolve from `event.color` first, falling back to `resource.color`, then `primary` (source: pkg:src/components/MResourceTimeline.vue:800-809).
- **Height contract**: same as `MGantt`: the root is `m3-resource-timeline flex flex-col overflow-hidden rounded-md` with a `min-h-0 flex-1` scroller; without a height on the root it grows to its content and never scrolls vertically, so give it `h-[460px]` (or `flex-1 min-h-0` in a sized flex parent) for the sticky header and vertical scroll. The default slot receives `{ timeline }` and renders above the scroller (the place for controls) (source: pkg:src/components/MResourceTimeline.vue:890-892).

## Accessibility

- Resource rows use `role="list"` / `role="listitem"`; group toggle buttons expose `aria-expanded`; each booking block is `role="button"` with `tabindex="0"`, `aria-pressed`, and a descriptive `aria-label` combining title, resource name, and time range (source: pkg:src/components/MResourceTimeline.vue:914-935; pkg:src/components/MResourceTimeline.vue:1001-1005).
- Keyboard controls on a focused booking: Left/Right move by one snap step, Shift + Left/Right resize end, Up/Down move to the adjacent resource row, Enter emits `event-dblclick`, Delete/Backspace removes (respecting `beforeDelete`), and Ctrl/Cmd + Z / Y undoes/redoes (source: pkg:src/components/MResourceTimeline.vue:743-782; pkg:src/__tests__/MResourceTimeline.test.ts:84-94).

## SSR / Nuxt

- Marked `ssr: caveats`: `extent` and the current-time line default to `Date.now()` when `start` / `now` are omitted, and initial horizontal scroll runs on mount (source: pkg:src/components/MResourceTimeline.vue:273; pkg:src/components/MResourceTimeline.vue:870-878).
- Auto-imported in Nuxt as `<MResourceTimeline>` from `@m3ui-vue/m3ui-vue/gantt` with no external peer dependencies (source: nuxt:dist/module.mjs:56-61).
- No `<ClientOnly>` is required: browser-only work (non-passive `touchmove` listener and the initial `scrollLeft` jump to `start`, today or the first event) is in `onMounted`, so the server HTML starts at scroll 0; pass `start` (and `now`) explicitly so server and client agree on the extent and the now line across time zones (source: pkg:src/components/MResourceTimeline.vue:870-878; pkg:src/components/MResourceTimeline.vue:273).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MResourceTimeline, type TimelineEvent, type TimelineResource } from '@m3ui-vue/m3ui-vue/gantt'

const resources = ref<TimelineResource[]>([
  { id: 'r1', name: 'Rampa 1' },
  { id: 'r2', name: 'Rampa 2' },
])
const events = ref<TimelineEvent[]>([
  { id: 'e1', resourceId: 'r1', start: '2026-12-01T08:00', end: '2026-12-01T10:30', title: 'Dostawa DHL' },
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
  { id: 'd1', name: 'Rampa A', subtitle: 'Chłodnia', group: 'Przyjęcia', icon: 'local_shipping' },
  { id: 'd2', name: 'Rampa B', subtitle: 'Standard', group: 'Przyjęcia', icon: 'local_shipping', capacity: 2 },
  { id: 'p1', name: 'Stół 1', group: 'Pakowanie', icon: 'package_2', color: 'tertiary' },
])
const events = ref<TimelineEvent[]>([
  { id: 'b1', resourceId: 'd1', start: '2026-12-01T08:00', end: '2026-12-01T11:00', title: 'Palety EU' },
  { id: 'b2', resourceId: 'd2', start: '2026-12-01T09:00', end: '2026-12-01T12:00', title: 'Karton S' },
  { id: 'b3', resourceId: 'd2', start: '2026-12-01T10:00', end: '2026-12-01T13:00', title: 'Karton M' },
])

function onCreate(payload: { resourceId: string; start: string; end: string }) {
  events.value = [
    ...events.value,
    { id: `b${events.value.length + 1}`, title: 'Nowe okno', ...payload },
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
  { id: 'u1', name: 'Anna Nowak', subtitle: 'Kompletacja', group: 'Zmiana I', color: 'primary' as const },
  { id: 'u2', name: 'Piotr Kowalski', subtitle: 'Wózki', group: 'Zmiana I', color: 'secondary' as const },
])
const events = ref([
  { id: 's1', resourceId: 'u1', start: '2026-12-01T06:00', end: '2026-12-01T14:00', title: 'Strefa A' },
  { id: 's2', resourceId: 'u2', start: '2026-12-01T08:00', end: '2026-12-01T16:00', title: 'Wysoki skład' },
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
      @conflict="({ event }) => { conflictMsg = `Kolizja dla zmiany: ${event.title}` }"
    >
      <MGanttControls :scales="['hour', 'day']" />
      <template #resource="{ resource, hours }">
        <div class="min-w-0 flex-1">
          <div class="truncate text-body-medium text-on-surface">{{ resource.name }}</div>
          <div class="text-label-small text-on-surface-variant">{{ hours }} h zaplanowane</div>
        </div>
      </template>
    </MResourceTimeline>
  </div>
</template>
```

## Pitfalls

- When `creatable` is enabled and `readonly` is false, dragging on empty timeline space starts a new booking instead of panning; users pan via scrollbars, wheel, or dragging non-draggable bookings (source: pkg:src/components/MResourceTimeline.vue:462-476; pkg:src/components/MResourceTimeline.vue:968).
- Pass explicit `start` and `now` props in SSR/test setups; omitting both uses `Date.now()`, which can produce different initial scroll extents between server and client (source: pkg:src/components/MResourceTimeline.vue:273).
- When `overlap="prevent"`, dropping a booking onto an occupied resource only prevents the drop and emits `conflict`; if initial `events` already violate `capacity`, those conflicts still appear in `conflicts` and render with an error outline (source: pkg:src/components/MResourceTimeline.vue:215-222; pkg:src/components/MResourceTimeline.vue:647-654).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/gantt/MResourceTimeline.vue; site: https://m3ui.dev/components/gantt/mresourcetimeline.
- Example apps that use it: `shifts` (https://m3ui.dev/examples).
