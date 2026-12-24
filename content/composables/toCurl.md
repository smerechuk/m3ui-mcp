---
name: toCurl
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [curl, resolved, request, command]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/apiRequest.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The resolved request as a cURL command.

## Examples

### Import

```ts
import { toCurl } from '@m3ui-vue/m3ui-vue'

export const fn = toCurl
```
