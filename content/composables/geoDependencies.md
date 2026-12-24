---
name: geoDependencies
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [geo, dependencies, math, what, object, built]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/geometry.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

What an object is built from.

## Examples

### Import

```ts
import { geoDependencies } from '@m3ui-vue/m3ui-vue/math'

export const fn = geoDependencies
```
