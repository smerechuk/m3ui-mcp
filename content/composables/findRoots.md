---
name: findRoots
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.19.0"
related: []
keywords: [find, roots, math, where, crosses, zero, between, sampled, samples, steps, bisected, order]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/mathExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Where `f` crosses zero between `a` and `b` (sampled in `samples` steps, then bisected), in order.

## Examples

### Import

```ts
import { findRoots } from '@m3ui-vue/m3ui-vue/math'

export const fn = findRoots
```
