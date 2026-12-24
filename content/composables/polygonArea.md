---
name: polygonArea
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [polygon, area, math, shoelace, always, positive]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/geometry.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Area of a polygon (shoelace), always positive.

## Examples

### Import

```ts
import { polygonArea } from '@m3ui-vue/m3ui-vue/math'

export const fn = polygonArea
```
