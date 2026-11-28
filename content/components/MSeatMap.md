---
name: MSeatMap
category: advanced
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSeatMap }
related: [MFloorPlan, MIcon, MAvailabilityCalendar, MChip]
keywords: [seat map, seat picker, theater, cinema, plane, booking, mapa miejsc, wybór miejsc, rezerwacja miejsc, kino, samolot]
sources:
  - "pkg:src/components/MSeatMap.vue:1-431"
  - "pkg:src/__tests__/MSeatMap.test.ts:11-76"
  - "pkg:src/composables/useLocale.ts:494-499"
  - "pkg:src/composables/useLocale.ts:1079-1083"
  - "pkg:src/__tests__/ssr.test.ts:31"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:52-56"
  - "lib@9a05736:CHANGELOG.md:93"
  - "docs@51b7fdc:src/pages/components/advanced/MSeatMap.vue"
verified:
  by: "B5"
  at: "2026-11-28"
  method: "source-read"
---

## Summary

`MSeatMap` renders an interactive seat-selection grid from ASCII `layout` strings (`_`/space for aisles or blank rows, category characters for seats), supporting `theater` (`F12`) and `plane` (`12C`) naming, `ltr`/`rtl` numbering, `occupied`/`blocked` states, `max` selection caps (with swap-on-click when `max: 1`), priced category legends, roving keyboard navigation, and `#seat` / `#legend` slots (source: pkg:src/components/MSeatMap.vue:1-108; pkg:src/__tests__/MSeatMap.test.ts:11-76). Not an M3 spec component.

## Usage

### When to use

- Cinema, theater, concert, bus, or aircraft cabin seat pickers derived from compact row-string layouts (source: pkg:src/components/MSeatMap.vue:33-40; pkg:src/components/MSeatMap.vue:134-161).
- Enforcing single-seat swaps (`:max="1"`) or multi-seat limits (`@limit`) with formatted category prices and localized legends (source: pkg:src/components/MSeatMap.vue:192-202; pkg:src/__tests__/MSeatMap.test.ts:41-57).

### When not to use

- Arbitrary 2D floor plans with draggable tables, walls, and zones: use `MFloorPlan`.
- Selecting date ranges for stays or rentals: use `MAvailabilityCalendar`.

## Anatomy and variants

- Root `<div class="flex flex-col gap-4">` containing a horizontally scrollable map area and an optional `legend` row below (source: pkg:src/components/MSeatMap.vue:289-386).
- Stage / screen banner (`stage` string or locale `seatStage`, hidden with `:stage="false"`, positioned at `stagePosition="top"` default or `"bottom"`): decorative curved SVG arc + uppercase label (source: pkg:src/components/MSeatMap.vue:73-77; pkg:src/components/MSeatMap.vue:291-299; pkg:src/__tests__/MSeatMap.test.ts:72-75).
- Seat grid: optional left and right `showRowLabels` columns flanking `columns` seat cells of `seatSize` px (default `32` px) and computed `gap` (`max(3, round(seatSize / 8))`) (source: pkg:src/components/MSeatMap.vue:285; pkg:src/components/MSeatMap.vue:301-357).
- Seat states (`SeatState`): `available`, `selected` (renders `check` `MIcon`), `occupied` (disabled), and `blocked` (disabled, renders `block` `MIcon`); `#seat` slot receives `{ seat, state, category }` (source: pkg:src/components/MSeatMap.vue:29; pkg:src/components/MSeatMap.vue:172-177; pkg:src/components/MSeatMap.vue:341-344).
- Legend (`legend: true` default): lists only `categories` whose `key` actually appears in `layout`, or falls back to Available / Selected (plus Occupied when `occupied.length > 0`); `#legend` slot receives `{ categories }` (source: pkg:src/components/MSeatMap.vue:229-232; pkg:src/components/MSeatMap.vue:361-385).

## Behavior

- **Layout parsing & naming**: each string in `layout` is a row; `_` or `' '` creates an aisle gap, and an all-blank line creates a spacer row that does not increment row numbering or consume `rowLabels`. `naming="theater"` (default) uses `A..Z, AA..` + 1-based numbers (`A1`); `naming="plane"` uses 1-based row numbers + letters skipping `I` (`1A..1H, 1J..`, falling back to numbers past 25 seats). `numbering="rtl"` reverses seat numbering within each row (source: pkg:src/components/MSeatMap.vue:111-161; pkg:src/__tests__/MSeatMap.test.ts:12-22).
- **Selection & `max` rules**: clicking or activating an available/selected seat (when not `disabled`) toggles its id in `modelValue` and emits `update:modelValue` and `select` `(seat, selected)`. If `modelValue.length >= max`: when `max === 1`, picking a new seat replaces the selection and emits `select(prev, false)` then `select(seat, true)`; for `max > 1`, it leaves `modelValue` unchanged and emits `limit` (source: pkg:src/components/MSeatMap.vue:184-205; pkg:src/__tests__/MSeatMap.test.ts:24-49).
- **Color resolution**: `SeatCategory.color` accepts M3 roles (`primary`, `secondary`, `tertiary`, `error`, `success`, resolving to `var(--color-<role>)` and `var(--color-on-<role>)`) or any CSS color string (foreground white `"#fff"`) (source: pkg:src/components/MSeatMap.vue:110; pkg:src/components/MSeatMap.vue:126-130).
- **Price formatting**: uses `Intl.NumberFormat(locale.lang, currency ? { style: 'currency', currency } : {})`, falling back to `String(n)` on invalid currency codes (source: pkg:src/components/MSeatMap.vue:209-215).

## Styling

- Unscoped `.m3-seat` CSS shapes each seat (`border-radius: 40% 40% 18% 18%`) and paints states using `--seat-color`, `--seat-on-color`, `--color-surface`, `--color-on-surface`, `--color-outline-variant`, `--color-outline`, and `--color-secondary` for focus-visible, respecting `prefers-reduced-motion: reduce` (source: pkg:src/components/MSeatMap.vue:389-430).
- Root attributes fall through to the outer `<div>` wrapper (inferred from source: pkg:src/components/MSeatMap.vue:289).

## Accessibility

- Seats sit inside `<div role="group" :aria-label="stageText || undefined">`; stage arc and row-label spans are `aria-hidden="true"` so screen readers rely on each seat button's `aria-label` (`Seat <id>, [Category], [Price], [Occupied]`) and aria-pressed (source: pkg:src/components/MSeatMap.vue:217-225; pkg:src/components/MSeatMap.vue:293; pkg:src/components/MSeatMap.vue:301-340; pkg:src/__tests__/MSeatMap.test.ts:51-57).
- Occupied and blocked seats get the native `disabled` attribute (`:disabled="!pickable(seat)"`) and are skipped during roving-tabindex focus movement (source: pkg:src/components/MSeatMap.vue:179-182; pkg:src/components/MSeatMap.vue:244-270; pkg:src/components/MSeatMap.vue:332).
- Arrow keys (`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`) move focus across aisles, blank rows, and occupied seats using roving `tabindex` (`0` on active/first selected/first pickable seat, `-1` on others) (source: pkg:src/components/MSeatMap.vue:244-283; pkg:src/__tests__/MSeatMap.test.ts:59-70).
- Uses locale keys `seatStage`, `seatAvailable`, `seatSelected`, `seatOccupied`, and `seatLabel` (source: pkg:src/composables/useLocale.ts:494-499; pkg:src/composables/useLocale.ts:1079-1083).

## SSR / Nuxt

- Renders on SSR (`ssr.test.ts` mounts `MSeatMap` with `{ layout: ['ss_ss', 'ss_ss'], modelValue: ['A1'] }`) with no browser globals accessed during setup/render (source: pkg:src/__tests__/ssr.test.ts:31; pkg:src/__tests__/ssr.test.ts:65-77).
- Auto-imported in Nuxt as `<MSeatMap>` (source: nuxt:dist/module.mjs:52-56).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSeatMap } from '@m3ui-vue/m3ui-vue'

const selected = ref<string[]>([])
const layout = [
  'ssss_ssss',
  'ssss_ssss',
  'pppp_pppp',
]
</script>

<template>
  <MSeatMap v-model="selected" :layout="layout" />
</template>
```

### Typical: priced categories, occupied/blocked seats, and max limit

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSeatMap } from '@m3ui-vue/m3ui-vue'

type SeatCategory = NonNullable<InstanceType<typeof MSeatMap>['$props']['categories']>[number]

const selected = ref<string[]>(['B3'])
const warning = ref('')

const layout = [
  'ssss_ssss',
  'ssss_ssss',
  '',
  'vvvv_vvvv',
]

const categories: SeatCategory[] = [
  { key: 's', label: 'Standard', price: 32, color: 'primary' },
  { key: 'v', label: 'VIP', price: 54, color: 'tertiary' },
]
</script>

<template>
  <div class="flex flex-col gap-3">
    <MSeatMap
      v-model="selected"
      :layout="layout"
      :categories="categories"
      :occupied="['A1', 'A2', 'C4']"
      :blocked="['A5']"
      :max="4"
      currency="PLN"
      stage="Ekran"
      @limit="warning = 'Maksymalnie 4 miejsca w jednym zamówieniu.'"
      @select="() => (warning = '')"
    />
    <p v-if="warning" class="text-body-medium text-error">{{ warning }}</p>
  </div>
</template>
```

### Advanced: aircraft cabin with plane naming, bottom stage, and custom #seat slot in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const seat = ref<string[]>(['2A'])

const cabin = [
  'bb_bb',
  'bb_bb',
  '',
  'eee_eee',
  'eee_eee',
  'eee_eee',
]

const categories = [
  { key: 'b', label: 'Business', price: 320, color: 'tertiary' },
  { key: 'e', label: 'Economy', price: 110, color: 'secondary' },
]
</script>

<template>
  <MSeatMap
    v-model="seat"
    :layout="cabin"
    :categories="categories"
    :occupied="['1A', '3C']"
    naming="plane"
    :max="1"
    :seat-size="36"
    stage="Kokpit"
    stage-position="bottom"
    currency="EUR"
  >
    <template #seat="{ seat: info, state }">
      <span class="text-label-small font-medium">
        {{ state === 'occupied' ? '×' : info.number }}
      </span>
    </template>
  </MSeatMap>
</template>
```

## Pitfalls

- `disabled` disables interaction and cursor styling, **not** `:disabled` on seat `<button>` elements—if you want seats completely excluded from focus/tabbing when `disabled`, combine with `blocked` or avoid setting `disabled` on partial states (inferred from source: pkg:src/components/MSeatMap.vue:179-185; pkg:src/components/MSeatMap.vue:324; pkg:src/components/MSeatMap.vue:332).
- `blocked` seats get `aria-label` without an explicit "Blocked" status suffix (`seatLabel` only appends `seatOccupied` when `state === 'occupied'`), although they render the `block` icon and `disabled` attribute (source: pkg:src/components/MSeatMap.vue:217-225; pkg:src/components/MSeatMap.vue:343).
- The computed legend categories filter out any `SeatCategory` whose `key` is unused in `layout`, and when `categories` is empty the default legend only shows `Occupied` if `occupied.length > 0` (there is no default `Blocked` legend entry) (source: pkg:src/components/MSeatMap.vue:229-232; pkg:src/components/MSeatMap.vue:363-384).
- When `:max="1"`, clicking a second seat automatically swaps the selection without emitting `limit`; `limit` only fires when `max > 1` (or `max === 0`) and the cap is already reached (source: pkg:src/components/MSeatMap.vue:192-202).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/advanced/MSeatMap.vue and https://m3ui.dev/components/advanced/mseatmap
- No example app in `src/examples` uses `MSeatMap`.
