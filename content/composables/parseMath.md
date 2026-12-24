---
name: parseMath
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [parse, math, parses, expression, throws, mathexprerror, position]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/mathExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Parses an expression; throws a `MathExprError` with the position when it can't.

## Examples

### Import

```ts
import { parseMath } from '@m3ui-vue/m3ui-vue/math'

export const fn = parseMath
```
