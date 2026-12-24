---
name: isEpsilon
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [epsilon, math, eps, all, mean]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/automaton.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

`''`, `ε`, `λ` and `eps` all mean an ε-move.

## Examples

### Import

```ts
import { isEpsilon } from '@m3ui-vue/m3ui-vue/math'

export const fn = isEpsilon
```
