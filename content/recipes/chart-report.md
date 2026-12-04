---
id: chart-report
title: "Report page: period switch, key numbers and a chart (SSR-safe)"
devices: [desktop, tablet, phone]
components: [MChart, MStatCard, MSegmentedButton]
composables: []
guidelines: [color, layout-adaptive, accessibility]
keywords: [report, analytics, chart, bar chart, line chart, statistics, period, monthly report, kpi, ssr chart, nuxt chart, hydration, chart placeholder]
sources:
  - "pkg:src/components/MChart.vue:24"
  - "pkg:src/components/MChart.vue:99-131"
  - "pkg:src/components/MChart.vue:215-222"
  - "pkg:src/components/MSegmentedButton.vue:2-7"
  - "nuxt:dist/module.mjs:52-62"
verified:
  by: "R3"
  at: "2026-12-04"
  method: source-read
---

## When

Use it for a page that answers "how did we do in this period": a period switch at the top, three or four key numbers, then one chart that shows the trend, and the exact numbers in a table or list below for those who need them.

For a home dashboard with many independent tiles see the `dashboard-stat-card` recipe; this one is a single report about one subject.

## Components

- `MChart` (entry `@m3ui-vue/m3ui-vue/chart`, peers `chart.js` and `vue-chartjs`): `type` (`line`, `bar`, `pie`, `doughnut`, `radar`), `data` (Chart.js labels and datasets), `options` deep-merged over its themed defaults, `height` (default `300px`), `colors` (M3 role names or CSS colors per series).
- On the server and until `chart.js` loads in the browser, `MChart` renders only its outer box with the given height, and the chart appears after mount: no hydration mismatch and no `<ClientOnly>` needed, and the page does not jump because the box already has its height (source: pkg:src/components/MChart.vue:99-131; pkg:src/components/MChart.vue:215-222).
- In Nuxt, `<MChart>` is auto-imported only when `chart.js` is installed in the app; otherwise the module does not register it (source: nuxt:dist/module.mjs:52-62).
- `MStatCard` (`title`, `value`, `trend`, `trendLabel`, `icon`) for the key numbers; `MSegmentedButton` (`v-model`, `options: { value, label }[]`) for the period (source: pkg:src/components/MSegmentedButton.vue:2-7).

## M3 guideline

Color carries the series, so use theme roles (`primary`, `tertiary`, …) through `colors` rather than hex values: they follow the theme and dark mode. Never rely on color alone: label the series in the legend and give the exact numbers in text, since a chart is a picture to a screen reader.

## Code

### Monthly report with a period switch (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
type Period = 3 | 6 | 12

const period = ref<Period>(6)
const periods = [
  { value: 3 as const, label: '3 mies.' },
  { value: 6 as const, label: '6 mies.' },
  { value: 12 as const, label: '12 mies.' },
]

// From your API; fixed sample data here. Do not build it with Date.now() or Math.random() during setup:
// the server and the browser would render different numbers (hydration mismatch).
const months = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru']
const orders = [380, 402, 455, 431, 470, 498, 512, 468, 431, 509, 556, 603]
const returns = [21, 19, 24, 18, 22, 25, 17, 22, 15, 27, 24, 19]

const range = computed(() => ({ from: 12 - period.value, to: 12 }))
const sum = (list: number[]) => list.slice(range.value.from, range.value.to).reduce((a, b) => a + b, 0)

const chartData = computed(() => ({
  labels: months.slice(range.value.from, range.value.to),
  datasets: [
    { label: 'Zamówienia', data: orders.slice(range.value.from, range.value.to) },
    { label: 'Zwroty', data: returns.slice(range.value.from, range.value.to) },
  ],
}))
const chartOptions = { plugins: { legend: { position: 'bottom' } } }
</script>

<template>
  <main class="mx-auto flex max-w-5xl flex-col gap-6 p-4">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <h1 class="text-headline-small text-on-surface">Sprzedaż</h1>
      <MSegmentedButton v-model="period" :options="periods" />
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <MStatCard title="Zamówienia" :value="sum(orders)" icon="receipt_long" />
      <MStatCard title="Zwroty" :value="sum(returns)" icon="assignment_return" color="tertiary" />
      <MStatCard title="Zwroty w %" :value="`${((sum(returns) / sum(orders)) * 100).toFixed(1)}%`" icon="percent" color="secondary" />
    </div>

    <section aria-labelledby="chart-title" class="flex flex-col gap-2">
      <h2 id="chart-title" class="text-title-medium text-on-surface">Zamówienia i zwroty w miesiącach</h2>
      <MChart type="bar" :data="chartData" :options="chartOptions" :colors="['primary', 'tertiary']" height="320px" />
    </section>
  </main>
</template>
```

Plain Vue: import it from its own entry, `import { MChart } from '@m3ui-vue/m3ui-vue/chart'`, and the rest from `@m3ui-vue/m3ui-vue`.

## Phone

The stat cards stack in one column and the chart keeps the full width; lower `height` to about `240px` so the chart and the legend fit on one screen. With 12 months the bar labels get crowded: show 6 months by default on a phone, or switch to `type="line"`.

## Wide window

Three or four stat cards in a row, the chart below at full width of a `max-w-5xl` column. A wider chart is not a better chart: past about 1000 px the bars get thin and far apart.

## Pitfalls

- `height` is an inline style on the chart's box, so a Tailwind `h-*` class on `<MChart>` does not change it: set `height` (source: pkg:src/components/MChart.vue:24; pkg:src/components/MChart.vue:215).
- Data built with `Date.now()`, `new Date()` without a fixed date or `Math.random()` in setup differs between server and browser. `MChart` itself is safe (it draws only after mount), but the stat cards and labels around it are not.
- The chart box stays empty until `chart.js` loads; there is no loading slot. Its fixed height keeps the layout stable; add a skeleton inside your own wrapper only if the empty box looks broken.
- `options` is merged deeply over the themed defaults, so pass only what you change (here the legend position); a color you set there (axis ticks, grid) replaces the theme color and stops following dark mode.
- Give the numbers in text too (the stat cards, or a table under the chart): the canvas has no accessible content of its own.
