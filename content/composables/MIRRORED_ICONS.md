---
name: MIRRORED_ICONS
kind: constant
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [mirrored, icons, kit, material, symbols, point, along, reading, direction, rtl, android, auto-mirrored]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/_rtl.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Material Symbols that point along the reading direction, mirrored in RTL like Android's auto-mirrored icons. Media transport icons (play, skip, fast forward) are deliberately left out: M3 never mirrors those.

## Examples

### Import

```ts
import { MIRRORED_ICONS } from '@m3ui-vue/m3ui-vue/kit'

export const value = MIRRORED_ICONS
```
