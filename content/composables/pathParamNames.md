---
name: pathParamNames
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [path, param, names, variables, url, users, both, give, var]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/apiRequest.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Names of the path variables in a URL: `/users/:id` and `/users/{id}` both give `id` (not `{{var}}`)

## Examples

### Import

```ts
import { pathParamNames } from '@m3ui-vue/m3ui-vue'

export const fn = pathParamNames
```
