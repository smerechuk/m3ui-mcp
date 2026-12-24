---
name: matrixInverseSteps
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [matrix, inverse, steps, math, row, operations, found, reducing, "null", singular]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/matrix.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The inverse with the row operations that found it (reducing `[A | I]`), or null when the matrix is singular.

## Examples

### Import

```ts
import { matrixInverseSteps } from '@m3ui-vue/m3ui-vue/math'

export const fn = matrixInverseSteps
```
