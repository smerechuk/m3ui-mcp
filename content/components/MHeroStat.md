---
name: MHeroStat
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MHeroStat }
related: [MIconButton]
keywords: [hero, stat, data, display, number, screen, about, today, sales, active, users, big]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MHeroStat.vue"
  - "docs@e5c48b9:src/pages/components/data-display/MHeroStat.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The one number a screen is about (today's sales, active users), big: an amount that rolls in with MAnimatedNumber (`format` / `locale` for currency, percent, compact), its label, a trend chip, an optional sparkline and M3 Expressive shapes in the background, on a tonal (or filled) color container. Same props as MStatCard (`title`, `value`, `icon`, `trend`, `trendLabel`, `animated`, `format`, `locale`, `color`, `loading`), plus `size`, `variant`, `sparkline` and `shapes`. Not an M3 spec component: built from M3 Expressive pieces (MaterialShapes, color containers, the type scale).

## Examples

### Headline Metric

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MHeroStat, MIconButton } from '@m3ui-vue/m3ui-vue'

const sales = ref(1845320)
const salesTrend = ref(12.4)
const week = ref([1210000, 1380000, 1295000, 1520000, 1610000, 1490000, 1845320])
</script>

<template>
  <MHeroStat
    title="Sales today"
    :value="sales"
    icon="payments"
    :format="{ style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }"
    locale="es-AR"
    :trend="salesTrend"
    trend-label="vs yesterday"
    :sparkline="week"
    size="lg"
  >
    <template #actions>
      <MIconButton icon="more_vert" label="More" />
    </template>
  </MHeroStat>
</template>
```

### Colors and Filled

```vue
<script setup lang="ts">
import { MHeroStat } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="grid w-full gap-4 sm:grid-cols-2">
    <MHeroStat title="Covers" :value="214" icon="groups" color="secondary" :trend="4" trend-label="vs last Friday" />
    <MHeroStat title="Average ticket" :value="23.8" icon="receipt_long" color="tertiary"
      :format="{ style: 'currency', currency: 'USD' }" :trend="0" :shapes="['Flower', 'Pill']" />
    <MHeroStat title="Food cost" :value="0.284" icon="inventory_2" color="success"
      :format="{ style: 'percent', maximumFractionDigits: 1 }" :trend="-2.1" invert-trend :shapes="['Clover8Leaf']" />
    <MHeroStat title="Orders waiting" :value="9" icon="skillet" color="error" variant="filled"
      :trend="50" invert-trend :sparkline="[2, 3, 3, 5, 4, 6, 9]" sparkline-type="bar" :shapes="['Burst', 'SoftBoom']" />
  </div>
</template>
```

### Sizes

```vue
<script setup lang="ts">
import { MHeroStat } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MHeroStat size="sm" title="Visitors" :value="8420" icon="person" :trend="3.2" />
  <MHeroStat size="md" title="Visitors" :value="8420" icon="person" :trend="3.2" />
  <MHeroStat size="lg" title="Visitors" :value="8420" icon="person" :trend="3.2" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/data-display/MHeroStat.vue and https://m3ui.dev/components/data-display/mherostat
