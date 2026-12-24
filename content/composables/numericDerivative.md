---
name: numericDerivative
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [numeric, derivative, math, slope, central, difference]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/mathExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The slope of `f` at `x` (central difference)

## Examples

### Import

```ts
import { numericDerivative } from '@m3ui-vue/m3ui-vue/math'

export const fn = numericDerivative
```
