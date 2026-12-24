---
name: deepestLeaf
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [deepest, leaf, reached, fromid, going, down, fork, taking, child, prefer, path, there]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/conversationTree.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The leaf reached from `fromId` going down, at each fork taking the child on `prefer`'s path when there is one (to come back to where the user was), else the newest (last) child.

## Examples

### Import

```ts
import { deepestLeaf } from '@m3ui-vue/m3ui-vue'

export const fn = deepestLeaf
```
