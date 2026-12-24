---
name: evaluateMath
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.19.0"
related: []
keywords: [evaluate, math, evaluates, expression, source, given, variables, unknown, name, throws]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/mathExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Evaluates an expression (or its source) with the given variables; an unknown name throws.

## Examples

### Import

```ts
import { evaluateMath } from '@m3ui-vue/m3ui-vue/math'

export const fn = evaluateMath
```
