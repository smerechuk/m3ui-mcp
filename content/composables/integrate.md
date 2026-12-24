---
name: integrate
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.19.0"
related: []
keywords: [integrate, math, integral, adaptive, simpson, nan, where, doesn, converge]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/mathExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The integral of `f` from `a` to `b` (adaptive Simpson); NaN where it doesn't converge.

## Examples

### Import

```ts
import { integrate } from '@m3ui-vue/m3ui-vue/math'

export const fn = integrate
```
