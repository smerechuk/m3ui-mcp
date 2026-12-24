---
name: squareColor
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [square, color, light, dark]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/chess.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Light or dark square.

## Examples

### Import

```ts
import { squareColor } from '@m3ui-vue/m3ui-vue'

export const fn = squareColor
```
