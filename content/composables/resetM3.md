---
name: resetM3
kind: function
entry: "@m3ui-vue/m3ui-vue/testing"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.3.0"
related: []
keywords: [reset, testing, undoes, what, mountm3, library, leave, page, dir, dark, data-palette, data-contrast]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/testing.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Undoes what `mountM3` and the library leave on the page: `dir`, `dark`, `data-palette`, `data-contrast`, `data-m3-color-scheme` on `<html>`, the library's localStorage keys (`m3-*`, any prefix) and teleported overlays left in `<body>` by components that weren't unmounted.

## Examples

### Import

```ts
import { resetM3 } from '@m3ui-vue/m3ui-vue/testing'

export const fn = resetM3
```
