---
name: mockRect
kind: function
entry: "@m3ui-vue/m3ui-vue/testing"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.3.0"
related: []
keywords: [mock, rect, testing, gives, element, box, since, test, dom, layout, getboundingclientrect, offset]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/testing.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Gives an element a box, since a test DOM has no layout: `getBoundingClientRect()` and the `offset*`/`client*` sizes (offsets relative to the parent are `left`/`top`). Returns a function that removes the mock.

## Examples

### Import

```ts
import { mockRect } from '@m3ui-vue/m3ui-vue/testing'

export const fn = mockRect
```
