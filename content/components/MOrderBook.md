---
name: MOrderBook
category: advanced
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MOrderBook }
related: [MCandlestickChart, MTable, MAnimatedNumber, MIcon, useLocale]
keywords: [order book, market depth, bids, asks, spread, trading, exchange, financial, arkusz zleceń, głębokość rynku, oferty kupna, oferty sprzedaży, giełda]
sources:
  - "pkg:src/components/MOrderBook.vue"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/MOrderBook.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/components/advanced/MOrderBook.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MOrderBook` displays a live exchange order book of `bids` and `asks` with cumulative depth bars, running totals, configurable price-bucket grouping (`step`), last-price direction indicator, spread calculation, change-flash animations, and clickable price levels (source: pkg:src/components/MOrderBook.vue:8-15; lib@5999b7c:CHANGELOG.md:237).

## Usage

### When to use

- Trading and market-depth panels alongside `MCandlestickChart`, where users monitor best bid/ask levels, spread, and cumulative liquidity and click rows to populate an order ticket (source: pkg:src/components/MOrderBook.vue:8-11; pkg:src/__tests__/MOrderBook.test.ts:61-65).
- Aggregated price ladders using `step` to combine fragmented ticks into coarser buckets (source: pkg:src/components/MOrderBook.vue:31; pkg:src/components/MOrderBook.vue:68-88).

### When not to use

- Price history over time: use `MCandlestickChart`.
- General tabular data with sorting, search, or pagination: use `MTable` or `MDataTable`.

## Anatomy and variants

- `layout`: `'stacked'` (default) shows `Price | Size | Total` columns with asks ordered worst-to-best above the `#middle` bar and bids best-to-worst below; `'split'` puts the `#middle` bar at the top and places two-column bids (`Size | Price`) and asks (`Price | Size`) side by side (source: pkg:src/components/MOrderBook.vue:39; pkg:src/components/MOrderBook.vue:50; pkg:src/components/MOrderBook.vue:140; pkg:src/components/MOrderBook.vue:149-259).
- `bids` / `asks` (required): arrays of `OrderBookLevel` tuples (`[price, size]`) in any input order (source: pkg:src/components/MOrderBook.vue:3; pkg:src/components/MOrderBook.vue:25-27).
- `levels`: maximum rows rendered per side (default `10`) (source: pkg:src/components/MOrderBook.vue:29; pkg:src/components/MOrderBook.vue:48; pkg:src/components/MOrderBook.vue:85).
- `step`: optional bucket size; bids round down (`Math.floor`) and asks round up (`Math.ceil`), summing sizes per bucket (source: pkg:src/components/MOrderBook.vue:31; pkg:src/components/MOrderBook.vue:68-84; pkg:src/__tests__/MOrderBook.test.ts:28-34).
- `decimals` / `sizeDecimals`: price decimal places (defaults to decimals of `step`, or `2`) and size decimal places (default `4`) (source: pkg:src/components/MOrderBook.vue:33-35; pkg:src/components/MOrderBook.vue:49; pkg:src/components/MOrderBook.vue:59-66).
- `lastPrice`: optional number displayed in the middle row with an `arrow_upward` or `arrow_downward` `MIcon` reflecting its last change (source: pkg:src/components/MOrderBook.vue:37; pkg:src/components/MOrderBook.vue:103-110; pkg:src/components/MOrderBook.vue:173-180).
- `flash`: boolean (default `true`); briefly highlights rows whose size changed (source: pkg:src/components/MOrderBook.vue:41; pkg:src/components/MOrderBook.vue:51; pkg:src/components/MOrderBook.vue:120-134).
- `bidColor` / `askColor`: CSS colors for bids and asks, defaulting to `'var(--color-success)'` and `'var(--color-error)'` (source: pkg:src/components/MOrderBook.vue:43-45; pkg:src/components/MOrderBook.vue:52-53).
- `#middle` slot: replaces the middle row with scoped `{ lastPrice, direction, spread, spreadPercent }` (source: pkg:src/components/MOrderBook.vue:13; pkg:src/components/MOrderBook.vue:172; pkg:src/components/MOrderBook.vue:205).

## Behavior

- Levels with `size <= 0` are filtered out; bids sort descending and asks sort ascending before slicing to `levels` and computing cumulative `total` (source: pkg:src/components/MOrderBook.vue:78-88).
- Depth bar width on each row equals `row.total` divided by the larger cumulative total across both visible sides (`100%` max) (source: pkg:src/components/MOrderBook.vue:93; pkg:src/components/MOrderBook.vue:164; pkg:src/components/MOrderBook.vue:195; pkg:src/components/MOrderBook.vue:233; pkg:src/components/MOrderBook.vue:252).
- Spread is computed between the best visible bid and best visible ask (`bestAsk - bestBid` and percentage relative to mid-price) (source: pkg:src/components/MOrderBook.vue:95-101).
- Watching the computed bid and ask rows, any level whose aggregated `size` differs from the previous render triggers a 700ms `.m3-ob-flash` overlay keyed by an incrementing counter so repeated updates restart the animation (source: pkg:src/components/MOrderBook.vue:116-137; pkg:src/__tests__/MOrderBook.test.ts:42-51).
- Clicking any row emits `select` with `{ price, size, side }` (source: pkg:src/components/MOrderBook.vue:142-144; pkg:src/__tests__/MOrderBook.test.ts:61-65).
- Headers (`bookPrice`, `bookSize`, `bookTotal`, `bookSpread`) and `Intl.NumberFormat` locale come from `useLocale()` (source: pkg:src/components/MOrderBook.vue:18-20; pkg:src/components/MOrderBook.vue:112-114; pkg:src/components/MOrderBook.vue:151-153; pkg:src/components/MOrderBook.vue:182; pkg:src/composables/useLocale.ts:1136-1139).

## Styling

- Root uses `text-body-medium tabular-nums text-on-surface`; column headers and spread text use `text-label-medium text-on-surface-variant`; borders use `border-outline-variant` (source: pkg:src/components/MOrderBook.vue:148-184).
- Depth bars render at `0.14` opacity with a `200ms ease` width transition; row hover applies 8% `on-surface` tint (source: pkg:src/components/MOrderBook.vue:264-278).
- Both `.m3-ob-flash` animation and `.m3-ob-depth` transition are disabled under `@media (prefers-reduced-motion: reduce)` (source: pkg:src/components/MOrderBook.vue:283-286).

## Accessibility

- Every price level renders as a native `<button type="button">` with `.m3-ob-row:focus-visible` outline (`2px solid var(--color-secondary)`), supporting keyboard focus and Enter/Space activation (source: pkg:src/components/MOrderBook.vue:156-162; pkg:src/components/MOrderBook.vue:279-282).
- `lastPrice` direction icons (`arrow_upward`, `arrow_downward`) use `MIcon` without a text label, so direction is conveyed visually by icon and color only (inferred from source: pkg:src/components/MOrderBook.vue:176-180).

## SSR / Nuxt

- Safe for SSR: renders full HTML markup on the server; flash timers and watchers only trigger on reactive updates after mount (source: pkg:src/components/MOrderBook.vue:120-137; pkg:src/__tests__/ssr.test.ts:36; pkg:src/__tests__/ssr.test.ts:65-77).
- Nuxt: auto-imported as `<MOrderBook>` with no optional peer dependencies (source: nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MOrderBook } from '@m3ui-vue/m3ui-vue'

const bids: [number, number][] = [[99.8, 1.2], [99.6, 3.5], [99.4, 2.0]]
const asks: [number, number][] = [[100.1, 0.8], [100.3, 2.4], [100.6, 4.1]]
</script>

<template>
  <MOrderBook :bids="bids" :asks="asks" :last-price="99.95" />
</template>
```

### Typical: price-step grouping and order selection

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MOrderBook } from '@m3ui-vue/m3ui-vue'

type BookLevel = InstanceType<typeof MOrderBook>['$props']['bids'][number]

const step = ref(0.5)
const picked = ref<{ price: number; size: number; side: 'bid' | 'ask' } | null>(null)

const bids: BookLevel[] = [
  [42150.2, 0.45],
  [42149.8, 0.8],
  [42149.1, 1.1],
  [42148.5, 2.3],
]
const asks: BookLevel[] = [
  [42150.7, 0.3],
  [42151.1, 0.95],
  [42151.9, 1.4],
  [42152.4, 2.0],
]
</script>

<template>
  <div class="flex flex-col gap-3">
    <p v-if="picked" class="text-body-medium text-on-surface-variant">
      Selected {{ picked.side }}: {{ picked.price }} ({{ picked.size }})
    </p>
    <MOrderBook
      :bids="bids"
      :asks="asks"
      :step="step"
      :levels="6"
      :size-decimals="3"
      :last-price="42150.5"
      @select="picked = $event"
    />
  </div>
</template>
```

### Advanced: split layout with custom middle slot

```vue
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MOrderBook } from '@m3ui-vue/m3ui-vue'

type BookLevel = InstanceType<typeof MOrderBook>['$props']['bids'][number]

const bids = ref<BookLevel[]>([[249.8, 12], [249.5, 25], [249.2, 40]])
const asks = ref<BookLevel[]>([[250.2, 10], [250.5, 18], [250.9, 32]])
const lastPrice = ref(250.0)

let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  timer = setInterval(() => {
    lastPrice.value = +(lastPrice.value + (Math.random() - 0.5) * 0.4).toFixed(2)
    bids.value = bids.value.map(([p, s]) => [p, Math.max(1, +(s + (Math.random() - 0.5) * 4).toFixed(2))])
    asks.value = asks.value.map(([p, s]) => [p, Math.max(1, +(s + (Math.random() - 0.5) * 4).toFixed(2))])
  }, 1200)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <MOrderBook :bids="bids" :asks="asks" :last-price="lastPrice" layout="split" :decimals="2" :size-decimals="2">
    <template #middle="{ lastPrice: lp, direction, spread, spreadPercent }">
      <span class="text-title-medium font-medium">
        Last: {{ lp?.toFixed(2) ?? '—' }} {{ direction === 'up' ? '▲' : direction === 'down' ? '▼' : '' }}
      </span>
      <span v-if="spread !== undefined" class="ms-auto text-label-medium text-on-surface-variant">
        Spread {{ spread.toFixed(2) }} ({{ spreadPercent?.toFixed(2) }}%)
      </span>
    </template>
  </MOrderBook>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const bids = [[100.0, 2.5], [99.5, 4.0]] as [number, number][]
const asks = [[100.5, 1.8], [101.0, 5.2]] as [number, number][]
</script>

<template>
  <MOrderBook :bids="bids" :asks="asks" :last-price="100.25" />
</template>
```

## Pitfalls

- In `layout="split"`, the running `Total` column is omitted from the table even though depth bar widths still reflect cumulative `total` (source: pkg:src/components/MOrderBook.vue:164; pkg:src/components/MOrderBook.vue:221-257).
- **The spread percentage is not localized**: the spread value uses the locale's `Intl.NumberFormat`, but the percentage is `percent.toFixed(3)` (always a dot decimal separator), so a Polish UI shows `1.234` next to `1,25` (source: pkg:src/components/MOrderBook.vue:112-114; pkg:src/components/MOrderBook.vue:182; pkg:src/components/MOrderBook.vue:215).
- **Levels are merged by price before display**: duplicate prices in `bids`/`asks` are summed (also after `step` bucketing), levels with `size <= 0` disappear, and input order does not matter, so the Vue keys (`a<price>`/`b<price>`) are unique; keep `price` numeric, since `step` rounding uses floating point nudged by `1e-9` (source: pkg:src/components/MOrderBook.vue:68-88; pkg:src/components/MOrderBook.vue:158; pkg:src/components/MOrderBook.vue:189).
- **Every row is a `<button>` (a Tab stop) with no accessible name beyond its text**: with `levels: 10` there are up to 20 tab stops; the rows have no `aria-label` and the depth bars are decorative spans. Set `flash` to `false` for reduced animation noise (the flash CSS is already disabled under `prefers-reduced-motion`) (source: pkg:src/components/MOrderBook.vue:156-169; pkg:src/components/MOrderBook.vue:283-286).
- **Colors default to the theme's `success` and `error` roles** (`var(--color-success)` / `var(--color-error)`); pass any CSS color for `bidColor`/`askColor`, and the same colors tint both the price text and the depth bar (opacity 0.14) (source: pkg:src/components/MOrderBook.vue:52-53; pkg:src/components/MOrderBook.vue:264-266).
- `lastPrice` displays no directional arrow on initial mount; the arrow only appears after `lastPrice` changes to a different value (source: pkg:src/components/MOrderBook.vue:103-110).
- `decimals` infers precision from `String(props.step).split('.')[1]` when `decimals` is omitted, which returns `0` for scientific-notation numbers below `1e-6` such as `1e-7` (and includes `'e-7'` in the length for `1.5e-7`); pass `decimals` explicitly for sub-`1e-6` tick sizes (inferred from source: pkg:src/components/MOrderBook.vue:59-66).
- Because `step` rounds bids down and asks up, a large `step` relative to the bid-ask spread can show identical prices on both sides with a `0` spread (inferred from source: pkg:src/components/MOrderBook.vue:68-101).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/advanced/MOrderBook.vue and https://m3ui.dev/components/advanced/morderbook
