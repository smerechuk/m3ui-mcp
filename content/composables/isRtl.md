---
name: isRtl
kind: function
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.14.0"
related: []
keywords: [rtl, kit, whether, document, lays, out, right, left]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/_rtl.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Whether `el` (or the document, without one) lays out right to left.

## Examples

### Import

```ts
import { isRtl } from '@m3ui-vue/m3ui-vue/kit'

export const fn = isRtl
```
