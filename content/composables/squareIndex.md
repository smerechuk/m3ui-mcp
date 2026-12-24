---
name: squareIndex
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [square, index, board, name]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/chess.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Board index (0 = a8) of a square name, or -1.

## Examples

### Import

```ts
import { squareIndex } from '@m3ui-vue/m3ui-vue'

export const fn = squareIndex
```
