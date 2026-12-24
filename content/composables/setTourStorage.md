---
name: setTourStorage
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.4.0"
related: []
keywords: [set, tour, storage, keeps, what, remembered, about, tours, somewhere, else, localstorage, api]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useTour.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Keeps what's remembered about tours somewhere else than localStorage (your API, so a tour seen on one device isn't shown on another). `load` may be async: nothing starts on its own until it's done. Call it before mounting the app.

## Examples

### Import

```ts
import { setTourStorage } from '@m3ui-vue/m3ui-vue'

export const fn = setTourStorage
```
