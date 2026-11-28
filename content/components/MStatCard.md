---
name: MStatCard
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MStatCard }
related: [MCard, MAnimatedNumber, MSparkline, MMeterGroup, MSkeleton]
keywords: [stat card, kpi card, metric card, trend, dashboard, skeleton, karta statystyk, kafelek kpi, metryka, wskaźnik]
sources:
  - "pkg:src/components/MStatCard.vue:1-69"
  - "pkg:src/components/MIcon.vue:20-26"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "docs@51b7fdc:src/pages/components/data-display/MStatCard.vue"
  - "docs@51b7fdc:src/examples/registry.ts"
verified: { by: "B2", at: "2026-11-27", method: "source-read" }
---

## Summary

`MStatCard` is a compact KPI card displaying a `title`, a prominent `value`, an optional Material Symbol `icon` inside a colored container, a percentage `trend` indicator with `trendLabel`, a loading skeleton state, and an optional `#footer` slot (source: pkg:src/components/MStatCard.vue:2-69). Built from M3 surface, outline and container color tokens rather than a standalone M3 spec component (inferred from source: pkg:src/components/MStatCard.vue:47-68).

## Usage

### When to use

- Manager or dashboard KPI grids showing single metrics (orders today, packed shipments, pending queues, return rate) with optional trend comparison (docs@51b7fdc:src/pages/components/data-display/MStatCard.vue; docs@51b7fdc:src/examples/registry.ts:45).
- Adding a compact inline trend chart (`MSparkline`), action chip or secondary note inside `#footer` (source: pkg:src/components/MStatCard.vue:5-6; pkg:src/components/MStatCard.vue:60-67).

### When not to use

- Interactive clickable cards, media headers or multi-button card layouts: use `MCard`.
- Metrics where the primary number itself should roll smoothly like an odometer: `MStatCard` takes `value` as a `string | number` prop with no value slot, so compose `MCard` + `MAnimatedNumber` instead (inferred from source: pkg:src/components/MStatCard.vue:15; pkg:src/components/MStatCard.vue:54).
- Multi-segment capacity breakdown: use `MMeterGroup`.

## Anatomy and variants

- Root card: `<div class="flex flex-col gap-2 overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest p-4">` (source: pkg:src/components/MStatCard.vue:47).
- Top row: left column with truncated `title` (`text-label-large text-on-surface-variant`) and `value` (`text-headline-medium font-medium text-on-surface`) or loading skeleton (`h-8 w-24 animate-pulse rounded-md bg-on-surface/10`); right side optional `44×44` px (`h-11 w-11 rounded-xl`) icon badge (`MIcon` with `MIcon.size` 24) (source: pkg:src/components/MStatCard.vue:48-59).
- `color`: strictly `'primary' | 'secondary' | 'tertiary' | 'error' | 'success'` (default `'primary'`), controlling the icon container background and foreground token pair (`bg-<color>-container text-on-<color>-container`) (source: pkg:src/components/MStatCard.vue:23; pkg:src/components/MStatCard.vue:28-34).
- Footer row: rendered only when `trend != null`, `trendLabel` is truthy, or `#footer` slot is provided (source: pkg:src/components/MStatCard.vue:60-67).

## Behavior

- Trend rendering:
  - `trend > 0`: `trending_up` icon (`16px` in trend row), `text-success`, formatted as `+<trend>%` (source: pkg:src/components/MStatCard.vue:36-43; pkg:src/components/MStatCard.vue:61-64).
  - `trend < 0`: `trending_down` icon, `text-error`, formatted as `<trend>%` (source: pkg:src/components/MStatCard.vue:38-42; pkg:src/components/MStatCard.vue:63).
  - `trend === 0`: `trending_flat` icon, `text-on-surface-variant`, formatted as `0%` (source: pkg:src/components/MStatCard.vue:38-42; pkg:src/components/MStatCard.vue:63).
- `loading`: replaces only the `value` text with the pulsing skeleton rectangle; `title`, `icon`, `trend`, `trendLabel` and `#footer` remain visible (source: pkg:src/components/MStatCard.vue:51-67).
- Text overflow: both `title` and `value` have `truncate` inside a `min-w-0` flex column so long values clip with an ellipsis instead of pushing the icon container off-card (source: pkg:src/components/MStatCard.vue:49-54).

## Styling

- Uses M3 semantic utility classes (`bg-surface-container-lowest`, `border-outline-variant`, `text-on-surface`, `text-on-surface-variant`, `text-success`, `text-error`, and `*-container` icon badges) (source: pkg:src/components/MStatCard.vue:28-67).
- Unlike `MTicket` or `MCalendarHeatmap`, `color` does **not** accept arbitrary CSS color strings — only the five named semantic variants exist (source: pkg:src/components/MStatCard.vue:23; pkg:src/components/MStatCard.vue:28-34; pkg:dist/api.json).
- Extra classes and attributes fall through directly to the root `<div>` (inferred from source: pkg:src/components/MStatCard.vue:47).

## Accessibility

- Renders plain `<span>` text and decorative `MIcon`s (`aria-hidden="true"` by default when given no `label`), so screen readers read `title`, `value`, `trend` text and `trendLabel` cleanly (source: pkg:src/components/MStatCard.vue:50-65; pkg:src/components/MIcon.vue:20-26).
- `loading` shows a visual skeleton bar without `aria-busy` or screen-reader loading text; add `aria-busy` or status text on a wrapper if dynamic loading announcements are needed (inferred from source: pkg:src/components/MStatCard.vue:51-53).

## SSR / Nuxt

- Purely declarative template with zero browser APIs (`window` / `document`); renders identically on the server (`ssr.test.ts` passes) (source: pkg:src/components/MStatCard.vue:1-69; pkg:src/__tests__/ssr.test.ts:65-77).
- Auto-imported in Nuxt as `<MStatCard>` (source: nuxt:dist/module.mjs:52-56).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MStatCard } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MStatCard title="Active orders" value="148" />
</template>
```

### Typical: icon, color, positive/negative trend and loading state

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MStatCard } from '@m3ui-vue/m3ui-vue'

const loading = ref(false)
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-3">
    <MStatCard
      title="Shipped today"
      :value="312"
      icon="local_shipping"
      color="success"
      :trend="12.4"
      trend-label="vs yesterday"
      :loading="loading"
    />
    <MStatCard
      title="Backorders"
      :value="19"
      icon="inventory_2"
      color="error"
      :trend="-8"
      trend-label="vs yesterday"
      :loading="loading"
    />
    <MStatCard
      title="Avg pick time"
      value="2m 14s"
      icon="schedule"
      color="tertiary"
      :trend="0"
      trend-label="no change"
      :loading="loading"
    />
  </div>
</template>
```

### Advanced: Packio manager dashboard KPI with MSparkline in #footer (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  packedCount: number
  hourlyTrend: number[]
  pendingLoad: boolean
}>()
</script>

<template>
  <MStatCard
    title="Spakowane dzisiaj"
    :value="props.packedCount"
    icon="package_2"
    color="primary"
    :trend="9"
    trend-label="względem wczoraj"
    :loading="props.pendingLoad"
  >
    <template #footer>
      <MSparkline
        :data="props.hourlyTrend"
        type="area"
        color="primary"
        class="ms-auto h-6 w-24"
        label="Godzinowe tempo pakowania"
      />
    </template>
  </MStatCard>
</template>
```

## Pitfalls

- There is no value or default slot: `value` accepts only `string | number`, so you cannot place `MAnimatedNumber` inside the main value without building a custom `MCard` (source: pkg:src/components/MStatCard.vue:15; pkg:src/components/MStatCard.vue:54; pkg:dist/api.json).
- `loading` hides only the `value` line (`trend`, `trendLabel` and `#footer` stay visible); pass `:trend="undefined"` while loading if stale trend data shouldn't show alongside the skeleton (source: pkg:src/components/MStatCard.vue:51-67).
- `color` only supports `'primary' | 'secondary' | 'tertiary' | 'error' | 'success'` — passing a hex string falls back to no icon background class (source: pkg:src/components/MStatCard.vue:28-34; pkg:src/components/MStatCard.vue:56).
- `MStatCard` has no dedicated unit test file in `src/__tests__/` (it is covered by the global SSR smoke test) (source: pkg:src/__tests__/ssr.test.ts:65-77).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/data-display/MStatCard.vue and https://m3ui.dev/components/data-display/mstatcard
- Used by example apps: dashboard (https://m3ui.dev/examples).
