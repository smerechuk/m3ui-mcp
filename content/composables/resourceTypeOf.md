---
name: resourceTypeOf
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [resource, type, mime, application, json, fetch, image, png]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/networkHar.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The resource type of a MIME type (`application/json` → `fetch`, `image/png` → `image`)

## Examples

### Import

```ts
import { resourceTypeOf } from '@m3ui-vue/m3ui-vue'

export const fn = resourceTypeOf
```
