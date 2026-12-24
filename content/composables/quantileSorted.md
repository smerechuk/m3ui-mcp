---
name: quantileSorted
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [quantile, sorted, math, values, already, ascending, interpolated, linearly, type]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/stats.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The `p` quantile (0–1) of values already sorted ascending, interpolated linearly (type 7). NaN when empty.

## Examples

### Import

```ts
import { quantileSorted } from '@m3ui-vue/m3ui-vue/math'

export const fn = quantileSorted
```
