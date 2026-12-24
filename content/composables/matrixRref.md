---
name: matrixRref
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.19.0"
related: []
keywords: [matrix, rref, math, reduced, row, echelon, form, every, operation, gauss, jordan]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/matrix.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The reduced row echelon form, with every row operation (Gauss–Jordan)

## Examples

### Import

```ts
import { matrixRref } from '@m3ui-vue/m3ui-vue/math'

export const fn = matrixRref
```
