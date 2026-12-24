---
name: headerPairs
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [header, pairs, headers, either, shape, record, value, line, breaks, becomes, several, set-cookie]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/apiRequest.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Headers in either shape → pairs (a Record value with line breaks becomes several headers, as Set-Cookie)

## Examples

### Import

```ts
import { headerPairs } from '@m3ui-vue/m3ui-vue'

export const fn = headerPairs
```
