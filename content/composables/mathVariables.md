---
name: mathVariables
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [math, variables, names, expression, uses, aren, constants, functions, order, appearance]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/mathExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The names an expression uses that aren't constants or functions (its variables), in order of appearance.

## Examples

### Import

```ts
import { mathVariables } from '@m3ui-vue/m3ui-vue/math'

export const fn = mathVariables
```
