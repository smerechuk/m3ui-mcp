---
name: histogramEdges
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [histogram, edges, math, bin, numbers, bins, sample]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/stats.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The bin edges (n + 1 numbers for n bins) for a sample.

## Examples

### Import

```ts
import { histogramEdges } from '@m3ui-vue/m3ui-vue/math'

export const fn = histogramEdges
```
