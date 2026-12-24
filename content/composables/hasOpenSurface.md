---
name: hasOpenSurface
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.16.0"
related: []
keywords: [open, surface, whether, closes, escape]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/_useEscapeStack.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Whether a surface that closes on Escape is open.

## Examples

### Import

```ts
import { hasOpenSurface } from '@m3ui-vue/m3ui-vue'

export const fn = hasOpenSurface
```
