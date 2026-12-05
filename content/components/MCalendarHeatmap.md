---
name: MCalendarHeatmap
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.2"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MCalendarHeatmap }
related: [MCalendar, MDatePicker, MSparkline, MStatCard, MTooltip]
keywords: [calendar heatmap, activity grid, contribution graph, daily activity, heatmap, select day]
sources:
  - "pkg:src/components/MCalendarHeatmap.vue:1-349"
  - "pkg:src/__tests__/MCalendarHeatmap.test.ts:11-79"
  - "pkg:src/__tests__/ssr.test.ts:39"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:src/composables/_useCalendarMonth.ts:19-22"
  - "pkg:src/composables/useLocale.ts:704-705"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@ed784d6:CHANGELOG.md:277"
  - "docs@a6729cf:src/pages/components/data-display/MCalendarHeatmap.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MCalendarHeatmap` renders daily activity counts as a scrollable grid of week columns and 7 weekday rows, tinting each day across discrete `levels` relative to `max` or the busiest day in the range (source: pkg:src/components/MCalendarHeatmap.vue:21-25; pkg:src/components/MCalendarHeatmap.vue:120-154). Month and weekday labels come from `Intl.DateTimeFormat`, hovering or focusing a cell displays a tooltip, and clicking or pressing Enter/Space selects a day via `v-model` and `select` (source: pkg:src/components/MCalendarHeatmap.vue:157-248). Not an M3 spec component.

## Usage

### When to use

- Visualizing daily volume across weeks or a year: shipped orders per day, picking throughput, scan errors or operator attendance (docs@a6729cf:src/pages/components/data-display/MCalendarHeatmap.vue).
- Interactive day drill-down where clicking or keyboard-navigating to a day filters a daily log via `v-model` / `@select` (source: pkg:src/components/MCalendarHeatmap.vue:23-24; pkg:src/__tests__/MCalendarHeatmap.test.ts:34-55).

### When not to use

- Continuous line/bar trends without calendar alignment: use `MSparkline` or `MChart`.
- Picking a date in a form or scheduling events on specific hours: use `MDatePicker` or `MCalendar`.
- Multi-category share of a single total: use `MMeterGroup`.

## Anatomy and variants

- Root `<div class="m3-heatmap">`: optional left weekday column (`dayLabels`), horizontally scrollable week area containing optional `monthLabels` and the `role="grid"` matrix of day cells, optional bottom `legend` ("Less ... More"), and a floating plain M3 tooltip (source: pkg:src/components/MCalendarHeatmap.vue:259-332).
- `data`: accepts either a `Record<string, number>` map (`{ '2026-11-20': 4 }`) or `HeatmapDay[]` (`[{ date: '2026-11-20', value: 4 }]`); duplicate dates in an array are summed (source: pkg:src/components/MCalendarHeatmap.vue:99-105; pkg:src/__tests__/MCalendarHeatmap.test.ts:23-29).
- `start`, `end`, `weeks`, `weekStart`: `end` defaults to today, `start` defaults to `weeks * 7 - 1` days before `end` (`weeks` defaults to `53`), and `weekStart` supports `1` (Monday, default) or `0` (Sunday) (source: pkg:src/components/MCalendarHeatmap.vue:41-45; pkg:src/components/MCalendarHeatmap.vue:107-111).
- `cellSize` (default `12` px) and `gap` (default `3` px) control cell geometry directly in pixels (source: pkg:src/components/MCalendarHeatmap.vue:52-55; pkg:src/components/MCalendarHeatmap.vue:78-79).

## Behavior

- Intensity levels: `levelOf(value)` maps `<= 0` (or when the peak value is `<= 0`) to `0`, and positive values to `1 .. levels - 1` via ceiling scaling against the peak value, clamped to `levels - 1` (source: pkg:src/components/MCalendarHeatmap.vue:120-123). The peak defaults to the largest value inside `[start, end]` unless `max` is passed (source: pkg:src/components/MCalendarHeatmap.vue:113-118).
- Color mixing: level `0` uses `var(--color-surface-container-highest)`; non-zero levels mix the resolved base `color` from `25%` to `100%` into `var(--color-surface-container-highest)` using `color-mix(in srgb, ...)` (source: pkg:src/components/MCalendarHeatmap.vue:126-131).
- Label density: month names skip labels fewer than `3` columns after the previous label (and skip the first label if fewer than `2` columns remain before the right edge); weekday labels render only Monday, Wednesday and Friday regardless of `weekStart` (source: pkg:src/components/MCalendarHeatmap.vue:156-183).
- Horizontal scrolling: on mount, the scroll container sets `scrollLeft = scrollWidth` so narrow viewports start scrolled to the latest weeks (source: pkg:src/components/MCalendarHeatmap.vue:250-253). Scrolling clears any visible tooltip (source: pkg:src/components/MCalendarHeatmap.vue:271).
- Selection and tooltip: clicking or pressing `Enter` / `Space` on an in-range cell emits `update:modelValue` (with `YYYY-MM-DD`) and `select` (with `HeatmapCell`: `{ date, value, level }`) (source: pkg:src/components/MCalendarHeatmap.vue:214-219; pkg:src/components/MCalendarHeatmap.vue:236-240). `#tooltip` replaces the default `"value · date"` or `formatTooltip` text inside the hover/focus tooltip (source: pkg:src/components/MCalendarHeatmap.vue:187-190; pkg:src/components/MCalendarHeatmap.vue:324-331).

## Styling

- `color` accepts M3 roles (`primary`, `secondary`, `tertiary`, `error`, `success`, `on-surface`, `on-surface-variant`, `outline`, `inverse-primary`) or any CSS color string (source: pkg:src/components/MCalendarHeatmap.vue:93-94).
- Each in-range cell exposes `data-date="YYYY-MM-DD"` and `data-level="<0..levels-1>"` for custom CSS selectors (source: pkg:src/components/MCalendarHeatmap.vue:290-291; lib@ed784d6:CHANGELOG.md:277).
- Hover adds a 1px inset `on-surface` border (`38%`), keyboard focus-visible shows a 2px `secondary` ring, and the selected cell (`modelValue`) gets a 2px `on-surface` ring (source: pkg:src/components/MCalendarHeatmap.vue:339-348).

## Accessibility

- Grid uses `role="grid"`, an `aria-label` from `label`, 7 `role="row"` elements (`class="contents"`), and `role="gridcell"` on in-range days while padding days outside `[start, end]` are `role="presentation"` and visually hidden (source: pkg:src/components/MCalendarHeatmap.vue:278-297; pkg:src/__tests__/MCalendarHeatmap.test.ts:12-21).
- Roving `tabindex` (`0` on active cell, `-1` on others) supports `ArrowUp` / `ArrowDown` (-1 / +1 day), `ArrowLeft` / `ArrowRight` (-7 / +7 days), `Home` (`start`), `End` (`end`), `Enter` and `Space` (source: pkg:src/components/MCalendarHeatmap.vue:200-203; pkg:src/components/MCalendarHeatmap.vue:226-248; pkg:src/__tests__/MCalendarHeatmap.test.ts:34-55).
- Each cell's `aria-label` comes from `formatTooltip` or `"<number> · <formatted date>"`, and `aria-selected` reflects `cell.date === modelValue` (source: pkg:src/components/MCalendarHeatmap.vue:187-190; pkg:src/components/MCalendarHeatmap.vue:293-294; pkg:src/__tests__/MCalendarHeatmap.test.ts:57-68).
- Visual month/weekday headers, legend (`t.heatmapLess` / `t.heatmapMore`) and tooltip are marked `aria-hidden="true"` (source: pkg:src/components/MCalendarHeatmap.vue:266; pkg:src/components/MCalendarHeatmap.vue:273; pkg:src/components/MCalendarHeatmap.vue:312; pkg:src/components/MCalendarHeatmap.vue:328).

## SSR / Nuxt

- Renders cleanly on SSR when `end` is provided or deterministic (`ssr.test.ts` passes `{ data: { '2026-11-20': 3 }, end: '2026-11-21' }`); on client mount it only adjusts horizontal scroll to the latest week (source: pkg:src/components/MCalendarHeatmap.vue:250-253; pkg:src/__tests__/ssr.test.ts:39; pkg:src/__tests__/ssr.test.ts:65-77).
- Auto-imported in Nuxt as `<MCalendarHeatmap>` (source: nuxt:dist/module.mjs:58-62).
- **Hydration mismatch without `end`.** The visible range ends at `new Date()` when `end` is omitted, and cell dates and month / weekday labels are built from local-time `Date` objects and `Intl`, so a server in another time zone (or a render across midnight) produces a different grid than the browser. Always pass `end` (and `start` or `weeks`) from a value both sides share (source: pkg:src/components/MCalendarHeatmap.vue:107-110; pkg:src/components/MCalendarHeatmap.vue:139-181).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MCalendarHeatmap } from '@m3ui-vue/m3ui-vue'

const activity = {
  '2026-11-18': 4,
  '2026-11-19': 9,
  '2026-11-20': 2,
  '2026-11-22': 12,
}
</script>

<template>
  <MCalendarHeatmap :data="activity" end="2026-11-27" :weeks="12" label="Daily activity" />
</template>
```

### Typical: array data, v-model selection and custom tooltip formatting

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCalendarHeatmap } from '@m3ui-vue/m3ui-vue'

const days = [
  { date: '2026-11-10', value: 14 },
  { date: '2026-11-11', value: 28 },
  { date: '2026-11-14', value: 7 },
  { date: '2026-11-19', value: 35 },
]

const selectedDate = ref<string | null>('2026-11-19')
const selectedCell = ref<{ date: string; value: number; level: number } | null>(null)
</script>

<template>
  <div class="flex flex-col gap-3">
    <MCalendarHeatmap
      v-model="selectedDate"
      :data="days"
      start="2026-10-01"
      end="2026-11-27"
      color="tertiary"
      :max="40"
      :format-tooltip="(cell) => `${cell.value} paczek (${cell.date})`"
      label="Spakowane paczki dziennie"
      @select="(cell) => (selectedCell = cell)"
    />
    <p v-if="selectedCell" class="text-body-small text-on-surface-variant">
      Wybrano {{ selectedCell.date }}: {{ selectedCell.value }} (poziom {{ selectedCell.level }})
    </p>
  </div>
</template>
```

### Advanced: daily dispatch heatmap with #tooltip slot (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  dailyCounts: Record<string, number>
  endDate: string
}>()

const pickedDay = ref<string | null>(null)
</script>

<template>
  <div class="rounded-lg border border-outline-variant bg-surface-container-lowest p-4">
    <MCalendarHeatmap
      v-model="pickedDay"
      :data="props.dailyCounts"
      :end="props.endDate"
      :weeks="26"
      :cell-size="14"
      :gap="4"
      color="success"
      locale="pl-PL"
      label="Historia wysyłek magazynowych"
    >
      <template #tooltip="{ date, value }">
        <span class="font-medium">{{ value }}</span> wysłanych zamówień · {{ date }}
      </template>
    </MCalendarHeatmap>
  </div>
</template>
```

## Pitfalls

- Without `end` the grid ends at "now" on the server and again in the browser: in Nuxt or any SSR this can give a hydration mismatch (another time zone, a render across midnight). Pass `end` (and `start` or `weeks`) from a value both sides share (source: pkg:src/components/MCalendarHeatmap.vue:107-110).
- String values for `start` and `end` are parsed as `new Date(v + 'T00:00:00')` and must be `YYYY-MM-DD` (passing full ISO timestamps with `Z` produces `Invalid Date`) (source: pkg:src/components/MCalendarHeatmap.vue:96).
- `data` lookup matches exact `YYYY-MM-DD` keys; ISO timestamps with time components will not match any cell (source: pkg:src/components/MCalendarHeatmap.vue:146-148).
- Tooltip positioning reads `getBoundingClientRect()` relative to the outer `.m3-heatmap` root and uses `-translate-x-1/2 -translate-y-full`; cells near the left/right edges can be clipped by an ancestor with `overflow: hidden` (inferred from source: pkg:src/components/MCalendarHeatmap.vue:207-212; pkg:src/components/MCalendarHeatmap.vue:324-331).
- Legend labels (`heatmapLess` / `heatmapMore`) follow the app's M3UI `useLocale()`, not the `locale` prop (which controls `Intl` month, weekday, date and number formatting) (source: pkg:src/components/MCalendarHeatmap.vue:158-189; pkg:src/components/MCalendarHeatmap.vue:313; pkg:src/components/MCalendarHeatmap.vue:320; pkg:src/__tests__/MCalendarHeatmap.test.ts:70-78).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MCalendarHeatmap.vue and https://m3ui.dev/components/data-display/mcalendarheatmap
