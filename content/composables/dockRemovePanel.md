---
name: dockRemovePanel
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [dock, remove, panel, takes, out, group, left, empty, disappears, sibling, split, place]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/dockLayout.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Takes a panel out; a group left empty disappears and its sibling takes the split's place. `null` when nothing is left.

## Examples

### Import

```ts
import { dockRemovePanel } from '@m3ui-vue/m3ui-vue'

export const fn = dockRemovePanel
```
