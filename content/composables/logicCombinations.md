---
name: logicCombinations
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [logic, combinations, math, every, combination, values, count, variables, "false", first, "true"]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/logicExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Every combination of values for `count` variables, false first (00, 01, 10, 11) or true first.

## Examples

### Import

```ts
import { logicCombinations } from '@m3ui-vue/m3ui-vue/math'

export const fn = logicCombinations
```
