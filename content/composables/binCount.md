---
name: binCount
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [bin, count, math, rule, gives, sample, sorted, ascending, least]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/stats.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The bin count a rule gives for a sample (sorted ascending), at least 1.

## Examples

### Import

```ts
import { binCount } from '@m3ui-vue/m3ui-vue/math'

export const fn = binCount
```
