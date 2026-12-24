---
name: squareName
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [square, name, board, index]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/chess.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Square name of a board index (0 = a8)

## Examples

### Import

```ts
import { squareName } from '@m3ui-vue/m3ui-vue'

export const fn = squareName
```
