---
name: matrixInverse
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.19.0"
related: []
keywords: [matrix, inverse, math, "null", singular]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/matrix.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The inverse, or null when the matrix is singular.

## Examples

### Import

```ts
import { matrixInverse } from '@m3ui-vue/m3ui-vue/math'

export const fn = matrixInverse
```
