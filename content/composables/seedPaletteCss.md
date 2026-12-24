---
name: seedPaletteCss
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.13.2"
related: []
keywords: [seed, palette, css, generates, data-palette, light, dark, themeinitscript, seedcss]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/themeInitScript.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The CSS a `seed` palette generates (`[data-palette='seed']`, light and dark), for `themeInitScript({ seedCss })`. Async (it loads the color library); run it on the server and cache it, since the seed doesn't change.

## Examples

### Import

```ts
import { seedPaletteCss } from '@m3ui-vue/m3ui-vue'

export const fn = seedPaletteCss
```
