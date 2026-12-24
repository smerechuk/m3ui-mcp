---
name: fileExtension
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [file, extension, lowercase, name, tar, gives]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/fileIcons.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The lowercase extension of a file name (`'tar.gz'` gives `'gz'`), `''` without one.

## Examples

### Import

```ts
import { fileExtension } from '@m3ui-vue/m3ui-vue'

export const fn = fileExtension
```
