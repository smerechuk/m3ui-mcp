---
name: insufficientMaterial
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [insufficient, material, whether, neither, side, ever, mate, minor, bishops, all, color]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/chess.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Whether neither side can ever mate (K v K, K+minor v K, bishops all on one color)

## Examples

### Import

```ts
import { insufficientMaterial } from '@m3ui-vue/m3ui-vue'

export const fn = insufficientMaterial
```
