---
name: storageKey
kind: function
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [storage, key, kit, name, stored, base, app, prefix]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/_storageKeys.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The name a key is stored under: the base key with the app's prefix, if any.

## Examples

### Import

```ts
import { storageKey } from '@m3ui-vue/m3ui-vue/kit'

export const fn = storageKey
```
