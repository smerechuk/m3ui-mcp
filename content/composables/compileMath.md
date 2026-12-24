---
name: compileMath
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.19.0"
related: []
keywords: [compile, math, compiles, expression, plain, function, given, variables, evaluating, many, times, plot]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/mathExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Compiles an expression to a plain function of the given variables, for evaluating it many times (a plot): `compileMath('x^2 + a', ['x', 'a'])(3, 1) === 10`. Built from closures, never `eval`, so it's CSP safe. `functions` adds your own functions.

## Examples

### Import

```ts
import { compileMath } from '@m3ui-vue/m3ui-vue/math'

export const fn = compileMath
```
