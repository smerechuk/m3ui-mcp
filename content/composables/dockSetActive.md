---
name: dockSetActive
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [dock, set, active, panel, group]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/dockLayout.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Shows a panel of a group.

## Examples

### Import

```ts
import { dockSetActive } from '@m3ui-vue/m3ui-vue'

export const fn = dockSetActive
```
