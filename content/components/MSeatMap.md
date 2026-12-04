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
  - "pkg:src/components/MSeatMap.vue:1-432"
  - "pkg:src/__tests__/MSeatMap.test.ts:11-76"
  - "pkg:src/composables/useLocale.ts:520-525"
  - "pkg:src/composables/useLocale.ts:1105-1109"
  - "pkg:src/__tests__/ssr.test.ts:31"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:56-60"
  - "lib@63e26b0:CHANGELOG.md:236"
  - "docs@a6d865f:src/pages/components/advanced/MSeatMap.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MSeatMap` renders an interactive seat-selection grid from ASCII `layout` strings (`_`/space for aisles or blank rows, category characters for seats), supporting `theater` (`F12`) and `plane` (`12C`) naming, `ltr`/`rtl` numbering, `occupied`/`blocked` states, `max` selection caps (with swap-on-click when `max: 1`), priced category legends, roving keyboard navigation, and `#seat` / `#legend` slots (source: pkg:src/components/MSeatMap.vue:1-109; pkg:src/__tests__/MSeatMap.test.ts:11-76). Not an M3 spec component.

## Usage

### When to use

- Cinema, theater, concert, bus, or aircraft cabin seat pickers derived from compact row-string layouts (source: pkg:src/components/MSeatMap.vue:33-40; pkg:src/components/MSeatMap.vue:135-162).
- Enforcing single-seat swaps (`:max="1"`) or multi-seat limits (`@limit`) with formatted category prices and localized legends (source: pkg:src/components/MSeatMap.vue:193-203; pkg:src/__tests__/MSeatMap.test.ts:41-57).

### When not to use

- Arbitrary 2D floor plans with draggable tables, walls, and zones: use `MFloorPlan`.
- Selecting date ranges for stays or rentals: use `MAvailabilityCalendar`.

## Anatomy and variants

- Root `<div class="flex flex-col gap-4">` containing a horizontally scrollable map area and an optional `legend` row below (source: pkg:src/components/MSeatMap.vue:290-387).
- Stage / screen banner (`stage` string or locale `seatStage`, hidden with `:stage="false"`, positioned at `stagePosition="top"` default or `"bottom"`): decorative curved SVG arc + uppercase label (source: pkg:src/components/MSeatMap.vue:74-78; pkg:src/components/MSeatMap.vue:292-300; pkg:src/__tests__/MSeatMap.test.ts:72-75).
- Seat grid: optional left and right `showRowLabels` columns flanking `columns` seat cells of `seatSize` px (default `32` px) and computed `gap` (`max(3, round(seatSize / 8))`) (source: pkg:src/components/MSeatMap.vue:286; pkg:src/components/MSeatMap.vue:302-358).
- Seat states (`SeatState`): `available`, `selected` (renders `check` `MIcon`), `occupied` (disabled), and `blocked` (disabled, renders `block` `MIcon`); `#seat` slot receives `{ seat, state, category }` (source: pkg:src/components/MSeatMap.vue:29; pkg:src/components/MSeatMap.vue:173-178; pkg:src/components/MSeatMap.vue:342-345).
- Legend (`legend: true` default): lists only `categories` whose `key` actually appears in `layout`, or falls back to Available / Selected (plus Occupied when `occupied.length > 0`); `#legend` slot receives `{ categories }` (source: pkg:src/components/MSeatMap.vue:230-233; pkg:src/components/MSeatMap.vue:362-386).

## Behavior

- **Layout parsing & naming**: each string in `layout` is a row; `_` or `' '` creates an aisle gap, and an all-blank line creates a spacer row that does not increment row numbering or consume `rowLabels`. `naming="theater"` (default) uses `A..Z, AA..` + 1-based numbers (`A1`); `naming="plane"` uses 1-based row numbers + letters skipping `I` (`1A..1H, 1J..`, falling back to numbers past 25 seats). `numbering="rtl"` reverses seat numbering within each row (source: pkg:src/components/MSeatMap.vue:112-162; pkg:src/__tests__/MSeatMap.test.ts:12-22).
- **Selection & `max` rules**: clicking or activating an available/selected seat (when not `disabled`) toggles its id in `modelValue` and emits `update:modelValue` and `select` `(seat, selected)`. If `modelValue.length >= max`: when `max === 1`, picking a new seat replaces the selection and emits `select(prev, false)` then `select(seat, true)`; for `max > 1`, it leaves `modelValue` unchanged and emits `limit` (source: pkg:src/components/MSeatMap.vue:185-206; pkg:src/__tests__/MSeatMap.test.ts:24-49).
- **Color resolution**: `SeatCategory.color` accepts M3 roles (`primary`, `secondary`, `tertiary`, `error`, `success`, resolving to `var(--color-<role>)` and `var(--color-on-<role>)`) or any CSS color string (foreground white `"#fff"`) (source: pkg:src/components/MSeatMap.vue:111; pkg:src/components/MSeatMap.vue:127-131).
- **Price formatting**: uses `Intl.NumberFormat(locale.lang, currency ? { style: 'currency', currency } : {})`, falling back to `String(n)` on invalid currency codes (source: pkg:src/components/MSeatMap.vue:210-216).

## Styling

- Unscoped `.m3-seat` CSS shapes each seat (`border-radius: 40% 40% 18% 18%`) and paints states using `--seat-color`, `--seat-on-color`, `--color-surface`, `--color-on-surface`, `--color-outline-variant`, `--color-outline`, and `--color-secondary` for focus-visible, respecting `prefers-reduced-motion: reduce` (source: pkg:src/components/MSeatMap.vue:390-431).
- Root attributes fall through to the outer `<div>` wrapper (inferred from source: pkg:src/components/MSeatMap.vue:290).

## Accessibility

- Seats sit inside `<div role="group" :aria-label="stageText || undefined">`; stage arc and row-label spans are `aria-hidden="true"` so screen readers rely on each seat button's `aria-label` (`Seat <id>, [Category], [Price], [Occupied]`) and aria-pressed (source: pkg:src/components/MSeatMap.vue:218-226; pkg:src/components/MSeatMap.vue:294; pkg:src/components/MSeatMap.vue:302-341; pkg:src/__tests__/MSeatMap.test.ts:51-57).
- Occupied and blocked seats get the native `disabled` attribute (`:disabled="!pickable(seat)"`) and are skipped during roving-tabindex focus movement (source: pkg:src/components/MSeatMap.vue:180-183; pkg:src/components/MSeatMap.vue:245-271; pkg:src/components/MSeatMap.vue:333).
- Arrow keys (`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`) move focus across aisles, blank rows, and occupied seats using roving `tabindex` (`0` on active/first selected/first pickable seat, `-1` on others) (source: pkg:src/components/MSeatMap.vue:245-284; pkg:src/__tests__/MSeatMap.test.ts:59-70).
- Uses locale keys `seatStage`, `seatAvailable`, `seatSelected`, `seatOccupied`, and `seatLabel` (source: pkg:src/composables/useLocale.ts:520-525; pkg:src/composables/useLocale.ts:1105-1109).

## SSR / Nuxt

- Renders on SSR (`ssr.test.ts` mounts `MSeatMap` with `{ layout: ['ss_ss', 'ss_ss'], modelValue: ['A1'] }`) with no browser globals accessed during setup/render (source: pkg:src/__tests__/ssr.test.ts:31; pkg:src/__tests__/ssr.test.ts:65-77).
- Auto-imported in Nuxt as `<MSeatMap>` (source: nuxt:dist/module.mjs:56-60).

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

- `disabled` disables interaction and cursor styling, **not** `:disabled` on seat `<button>` elements—if you want seats completely excluded from focus/tabbing when `disabled`, combine with `blocked` or avoid setting `disabled` on partial states (inferred from source: pkg:src/components/MSeatMap.vue:180-186; pkg:src/components/MSeatMap.vue:325; pkg:src/components/MSeatMap.vue:333).
- `blocked` seats get `aria-label` without an explicit "Blocked" status suffix (`seatLabel` only appends `seatOccupied` when `state === 'occupied'`), although they render the `block` icon and `disabled` attribute (source: pkg:src/components/MSeatMap.vue:218-226; pkg:src/components/MSeatMap.vue:344).
- The computed legend categories filter out any `SeatCategory` whose `key` is unused in `layout`, and when `categories` is empty the default legend only shows `Occupied` if `occupied.length > 0` (there is no default `Blocked` legend entry) (source: pkg:src/components/MSeatMap.vue:230-233; pkg:src/components/MSeatMap.vue:364-385).
- **The grid has a fixed pixel size and scrolls inside the component**: the seat grid is `w-max` with `grid-template-columns` in `seatSize` px (plus two row-label columns when `showRowLabels`), centred with `mx-auto` inside a wrapper with `overflow-auto`. A wide hall never wraps or scales: it gets a horizontal scrollbar inside the component, so give the component a bounded width. `class` goes on the outer `div.flex.flex-col` (source: pkg:src/components/MSeatMap.vue:290-292; pkg:src/components/MSeatMap.vue:302-309).
- **Seat size comes from inline styles**: each seat's `width`/`height` is an inline style from `seatSize`, so Tailwind size classes in the `#seat` slot or on the seat cannot change it; change the `seatSize` prop. Slot content is rendered inside the seat `<button>`, so avoid nesting buttons or links there (source: pkg:src/components/MSeatMap.vue:324-345).
- **Keyboard**: only one seat is in the tab order (roving `tabindex`: the focused seat, else the first selected, else the first pickable one) and arrow keys jump to the nearest pickable seat in that direction by row/column, skipping occupied and blocked seats and gaps (source: pkg:src/components/MSeatMap.vue:245-284; pkg:src/components/MSeatMap.vue:332).
- **Occupied and blocked seats are `disabled` buttons with a tooltip**: every seat has `v-tooltip` and `aria-label`, but disabled buttons do not fire pointer events in all browsers, so the tooltip of an occupied seat may not show; the label still reads the seat id, category, price and "occupied" (source: pkg:src/components/MSeatMap.vue:218-226; pkg:src/components/MSeatMap.vue:333-336).
- **Controlled selection**: seats toggle by emitting `update:modelValue` (with `select`); the component keeps no selection of its own, so bind `v-model` (source: pkg:src/components/MSeatMap.vue:193-205).
- **Price formatting**: `currency` is passed to `Intl.NumberFormat`; an invalid code falls back to `String(n)` without a symbol (source: pkg:src/components/MSeatMap.vue:210-216).
- When `:max="1"`, clicking a second seat automatically swaps the selection without emitting `limit`; `limit` only fires when `max > 1` (or `max === 0`) and the cap is already reached (source: pkg:src/components/MSeatMap.vue:193-203).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/advanced/MSeatMap.vue and https://m3ui.dev/components/advanced/mseatmap
- No example app in `src/examples` uses `MSeatMap`.
