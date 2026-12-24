---
name: onTourEvent
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.4.0"
related: []
keywords: [tour, event, calls, listener, everything, happens, app, tours, analytics]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useTour.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Calls `listener` on everything that happens in the app's tours (for analytics). Returns a function to stop.

## Examples

### Import

```ts
import { onTourEvent } from '@m3ui-vue/m3ui-vue'

export const fn = onTourEvent
```
