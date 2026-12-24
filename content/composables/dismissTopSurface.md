---
name: dismissTopSurface
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.16.0"
related: []
keywords: [dismiss, top, surface, closes, dialog, sheet, menu, drawer, escape, would, back, button]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/_useEscapeStack.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Closes the surface on top (dialog, sheet, menu, drawer…) as Escape would, for a back button or gesture: Android's (the `@m3ui-vue/capacitor` package wires it), or your own. Returns false when nothing is open, so the caller can go back in its history instead. A persistent dialog on top takes it and stays open, and that still counts as true.

## Examples

### Import

```ts
import { dismissTopSurface } from '@m3ui-vue/m3ui-vue'

export const fn = dismissTopSurface
```
