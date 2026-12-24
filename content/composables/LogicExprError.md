---
name: LogicExprError
kind: constant
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [logic, expr, error, math, parse, index, where, source, went, wrong]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/logicExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A parse error: `index` is where in the source it went wrong.

## Examples

### Import

```ts
import { LogicExprError } from '@m3ui-vue/m3ui-vue/math'

export const value = LogicExprError
```
