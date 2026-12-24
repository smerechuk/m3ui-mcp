---
name: conversationSiblings
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [conversation, siblings, versions, message, nodes, sharing, parent, itself, included, list, order]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/conversationTree.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The versions of a message: the nodes sharing its parent, itself included, in list order.

## Examples

### Import

```ts
import { conversationSiblings } from '@m3ui-vue/m3ui-vue'

export const fn = conversationSiblings
```
