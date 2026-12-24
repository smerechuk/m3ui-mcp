---
name: statsSummary
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [stats, summary, math, every, statistic, once, sort]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/stats.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Every summary statistic at once (one sort). For an empty sample, n is 0 and the rest NaN (mode empty)

## Examples

### Import

```ts
import { statsSummary } from '@m3ui-vue/m3ui-vue/math'

export const fn = statsSummary
```
