---
name: findMove
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [find, move, finds, legal, request, names, squares, san, uci, "null"]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/chess.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Finds the legal move a request names (squares, SAN or UCI), or null.

## Examples

### Import

```ts
import { findMove } from '@m3ui-vue/m3ui-vue'

export const fn = findMove
```
