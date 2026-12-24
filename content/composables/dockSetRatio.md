---
name: dockSetRatio
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [dock, set, ratio, sets, split, path, child, indexes, root]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/dockLayout.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Sets the ratio of the split at `path` (child indexes from the root)

## Examples

### Import

```ts
import { dockSetRatio } from '@m3ui-vue/m3ui-vue'

export const fn = dockSetRatio
```
