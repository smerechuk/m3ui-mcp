---
name: simplifyMath
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.19.0"
related: []
keywords: [simplify, math, folds, constants, drops, trivial, parts]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/mathExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Folds constants and drops the trivial parts (`0 + x`, `1·x`, `x^1`)

## Examples

### Import

```ts
import { simplifyMath } from '@m3ui-vue/m3ui-vue/math'

export const fn = simplifyMath
```
