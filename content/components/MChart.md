---
name: MChart
category: advanced
entry: "@m3ui-vue/m3ui-vue/chart"
m3: null
since: null
ssr: ok
peerDependencies: ["chart.js", "vue-chartjs"]
nuxt: { autoImport: true, name: MChart }
related: [MSparkline, MCandlestickChart, MVitalsChart, MStatCard, useThemeTokens, useTheme, useColorPalette]
keywords: [chart, line chart, bar chart, pie chart, doughnut chart, radar chart, chartjs, graph, wykres, wykres liniowy, wykres słupkowy, wykres kołowy, statystyki, dashboard]
sources:
  - "pkg:src/chart.ts"
  - "pkg:src/components/MChart.vue"
  - "pkg:src/composables/useThemeTokens.ts"
  - "pkg:src/__tests__/MChart.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/advanced/MChart.vue"
  - "docs@a6d865f:src/examples/registry.ts"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MChart` is a Chart.js wrapper exported from `@m3ui-vue/m3ui-vue/chart` that supports `line`, `bar`, `pie`, `doughnut`, and `radar` charts while automatically syncing dataset colors, axes, gridlines, legend, tooltips, and typography with the active M3 theme (source: pkg:src/chart.ts:1; pkg:src/components/MChart.vue:3-61).

## Usage

### When to use

- Standard analytics visualizations (`line`, `bar`, `pie`, `doughnut`, `radar`) in manager dashboards, KPI panels, and reporting views (source: pkg:src/components/MChart.vue:10; docs@a6d865f:src/examples/registry.ts:45).
- Charts that must recolor automatically when switching light/dark theme, color palette, contrast level, or seed palette (source: pkg:src/components/MChart.vue:41-50; pkg:src/__tests__/MChart.test.ts:32-47; pkg:src/__tests__/MChart.test.ts:88-99).

### When not to use

- OHLC financial candlesticks with pan/zoom and volume bars: use `MCandlestickChart` (zero chart library overhead).
- Multi-row clinical vitals flowsheets with normal-range bands: use `MVitalsChart`.
- Tiny inline trend lines inside cards or table cells: use `MSparkline`.
- Apps that cannot install `chart.js` and `vue-chartjs` as peer dependencies (source: pkg:src/components/MChart.vue:103-106).

## Anatomy and variants

- Root wrapper: `<div class="rounded-lg border border-outline-variant bg-surface p-4" :style="{ height }">`, rendering the matching `vue-chartjs` component (`Line`, `Bar`, `Pie`, `Doughnut`, `Radar`) once mounted (source: pkg:src/components/MChart.vue:122-128; pkg:src/components/MChart.vue:215-222).
- `type` (required): `'line' | 'bar' | 'pie' | 'doughnut' | 'radar'` (source: pkg:src/components/MChart.vue:10-15).
- `data` (required): Chart.js data object (`labels` and `datasets`) (source: pkg:src/components/MChart.vue:17; pkg:src/components/MChart.vue:76-97).
- `height`: CSS height string applied to the wrapper, defaulting to `'300px'` (source: pkg:src/components/MChart.vue:24; pkg:src/components/MChart.vue:32).
- `colors`: optional array of M3 role names (`primary`, `tertiary-container`, etc.) or CSS color strings used for datasets that omit their own colors; defaults to `['primary', 'tertiary', 'secondary', 'success', 'error', 'outline']` (source: pkg:src/components/MChart.vue:26-35; pkg:src/components/MChart.vue:43-50; pkg:src/components/MChart.vue:79).
- `options`: Chart.js options object deep-merged on top of `MChart`'s M3-themed defaults (source: pkg:src/components/MChart.vue:22; pkg:src/components/MChart.vue:141-199).

## Behavior

- On mount, `MChart` dynamically imports `chart.js` and `vue-chartjs`, registers `CategoryScale`, `LinearScale`, `PointElement`, `LineElement`, `BarElement`, `ArcElement`, `RadialLinearScale`, `Filler`, `Tooltip`, `Legend`, and `Title`, and sets `ready` to `true` (source: pkg:src/components/MChart.vue:99-131).
- `useThemeTokens` resolves 17 M3 color roles from `document.documentElement` into concrete color strings because Canvas 2D cannot read CSS variables directly, and updates them after theme, `data-palette`, `data-contrast`, or generated palette style changes (source: pkg:src/components/MChart.vue:41-50; pkg:src/composables/useThemeTokens.ts:59-108).
- For `pie` and `doughnut`, `colors` cycles once per slice (backgroundColor) and borderColor defaults to `surface`; for `line`, `bar`, and `radar`, `colors` cycles once per dataset, filling solid color on `bar` and semi-transparent tint (`0.15` for `line`, `0.2` for `radar`) underneath lines/areas (source: pkg:src/components/MChart.vue:76-97).
- Any backgroundColor, borderColor, or pointBackgroundColor explicitly set on a dataset overrides the generated theme color (source: pkg:src/components/MChart.vue:94; pkg:src/__tests__/MChart.test.ts:66-72).
- `--font-sans` is read from `document.documentElement` on setup and re-read on mount and after `document.fonts?.ready`, falling back to `'Roboto', system-ui, sans-serif` (source: pkg:src/components/MChart.vue:54-57; pkg:src/components/MChart.vue:100-101; lib@63e26b0:CHANGELOG.md:865).
- `options` overrides base settings via recursive object merge (arrays and primitives are replaced directly) (source: pkg:src/components/MChart.vue:198-211).

## Styling

- Container uses M3 tokens `rounded-lg`, `border-outline-variant`, `bg-surface`, and `p-4`; override padding, border, or rounding by passing classes to the root `<div>` (source: pkg:src/components/MChart.vue:215).
- Legend labels use `on-surface`; axes ticks and radar point labels use `on-surface-variant`; axis lines use `outline-variant` and gridlines use `outline-variant` at 25% opacity; tooltips use `surface-container` background, `on-surface` title, `on-surface-variant` body, and `outline-variant` 1px border with `cornerRadius: 12` (source: pkg:src/components/MChart.vue:59-66; pkg:src/components/MChart.vue:141-196).
- Hex colors in #rrggbb form are converted to `rgba(...)` for fills and gridlines; all other CSS color formats (such as `rgb(...)` or `oklch(...)`) use `color-mix(in srgb, ...)` (source: pkg:src/components/MChart.vue:69-73).

## Accessibility

- Chart.js renders onto a `<canvas>` element without built-in screen-reader text or keyboard data-point navigation; pair charts with a descriptive heading, summary KPIs (`MStatCard`), or a tabular alternative (`MDataTable`) for screen-reader users (inferred from source: pkg:src/components/MChart.vue:215-221).
- Pass `aria-label` or `role` on `<MChart>` to label the outer container, or configure `options.plugins.title` for a visible chart title (inferred from source: pkg:src/components/MChart.vue:119; pkg:src/components/MChart.vue:215).

## SSR / Nuxt

- Safe for SSR: `useThemeTokens` returns empty strings and font resolution falls back to `'Roboto', system-ui, sans-serif` when `document` is `undefined`; Chart.js is only imported during mount, so the server renders only the sized outer `<div>` (source: pkg:src/components/MChart.vue:54-56; pkg:src/components/MChart.vue:99-106; pkg:src/components/MChart.vue:215-221; pkg:src/composables/useThemeTokens.ts:64; pkg:src/__tests__/ssr.test.ts:86).
- Nuxt: auto-imported as `<MChart>` from `@m3ui-vue/m3ui-vue/chart`, **only if** `chart.js` is resolvable in Nuxt's `nuxt.options.modulesDir`; otherwise `@m3ui-vue/nuxt` skips registering it (source: nuxt:dist/module.mjs:8; nuxt:dist/module.mjs:50-60).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MChart } from '@m3ui-vue/m3ui-vue/chart'

const data = {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  datasets: [{ label: 'Orders', data: [42, 58, 51, 64, 79] }],
}
</script>

<template>
  <MChart type="bar" :data="data" />
</template>
```

### Typical: multi-series line chart with M3 role colors

```vue
<script setup lang="ts">
import { MChart } from '@m3ui-vue/m3ui-vue/chart'

const data = {
  labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'],
  datasets: [
    { label: 'Picked', data: [410, 480, 455, 530, 590, 620], tension: 0.35 },
    { label: 'Packed', data: [395, 470, 440, 515, 575, 610], tension: 0.35 },
    { label: 'Returns', data: [18, 22, 15, 19, 14, 12], tension: 0.35 },
  ],
}
</script>

<template>
  <MChart
    type="line"
    :data="data"
    :colors="['primary', 'tertiary', 'error']"
    height="320px"
  />
</template>
```

### Advanced: doughnut breakdown with Chart.js options

```vue
<script setup lang="ts">
import { MChart } from '@m3ui-vue/m3ui-vue/chart'

const data = {
  labels: ['Courier', 'Locker', 'Pickup', 'Pallet'],
  datasets: [{ data: [54, 28, 11, 7], borderWidth: 3 }],
}

const options = {
  cutout: '65%',
  plugins: {
    legend: { position: 'bottom' as const },
    title: { display: true, text: 'Shipments by channel (%)' },
  },
}
</script>

<template>
  <MChart
    type="doughnut"
    :data="data"
    :colors="['primary', 'secondary', 'tertiary', 'outline']"
    :options="options"
    height="280px"
  />
</template>
```

### Scenario: daily picking throughput in manager panel

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  days: string[]
  picked: number[]
  target: number[]
}>()

const data = computed(() => ({
  labels: props.days,
  datasets: [
    { label: 'Zebrane pozycje', data: props.picked, borderRadius: 6 },
    { label: 'Cel dzienny', data: props.target, type: 'line', tension: 0.2 },
  ],
}))

const options = {
  plugins: { legend: { position: 'top' as const } },
  scales: { y: { beginAtZero: true } },
}
</script>

<template>
  <MChart
    type="bar"
    :data="data"
    :options="options"
    :colors="['primary', 'tertiary']"
    height="280px"
  />
</template>
```

## Pitfalls

- Installing only `@m3ui-vue/m3ui-vue` is not enough: both `chart.js` and `vue-chartjs` must be installed as peer dependencies, or the dynamic `import()` during client mount fails and the container stays blank (source: pkg:src/components/MChart.vue:103-106).
- In Nuxt, `@m3ui-vue/nuxt` checks only `chart.js` before registering `MChart`, so missing `vue-chartjs` still fails at runtime on mount (inferred from source: nuxt:dist/module.mjs:8; nuxt:dist/module.mjs:50-60; pkg:src/components/MChart.vue:105).
- Only the 11 Chart.js modules listed in `MChart` are registered (for example, `TimeScale` or `LogarithmicScale` are not registered); using unregistered Chart.js scale types or controllers requires registering them manually via `chart.js` (source: pkg:src/components/MChart.vue:108-120).
- Only the 17 role names listed in `ROLES` inside `MChart` are resolved to theme tokens; other M3 token names (e.g. `on-primary` or `surface-container-high`) are passed through literally as invalid CSS colors to Canvas 2D (inferred from source: pkg:src/components/MChart.vue:43-50).
- Switching `type` at runtime between `pie`/`doughnut` and Cartesian charts (`line`/`bar`) keeps any `scales` you manually passed in `options`, because `MChart` only skips generating default `scales` for `pie`/`doughnut` (inferred from source: pkg:src/components/MChart.vue:172-198).
- **`height` is an inline style on the root, so it beats a `h-*` class**: the wrapper is `<div class="rounded-lg border ... p-4" :style="{ height }">` and has no `inheritAttrs: false`, so `class`/`style` from the parent merge onto it, but an inline `style="height: ..."` prop value always wins over a Tailwind height class; set the `height` prop instead. With `maintainAspectRatio: false` and Tailwind border-box sizing, the 16px padding and 1px border are inside that height (source: pkg:src/components/MChart.vue:23-33; pkg:src/components/MChart.vue:144-145; pkg:src/components/MChart.vue:215).
- **No placeholder before mount**: on the server and until both `chart.js` and `vue-chartjs` finish importing, the wrapper renders empty (a `v-if` on `ready && chartComponent`), so there is no hydration mismatch and no `<ClientOnly>` is needed, but the box shows blank for a moment (source: pkg:src/components/MChart.vue:216-221).
- **`height` is an inline style on the root, so it beats a `h-*` class**: the wrapper is `<div class="rounded-lg border ... p-4" :style="{ height }">` and has no `inheritAttrs: false`, so `class`/`style` from the parent merge onto it, but the inline height from the `height` prop (default `300px`) wins over a Tailwind height class; set the `height` prop instead. With `maintainAspectRatio: false` and Tailwind border-box sizing, the 16px padding and 1px border are inside that height (source: pkg:src/components/MChart.vue:23-33; pkg:src/components/MChart.vue:144-145; pkg:src/components/MChart.vue:215).
- **No placeholder before mount**: on the server and until both `chart.js` and `vue-chartjs` finish importing, the wrapper renders empty (a `v-if` on `ready && chartComponent`), so there is no hydration mismatch and no `<ClientOnly>` is needed, but the box shows blank for a moment (source: pkg:src/components/MChart.vue:216-221).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/advanced/MChart.vue and https://m3ui.dev/components/advanced/mchart
- Used by example apps: `dashboard` (https://m3ui.dev/examples).
