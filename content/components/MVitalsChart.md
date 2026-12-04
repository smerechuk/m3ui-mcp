---
name: MVitalsChart
category: advanced
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MVitalsChart }
related: [MChart, MBodyMap, MSparkline, MStatCard, useLocale]
keywords: [vitals, flowsheet, health chart, medical chart, heart rate, blood pressure, spo2, temperature, time series, parametry życiowe, ciśnienie, tętno, wykres medyczny, karta pacjenta]
sources:
  - "pkg:src/components/MVitalsChart.vue"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/MVitalsChart.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/advanced/MVitalsChart.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MVitalsChart` renders a clinical vitals flowsheet in plain SVG: one row per vital sign over a shared time axis, with green normal-range bands, error-colored out-of-range markers and High/Low badges, paired high/low bars for blood pressure, and a synchronized crosshair across every row (source: pkg:src/components/MVitalsChart.vue:29-36; lib@63e26b0:CHANGELOG.md:249).

## Usage

### When to use

- Patient monitoring flowsheets tracking multiple vital signs (heart rate, blood pressure, SpO₂, temperature, respiratory rate) along a shared timeline (source: pkg:src/components/MVitalsChart.vue:29-32; pkg:src/__tests__/MVitalsChart.test.ts:7-11).
- Any multi-metric monitoring stack where each row needs its own Y-scale, reference range band, and High/Low alert badge.

### When not to use

- General multi-series charts sharing one Y-axis: use `MChart`.
- OHLC price candles with pan and zoom: use `MCandlestickChart`.
- Single-number dashboard KPI cards: use `MStatCard` or `MSparkline`.

## Anatomy and variants

- Root `<div>` stacks one row per `VitalSeries` (separated by `border-b border-outline-variant`), a shared bottom `<svg>` time axis, and a footer row showing the normal-range legend and hovered timestamp (source: pkg:src/components/MVitalsChart.vue:210-294).
- Each row contains a label/latest-value column (customizable via `#label` with `{ series, reading, status }`) and a plot `<svg>` (source: pkg:src/components/MVitalsChart.vue:218-275).
- `series` (required): `VitalSeries[]` where each item defines `key`, `label`, `data` (`VitalReading[]`), and optional `unit`, `color` (defaults to `var(--color-primary)`), `decimals` (defaults to `0`), `normal` (`[min, max]` or `[[min1, max1], [min2, max2]]` for pair readings), and `domain` (`[min, max]`) (source: pkg:src/components/MVitalsChart.vue:9-24; pkg:src/components/MVitalsChart.vue:44).
- `rowHeight`: plot height per row in px (default `64`) (source: pkg:src/components/MVitalsChart.vue:46; pkg:src/components/MVitalsChart.vue:52).
- `from` / `to`: `Date | string | number` overriding the start and end of the shared time axis (defaulting to earliest and latest reading timestamps across all series) (source: pkg:src/components/MVitalsChart.vue:48-50; pkg:src/components/MVitalsChart.vue:86-90).
- Narrow layout: when container width is below `480px`, rows switch from side-by-side (`LABEL_W` up to `150px`) to stacked (`flex-col`) (source: pkg:src/components/MVitalsChart.vue:72-73; pkg:src/components/MVitalsChart.vue:222-227).

## Behavior

- Readings inside each series are sorted chronologically by `time`, and Y-axis domains auto-fit both the readings and any `normal` bands with 12% vertical padding unless `domain` is fixed (source: pkg:src/components/MVitalsChart.vue:77-79; pkg:src/components/MVitalsChart.vue:98-113).
- Pair readings (`value: [systolic, diastolic]`) draw vertical capped bars between the two values plus two connecting lines at 50% opacity, and format values as `a/b` (source: pkg:src/components/MVitalsChart.vue:136-160; pkg:src/components/MVitalsChart.vue:256-261; pkg:src/__tests__/MVitalsChart.test.ts:19-20).
- Status evaluation compares each value against `normal` (using `[min1, max1]` and `[min2, max2]` when two bands are given): readings outside the band render in `var(--color-error)` and show a High/Low badge (`high` wins if a pair has one value high and one low) (source: pkg:src/components/MVitalsChart.vue:122-134; pkg:src/components/MVitalsChart.vue:230-241).
- Hovering or tapping any row snaps the synchronized crosshair to the nearest recorded timestamp across all series, emits `hover` with the epoch ms timestamp (or `null` on mouse leave / `Escape`), and updates every row's readout to the latest reading at or before that timestamp (source: pkg:src/components/MVitalsChart.vue:165-186; pkg:src/__tests__/MVitalsChart.test.ts:32-43).
- When no series has any readings, the component renders the localized `vitalsNoData` empty state (`"No readings"`) (source: pkg:src/components/MVitalsChart.vue:216; pkg:src/composables/useLocale.ts:1194-1197).

## Styling

- Uses M3 tokens: `text-on-surface`, `text-on-surface-variant`, `border-outline-variant`, `fill-success` (12% opacity for normal bands), `bg-error-container`/`text-on-error-container` for status badges, `stroke-surface` on points, and `stroke-on-surface-variant` for the crosshair (source: pkg:src/components/MVitalsChart.vue:212-292).
- Per-series colors are set via `VitalSeries.color` (any CSS color); out-of-range markers always switch to `var(--color-error)` (source: pkg:src/components/MVitalsChart.vue:14; pkg:src/components/MVitalsChart.vue:144; pkg:src/components/MVitalsChart.vue:258; pkg:src/components/MVitalsChart.vue:267).

## Accessibility

- Root `<div>` has `tabindex="0"` and handles `ArrowLeft`, `ArrowRight`, and `Escape` to move or dismiss the shared crosshair; focus outline uses `.m3-vitals:focus-visible` (`3px solid var(--color-secondary)`) (source: pkg:src/components/MVitalsChart.vue:187-195; pkg:src/components/MVitalsChart.vue:213-214; pkg:src/components/MVitalsChart.vue:298-302).
- Row plots and the time axis `<svg>` elements have `aria-hidden="true"`, while row labels, values, and High/Low badges remain visible DOM text; the root does not set a container `role` or `aria-label` (source: pkg:src/components/MVitalsChart.vue:228-241; pkg:src/components/MVitalsChart.vue:249; pkg:src/components/MVitalsChart.vue:278).
- Locale strings `vitalsNormal`, `vitalsHigh`, `vitalsLow`, and `vitalsNoData` and `Intl` date/number formatters read `useLocale()` (source: pkg:src/components/MVitalsChart.vue:38-40; pkg:src/components/MVitalsChart.vue:137; pkg:src/components/MVitalsChart.vue:200-202; pkg:src/components/MVitalsChart.vue:240; pkg:src/components/MVitalsChart.vue:290; pkg:src/composables/useLocale.ts:1194-1197).

## SSR / Nuxt

- Safe for SSR: renders full HTML and SVG using a default `width` of `640`, then updates `width` via `ResizeObserver` on mount (source: pkg:src/components/MVitalsChart.vue:60-70; pkg:src/__tests__/ssr.test.ts:38; pkg:src/__tests__/ssr.test.ts:65-77).
- Nuxt: auto-imported as `<MVitalsChart>` with no optional peer dependencies (source: nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MVitalsChart } from '@m3ui-vue/m3ui-vue'

type VitalSeriesItem = InstanceType<typeof MVitalsChart>['$props']['series'][number]

const series: VitalSeriesItem[] = [
  {
    key: 'hr',
    label: 'Heart rate',
    unit: 'bpm',
    normal: [60, 100],
    data: [
      { time: '2026-11-27T08:00:00Z', value: 74 },
      { time: '2026-11-27T12:00:00Z', value: 86 },
      { time: '2026-11-27T16:00:00Z', value: 108 },
    ],
  },
]
</script>

<template>
  <MVitalsChart :series="series" />
</template>
```

### Typical: multi-vital flowsheet with blood pressure pairs

```vue
<script setup lang="ts">
import { MVitalsChart } from '@m3ui-vue/m3ui-vue'

type VitalSeriesItem = InstanceType<typeof MVitalsChart>['$props']['series'][number]

const t = (h: number) => Date.UTC(2026, 10, 27, h)

const series: VitalSeriesItem[] = [
  {
    key: 'hr',
    label: 'Heart rate',
    unit: 'bpm',
    normal: [60, 100],
    data: [
      { time: t(6), value: 72 },
      { time: t(10), value: 84 },
      { time: t(14), value: 112 },
      { time: t(18), value: 94 },
    ],
  },
  {
    key: 'bp',
    label: 'Blood pressure',
    unit: 'mmHg',
    color: 'var(--color-tertiary)',
    normal: [[90, 120], [60, 80]],
    data: [
      { time: t(6), value: [116, 74] },
      { time: t(10), value: [120, 78] },
      { time: t(14), value: [132, 86] },
      { time: t(18), value: [122, 78] },
    ],
  },
  {
    key: 'temp',
    label: 'Temperature',
    unit: '°C',
    decimals: 1,
    normal: [36.1, 37.2],
    domain: [35, 39],
    data: [
      { time: t(6), value: 36.6 },
      { time: t(14), value: 37.8 },
      { time: t(18), value: 37.0 },
    ],
  },
]
</script>

<template>
  <MVitalsChart :series="series" :row-height="72" />
</template>
```

### Advanced: fixed time window, hover readout, and custom label slot

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MVitalsChart } from '@m3ui-vue/m3ui-vue'

type VitalSeriesItem = InstanceType<typeof MVitalsChart>['$props']['series'][number]

const hoveredTime = ref<number | null>(null)
const from = Date.UTC(2026, 10, 27, 0)
const to = Date.UTC(2026, 10, 27, 23, 59)

const series: VitalSeriesItem[] = [
  {
    key: 'spo2',
    label: 'SpO₂',
    unit: '%',
    normal: [95, 100],
    domain: [88, 100],
    data: [
      { time: Date.UTC(2026, 10, 27, 4), value: 98 },
      { time: Date.UTC(2026, 10, 27, 10), value: 93 },
      { time: Date.UTC(2026, 10, 27, 16), value: 97 },
    ],
  },
  {
    key: 'rr',
    label: 'Resp. rate',
    unit: '/min',
    color: 'var(--color-secondary)',
    normal: [12, 20],
    data: [
      { time: Date.UTC(2026, 10, 27, 4), value: 16 },
      { time: Date.UTC(2026, 10, 27, 10), value: 22 },
      { time: Date.UTC(2026, 10, 27, 16), value: 17 },
    ],
  },
]
</script>

<template>
  <MVitalsChart :series="series" :from="from" :to="to" @hover="hoveredTime = $event">
    <template #label="{ series: s, reading, status }">
      <div class="flex flex-col">
        <span class="text-label-medium text-on-surface-variant">{{ s.label }}</span>
        <span class="text-title-medium font-medium" :class="status !== 'normal' && 'text-error'">
          {{ reading ? reading.value : '—' }} {{ s.unit }}
        </span>
      </div>
    </template>
  </MVitalsChart>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const series = [
  {
    key: 'hr',
    label: 'Tętno',
    unit: 'bpm',
    normal: [60, 100] as [number, number],
    data: [
      { time: '2026-11-27T08:00:00Z', value: 76 },
      { time: '2026-11-27T12:00:00Z', value: 92 },
    ],
  },
]
</script>

<template>
  <MVitalsChart :series="series" />
</template>
```

## Pitfalls

- **Time-axis labels depend on the time zone, a hydration risk**: the ticks use `Intl.DateTimeFormat(locale.lang, ...)` without a `timeZone` option (hour:minute for spans up to 2 days, otherwise day and month), so server and browser zones give different SVG text and Vue reports a mismatch. Render the chart client-only (`<ClientOnly>`) when the readings carry real timestamps (source: pkg:src/components/MVitalsChart.vue:197-202; pkg:src/components/MVitalsChart.vue:278).
- **Width is measured, not CSS**: the plot svgs get pixel widths from the root's `clientWidth` (initial 640) and a `ResizeObserver`; below 480px the rows stack. In a flex or grid parent add `min-w-0` to the wrapper so the fixed-width svg does not stop it from shrinking (inferred from source: pkg:src/components/MVitalsChart.vue:59-72; pkg:src/components/MVitalsChart.vue:245).
- Do not mix scalar (`number`) and pair (`[number, number]`) readings inside the same `VitalSeries`: if any reading in a series is an array, the renderer assumes every reading in that series has a two-element array `value` (source: pkg:src/components/MVitalsChart.vue:145-150).
- `from` and `to` change the visible X-axis scale, but readings outside `[from, to]` are not filtered out before plotting and can draw beyond the plot edges (inferred from source: pkg:src/components/MVitalsChart.vue:86-91; pkg:src/components/MVitalsChart.vue:245).
- When every series has an empty `data` array, `MVitalsChart` replaces all rows with a single `vitalsNoData` paragraph instead of drawing empty axes (source: pkg:src/components/MVitalsChart.vue:216).
- Before client mount, SSR renders with an assumed width of `640px`, so narrow-screen (`< 480px`) stacked rows only apply after hydration (source: pkg:src/components/MVitalsChart.vue:60-72).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/advanced/MVitalsChart.vue and https://m3ui.dev/components/advanced/mvitalschart
