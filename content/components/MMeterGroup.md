---
name: MMeterGroup
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.2"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MMeterGroup }
related: [MProgressBar, MSparkline, MStatCard, MChart]
keywords: [meter group, segmented bar, storage breakdown, quota bar, proportion bar, legend]
sources:
  - "pkg:src/components/MMeterGroup.vue:1-197"
  - "pkg:src/__tests__/MMeterGroup.test.ts:11-43"
  - "pkg:src/__tests__/ssr.test.ts:40"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:src/composables/useLocale.ts:706-707"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@ed784d6:CHANGELOG.md:278"
  - "docs@a6729cf:src/pages/components/data-display/MMeterGroup.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MMeterGroup` displays multiple named values sharing a single horizontal bar—such as storage usage, bin capacity or order status breakdown—using M3 linear progress track gaps between colored segments (source: pkg:src/components/MMeterGroup.vue:15-19; pkg:src/components/MMeterGroup.vue:130-149). An optional header summarizes used vs. `max`, a legend lists values and optional percentage shares, and hovering or clicking segments and legend entries highlights or emits `select` (source: pkg:src/components/MMeterGroup.vue:123-178). Not an M3 spec component.

## Usage

### When to use

- Breaking down one shared total or capacity (`max`) into parts plus remaining space, or comparing proportional shares without `max` (source: pkg:src/components/MMeterGroup.vue:33-34; pkg:src/__tests__/MMeterGroup.test.ts:12-30).
- Interactive filtering or drill-down via `@select`, where clicking either a bar segment or its legend item selects that category (source: pkg:src/components/MMeterGroup.vue:146; pkg:src/components/MMeterGroup.vue:160; pkg:src/__tests__/MMeterGroup.test.ts:32-37).

### When not to use

- Single completion progress bar: use `MProgressBar` or `MCircleProgressBar`.
- Time-series trends: use `MSparkline` or `MChart`.
- Multi-dimensional datasets with axes or doughnut slices: use `MChart`.

## Anatomy and variants

- Header (shown when `label`, `#label`, `summary` or `#summary` is present): left title (`text-title-small font-medium`) and right tabular-nums summary (`used of max` or just `used` when `max` is omitted) (source: pkg:src/components/MMeterGroup.vue:110-112; pkg:src/components/MMeterGroup.vue:123-128).
- Segmented bar: rounded-full flex track with colored segments (`m3-meter-segment`) and an optional trailing `bg-secondary-container` track when `used < whole` (source: pkg:src/components/MMeterGroup.vue:97; pkg:src/components/MMeterGroup.vue:131-149).
- `size`: bar height and inter-segment gap — `sm` (`4` px height, `2` px gap with invisible `-8px 0` vertical hit target `.m3-meter-hit::after`), `md` (`12` px, `4` px gap, default), `lg` (`20` px, `4` px gap) (source: pkg:src/components/MMeterGroup.vue:93-94; pkg:src/components/MMeterGroup.vue:183-191).
- Legend (`legend`, default `true`): wraps items with either an `MIcon` (`item.icon`) or a color dot, label, formatted value and optional percentage (`percent`); when `max != null && showRemaining`, appends a final entry with an outlined dot using `remainingLabel ?? t.meterRemaining` (source: pkg:src/components/MMeterGroup.vue:151-178).

## Behavior

- Scaling and overflow: negative item values are clamped to `0` (`Math.max(0, item.value)`), and `whole = Math.max(props.max ?? used, used) || 1`. When the sum of items exceeds `max`, all segments scale down proportionally to fit `100%` and the remaining track disappears (source: pkg:src/components/MMeterGroup.vue:75-78; pkg:src/__tests__/MMeterGroup.test.ts:24-30).
- Exact gap subtraction: the combined inter-segment gap width is subtracted from `100%` before multiplying by each segment's share (`calc((100% - <totalGap>px) * <share>)`), keeping proportions exact without overflowing the rounded bar (source: pkg:src/components/MMeterGroup.vue:95-99; pkg:src/__tests__/MMeterGroup.test.ts:12-22).
- Default colors: when `item.color` is omitted, colors cycle through `['primary', 'tertiary', 'secondary', 'error', 'success']` (source: pkg:src/components/MMeterGroup.vue:69-73).
- Number formatting: `format` callback overrides `unit` and `numberFormat`; otherwise values use `Intl.NumberFormat(lang, numberFormat)` with `unit` appended (`"<val> <unit>"`). Percentages format with up to `1` decimal digit (source: pkg:src/components/MMeterGroup.vue:80-85).
- Mount animation: when `animate` is `true` and reduced motion is off, segments start at `width: 0px` and expand over `700ms` (`cubic-bezier(0.2, 0, 0, 1)`) via a double `window.requestAnimationFrame` on client mount (source: pkg:src/components/MMeterGroup.vue:101-106; pkg:src/components/MMeterGroup.vue:192-196).
- Hover cross-highlighting: hovering any segment or legend row fades all other segments and legend rows to `opacity-40` (source: pkg:src/components/MMeterGroup.vue:108; pkg:src/components/MMeterGroup.vue:142-160).

## Styling

- `item.color` resolves M3 roles (`primary`, `secondary`, `tertiary`, `error`, `success`, `warning` since 1.11.0, `on-surface`, `on-surface-variant`, `outline`, `inverse-primary`, `primary-container`, `secondary-container`, `tertiary-container`) to `var(--color-<role>)` or accepts any raw CSS color (source: pkg:src/components/MMeterGroup.vue:68-73; pkg:src/__tests__/MMeterGroup.test.ts:18).
- Notice that `sm` omits `overflow-hidden` on the bar wrapper so `.m3-meter-hit::after` can extend `8px` above and below the 4px bar for easier pointer targeting (source: pkg:src/components/MMeterGroup.vue:133; pkg:src/components/MMeterGroup.vue:183-191).

## Accessibility

- Outer container uses `role="group"` with `aria-label` set from `label` (source: pkg:src/components/MMeterGroup.vue:121).
- The bar uses `role="img"` with a composite `aria-label` listing `label`, every item's formatted value, and the remaining amount when `max` is set; the visual legend list has `aria-hidden="true"` to avoid duplicate announcements (source: pkg:src/components/MMeterGroup.vue:113-117; pkg:src/components/MMeterGroup.vue:135-136; pkg:src/components/MMeterGroup.vue:152; pkg:src/__tests__/MMeterGroup.test.ts:39-42).
- Segments and legend `<li>` entries are `<div>` / `<li>` elements with `@click` handlers rather than native `<button>` controls, so `select` cannot be triggered via keyboard Tab/Enter (inferred from source: pkg:src/components/MMeterGroup.vue:138-161).

## SSR / Nuxt

- Renders cleanly in SSR (`ssr.test.ts` renders `{ items: [{ label: 'A', value: 1 }], max: 4 }`); reduced motion is read through `shouldReduceMotion()`, which is `false` on the server, and `window.requestAnimationFrame` runs only on client mount (source: pkg:src/components/MMeterGroup.vue:102-106; pkg:src/__tests__/ssr.test.ts:44; pkg:src/__tests__/ssr.test.ts:71-84).
- Auto-imported in Nuxt as `<MMeterGroup>` (source: nuxt:dist/module.mjs:58-62).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MMeterGroup } from '@m3ui-vue/m3ui-vue'

const items = [
  { label: 'Photos', value: 42 },
  { label: 'Apps', value: 28 },
  { label: 'System', value: 16 },
]
</script>

<template>
  <MMeterGroup :items="items" :max="128" unit="GB" label="Storage" />
</template>
```

### Typical: icons, percentages, selection and custom colors

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMeterGroup } from '@m3ui-vue/m3ui-vue'

const items = [
  { label: 'Picked', value: 140, color: 'success', icon: 'check_circle' },
  { label: 'In progress', value: 45, color: 'primary', icon: 'sync' },
  { label: 'Blocked', value: 15, color: 'error', icon: 'warning' },
]
const selected = ref<string | null>(null)
</script>

<template>
  <div class="flex flex-col gap-3">
    <MMeterGroup
      :items="items"
      :max="250"
      size="lg"
      percent
      label="Shift wave progress"
      remaining-label="Queued"
      @select="(item) => (selected = item.label)"
    />
    <p v-if="selected" class="text-body-small text-on-surface-variant">Filter: {{ selected }}</p>
  </div>
</template>
```

### Advanced: Rack capacity with custom slots (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const bins = [
  { label: 'Strefa A (szybkorotujące)', value: 320, color: 'primary' },
  { label: 'Strefa B (standardowe)', value: 410, color: 'tertiary' },
  { label: 'Strefa C (gabaryty)', value: 120, color: 'secondary' },
]
</script>

<template>
  <div class="rounded-lg border border-outline-variant bg-surface-container-lowest p-4">
    <MMeterGroup
      :items="bins"
      :max="1000"
      percent
      locale="pl-PL"
      remaining-label="Wolne miejsca"
      :format="(v) => `${v} lok.`"
    >
      <template #label>
        <span class="text-title-medium text-on-surface">Zapełnienie magazynu</span>
      </template>
      <template #summary="{ used, max }">
        <span class="font-medium text-primary">{{ used }}</span> / {{ max }} lokalizacji
      </template>
      <template #legend-item="{ item, formatted, color }">
        <span class="size-2.5 shrink-0 rounded-full" :style="{ backgroundColor: color }" />
        <span class="text-on-surface">{{ item.label }}</span>
        <span class="text-on-surface-variant tabular-nums">{{ formatted }}</span>
      </template>
    </MMeterGroup>
  </div>
</template>
```

## Pitfalls

- Header summary text (`meterUsedOf`, e.g. `"{used} of {max}"`) and default remaining label (`meterRemaining`) come from `useLocale()` (`t`), whereas `locale` prop only formats numbers via `Intl.NumberFormat` (source: pkg:src/components/MMeterGroup.vue:65-66; pkg:src/components/MMeterGroup.vue:80-81; pkg:src/components/MMeterGroup.vue:110-114).
- When `items` sum exceeds `max`, `MMeterGroup` rescales segments to fit `used` without clipping or showing an error indicator, and sets remaining to `0` (source: pkg:src/components/MMeterGroup.vue:77-78; pkg:src/__tests__/MMeterGroup.test.ts:28-30).
- Segments with `value <= 0` are omitted from the bar (`share > 0` filter) while still appearing in the legend with value `0` (source: pkg:src/components/MMeterGroup.vue:87-91; pkg:src/components/MMeterGroup.vue:153-170).
- Reduced motion plus SSR can leave the bar empty: `shown` is initialised in setup from `shouldReduceMotion()` (the media query, or the app's `reducedMotion` option), which is always false on the server, so the server HTML has every segment at `width: 0px`. On a client with reduced motion enabled `shown` starts `true`, the hydration render differs only in the inline `width`, and Vue does not repair attribute mismatches while hydrating, so the segments can stay at 0 width (the bar looks empty until the component is re-rendered with new items). Render the meter client-only (`<ClientOnly>`) or pass `:animate="false"` (both server and client then start at the final width) when SSR and reduced-motion users matter (inferred from source: pkg:src/components/MMeterGroup.vue:102-106; pkg:src/components/MMeterGroup.vue:143).
- The default colour cycle is `primary`, `tertiary`, `secondary`, `error`, `success`: a meter with four or more parts and no `color` paints the fourth part red (`error`) even though nothing is wrong. Set `color` on every item (source: pkg:src/components/MMeterGroup.vue:69-73).
- The role list for `item.color` is fixed (see Styling). `error-container`, `success-container` and any other role name outside that list are not mapped, so they are written as a raw CSS colour and are invalid; use `var(--color-error-container)` explicitly. There is no `warning` role: use `color: 'var(--color-warning)'` after defining it yourself (see the `color` foundation card) (source: pkg:src/components/MMeterGroup.vue:68-73).
- The remaining track is always `bg-secondary-container`; there is no `trackColor` (source: pkg:src/components/MMeterGroup.vue:148).
- Clicking the "Remaining" legend entry or remaining background track does not emit `select` (only `items` entries emit `select`) (source: pkg:src/components/MMeterGroup.vue:148; pkg:src/components/MMeterGroup.vue:171-177).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MMeterGroup.vue and https://m3ui.dev/components/data-display/mmetergroup
