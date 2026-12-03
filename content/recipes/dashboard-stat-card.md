---
id: dashboard-stat-card
title: "Dashboard metric and KPI cards"
titlePl: "Karta statystyki i KPI w panelu"
devices: [phone, tablet, desktop]
components: [MStatCard, MSparkline, MGrid, MSection]
composables: []
guidelines: [color, layout-adaptive, emphasis-and-hierarchy]
keywords: [dashboard, stat card, kpi, metric, trend, sparkline, skeleton, panel kierownika, statystyka, wykres, wskaźnik]
sources:
  - "https://m3.material.io/foundations/layout/applying-layout/window-size-classes"
  - "https://m3.material.io/styles/color/roles"
  - "pkg:src/components/MStatCard.vue:11-69"
  - "pkg:src/components/MSparkline.vue:1-40"
  - "pkg:dist/api.json"
  - "pkg:src/styles/theme.css:55"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## When

Use it on an admin overview (`/admin`) or summary screen to surface a small set of actionable KPIs (open items, daily volume, error rate, throughput) with trend direction, optional loading skeleton, and a compact sparkline in `#footer` (source: pkg:src/components/MStatCard.vue:11-69).

Do not pack full records, multi-column comparisons, or inline edit controls into stat cards: move dense tabular data to `data-table` and interactive charts to `MChart`.

## Components

- `MStatCard`: required `title` and `value`, optional `icon`, `trend` (number: positive green/up, negative red/down, zero neutral), `trendLabel`, `color` (`primary` | `secondary` | `tertiary` | `error` | `success`), `loading` skeleton, and `#footer` slot (source: pkg:src/components/MStatCard.vue:11-69).
- `MSparkline`: inline trend visualization (`data`, `type="area"` | `"line"` | `"bar"`, `color`, `smooth`, `label`) placed inside `#footer` (source: pkg:src/components/MSparkline.vue:1-40; pkg:dist/api.json).
- `MGrid` and `MSection`: responsive grid layout and titled section grouping.

## M3 guideline

Group KPIs in an adaptive column grid matched to window size classes so cards never squeeze below readable label widths, and express semantic status (`success`, `error`, `primary`) through M3 container and content color roles rather than hard-coded hex values (source: https://m3.material.io/foundations/layout/applying-layout/window-size-classes; https://m3.material.io/styles/color/roles). M3UI implements the container role mapping in `MStatCard` (`bg-*-container` / `text-on-*-container`) and trend colors (`text-success`, `text-error`, `text-on-surface-variant`) (source: pkg:src/components/MStatCard.vue:28-44).

## Code

### Scenario: KPI grid with loading state and sparklines (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
interface KpiMetric {
  id: string
  title: string
  value: string | number
  icon: string
  color: 'primary' | 'secondary' | 'tertiary' | 'error' | 'success'
  trend: number
  trendLabel: string
  series: number[]
}

const props = defineProps<{ loading: boolean, metrics: KpiMetric[] }>()
</script>

<template>
  <MSection title="Zmiana dzienna" subtitle="Podsumowanie kompletacji na żywo">
    <MGrid :cols="1" :sm="2" :lg="4" gap="md">
      <MStatCard
        v-for="item in props.metrics"
        :key="item.id"
        :title="item.title"
        :value="item.value"
        :icon="item.icon"
        :color="item.color"
        :trend="item.trend"
        :trend-label="item.trendLabel"
        :loading="props.loading"
      >
        <template #footer>
          <MSparkline
            v-if="!props.loading && item.series.length"
            :data="item.series"
            type="area"
            :color="item.color"
            smooth
            :label="item.title"
            class="mt-1 w-full"
          />
        </template>
      </MStatCard>
    </MGrid>
  </MSection>
</template>
```

## Phone

Stack stat cards in a single column (`:cols="1"`) or at most 2 compact cards side by side; avoid squeezing sparklines under ~140px width where labels truncate aggressively.

## Wide window

Lay out 3 to 4 KPI cards in one row (`:lg="4"`) above the main table or chart section so users can scan totals at a glance without scrolling.

## Pitfalls

- `loading` replaces only `value` with a skeleton bar while keeping `title`, `icon`, and the `#footer` row visible; guard `#footer` content with `!loading` if it depends on loaded data (source: pkg:src/components/MStatCard.vue:52-61).
- `MStatCard` has no `to` or `clickable` prop: wrap or pair with explicit navigation actions outside the card if a KPI drills down to a list (source: pkg:dist/api.json).
- `title` and `value` use `truncate`, so very long polish labels clip with an ellipsis on narrow cards (source: pkg:src/components/MStatCard.vue:50-54).
- `trend` is a percentage and always rendered as `+N%` or `-N%`; positive is green (`text-success`) and negative red (`text-error`), whatever the metric means. A rising error rate or backlog therefore shows green. There is no prop to invert it: leave `trend` out and put your own coloured text in `trendLabel` or `#footer` for such metrics (source: pkg:src/components/MStatCard.vue:36-43; pkg:src/components/MStatCard.vue:61-64).
- `color` accepts only `primary`, `secondary`, `tertiary`, `error` and `success`. The M3UI palette has no `warning` role (the theme defines `--color-success` but no `--color-warning*`), so an amber KPI needs your own CSS variables on a wrapper element; the card cannot take them as `color` (source: pkg:src/components/MStatCard.vue:23; pkg:src/components/MStatCard.vue:28-34; pkg:src/styles/theme.css:55).
- `MSparkline` uses the `label` prop as its whole accessible name. Passing the card title (as above) replaces the generated summary of first, last, lowest and highest value that screen readers would otherwise hear; omit `label` unless you write a sentence with the numbers (source: pkg:src/components/MSparkline.vue:174-183).
- `MSparkline` is `6rem × 1.75rem` by default (a base-layer rule), so `w-full` and a `h-*` class override it. It draws at 96 × 28 on the server and re-measures in `onMounted`, so a wide sparkline redraws once after hydration without a mismatch (source: pkg:src/components/MSparkline.vue:51-60; pkg:src/components/MSparkline.vue:187-189).
