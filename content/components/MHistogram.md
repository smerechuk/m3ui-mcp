---
name: MHistogram
category: math
entry: "@m3ui-vue/m3ui-vue/math"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MHistogram }
related: []
keywords: [histogram, math, sample, drawn, svg, chart, library, entry, bins, picked, rule, auto]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MHistogram.vue"
  - "docs@e5c48b9:src/pages/components/math/MHistogram.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A histogram of a sample, drawn as SVG with no chart library (the `/math` entry): bins picked by a rule (`auto`, Sturges, Scott, Freedman–Diaconis), a count or explicit edges; bars as counts, percents or a density; an optional normal curve fitted to the sample and mean / median markers. Hovering or the arrow keys show a bin's range and count; screen readers get the bins as a list. It fills its box (240px tall by default; size it with classes) and springs the bars to new data. Axes stay left to right in right-to-left pages, like other charts. Not an M3 component.

## Examples

### Explicit Edges and Currency

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MHistogram } from '@m3ui-vue/m3ui-vue/math'

const orders = [12, 14, 15, 15, 16, 18, 18, 19, 21, 22, 22, 23, 24, 25, 26, 27, 29, 31, 33, 35, 38, 42, 47, 55, 61, 74, 88, 96, 118]
const picked = ref('')
</script>

<template>
  <MHistogram
    :data="orders"
    :bins="[0, 20, 30, 40, 60, 120]"
    measure="percent"
    color="secondary"
    :format="{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }"
    @select="(bin) => (picked = `${bin.count} orders`)"
  />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MHistogram.vue and https://m3ui.dev/components/math/mhistogram
