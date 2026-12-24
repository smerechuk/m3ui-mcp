---
name: matrixRank
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [matrix, rank, math, how, many, independent, rows]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/matrix.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The rank: how many independent rows.

## Examples

### Import

```ts
import { matrixRank } from '@m3ui-vue/m3ui-vue/math'

export const fn = matrixRank
```
