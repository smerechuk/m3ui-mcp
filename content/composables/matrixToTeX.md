---
name: matrixToTeX
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [matrix, math, tex, bmatrix, default, entries, fractions, where, they]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/matrix.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A matrix as TeX (`bmatrix` by default), its entries as fractions where they are.

## Examples

### Import

```ts
import { matrixToTeX } from '@m3ui-vue/m3ui-vue/math'

export const fn = matrixToTeX
```
