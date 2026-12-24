---
name: switchBranch
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [switch, branch, active, leaf, after, moving, message, nodeid, path, delta, versions, previous]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/conversationTree.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The active leaf after moving the message `nodeId` (on the active path) `delta` versions over (-1 previous, +1 next), clamped: the new version's thread followed down to its newest leaf.

## Examples

### Import

```ts
import { switchBranch } from '@m3ui-vue/m3ui-vue'

export const fn = switchBranch
```
