---
name: matrixDeterminant
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.19.0"
related: []
keywords: [matrix, determinant, math, square, exact, entries, fractions]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/matrix.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The determinant of a square matrix (exact when its entries are fractions)

## Examples

### Import

```ts
import { matrixDeterminant } from '@m3ui-vue/m3ui-vue/math'

export const fn = matrixDeterminant
```
