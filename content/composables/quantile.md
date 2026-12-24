---
name: quantile
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [quantile, math, data, unsorted, fine, interpolated, linearly]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/stats.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The `p` quantile (0–1) of `data` (unsorted is fine), interpolated linearly. NaN when empty.

## Examples

### Import

```ts
import { quantile } from '@m3ui-vue/m3ui-vue/math'

export const fn = quantile
```
