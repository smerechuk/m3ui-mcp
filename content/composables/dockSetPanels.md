---
name: dockSetPanels
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [dock, set, panels, gives, group, tabs, new, order]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/dockLayout.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Gives a group its tabs in a new order.

## Examples

### Import

```ts
import { dockSetPanels } from '@m3ui-vue/m3ui-vue'

export const fn = dockSetPanels
```
