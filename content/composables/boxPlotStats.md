---
name: boxPlotStats
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [box, plot, stats, math, five, numbers, mean, outliers]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/stats.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The five numbers, mean and outliers of a box plot. `whisker` is Tukey's k (1.5 by default): the whiskers reach the farthest values within k·IQR of the box, the rest are outliers; `'minmax'` stretches them to the extremes.

## Examples

### Import

```ts
import { boxPlotStats } from '@m3ui-vue/m3ui-vue/math'

export const fn = boxPlotStats
```
