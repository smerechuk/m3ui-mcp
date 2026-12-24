---
name: layoutConversationTree
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [layout, conversation, tree, lays, out, drawing, row, per, turn, branch, column, node]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/conversationTree.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Lays the tree out for a drawing: one row per turn, and each branch in a column of its own, a node sitting in its first child's column so a thread reads as a straight line and versions step aside to the right.

## Examples

### Import

```ts
import { layoutConversationTree } from '@m3ui-vue/m3ui-vue'

export const fn = layoutConversationTree
```
