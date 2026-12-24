---
name: standardDeviation
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [standard, deviation, math, sample]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/stats.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Sample standard deviation (n − 1). NaN when empty, 0 for one value.

## Examples

### Import

```ts
import { standardDeviation } from '@m3ui-vue/m3ui-vue/math'

export const fn = standardDeviation
```
