---
name: MBoxPlot
category: math
entry: "@m3ui-vue/m3ui-vue/math"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MBoxPlot }
related: []
keywords: [box, plot, math, box-and-whisker, plots, several, samples, drawn, svg, chart, library, entry]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MBoxPlot.vue"
  - "docs@e5c48b9:src/pages/components/math/MBoxPlot.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Box-and-whisker plots of one or several samples, drawn as SVG with no chart library (the `/math` entry): the box spans the quartiles with the median across it, whiskers reach the farthest values within 1.5 × IQR (Tukey, or `whisker` for another factor or the min and max), the values beyond them are drawn as outliers, and a marker shows the mean. Vertical or horizontal. Hovering or the arrow keys show a box's numbers; screen readers get them as a list. It fills its box (240px tall by default; size it with classes) and springs to new data. Axes stay left to right in right-to-left pages, like other charts. Not an M3 component.

## Examples

### One Sample, Horizontal

```vue
<script setup lang="ts">
import { MBoxPlot } from '@m3ui-vue/m3ui-vue/math'

const scores = [52, 58, 61, 63, 64, 66, 68, 70, 71, 72, 74, 75, 77, 79, 81, 84, 88, 97]
</script>

<template>
  <MBoxPlot :data="scores" orientation="horizontal" :box-width="0.7" color="success" class="h-24" />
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

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MBoxPlot.vue and https://m3ui.dev/components/math/mboxplot
