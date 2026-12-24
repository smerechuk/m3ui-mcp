---
name: registerColors
kind: function
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.14.0"
related: []
keywords: [register, colors, kit, adds, name, hex, theme, custom, harmonized, active, palette, kept]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/pluginColors.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Adds colors (name → hex) to the theme as M3 custom colors, harmonized with the active palette and kept in sync with it. `defineM3Plugin({ colors })` calls this. Browser only (does nothing on the server). Names follow the token naming: lowercase with dashes (`boat`, `sea-foam`).

## Examples

### Import

```ts
import { registerColors } from '@m3ui-vue/m3ui-vue/kit'

export const fn = registerColors
```
