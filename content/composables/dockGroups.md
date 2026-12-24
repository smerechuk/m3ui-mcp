---
name: dockGroups
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [dock, groups, every, group, reading, order]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/dockLayout.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Every group, in reading order.

## Examples

### Import

```ts
import { dockGroups } from '@m3ui-vue/m3ui-vue'

export const fn = dockGroups
```
