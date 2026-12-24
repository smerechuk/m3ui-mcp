---
name: automatonAlphabet
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [automaton, alphabet, math, input, every, symbol, transition, sorted]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/automaton.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The input alphabet: every symbol used on a transition, sorted, without ε.

## Examples

### Import

```ts
import { automatonAlphabet } from '@m3ui-vue/m3ui-vue/math'

export const fn = automatonAlphabet
```
