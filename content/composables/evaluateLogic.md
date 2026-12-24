---
name: evaluateLogic
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [evaluate, logic, math, evaluates, given, values, variable, left, out, throws]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/logicExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Evaluates with the given values; a variable left out throws.

## Examples

### Import

```ts
import { evaluateLogic } from '@m3ui-vue/m3ui-vue/math'

export const fn = evaluateLogic
```
