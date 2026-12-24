---
name: dockPanelIds
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [dock, panel, ids, every, layout]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/dockLayout.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Every panel id in the layout.

## Examples

### Import

```ts
import { dockPanelIds } from '@m3ui-vue/m3ui-vue'

export const fn = dockPanelIds
```
