---
name: mockStack
kind: function
entry: "@m3ui-vue/m3ui-vue/testing"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.3.0"
related: []
keywords: [mock, stack, testing, mocks, row, elements, laid, out, after, another, size, along]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/testing.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Mocks a row of elements laid out one after another, `size` px each along `axis` (lists, tabs, kanban cards…). Returns a function that removes the mocks.

## Examples

### Import

```ts
import { mockStack } from '@m3ui-vue/m3ui-vue/testing'

export const fn = mockStack
```
