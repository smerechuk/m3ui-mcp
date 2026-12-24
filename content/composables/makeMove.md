---
name: makeMove
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [make, move, plays, function]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/chess.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Plays a move. Returns the new position and the move (with its SAN), or null when it isn't legal.

## Examples

### Import

```ts
import { makeMove } from '@m3ui-vue/m3ui-vue'

export const fn = makeMove
```
