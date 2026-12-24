---
name: derivativeMath
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.19.0"
related: []
keywords: [derivative, math, expression, respect, variable, default, simplified, derivativemath, sin, cos]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/mathExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The derivative of an expression with respect to `variable` (default `x`), simplified: `derivativeMath('x^2 sin x')` → `2x·sin(x) + x^2·cos(x)`. Throws for what has no derivative here (`floor`, `!`, your own functions)

## Examples

### Import

```ts
import { derivativeMath } from '@m3ui-vue/m3ui-vue/math'

export const fn = derivativeMath
```
