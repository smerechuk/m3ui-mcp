---
name: logicToString
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [logic, string, math, writes, expression, symbols, parentheses, needs]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/logicExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Writes an expression with logic symbols (`p ∧ ¬q → r`), with only the parentheses it needs.

## Examples

### Import

```ts
import { logicToString } from '@m3ui-vue/m3ui-vue/math'

export const fn = logicToString
```
