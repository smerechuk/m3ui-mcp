---
name: solveGeometry
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [solve, geometry, math, works, out, every, object, shape, dependency, order, cycles, missing]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/geometry.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Works out every object's shape, in dependency order (cycles and missing references leave objects out)

## Examples

### Import

```ts
import { solveGeometry } from '@m3ui-vue/m3ui-vue/math'

export const fn = solveGeometry
```
