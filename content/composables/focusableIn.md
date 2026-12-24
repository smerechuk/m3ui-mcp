---
name: focusableIn
kind: function
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [focusable, kit, elements, tab, reaches, inside, root, order, skipping, inert, hidden, disabled]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/_useFocusTrap.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The elements Tab reaches inside `root`, in order (skipping inert, hidden and disabled ones)

## Examples

### Import

```ts
import { focusableIn } from '@m3ui-vue/m3ui-vue/kit'

export const fn = focusableIn
```
