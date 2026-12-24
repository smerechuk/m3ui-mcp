---
name: toFraction
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [fraction, math, closest, denominator, maxdenominator, numerator, "null", none, within, tolerance, irrational]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/matrix.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The fraction closest to `x` with a denominator up to `maxDenominator`, as `[numerator, denominator]`, or null when none is within `tolerance` (an irrational like √2)

## Examples

### Import

```ts
import { toFraction } from '@m3ui-vue/m3ui-vue/math'

export const fn = toFraction
```
