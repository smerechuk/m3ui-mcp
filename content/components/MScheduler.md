---
name: MScheduler
category: advanced
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MScheduler }
related: [MCalendar, MResourceTimeline, MGantt, MTimePicker, MDatePicker]
keywords: [scheduler, week view, day view, time grid, timetable, all day, calendar grid]
sources:
  - "pkg:src/components/MScheduler.vue:1-495"
  - "pkg:src/__tests__/MScheduler.test.ts:14-122"
  - "pkg:src/composables/useLocale.ts:17-19"
  - "pkg:src/composables/useLocale.ts:158-160"
  - "pkg:src/composables/useLocale.ts:889-891"
  - "pkg:src/composables/useLocale.ts:954-956"
  - "pkg:src/__tests__/ssr.test.ts:105-117"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:71-75"
  - "lib@cdd6293:CHANGELOG.md:1447-1459"
  - "lib@cdd6293:CHANGELOG.md:1610"
  - "docs@e5c48b9:src/pages/components/advanced/MScheduler.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MScheduler` renders a week or single-day time-grid calendar with minute-accurate event positioning, side-by-side column splitting for overlapping timed events, an all-day / multi-day bar row, a live current-time indicator, and `v-model:date` / `v-model:view` synchronization (source: pkg:src/components/MScheduler.vue:37-105; pkg:src/components/MScheduler.vue:203-305; pkg:src/__tests__/MScheduler.test.ts:35-87). Not an M3 spec component.

## Usage

### When to use

- Displaying timed appointments, shifts, deliveries, or itineraries in a 1-day or 7-day hourly grid where overlapping items must sit side by side (source: pkg:src/components/MScheduler.vue:251-299; pkg:src/__tests__/MScheduler.test.ts:43-52).
- Combining timed events with all-day or multi-day spanning bars in one calendar (source: pkg:src/components/MScheduler.vue:203-237; pkg:src/__tests__/MScheduler.test.ts:59-81).

### When not to use

- High-level monthly overview without hourly slots: use `MCalendar`.
- Assigning time blocks across multiple people/rooms/docks on horizontal swimlanes: use `MResourceTimeline`.
- Project task dependencies and critical path: use `MGantt`.

## Anatomy and variants

- Root `<div class="flex flex-col overflow-hidden rounded-lg border border-outline-variant">` with a wrapping header toolbar and a scrollable CSS grid body (source: pkg:src/components/MScheduler.vue:337-369).
- Header toolbar (`bg-surface-container`): previous/next `MIconButton` controls (36px size), Today pill button, localized date-range or full-day `<h3>` title, and a segmented Day/Week toggle (`v-model:view`) (source: pkg:src/components/MScheduler.vue:339-366).
- Sticky day header row (`sticky top-0 z-20`): `4rem` gutter plus 1 (`day`) or 7 (`week`, `minmax(5.5rem, 1fr)`) day buttons; today's header highlights in `bg-primary-container/30` with a `bg-primary` circular date badge (source: pkg:src/components/MScheduler.vue:198-200; pkg:src/components/MScheduler.vue:371-390).
- All-day band (`data-scheduler-all-day`): rendered only when at least one visible all-day or multi-day event exists; stacks overlapping bars (`data-scheduler-bar`) across `1.5rem` grid lanes with `‹` / `›` indicators when clipped at week boundaries (source: pkg:src/components/MScheduler.vue:212-237; pkg:src/components/MScheduler.vue:393-424).
- Time grid: hourly rows from `startHour` (default `7`) to `endHour` (default `22`) at `hourHeight` px per hour (default `56`), timed event buttons (`data-scheduler-event`), and an optional `bg-error` `nowIndicator` line (`data-scheduler-now`) across today's column (source: pkg:src/components/MScheduler.vue:83-92; pkg:src/components/MScheduler.vue:427-491).
- Single scoped slot `#event` receiving `{ event, allDay }`, used for both all-day bars and timed blocks (source: pkg:src/components/MScheduler.vue:107-112; pkg:src/components/MScheduler.vue:417; pkg:src/components/MScheduler.vue:475).

## Behavior

- **Event classification**: `allDay: true` or any event whose `end` minus 1 ms falls on a different calendar date than `start` goes to the all-day bar row; an event ending at `00:00` of the next day stays in the time grid of its start day (source: pkg:src/components/MScheduler.vue:203-208; pkg:src/__tests__/MScheduler.test.ts:83-87).
- **Timed overlap layout**: timed events are clipped to `[startHour, endHour]`, clamped to at least 15 minutes (and minimum `20px` rendered height minus 2px gap), grouped into overlapping clusters, and laid out side-by-side (`width: calc(100% / columns - 4px)`) (source: pkg:src/components/MScheduler.vue:251-299; pkg:src/components/MScheduler.vue:466-470; pkg:src/__tests__/MScheduler.test.ts:35-57).
- **Navigation and day drill-down**: prev/next buttons step by 7 days (`week`) or 1 day (`day`) and emit `update:date` (`YYYY-MM-DD`); in `week` view, clicking any day header switches to `day` view for that date (`update:date` and `update:view`) (source: pkg:src/components/MScheduler.vue:185-193; pkg:src/__tests__/MScheduler.test.ts:89-113).
- **Grid clicks**: clicking an empty area in a day column emits `slotClick` with `{ date, hour }` floored to the clicked hour row (`startHour .. endHour - 1`); clicking an all-day bar (`@click`) or a timed event (`@click.stop`) emits `eventClick` with `SchedulerEvent` without bubbling timed clicks to `slotClick` (source: pkg:src/components/MScheduler.vue:315-319; pkg:src/components/MScheduler.vue:415; pkg:src/components/MScheduler.vue:473).
- **Live clock**: updates the current timestamp every 60 seconds via an interval timer after mounting and clears the timer on unmount (source: pkg:src/components/MScheduler.vue:164-167).
- **Locale**: `locale` overrides `useLocale().lang` for `Intl.DateTimeFormat`; label props (`prevLabel`, `nextLabel`, `todayLabel`, `dayViewLabel`, `weekViewLabel`, `allDayLabel`) fall back to `useLocale()` keys (`previous`, `next`, `today`, `dayView`, `weekView`, `allDay`) (source: pkg:src/components/MScheduler.vue:97; pkg:src/components/MScheduler.vue:341-364; pkg:src/components/MScheduler.vue:395).

## Styling

- Event `color` maps to M3 container tokens with a 3px colored left border: `primary` (default), `secondary`, `tertiary`, `error`, and `success` (source: pkg:src/components/MScheduler.vue:321-330; pkg:src/components/MScheduler.vue:405-406; pkg:src/components/MScheduler.vue:463-464).
- Week view enforces `minmax(5.5rem, 1fr)` per day column inside an `overflow-auto` wrapper so narrow viewports scroll horizontally rather than collapsing columns (source: pkg:src/components/MScheduler.vue:198-200; pkg:src/components/MScheduler.vue:368-369; lib@cdd6293:CHANGELOG.md:1454).
- **Height contract**: root is `flex flex-col overflow-hidden rounded-lg border` and the grid sits in a `min-h-0 flex-1 overflow-auto` wrapper with the day-header row `sticky top-0`. With no height on the component the grid is `(endHour - startHour) * hourHeight` px tall (default 15 h x 56 px = 840 px) and never scrolls; give the root a fixed or constrained height (`class="h-[600px]"`, or `flex-1` in a flex column) to get internal scrolling with the sticky day headers. The inner `min-w-fit` block makes week view scroll horizontally once the 4rem time gutter plus 7 x 5.5rem columns do not fit (source: pkg:src/components/MScheduler.vue:198-201; pkg:src/components/MScheduler.vue:366-371).

## Accessibility

- Header controls, view switches, day headers (in `week` view), all-day bars, and timed event blocks are native `<button type="button">` elements; day headers set `tabindex="-1"` when already in `day` view (source: pkg:src/components/MScheduler.vue:341-389; pkg:src/components/MScheduler.vue:401-479).
- All-day bars set `aria-label` to `event.title`, and timed event blocks set `aria-label` to `"<title>, <start – end>"` (source: pkg:src/components/MScheduler.vue:413; pkg:src/components/MScheduler.vue:471).
- Empty time-grid columns are clickable `<div>` elements (`@click`), so `slotClick` is pointer-only and has no keyboard slot activation (inferred from source: pkg:src/components/MScheduler.vue:434-442).

## SSR / Nuxt

- Renders on SSR without a DOM (`ssr.test.ts`); the live clock interval only runs inside the client mount hook (source: pkg:src/__tests__/ssr.test.ts:105-117; pkg:src/components/MScheduler.vue:166).
- When `date` is omitted, initial state uses `new Date()`, so pass an explicit `date` (`YYYY-MM-DD`) and `:now-indicator="false"` when strict SSR/client determinism across time zones is needed (inferred from source: pkg:src/components/MScheduler.vue:138; pkg:src/components/MScheduler.vue:164-168).
- Auto-imported in Nuxt as `<MScheduler>` (source: nuxt:dist/module.mjs:71-75).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MScheduler } from '@m3ui-vue/m3ui-vue'

const events = [
  { id: 1, title: 'Morning standup', start: '2026-11-27T09:00', end: '2026-11-27T09:45' },
  { id: 2, title: 'Pallet receiving', start: '2026-11-27T11:00', end: '2026-11-27T13:00', color: 'tertiary' as const },
]
</script>

<template>
  <MScheduler date="2026-11-27" :events="events" />
</template>
```

### Typical: controlled date/view, all-day spans, and slot creation

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MScheduler } from '@m3ui-vue/m3ui-vue'

const date = ref('2026-11-27')
const view = ref<'week' | 'day'>('week')
const events = ref<{ id: number; title: string; start: string; end: string; allDay?: boolean; color: 'primary' | 'secondary' | 'tertiary' | 'error' | 'success' }[]>([
  { id: 1, title: 'Black Friday rush', start: '2026-11-27', end: '2026-11-29', allDay: true, color: 'error' },
  { id: 2, title: 'Courier wave 1', start: '2026-11-27T08:30', end: '2026-11-27T10:00', color: 'primary' },
  { id: 3, title: 'Stock transfer', start: '2026-11-27T09:15', end: '2026-11-27T11:00', color: 'secondary' },
])

function addSlot(payload: { date: string; hour: number }) {
  const hh = String(payload.hour).padStart(2, '0')
  const next = String(payload.hour + 1).padStart(2, '0')
  events.value.push({
    id: Date.now(),
    title: 'New booking',
    start: `${payload.date}T${hh}:00`,
    end: `${payload.date}T${next}:00`,
    color: 'success',
  })
}
</script>

<template>
  <MScheduler
    v-model:date="date"
    v-model:view="view"
    :events="events"
    :start-hour="6"
    :end-hour="20"
    :week-starts-on="1"
    @slot-click="addSlot"
  />
</template>
```

### Advanced: custom event rendering in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const date = ref('2026-11-27')
const events = [
  { id: 'r1', title: 'Dock 1 · DPD', start: '2026-11-27T10:00', end: '2026-11-27T12:00', color: 'primary' as const },
  { id: 'r2', title: 'Stocktake', start: '2026-11-26', end: '2026-11-28', allDay: true, color: 'tertiary' as const },
]
</script>

<template>
  <MScheduler
    v-model:date="date"
    :events="events"
    locale="de-DE"
    :hour-height="64"
    today-label="Today"
    day-view-label="Day"
    week-view-label="Week"
    all-day-label="All day"
  >
    <template #event="{ event, allDay }">
      <div class="flex items-center gap-1 truncate text-label-small">
        <span class="font-semibold">{{ event.title }}</span>
        <span v-if="allDay" class="opacity-70">(all day)</span>
      </div>
    </template>
  </MScheduler>
</template>
```

## Pitfalls

- Date-only strings (`2026-11-27`) are parsed as local midnight, while timed strings without an offset (`2026-11-27T09:30`) also parse as local time; for `allDay: true` events `end` is **inclusive**, whereas for timed events `end` is **exclusive** (source: pkg:src/components/MScheduler.vue:26-31; pkg:src/components/MScheduler.vue:117-119; pkg:src/components/MScheduler.vue:221-223).
- Timed events outside `[startHour, endHour]` are filtered out completely, while events that start earlier and overlap `[startHour, endHour]` are clipped at `startHour` (source: pkg:src/components/MScheduler.vue:264; pkg:src/components/MScheduler.vue:283-284; pkg:src/__tests__/MScheduler.test.ts:54-57).
- `slotClick` emits whole integer `hour` values (`Math.floor`), ignoring minutes within the hour cell (source: pkg:src/components/MScheduler.vue:315-318).
- **Hydration with `date` omitted**: `currentDate` and the `now` ref (also used for the today highlight and now indicator) are created from `new Date()` during setup, so a server and browser in different time zones can render different weeks or today columns; pass `date` explicitly and `:now-indicator="false"` when that matters (the interval itself starts only in `onMounted`) (source: pkg:src/components/MScheduler.vue:137-138; pkg:src/components/MScheduler.vue:164-168).
- **Minimum sizes**: a timed event is treated as at least 15 minutes long and its block is at least 20 px high, so zero-length or very short events still show; events that cross midnight, or `allDay` events, are moved to the all-day row instead of the time grid (source: pkg:src/components/MScheduler.vue:203-209; pkg:src/components/MScheduler.vue:262; pkg:src/components/MScheduler.vue:285).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/advanced/MScheduler.vue and https://m3ui.dev/components/advanced/mscheduler
- Used by example app: `travel` (https://m3ui.dev/examples).
