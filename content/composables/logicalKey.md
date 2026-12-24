---
name: logicalKey
kind: function
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.14.0"
related: []
keywords: [logical, key, kit, layout, were, left, right, arrowleft, arrowright, swap, lays, out]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/_rtl.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The key as if the layout were left to right: ArrowLeft and ArrowRight swap when `el` lays out right to left, so "ArrowRight" keeps meaning "next" in a row of items that flex has mirrored.

## Examples

### Import

```ts
import { logicalKey } from '@m3ui-vue/m3ui-vue/kit'

export const fn = logicalKey
```
