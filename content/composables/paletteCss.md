---
name: paletteCss
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.3.0"
related: []
keywords: [palette, css, whole, stylesheet, made, seed, color, static, file, light, dark, schemetocss]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/dynamicColor.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The whole stylesheet of a palette made from a seed color, as a static file: light and dark (`schemeToCss`), plus the medium and high contrast levels, under `[data-palette='<id>']` like the built-in palettes. With this CSS loaded, a `createM3UI({ customPalettes: [{ id, label, seed }] })` entry uses it instead of generating the scheme in the browser (no color library downloaded, nothing to wait for on the first paint). Runs in Node too (the `@m3ui-vue/m3ui-vue/color` entry); `pnpm create.

## Examples

### Import

```ts
import { paletteCss } from '@m3ui-vue/m3ui-vue'

export const fn = paletteCss
```
