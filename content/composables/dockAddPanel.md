---
name: dockAddPanel
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [dock, add, panel, adds, group, default, first, empty, layout]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/dockLayout.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Adds a panel to a group (default the first), or as the only group of an empty layout.

## Examples

### Import

```ts
import { dockAddPanel } from '@m3ui-vue/m3ui-vue'

export const fn = dockAddPanel
```
