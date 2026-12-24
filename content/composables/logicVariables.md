---
name: logicVariables
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [logic, variables, math, expression, order, appearance]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/logicExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The variables of an expression, in order of appearance.

## Examples

### Import

```ts
import { logicVariables } from '@m3ui-vue/m3ui-vue/math'

export const fn = logicVariables
```
