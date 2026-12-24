---
name: syncParams
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [sync, params, table, after, url, edited, query, checked, rows, unchecked, kept]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/apiRequest.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The params table after the URL was edited: its query as checked rows, then the unchecked rows kept.

## Examples

### Import

```ts
import { syncParams } from '@m3ui-vue/m3ui-vue'

export const fn = syncParams
```
