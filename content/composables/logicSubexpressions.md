---
name: logicSubexpressions
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [logic, subexpressions, math, compound, parts, expression, innermost, first, ending, whole, step, columns]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/logicExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The compound parts of an expression, innermost first, ending with the whole (for "step" columns)

## Examples

### Import

```ts
import { logicSubexpressions } from '@m3ui-vue/m3ui-vue/math'

export const fn = logicSubexpressions
```
