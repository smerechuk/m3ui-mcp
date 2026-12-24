---
name: indexConversation
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [index, conversation, children, parent, "null", roots, list, order, nodes]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/conversationTree.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Children by parent id (null for the roots), in list order, and nodes by id.

## Examples

### Import

```ts
import { indexConversation } from '@m3ui-vue/m3ui-vue'

export const fn = indexConversation
```
