---
name: mathToTeX
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.19.0"
related: []
keywords: [math, writes, expression, tex, mmath, katex, fractions, roots, powers, sin, left, right]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/mathExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Writes an expression as TeX for `MMath` / KaTeX: fractions, roots, powers, `\sin`, `\left| \right|`.

## Examples

### Import

```ts
import { mathToTeX } from '@m3ui-vue/m3ui-vue/math'

export const fn = mathToTeX
```
