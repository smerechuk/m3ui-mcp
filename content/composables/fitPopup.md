---
name: fitPopup
kind: function
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [fit, popup, kit, first, candidate, start, position, keeps, size, inside, viewport, else]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/_popupPosition.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The first candidate start position that keeps `size` inside `viewport`, else centered or clamped.

## Examples

### Import

```ts
import { fitPopup } from '@m3ui-vue/m3ui-vue/kit'

export const fn = fitPopup
```
