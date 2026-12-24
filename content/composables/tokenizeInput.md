---
name: tokenizeInput
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [tokenize, input, math, splits, symbols, array, taken, string, spaces, otherwise, read, left]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/automaton.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Splits an input into symbols: an array is taken as is; a string with spaces splits on them; otherwise it's read left to right taking the longest symbol of the alphabet that matches there (one character when none does), so multi-character symbols like `a1` or `if` work without separators.

## Examples

### Import

```ts
import { tokenizeInput } from '@m3ui-vue/m3ui-vue/math'

export const fn = tokenizeInput
```
