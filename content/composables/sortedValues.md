---
name: sortedValues
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [sorted, values, math, finite, data, ascending, new, array]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/stats.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The finite values of `data`, sorted ascending (a new array)

## Examples

### Import

```ts
import { sortedValues } from '@m3ui-vue/m3ui-vue/math'

export const fn = sortedValues
```
