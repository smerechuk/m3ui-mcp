---
name: withQuery
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [query, url, string, rebuilt, checked, rows, values, kept, typed]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/apiRequest.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The URL with its query string rebuilt from the checked rows (values kept as typed)

## Examples

### Import

```ts
import { withQuery } from '@m3ui-vue/m3ui-vue'

export const fn = withQuery
```
