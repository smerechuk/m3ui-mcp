---
name: syncPathParams
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [sync, path, params, variables, table, url, row, per, variable, keeping, values, already]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/apiRequest.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The path variables table for a URL: one row per variable, keeping values already typed.

## Examples

### Import

```ts
import { syncPathParams } from '@m3ui-vue/m3ui-vue'

export const fn = syncPathParams
```
