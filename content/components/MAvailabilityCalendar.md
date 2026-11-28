---
name: MAvailabilityCalendar
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MAvailabilityCalendar }
related: [MDateRangePicker, MDateRangePickerModal, MCalendarHeatmap, MButton, MIconButton]
keywords: [availability calendar, booking calendar, check-in, check-out, nightly price, rental calendar, rezerwacja, kalendarz dostępności, noclegi, wynajem, cennik]
sources:
  - "pkg:src/components/MAvailabilityCalendar.vue:23-66"
  - "pkg:src/components/MAvailabilityCalendar.vue:68-317"
  - "pkg:src/components/MAvailabilityCalendar.vue:320-460"
  - "pkg:src/composables/useLocale.ts:515-523"
  - "pkg:src/composables/useLocale.ts:636-637"
  - "pkg:src/composables/useLocale.ts:645"
  - "pkg:src/__tests__/MAvailabilityCalendar.test.ts:29-85"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:94"
  - "docs@51b7fdc:src/pages/components/inputs/MAvailabilityCalendar.vue"
verified: { by: "B1", at: "2026-11-27", method: "source-read" }
---

## Summary

A multi-month booking calendar for stays and rentals (`[checkIn, checkOut]` as `YYYY-MM-DD | null`), displaying per-night prices under each day, blocking booked nights while allowing morning check-out on the day a booked night starts, enforcing `minNights`/`maxNights`, and highlighting cheapest deals (source: pkg:src/components/MAvailabilityCalendar.vue:1-15; pkg:src/components/MAvailabilityCalendar.vue:105-233).

## Usage

### When to use

- Booking hotels, cabins, apartments, or equipment rentals where each date's price and availability belong to the night starting on that day (source: pkg:src/components/MAvailabilityCalendar.vue:2-9).
- Enforcing minimum/maximum night lengths, preventing stays from crossing booked nights, and totaling nightly rates automatically (source: pkg:src/components/MAvailabilityCalendar.vue:118-138; pkg:src/components/MAvailabilityCalendar.vue:210-228; pkg:src/__tests__/MAvailabilityCalendar.test.ts:38-70).

### When not to use

- Generic date-range filters without per-night semantics, nightly prices, or gap-blocking: use `MDateRangePicker` or `MDateRangePickerModal`.
- Showing activity density over a past year without selection: use `MCalendarHeatmap`.

## Anatomy and variants

- Responsive flex container rendering `months` (default `2`) side-by-side month grids (`min-w-64 flex-1`) with a shared previous-month button on the first month and next-month button on the last month (source: pkg:src/components/MAvailabilityCalendar.vue:41-42; pkg:src/components/MAvailabilityCalendar.vue:322-342).
- Each day cell (`h-14`) contains a circular button (`h-12 max-w-12`) with the day number and compact formatted price (`Intl.NumberFormat`), styled by `DayState`: `start`, `end`, `range`, `preview`, `booked` (strikethrough), `disabled`, `available`, and `checkout-only` (4px `outline` dot at the bottom) (source: pkg:src/components/MAvailabilityCalendar.vue:142-158; pkg:src/components/MAvailabilityCalendar.vue:356-392; pkg:src/components/MAvailabilityCalendar.vue:451-459).
- Optional footer (`!hideFooter`, customizable via `#footer`) showing the localized prompt (`availSelectCheckIn` / `availSelectCheckOut` + `availMinNights`) or night count and formatted `total`, plus a `Clear` text button when `start` is set (source: pkg:src/components/MAvailabilityCalendar.vue:235-243; pkg:src/components/MAvailabilityCalendar.vue:399-409).
- Slots: `#day` receives `{ date, day, price, state }` inside each day `<button>`; `#footer` receives `{ start, end, nights, total, clear }` (source: pkg:src/components/MAvailabilityCalendar.vue:381; pkg:src/components/MAvailabilityCalendar.vue:400).

## Behavior

- **Stay picking**: clicking an available day sets `[k, null]` (check-in validation verifies bounds, that the night is not booked, and that `minNights` consecutive free/in-bound nights fit starting from `k`). Once `start` is set without `end`, clicking a valid check-out day emits `[start, k]` on `update:modelValue` and `{ start, end, nights, total }` on `change`; clicking an earlier day (or clicking when a full range is already chosen) restarts with `[k, null]` (source: pkg:src/components/MAvailabilityCalendar.vue:118-138; pkg:src/components/MAvailabilityCalendar.vue:217-229; pkg:src/__tests__/MAvailabilityCalendar.test.ts:38-77).
- **Check-out on booked start**: check-out requires `n >= minNights` (and `<= maxNights` if set) with no booked or out-of-bound night inside `start .. k - 1`, while night `k` itself may be booked (`checkout-only`) (source: pkg:src/components/MAvailabilityCalendar.vue:118-153; pkg:src/__tests__/MAvailabilityCalendar.test.ts:49-59).
- **Deals and totals**: when `highlightDeals` is true and at least 4 pickable priced cells are visible in the current month panes, prices at or below the 25th percentile render in `text-success`; `nights` and `total` (sum of nightly `prices` from `start` through `end - 1`, rounded to 2 decimals) are exposed alongside `clear()` (source: pkg:src/components/MAvailabilityCalendar.vue:195-215; pkg:src/components/MAvailabilityCalendar.vue:317).
- **First day of week and navigation**: `firstDayOfWeek` (`0`–`6`) defaults to the locale's week info (`Intl.Locale`, falling back to `0`); prev/next buttons clamp against `min` (defaulting to today) and `max` (source: pkg:src/components/MAvailabilityCalendar.vue:86-96; pkg:src/components/MAvailabilityCalendar.vue:256-267).

## Styling

- Uses global (unscoped) `.m3-availability*` classes with M3 CSS variables (`--color-secondary-container`, `--color-on-secondary-container`, `--color-on-surface`, `--color-secondary`, `--color-outline`) and Tailwind classes (`bg-primary`, `text-on-primary`, `text-success`) (source: pkg:src/components/MAvailabilityCalendar.vue:365-389; pkg:src/components/MAvailabilityCalendar.vue:413-460).
- Range and preview bands are drawn via `::before` pseudo-elements behind the circular day buttons (`left: 50%` on `start`, `right: 50%` on `end`, hidden when `[data-lone]` is set) (source: pkg:src/components/MAvailabilityCalendar.vue:415-436).

## Accessibility

- Uses `role="grid"`, `role="row"`, `role="columnheader"` (full weekday `aria-label`), and `role="gridcell"`, with `aria-pressed` and `aria-disabled` on day buttons and full localized `aria-label` (date, formatted price, check-in/check-out/unavailable status) (source: pkg:src/components/MAvailabilityCalendar.vue:245-253; pkg:src/components/MAvailabilityCalendar.vue:343-375).
- Implements roving `tabindex` (`0` on the focused day, `-1` on others) with `ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`, `PageUp`/`PageDown`, `Home`/`End` (week start/end), `Enter`/`Space` to select, and `Escape` to clear a pending check-in; moving focus past visible months scrolls the view automatically (source: pkg:src/components/MAvailabilityCalendar.vue:270-311; pkg:src/__tests__/MAvailabilityCalendar.test.ts:79-84).
- Focus ring uses `3px solid var(--color-secondary)` on keyboard focus-visible (source: pkg:src/components/MAvailabilityCalendar.vue:447-450).

## SSR / Nuxt

- Auto-imported as `<MAvailabilityCalendar>` in Nuxt and renders without a DOM in SSR tests (source: pkg:src/__tests__/ssr.test.ts:65-77).
- When `min` is omitted, the minimum date and today's styling call `new Date()` in local time; pass an explicit `min` (`YYYY-MM-DD`) in SSR apps if server and client time zones may cross midnight (inferred from source: pkg:src/components/MAvailabilityCalendar.vue:86; pkg:src/components/MAvailabilityCalendar.vue:270).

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

- The initial month view initializes once on setup from `modelValue[0]` or the resolved minimum date and is not re-synced when `modelValue` changes programmatically from outside; changing `v-model` externally highlights the new range only if those months are already visible (source: pkg:src/components/MAvailabilityCalendar.vue:102-104).
- `prices` and `unavailable` apply to the night starting on each date, so a day listed in `unavailable` can still be picked as check-out (`checkout-only`) when every prior night in the stay is free (source: pkg:src/components/MAvailabilityCalendar.vue:8-9; pkg:src/components/MAvailabilityCalendar.vue:132-153).
- Deal highlighting evaluates only the currently rendered `months` panes, not the entire `min`..`max` range, and requires at least 4 pickable priced nights in view to mark deals (source: pkg:src/components/MAvailabilityCalendar.vue:195-201).
- `change` emits only when a complete `[start, end]` stay is picked by clicking/keyboard, not when `clear()` resets `[null, null]` or when `modelValue` is updated from outside (source: pkg:src/components/MAvailabilityCalendar.vue:217-233).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MAvailabilityCalendar.vue; site: https://m3ui.dev/components/inputs/mavailabilitycalendar.
