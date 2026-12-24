---
name: toFen
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [fen, writes, position, function]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/chess.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Writes a position as FEN.

## Examples

### Import

```ts
import { toFen } from '@m3ui-vue/m3ui-vue'

export const fn = toFen
```
