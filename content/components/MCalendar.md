---
name: MCalendar
category: advanced
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCalendar }
related: [MScheduler, MDatePicker, MCalendarHeatmap, MAvailabilityCalendar, MTimeline]
keywords: [calendar, month grid, monthly calendar, events, schedule, date click, kalendarz, kalendarz miesięczny, siatka miesiąca, wydarzenia, terminarz]
sources:
  - "pkg:src/components/MCalendar.vue:1-200"
  - "pkg:src/composables/useLocale.ts:19-20"
  - "pkg:src/composables/useLocale.ts:84-85"
  - "pkg:src/composables/useLocale.ts:664-665"
  - "pkg:src/composables/useLocale.ts:714-715"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:56-60"
  - "lib@63e26b0:CHANGELOG.md:898"
  - "docs@a6d865f:src/pages/components/advanced/MCalendar.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MCalendar` renders a fixed 6-week (42-cell) monthly calendar grid with month navigation, a "Today" button, localized weekday/month headers via `Intl.DateTimeFormat`, and up to two clickable color-coded `CalendarEvent` pills per day (source: pkg:src/components/MCalendar.vue:13-60; pkg:src/components/MCalendar.vue:76-106; pkg:src/components/MCalendar.vue:178-196). Not an M3 spec component.

## Usage

### When to use

- Displaying scheduled single-day items (`YYYY-MM-DD`) across a full month where users browse months, click empty days (`@dateClick`), or inspect event pills (`@eventClick`) (source: pkg:src/components/MCalendar.vue:13-19; pkg:src/components/MCalendar.vue:46-49; pkg:src/components/MCalendar.vue:161-189).
- Building an overview calendar on desktop or tablet screens with enough cell height (`min-h-[80px]`) for day numbers and event pills (source: pkg:src/components/MCalendar.vue:155).

### When not to use

- Hourly scheduling, overlapping time blocks, or multi-day spanning bars: use `MScheduler`.
- Selecting a date or date range inside a form: use `MDatePicker`, `MDatePickerModal`, `MDateRangePicker`, or `MDateRangePickerModal`.
- Booking nights with availability and nightly pricing: use `MAvailabilityCalendar`.
- Visualizing daily counts as intensity squares: use `MCalendarHeatmap`.

## Anatomy and variants

- Root `<div class="flex flex-col overflow-hidden rounded-lg border border-outline-variant">` containing three bands: header, weekday row, and 7×6 day grid (source: pkg:src/components/MCalendar.vue:122-151).
- Header (`bg-surface-container`): previous/next `MIconButton` controls (36px size, icons `chevron_left` / `chevron_right`), centered month/year `<h3>` title, and an outlined pill button for jumping to today (source: pkg:src/components/MCalendar.vue:124-137).
- Weekday header (`bg-surface-container-high`): 7 columns formatted with `Intl.DateTimeFormat(..., { weekday: 'short' })` starting Monday (`2024-01-01` is Monday) (source: pkg:src/components/MCalendar.vue:53-56; pkg:src/components/MCalendar.vue:140-148).
- Day cells: 42 cells (`min-h-[80px]`), showing leading/trailing days from adjacent months on `bg-surface-container-lowest/50` with muted numerals, today's date inside a `bg-primary text-on-primary` 24px circle, up to 2 event `<button>` pills, and a `+<n> <more>` overflow indicator when a day has more than 2 events (source: pkg:src/components/MCalendar.vue:76-105; pkg:src/components/MCalendar.vue:152-196).
- `CalendarEvent.color` supports `'primary'` (default), `'secondary'`, `'tertiary'`, `'error'`, and `'success'`; `icon` renders a 12px `MIcon` before the truncated `title` (source: pkg:src/components/MCalendar.vue:13-19; pkg:src/components/MCalendar.vue:112-118; pkg:src/components/MCalendar.vue:184-188).
- No slots and no exposed members (source: pkg:dist/api.json).

## Behavior

- Month navigation (previous month, next month, go to today) mutates internal view state initialized to `new Date()`; the active month is not controlled by a prop or emitted on change (inferred from source: pkg:src/components/MCalendar.vue:51; pkg:src/components/MCalendar.vue:108-110).
- Events are indexed strictly by exact string match on `event.date` (`YYYY-MM-DD`); multi-day ranges and time portions are not parsed (source: pkg:src/components/MCalendar.vue:62-65; pkg:src/components/MCalendar.vue:84-88).
- Clicking a day cell emits `dateClick` with its `YYYY-MM-DD` string; clicking an event pill calls `@click.stop` and emits `eventClick` with the `CalendarEvent` object without bubbling to `dateClick` (source: pkg:src/components/MCalendar.vue:161; pkg:src/components/MCalendar.vue:185).
- `locale` overrides `useLocale().lang` for `Intl.DateTimeFormat`; `todayLabel`, `prevMonthLabel`, and `nextMonthLabel` override `today`, `previousMonth`, and `nextMonth` locale strings, while the overflow indicator uses `more` from `useLocale()` (source: pkg:src/components/MCalendar.vue:39-44; pkg:src/components/MCalendar.vue:126-135; pkg:src/components/MCalendar.vue:194; lib@63e26b0:CHANGELOG.md:898).

## Styling

- Uses M3 role utilities (`border-outline-variant`, `bg-surface-container`, `bg-surface-container-high`, `bg-surface`, `bg-surface-container-lowest/50`, `bg-primary`, `text-on-surface`, `text-on-surface-variant`) and event pill pairs (`bg-primary text-on-primary`, `bg-secondary text-on-secondary`, `bg-tertiary text-on-tertiary`, `bg-error text-on-error`, `bg-success text-on-success`) (source: pkg:src/components/MCalendar.vue:112-118; pkg:src/components/MCalendar.vue:122-172).
- Root attributes fall through to the outer `<div>` wrapper (inferred from source: pkg:src/components/MCalendar.vue:122).

## Accessibility

- Previous and next month `MIconButton` controls receive `aria-label` via `prevMonthLabel ?? locale.previousMonth` and `nextMonthLabel ?? locale.nextMonth`; the "Today" control and each event pill are native `<button type="button">` elements (source: pkg:src/components/MCalendar.vue:126-136; pkg:src/components/MCalendar.vue:179-189).
- Day cells themselves are clickable `<div>` elements without `role="button"`, `tabindex`, or keyboard arrow navigation, so creating events via `dateClick` is pointer-only while event pills remain keyboard-focusable buttons (inferred from source: pkg:src/components/MCalendar.vue:152-162; pkg:src/components/MCalendar.vue:179-186).
- Uses locale keys `previousMonth`, `nextMonth`, `today`, and `more` (source: pkg:src/composables/useLocale.ts:19-20; pkg:src/composables/useLocale.ts:84-85; pkg:src/composables/useLocale.ts:664-665; pkg:src/composables/useLocale.ts:714-715).

## SSR / Nuxt

- Renders without a DOM on the server (verified in `ssr.test.ts`); `new Date()` is evaluated at setup for the initial month and today highlight, so server and client time zones near midnight can differ on the first render (source: pkg:src/__tests__/ssr.test.ts:65-77; pkg:src/components/MCalendar.vue:51; pkg:src/components/MCalendar.vue:67).
- Auto-imported in Nuxt as `<MCalendar>` (source: nuxt:dist/module.mjs:56-60).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MCalendar } from '@m3ui-vue/m3ui-vue'

const events = [
  { id: 1, title: 'Inventory audit', date: '2026-11-27' },
  { id: 2, title: 'Carrier pickup', date: '2026-11-28', color: 'tertiary' as const },
]
</script>

<template>
  <MCalendar :events="events" />
</template>
```

### Typical: color-coded events, icons, and click handlers

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCalendar } from '@m3ui-vue/m3ui-vue'

interface EventItem {
  id: string | number
  title: string
  date: string
  color?: 'primary' | 'secondary' | 'tertiary' | 'error' | 'success'
  icon?: string
}

const events = ref<EventItem[]>([
  { id: 'd1', title: 'Pallet delivery', date: '2026-11-27', color: 'primary', icon: 'local_shipping' },
  { id: 'd2', title: 'Dock maintenance', date: '2026-11-27', color: 'error', icon: 'build' },
  { id: 'd3', title: 'Cycle count', date: '2026-11-29', color: 'success', icon: 'inventory_2' },
])

const lastAction = ref('')

function onDateClick(iso: string) {
  lastAction.value = `Clicked day ${iso}`
}

function onEventClick(event: EventItem) {
  lastAction.value = `Selected ${event.title} (${event.date})`
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <MCalendar
      :events="events"
      locale="en-US"
      @date-click="onDateClick"
      @event-click="onEventClick"
    />
    <p v-if="lastAction" class="text-body-medium text-on-surface-variant">{{ lastAction }}</p>
  </div>
</template>
```

### Advanced: dispatch calendar with localized labels and inline event creation

```vue
<!-- nuxt -->
<script setup lang="ts">
const events = ref<{ id: number; title: string; date: string; color: 'primary' | 'secondary' | 'tertiary' | 'error' | 'success'; icon: string }[]>([
  { id: 1, title: 'Dostawa InPost', date: '2026-11-27', color: 'primary', icon: 'local_shipping' },
  { id: 2, title: 'Inwentaryzacja strefy B', date: '2026-11-27', color: 'secondary', icon: 'inventory' },
  { id: 3, title: 'Przegląd wózków', date: '2026-11-27', color: 'error', icon: 'warning' },
])

function addNote(date: string) {
  events.value.push({
    id: Date.now(),
    title: 'Nowe zadanie',
    date,
    color: 'tertiary',
    icon: 'event',
  })
}
</script>

<template>
  <MCalendar
    :events="events"
    locale="pl-PL"
    today-label="Dziś"
    prev-month-label="Poprzedni miesiąc"
    next-month-label="Następny miesiąc"
    @date-click="addNote"
  />
</template>
```

## Pitfalls

- No two-way binding or initial month prop exists: the calendar always opens on the current month (`new Date()`), and changing months is purely internal (inferred from source: pkg:src/components/MCalendar.vue:51; pkg:dist/api.json).
- Each day renders at most 2 event pills; a 3rd+ event is collapsed into `+<n> more` with no built-in popover or expand handler—handle `dateClick` to show a day's full list in a dialog or side sheet (source: pkg:src/components/MCalendar.vue:180-195).
- Weekdays are fixed to Monday-first (`(first.getDay() + 6) % 7` and `2024-01-01`..`2024-01-07`) with no `weekStartsOn` prop (source: pkg:src/components/MCalendar.vue:53-56; pkg:src/components/MCalendar.vue:80).
- **Hydration/staleness**: `viewDate` (`new Date()`), `todayIso` and the month label are computed in setup, so a server in another time zone than the browser can render a different month or "today" cell and cause a hydration mismatch around month/day boundaries; `todayIso` is a plain constant, so the today highlight does not move at midnight on a long-lived page. Wrap in `<ClientOnly>` if your server TZ differs from your users (source: pkg:src/components/MCalendar.vue:51; pkg:src/components/MCalendar.vue:62-67).
- **Event `date` must be an exact `YYYY-MM-DD` string**: events are bucketed by string equality with the generated cell key, so ISO timestamps (`2026-03-04T10:00`) or other formats never match and silently do not render (source: pkg:src/components/MCalendar.vue:16-23; pkg:src/components/MCalendar.vue:84-88).
- **Always 6 rows**: the grid always renders 42 cells (leading/trailing days of neighbouring months are filled and clickable), each `min-h-[80px]`, so the component is at least ~480px tall plus header; there is no height prop and the root is `flex flex-col overflow-hidden` with no scroll (source: pkg:src/components/MCalendar.vue:100-105; pkg:src/components/MCalendar.vue:134; pkg:src/components/MCalendar.vue:155).
- **Day cells are not keyboard-operable**: each cell is a clickable `<div>` (no `role`, no `tabindex`) emitting `dateClick`; only the event pills and header buttons are real `<button>`s. Pills use `@click.stop`, so an `eventClick` never also fires `dateClick` (source: pkg:src/components/MCalendar.vue:150-165; pkg:src/components/MCalendar.vue:171-178).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/advanced/MCalendar.vue and https://m3ui.dev/components/advanced/mcalendar
- Used by example app: `desktop` (https://m3ui.dev/examples).
