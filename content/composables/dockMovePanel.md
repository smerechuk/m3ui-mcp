---
name: dockMovePanel
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [dock, move, panel, moves, next, group, left, right, top, bottom, splits, box]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/dockLayout.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Moves a panel next to a group (`left`/`right`/`top`/`bottom` splits the group's box in two) or into its tabs (`center`). `targetGroupId` null docks it along an edge of the whole layout instead. Moving a group's only panel next to that same group changes nothing.

## Examples

### Import

```ts
import { dockMovePanel } from '@m3ui-vue/m3ui-vue'

export const fn = dockMovePanel
```
