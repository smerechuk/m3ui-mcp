---
name: transitionSymbols
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [transition, symbols, math, label, come, out]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/automaton.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The symbols of a transition's label: `'a, b'` → `['a', 'b']`; ε-moves come out as `'ε'`.

## Examples

### Import

```ts
import { transitionSymbols } from '@m3ui-vue/m3ui-vue/math'

export const fn = transitionSymbols
```
