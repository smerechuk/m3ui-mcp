---
name: elementPosition
kind: function
entry: "@m3ui-vue/m3ui-vue/science"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [element, position, science, where, sits, period, group, "null", f-block, block, cell, usual]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/elements.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Where an element sits: its period, group (null in the f-block), block, and its cell in the usual 18-column layout with the f-block in two rows below (`row` 9 and 10 are the lanthanides and actinides, `col` 3–17 for them).

## Examples

### Import

```ts
import { elementPosition } from '@m3ui-vue/m3ui-vue/science'

export const fn = elementPosition
```
