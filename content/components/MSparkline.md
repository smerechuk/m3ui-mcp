---
name: MSparkline
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.1.3"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSparkline }
related: [MChart, MCandlestickChart, MVitalsChart, MStatCard, MMeterGroup]
keywords: [sparkline, trend chart, mini chart, svg chart, line chart, area chart, bar chart, wykres liniowy, mini wykres, trend, słupek]
sources:
  - "pkg:src/components/MSparkline.vue:1-250"
  - "pkg:src/__tests__/MSparkline.test.ts:28-96"
  - "pkg:src/__tests__/ssr.test.ts:53"
  - "pkg:src/__tests__/ssr.test.ts:71-84"
  - "pkg:src/composables/_useSpring.ts:17-78"
  - "pkg:src/composables/useLocale.ts:840"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:538"
  - "docs@a6d865f:src/pages/components/data-display/MSparkline.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MSparkline` draws a lightweight SVG trend chart (`line`, `area` or `bar`) without any external chart dependency, designed to sit inline beside metrics in cards, tables or lists (source: pkg:src/components/MSparkline.vue:2-7). It measures its container via `ResizeObserver` so stroke widths, dots and bar corners stay unstretched, springs smoothly when `data` updates, and exposes an accessible numerical summary (source: pkg:src/components/MSparkline.vue:49-85; pkg:src/components/MSparkline.vue:173-189). Not an M3 spec component (source: pkg:src/components/MSparkline.vue:6).

## Usage

### When to use

- Compact trend indicators next to KPI values, inside `MStatCard.footer`, or in dense `MDataTable` rows (source: pkg:src/components/MSparkline.vue:3-4; docs@a6d865f:src/pages/components/data-display/MSparkline.vue).
- Line/area trajectories with optional target `baseline`, or compact bar comparisons (including negative values relative to zero) (source: pkg:src/components/MSparkline.vue:19-33; pkg:src/__tests__/MSparkline.test.ts:63-73).

### When not to use

- Charts requiring axes, gridlines, multi-series legends or zoom: use `MChart`, `MCandlestickChart` or `MVitalsChart`.
- Part-of-whole segmented progress bars: use `MMeterGroup`.
- Daily calendar matrices: use `MCalendarHeatmap`.

## Anatomy and variants

- Root `<span class="m3-sparkline" role="img" :aria-label="summary">` wrapping an `aria-hidden="true"` `<svg>` (source: pkg:src/components/MSparkline.vue:188-233).
- `type`:
  - `line` (default): single `<path>` with rounded stroke caps and joins, optional last-point `<circle>` (`showLast`) (source: pkg:src/components/MSparkline.vue:41; pkg:src/components/MSparkline.vue:220-231).
  - `area`: adds a closed fill `<path>` underneath using a vertical `<linearGradient>` from `0.32` opacity to `0` (source: pkg:src/components/MSparkline.vue:133-138; pkg:src/components/MSparkline.vue:190-195; pkg:src/components/MSparkline.vue:220).
  - `bar`: renders one `<rect>` per point (`68%` slot width, rounded `rx` up to `2`px) anchored to `0` (or `min`/`max` bounds) (source: pkg:src/components/MSparkline.vue:139-148; pkg:src/components/MSparkline.vue:206-218).
- `baseline`: optional dashed horizontal `<line>` (`3 3` dash pattern, `var(--color-outline)`) drawn across the full width (source: pkg:src/components/MSparkline.vue:149-151; pkg:src/components/MSparkline.vue:196-205).

## Behavior

- Real-pixel measurement: defaults to `96×28` (`6rem × 1.75rem`) and updates SVG dimensions from the element's rendered width and height via `ResizeObserver` on mount so the SVG coordinate box matches physical CSS pixels (source: pkg:src/components/MSparkline.vue:50-64; pkg:src/components/MSparkline.vue:239-244).
- Domain scaling: `lo` defaults to `Math.min(0, ...values)` for `bar` or `Math.min(...values)` for `line` / `area`; `hi` defaults to `Math.max(...values)`. `baseline` is included in `values` so the reference line always fits inside the viewport, and flat data (`hi === lo`) widens the domain to avoid division by zero (source: pkg:src/components/MSparkline.vue:66-76).
- Monotone smoothing: when `smooth` is `true` (default), `curve()` computes Fritsch–Carlson monotone cubic Bezier segments so curves never overshoot local minima or maxima (source: pkg:src/components/MSparkline.vue:93-130; pkg:src/__tests__/MSparkline.test.ts:52-61).
- Spring animation: normalized points (`0..1` scaled by `1000` for precision) animate via internal `useSpring` (`DEFAULT_SPATIAL`: stiffness `700`, damping `0.9`), or snap immediately when `animate: false` or `prefers-reduced-motion: reduce` (source: pkg:src/components/MSparkline.vue:78-85; pkg:src/composables/_useSpring.ts:17-78; pkg:src/__tests__/MSparkline.test.ts:75-86).
- `interactive`: listening to `pointermove` finds the nearest x-index, emits `hover` with that index (or `null` on `pointerleave`), moves the highlight dot on `line`/`area`, or dims non-hovered bars to `opacity: 0.45` (source: pkg:src/components/MSparkline.vue:154-171; pkg:src/components/MSparkline.vue:216; pkg:src/__tests__/MSparkline.test.ts:88-95).

## Styling

- `.m3-sparkline` defines `display: inline-block; width: 6rem; height: 1.75rem; vertical-align: middle` inside `@layer base`, so utility classes like `w-36 h-10` override the default size cleanly (source: pkg:src/components/MSparkline.vue:237-245).
- `color` resolves M3 roles (`primary`, `secondary`, `tertiary`, `error`, `success`, `on-surface`, `on-surface-variant`, `outline`, `inverse-primary`) to `var(--color-<role>)`, or uses any CSS color string directly (source: pkg:src/components/MSparkline.vue:46-47).
- The `<svg>` uses `overflow: visible` while `pad` reserves space for `strokeWidth` and the dot on `line`/`area` charts (source: pkg:src/components/MSparkline.vue:87; pkg:src/components/MSparkline.vue:246-249).

## Accessibility

- Exposes `role="img"` and an `aria-label` formatted from `t.sparklineSummary` (`"From {first} to {last}, low {min}, high {max}"` in the app's locale with up to 2 fraction digits), or the custom `label` prop (source: pkg:src/components/MSparkline.vue:173-183; pkg:src/components/MSparkline.vue:188; pkg:src/composables/useLocale.ts:840; pkg:src/__tests__/MSparkline.test.ts:28-38).
- The `<svg>` itself is `aria-hidden="true"` (source: pkg:src/components/MSparkline.vue:189).
- `interactive` uses pointer events (`pointermove` / `pointerleave`) with no keyboard cursor navigation (source: pkg:src/components/MSparkline.vue:188).

## SSR / Nuxt

- Renders on the server with the default `96×28` dimensions (`ssr.test.ts` renders `{ data: [3, 1, 4, 1, 5] }`) and resizes via `ResizeObserver` on client mount (source: pkg:src/components/MSparkline.vue:51-64; pkg:src/__tests__/ssr.test.ts:53; pkg:src/__tests__/ssr.test.ts:71-84).
- Auto-imported in Nuxt as `<MSparkline>` (source: nuxt:dist/module.mjs:56-60).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MSparkline } from '@m3ui-vue/m3ui-vue'

const values = [12, 18, 15, 24, 21, 29]
</script>

<template>
  <MSparkline :data="values" />
</template>
```

### Typical: area chart with baseline and interactive hover

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSparkline } from '@m3ui-vue/m3ui-vue'

const hourlyOrders = [14, 19, 25, 22, 31, 28, 36, 33]
const hoveredIdx = ref<number | null>(null)
</script>

<template>
  <div class="flex items-center gap-3">
    <MSparkline
      :data="hourlyOrders"
      type="area"
      color="tertiary"
      :baseline="25"
      interactive
      class="h-10 w-40"
      @hover="(idx) => (hoveredIdx = idx)"
    />
    <span class="text-body-small text-on-surface-variant tabular-nums">
      {{ hoveredIdx !== null ? `Godzina ${hoveredIdx + 1}: ${hourlyOrders[hoveredIdx]}` : 'Najedź na wykres' }}
    </span>
  </div>
</template>
```

### Advanced: stat card with bar sparkline (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  weeklyPacked: number[]
  todayTotal: number
}>()
</script>

<template>
  <div class="flex items-center justify-between gap-4 rounded-lg border border-outline-variant bg-surface-container-lowest p-4">
    <div>
      <p class="text-label-medium text-on-surface-variant">Paczki w tym tygodniu</p>
      <p class="text-headline-small font-medium text-on-surface tabular-nums">{{ props.todayTotal }}</p>
    </div>
    <MSparkline
      :data="props.weeklyPacked"
      type="bar"
      color="success"
      :min="0"
      class="h-9 w-28"
      label="Dzienna liczba spakowanych paczek w tym tygodniu"
    />
  </div>
</template>
```

## Pitfalls

- `color` role names are a fixed list (`primary`, `secondary`, `tertiary`, `error`, `success`, `on-surface`, `on-surface-variant`, `outline`, `inverse-primary`). `warning`, `info` and `*-container` names are not in it, so they are used as raw CSS colours and are invalid (the line or bars disappear). For a themed warning pass `color="var(--color-warning)"` after defining that role yourself (see the `color` foundation card); any `var(--color-...)` works because the value is used unchanged as `stroke` / `fill` (source: pkg:src/components/MSparkline.vue:46-47; pkg:src/components/MSparkline.vue:215; pkg:src/components/MSparkline.vue:221).
- A box wider than the default is drawn at `96 x 28` on the server and during hydration, then redrawn at its real size in `onMounted` (width and height are reactive refs), so a `class="w-full"` sparkline visibly grows after load; reserve the space with the size classes so only the drawing, not the layout, changes. This is not a hydration mismatch because the server and first client render both use 96 x 28 (source: pkg:src/components/MSparkline.vue:51-63; pkg:src/components/MSparkline.vue:189).
- `interactive` on a touch screen: the component sets no `touch-action`, so a finger dragging across it scrolls the page and the browser fires `pointercancel`, not a stream of `pointermove`; `hover` is effectively mouse and pen only unless you add `touch-none` to the root (source: pkg:src/components/MSparkline.vue:188).
- A single data point draws no line (a one-point path is only `M`), only the dot when `showLast` is on; an empty `data` draws nothing and gets an empty `aria-label` (source: pkg:src/components/MSparkline.vue:95; pkg:src/components/MSparkline.vue:176).
- `type="bar"` draws `0` horizontal padding (`pad = 0`), whereas `line` and `area` reserve edge padding for `strokeWidth` and the endpoint dot; bar charts do not show the `showLast` dot (source: pkg:src/components/MSparkline.vue:87; pkg:src/components/MSparkline.vue:171).
- `interactive` relies exclusively on pointer events (`pointermove` / `pointerleave`) and does not accept keyboard focus or arrow navigation (source: pkg:src/components/MSparkline.vue:155-188).
- If the element is mounted inside a hidden container (`display: none`, where `clientWidth === 0`), `ResizeObserver` clamps `width` and `height` to `1` until the container becomes visible (source: pkg:src/components/MSparkline.vue:56-62).
- Area gradient IDs use `useId()` and `url(#...)`; avoid CSS rules that override `fill` globally on inline `<svg>` paths inside `MSparkline` (inferred from source: pkg:src/components/MSparkline.vue:184; pkg:src/components/MSparkline.vue:220).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MSparkline.vue and https://m3ui.dev/components/data-display/msparkline
