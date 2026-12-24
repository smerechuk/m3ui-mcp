---
name: bestUnit
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [best, unit, math, reads, value, largest, system, ladder, least, bestunit]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/units.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The unit that reads best for a value: the largest of its system's ladder in which it's at least 1 (`bestUnit(1500, 'm')` → 1.5 km, `bestUnit(0.02, 'm')` → 2 cm, `bestUnit(5e6, 'B')` → 5 MB). Temperatures and speeds stay as they are. `system` switches ladders (`bestUnit(5000, 'm', { system: 'imperial' })` → 3.11 mi)

## Examples

### Import

```ts
import { bestUnit } from '@m3ui-vue/m3ui-vue/math'

export const fn = bestUnit
```
