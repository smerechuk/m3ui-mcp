---
name: convertUnit
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [convert, unit, math, converts, value, between, two, units, same, category, convertunit]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/units.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Converts a value between two units of the same category: `convertUnit(5, 'km', 'mi')`. Throws for an unknown unit or two categories (`kg` to `m`)

## Examples

### Import

```ts
import { convertUnit } from '@m3ui-vue/m3ui-vue/math'

export const fn = convertUnit
```
