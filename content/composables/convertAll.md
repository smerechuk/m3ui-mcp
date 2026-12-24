---
name: convertAll
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [convert, all, math, value, every, other, unit, category]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/units.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The value in every other unit of its category.

## Examples

### Import

```ts
import { convertAll } from '@m3ui-vue/m3ui-vue/math'

export const fn = convertAll
```
