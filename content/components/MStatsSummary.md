---
name: MStatsSummary
category: math
entry: "@m3ui-vue/m3ui-vue/math"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MStatsSummary }
related: []
keywords: [stats, summary, math, statistics, sample, glance, entry, count, mean, median, mode, standard]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MStatsSummary.vue"
  - "docs@e5c48b9:src/pages/components/math/MStatsSummary.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The summary statistics of a sample at a glance (the `/math` entry): count, mean, median, mode, standard deviation, quartiles, min and max (or any of `statsSummary`'s keys, in the order you list them), formatted with `Intl.NumberFormat` in the app's language. Tiles in a grid that fits its width, or label–value rows. Built as a description list. Not an M3 component.

## Examples

### Currency, as a List

```vue
<script setup lang="ts">
import { MStatsSummary } from '@m3ui-vue/m3ui-vue/math'

const tickets = [18.5, 22.0, 24.75, 31.2, 19.9, 45.0, 27.3, 22.0, 38.6, 26.4]
</script>

<template>
  <MStatsSummary
    :data="tickets"
    variant="list"
    :stats="['n', 'sum', 'mean', 'median', 'range', 'sd']"
    :format="{ style: 'currency', currency: 'EUR' }"
    locale="de-DE"
    class="max-w-sm"
  />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MStatsSummary.vue and https://m3ui.dev/components/math/mstatssummary
