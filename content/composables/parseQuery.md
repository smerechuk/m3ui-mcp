---
name: parseQuery
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [parse, query, https, test, top, base, params, hash, values, typed]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/apiRequest.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

`https://a.test/x?q=1&b#top` → base `https://a.test/x`, params `[q=1, b=]`, hash `#top` (values as typed)

## Examples

### Import

```ts
import { parseQuery } from '@m3ui-vue/m3ui-vue'

export const fn = parseQuery
```
