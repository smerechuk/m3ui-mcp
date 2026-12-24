---
name: median
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [median, math, exported, m3ui-vue, see, signature, types]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/stats.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Exported by @m3ui-vue/m3ui-vue/math: see its signature and types.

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

### Custom Tooltip

```vue
<script setup lang="ts">
import { MBoxPlot, type BoxPlotGroup } from '@m3ui-vue/m3ui-vue/math'

// Monthly growth (%) by quarter
const quarters: BoxPlotGroup[] = [
  { label: 'Q1', data: [3.1, 3.4, 3.6, 3.9, 4.0, 4.2, 4.4, 5.8] },
  // …
]
</script>

<template>
  <MBoxPlot :data="quarters" color="tertiary">
    <template #tooltip="{ group, stats }">
      <div class="whitespace-nowrap rounded-sm bg-tertiary-container px-3 py-2 text-body-small text-on-tertiary-container shadow-elevation-2">
        <b>{{ group.label }}</b> · median {{ stats.median.toFixed(2) }} % · {{ stats.outliers.length }} outliers
      </div>
    </template>
  </MBoxPlot>
</template>
```
