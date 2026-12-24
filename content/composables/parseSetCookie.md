---
name: parseSetCookie
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [parse, set, cookie, set-cookie, header, value, parts]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/apiRequest.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

One Set-Cookie header value → its parts.

## Examples

### Import

```ts
import { parseSetCookie } from '@m3ui-vue/m3ui-vue'

export const fn = parseSetCookie
```
