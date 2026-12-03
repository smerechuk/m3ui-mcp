---
name: MAvailabilityCalendar
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MAvailabilityCalendar }
related: [MDateRangePicker, MDateRangePickerModal, MCalendarHeatmap, MButton, MIconButton]
keywords: [availability calendar, booking calendar, check-in, check-out, nightly price, rental calendar, rezerwacja, kalendarz dostępności, noclegi, wynajem, cennik]
sources:
  - "pkg:src/components/MAvailabilityCalendar.vue:24-67"
  - "pkg:src/components/MAvailabilityCalendar.vue:69-319"
  - "pkg:src/components/MAvailabilityCalendar.vue:322-462"
  - "pkg:src/composables/useLocale.ts:541-549"
  - "pkg:src/composables/useLocale.ts:662-663"
  - "pkg:src/composables/useLocale.ts:671"
  - "pkg:src/__tests__/MAvailabilityCalendar.test.ts:29-85"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:232"
  - "docs@b784151:src/pages/components/inputs/MAvailabilityCalendar.vue"
  - "pkg:src/styles/theme.css:55"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A multi-month booking calendar for stays and rentals (`[checkIn, checkOut]` as `YYYY-MM-DD | null`), displaying per-night prices under each day, blocking booked nights while allowing morning check-out on the day a booked night starts, enforcing `minNights`/`maxNights`, and highlighting cheapest deals (source: pkg:src/components/MAvailabilityCalendar.vue:1-15; pkg:src/components/MAvailabilityCalendar.vue:106-234).

## Usage

### When to use

- Booking hotels, cabins, apartments, or equipment rentals where each date's price and availability belong to the night starting on that day (source: pkg:src/components/MAvailabilityCalendar.vue:2-9).
- Enforcing minimum/maximum night lengths, preventing stays from crossing booked nights, and totaling nightly rates automatically (source: pkg:src/components/MAvailabilityCalendar.vue:119-139; pkg:src/components/MAvailabilityCalendar.vue:211-229; pkg:src/__tests__/MAvailabilityCalendar.test.ts:38-70).

### When not to use

- Generic date-range filters without per-night semantics, nightly prices, or gap-blocking: use `MDateRangePicker` or `MDateRangePickerModal`.
- Showing activity density over a past year without selection: use `MCalendarHeatmap`.

## Anatomy and variants

- Responsive flex container rendering `months` (default `2`) side-by-side month grids (`min-w-64 flex-1`) with a shared previous-month button on the first month and next-month button on the last month (source: pkg:src/components/MAvailabilityCalendar.vue:42-43; pkg:src/components/MAvailabilityCalendar.vue:324-344).
- Each day cell (`h-14`) contains a circular button (`h-12 max-w-12`) with the day number and compact formatted price (`Intl.NumberFormat`), styled by `DayState`: `start`, `end`, `range`, `preview`, `booked` (strikethrough), `disabled`, `available`, and `checkout-only` (4px `outline` dot at the bottom) (source: pkg:src/components/MAvailabilityCalendar.vue:143-159; pkg:src/components/MAvailabilityCalendar.vue:358-394; pkg:src/components/MAvailabilityCalendar.vue:453-461).
- Optional footer (`!hideFooter`, customizable via `#footer`) showing the localized prompt (`availSelectCheckIn` / `availSelectCheckOut` + `availMinNights`) or night count and formatted `total`, plus a `Clear` text button when `start` is set (source: pkg:src/components/MAvailabilityCalendar.vue:236-244; pkg:src/components/MAvailabilityCalendar.vue:401-411).
- Slots: `#day` receives `{ date, day, price, state }` inside each day `<button>`; `#footer` receives `{ start, end, nights, total, clear }` (source: pkg:src/components/MAvailabilityCalendar.vue:383; pkg:src/components/MAvailabilityCalendar.vue:402).

## Behavior

- **Stay picking**: clicking an available day sets `[k, null]` (check-in validation verifies bounds, that the night is not booked, and that `minNights` consecutive free/in-bound nights fit starting from `k`). Once `start` is set without `end`, clicking a valid check-out day emits `[start, k]` on `update:modelValue` and `{ start, end, nights, total }` on `change`; clicking an earlier day (or clicking when a full range is already chosen) restarts with `[k, null]` (source: pkg:src/components/MAvailabilityCalendar.vue:119-139; pkg:src/components/MAvailabilityCalendar.vue:218-230; pkg:src/__tests__/MAvailabilityCalendar.test.ts:38-77).
- **Check-out on booked start**: check-out requires `n >= minNights` (and `<= maxNights` if set) with no booked or out-of-bound night inside `start .. k - 1`, while night `k` itself may be booked (`checkout-only`) (source: pkg:src/components/MAvailabilityCalendar.vue:119-154; pkg:src/__tests__/MAvailabilityCalendar.test.ts:49-59).
- **Deals and totals**: when `highlightDeals` is true and at least 4 pickable priced cells are visible in the current month panes, prices at or below the 25th percentile render in `text-success`; `nights` and `total` (sum of nightly `prices` from `start` through `end - 1`, rounded to 2 decimals) are exposed alongside `clear()` (source: pkg:src/components/MAvailabilityCalendar.vue:196-216; pkg:src/components/MAvailabilityCalendar.vue:319).
- **First day of week and navigation**: `firstDayOfWeek` (`0`–`6`) defaults to the locale's week info (`Intl.Locale`, falling back to `0`); prev/next buttons clamp against `min` (defaulting to today) and `max` (source: pkg:src/components/MAvailabilityCalendar.vue:87-97; pkg:src/components/MAvailabilityCalendar.vue:257-268).

- **Layout**: root is `<div class="m3-availability text-on-surface">`; `class` and attributes fall through to it (no `inheritAttrs: false`). It has no fixed width: the months sit in a `flex flex-wrap gap-x-8 gap-y-4` row and each month is `min-w-64 flex-1`, so `months` panes wrap below 16rem each (source: pkg:src/components/MAvailabilityCalendar.vue:323-325).
- **`disabled`** only makes `select()` a no-op and adds `aria-disabled` to day buttons; it does not dim the days or the Clear button, and hover/keyboard focus still work (source: pkg:src/components/MAvailabilityCalendar.vue:218-219; pkg:src/components/MAvailabilityCalendar.vue:376).
- **Escape** on a focused day clears a pending check-in (`[null, null]`) (source: pkg:src/components/MAvailabilityCalendar.vue:301-304).
- `text-success` for deals uses the library's `success` role, which exists in the theme (source: pkg:src/styles/theme.css:55; pkg:src/components/MAvailabilityCalendar.vue:390).

## Styling

- Uses global (unscoped) `.m3-availability*` classes with M3 CSS variables (`--color-secondary-container`, `--color-on-secondary-container`, `--color-on-surface`, `--color-secondary`, `--color-outline`) and Tailwind classes (`bg-primary`, `text-on-primary`, `text-success`) (source: pkg:src/components/MAvailabilityCalendar.vue:367-391; pkg:src/components/MAvailabilityCalendar.vue:415-462).
- Range and preview bands are drawn via `::before` pseudo-elements behind the circular day buttons (`left: 50%` on `start`, `right: 50%` on `end`, hidden when `[data-lone]` is set) (source: pkg:src/components/MAvailabilityCalendar.vue:417-438).

## Accessibility

- Uses `role="grid"`, `role="row"`, `role="columnheader"` (full weekday `aria-label`), and `role="gridcell"`, with `aria-pressed` and `aria-disabled` on day buttons and full localized `aria-label` (date, formatted price, check-in/check-out/unavailable status) (source: pkg:src/components/MAvailabilityCalendar.vue:246-254; pkg:src/components/MAvailabilityCalendar.vue:345-377).
- Implements roving `tabindex` (`0` on the focused day, `-1` on others) with `ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`, `PageUp`/`PageDown`, `Home`/`End` (week start/end), `Enter`/`Space` to select, and `Escape` to clear a pending check-in; moving focus past visible months scrolls the view automatically (source: pkg:src/components/MAvailabilityCalendar.vue:271-313; pkg:src/__tests__/MAvailabilityCalendar.test.ts:79-84).
- Focus ring uses `3px solid var(--color-secondary)` on keyboard focus-visible (source: pkg:src/components/MAvailabilityCalendar.vue:449-452).

## SSR / Nuxt

- Auto-imported as `<MAvailabilityCalendar>` in Nuxt and renders without a DOM in SSR tests (source: pkg:src/__tests__/ssr.test.ts:65-77).
- **Hydration risk (confirmed from source)**: setup and render depend on the current date and on `Intl`. Without `min`, `minDate` is `key(new Date())`; it picks the first visible month, the `canPrev` clamp, which nights are `disabled` (`inBounds`) and the initial roving `tabindex` day, and the template bolds today's number with another `key(new Date())`. The server renders in the server's time zone and the client in the visitor's, and a prerendered or cached page is also a day old on the next day, so the grid, the `data-state` values and the `tabindex` can differ and the page hydrates with a mismatch (source: pkg:src/components/MAvailabilityCalendar.vue:87; pkg:src/components/MAvailabilityCalendar.vue:103-104; pkg:src/components/MAvailabilityCalendar.vue:271; pkg:src/components/MAvailabilityCalendar.vue:384).
- Fix: pass an explicit `min` (`YYYY-MM-DD`) that is the same on both sides (a value from the server payload or `useState`), and, with a `modelValue`, the view starts on the month of the check-in so it is stable. The bold "today" number and the initial focus day still use the local `new Date()` (when `min` is set the focus day falls back to `min` only if today is out of bounds), so render the calendar inside `<ClientOnly>` when exact hydration matters (source: pkg:src/components/MAvailabilityCalendar.vue:103-104; pkg:src/components/MAvailabilityCalendar.vue:271; pkg:src/components/MAvailabilityCalendar.vue:384).
- The first weekday comes from `Intl.Locale(...).getWeekInfo()` or `weekInfo` and falls back to Sunday (`0`) when the engine has neither; Node and the browser can differ here (older Node has no `getWeekInfo`, browsers do), which shifts the whole grid and mismatches. Set `first-day-of-week` explicitly in Nuxt (source: pkg:src/components/MAvailabilityCalendar.vue:89-97).
- Month names, weekday names, day `aria-label` and prices use `Intl.DateTimeFormat` / `Intl.NumberFormat` with the app locale `lang` (not the browser's), so they match on both sides as long as the Node ICU data supports the locale (source: pkg:src/components/MAvailabilityCalendar.vue:179; pkg:src/components/MAvailabilityCalendar.vue:185-192; pkg:src/components/MAvailabilityCalendar.vue:204-209).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAvailabilityCalendar } from '@m3ui-vue/m3ui-vue'

const stay = ref<[string | null, string | null]>([null, null])
</script>

<template>
  <MAvailabilityCalendar v-model="stay" :months="1" />
</template>
```

### Typical: nightly rates, booked nights, and minimum stay

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAvailabilityCalendar } from '@m3ui-vue/m3ui-vue'

const stay = ref<[string | null, string | null]>([null, null])
const booked = ['2026-12-10', '2026-12-11', '2026-12-24']

function nightlyPrice(date: string) {
  const day = new Date(date + 'T00:00:00').getDay()
  return day === 5 || day === 6 ? 420 : 310
}
</script>

<template>
  <MAvailabilityCalendar
    v-model="stay"
    min="2026-12-01"
    max="2027-02-28"
    :min-nights="2"
    :max-nights="14"
    :first-day-of-week="1"
    :prices="nightlyPrice"
    :unavailable="booked"
    currency="PLN"
    highlight-deals
  />
</template>
```

### Advanced: custom day/footer slots and exposed summary

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAvailabilityCalendar, MButton } from '@m3ui-vue/m3ui-vue'

const cal = ref<InstanceType<typeof MAvailabilityCalendar> | null>(null)
const range = ref<[string | null, string | null]>(['2026-12-04', '2026-12-07'])
const lastConfirmed = ref('')

function onConfirm(payload: { start: string; end: string; nights: number; total: number }) {
  lastConfirmed.value = `${payload.start} → ${payload.end} (${payload.nights} nocy, ${payload.total} PLN)`
}
</script>

<template>
  <MAvailabilityCalendar
    ref="cal"
    v-model="range"
    min="2026-12-01"
    :first-day-of-week="1"
    :prices="(d) => (d.endsWith('-05') ? 280 : 220)"
    :unavailable="['2026-12-12']"
    currency="PLN"
    @change="onConfirm"
  >
    <template #day="{ day, price, state }">
      <span class="font-medium">{{ day }}</span>
      <span v-if="price && state !== 'booked'" class="text-[10px]">{{ price }} zł</span>
    </template>
    <template #footer="{ start, end, nights, total, clear }">
      <div class="flex w-full flex-wrap items-center justify-between gap-2">
        <span class="text-body-medium">
          {{ start && end ? `${start} – ${end} · ${nights} nocy · ${total} PLN` : 'Wybierz termin najmu sprzętu' }}
        </span>
        <div class="flex gap-2">
          <MButton v-if="start" variant="text" @click="clear">Wyczyść</MButton>
        </div>
      </div>
    </template>
  </MAvailabilityCalendar>
  <p v-if="lastConfirmed" class="mt-2 text-body-small text-on-surface-variant">
    Zatwierdzono: {{ lastConfirmed }}
  </p>
</template>
```

### Scenario: seasonal dock or equipment reservation in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const rental = ref<[string | null, string | null]>([null, null])
const closedNights = ['2026-12-25', '2026-12-26', '2027-01-01']
</script>

<template>
  <MAvailabilityCalendar
    v-model="rental"
    min="2026-12-01"
    :months="2"
    :min-nights="1"
    :first-day-of-week="1"
    :unavailable="closedNights"
    currency="PLN"
  />
</template>
```

## Pitfalls

- The initial month view initializes once on setup from `modelValue[0]` or the resolved minimum date and is not re-synced when `modelValue` changes programmatically from outside; changing `v-model` externally highlights the new range only if those months are already visible (source: pkg:src/components/MAvailabilityCalendar.vue:103-105).
- `prices` and `unavailable` apply to the night starting on each date, so a day listed in `unavailable` can still be picked as check-out (`checkout-only`) when every prior night in the stay is free (source: pkg:src/components/MAvailabilityCalendar.vue:8-9; pkg:src/components/MAvailabilityCalendar.vue:133-154).
- Deal highlighting evaluates only the currently rendered `months` panes, not the entire `min`..`max` range, and requires at least 4 pickable priced nights in view to mark deals (source: pkg:src/components/MAvailabilityCalendar.vue:196-202).
- `change` emits only when a complete `[start, end]` stay is picked by clicking/keyboard, not when `clear()` resets `[null, null]` or when `modelValue` is updated from outside (source: pkg:src/components/MAvailabilityCalendar.vue:218-234).

- Without `min` the nights before today are not bookable (`min` defaults to today), so a past `modelValue` check-in is still shown but a new check-in cannot be picked before today; pass `min` for back-office editing of past stays (source: pkg:src/components/MAvailabilityCalendar.vue:87; pkg:src/components/MAvailabilityCalendar.vue:114-116).
- The footer price (`· total`) is shown only when `prices` is set, and `total` counts nights with no price as `0` (source: pkg:src/components/MAvailabilityCalendar.vue:211-216; pkg:src/components/MAvailabilityCalendar.vue:405).
- `max` is the last bookable *night*: the checked nights are `start .. k - 1`, so the latest possible check-out is the day after `max` (source: pkg:src/components/MAvailabilityCalendar.vue:40-41; pkg:src/components/MAvailabilityCalendar.vue:119-125; pkg:src/components/MAvailabilityCalendar.vue:133-139).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/inputs/MAvailabilityCalendar.vue; site: https://m3ui.dev/components/inputs/mavailabilitycalendar.
