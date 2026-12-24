---
name: resolveApiRequest
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [resolve, api, request, goes, wire, variables, filled, path, query, encoded, auth, content-type]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/apiRequest.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The request as it goes on the wire: variables filled in, path and query encoded, auth and Content-Type added.

## Examples

### Import

```ts
import { resolveApiRequest } from '@m3ui-vue/m3ui-vue'

export const fn = resolveApiRequest
```
