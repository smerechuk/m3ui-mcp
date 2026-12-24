---
name: isCheck
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [check, whether, side, move]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/chess.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Whether the side to move is in check.

## Examples

### Import

```ts
import { isCheck } from '@m3ui-vue/m3ui-vue'

export const fn = isCheck
```
