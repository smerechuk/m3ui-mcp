---
name: histogram
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [histogram, math, counts, sample, bins]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/stats.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Counts the sample into bins. Values outside the first and last edge are left out.

## Examples

### Import

```ts
import { histogram } from '@m3ui-vue/m3ui-vue/math'

export const fn = histogram
```
