---
name: perft
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [perft, counts, leaf, positions, depth, plies, deep, testing, move, generator]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/chess.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Counts leaf positions `depth` plies deep (perft), for testing the move generator.

## Examples

### Import

```ts
import { perft } from '@m3ui-vue/m3ui-vue'

export const fn = perft
```
