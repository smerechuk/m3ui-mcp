---
name: matrixIdentity
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [matrix, identity, math, function]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/matrix.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The `n`×`n` identity.

## Examples

### Import

```ts
import { matrixIdentity } from '@m3ui-vue/m3ui-vue/math'

export const fn = matrixIdentity
```
