---
name: pieceAt
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [piece, square, "null", function]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/chess.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The piece on a square, or null.

## Examples

### Import

```ts
import { pieceAt } from '@m3ui-vue/m3ui-vue'

export const fn = pieceAt
```
