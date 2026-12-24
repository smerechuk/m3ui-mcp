---
name: branchPosition
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [branch, position, version, message, node, index, count]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/conversationTree.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Which version of its message a node is: `{ index }` 1-based of `{ count }`.

## Examples

### Import

```ts
import { branchPosition } from '@m3ui-vue/m3ui-vue'

export const fn = branchPosition
```
