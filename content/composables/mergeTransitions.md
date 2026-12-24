---
name: mergeTransitions
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [merge, transitions, math, between, same, two, states, merged, symbols, joined, commas]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/automaton.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Transitions between the same two states merged into one, their symbols joined with commas.

## Examples

### Import

```ts
import { mergeTransitions } from '@m3ui-vue/m3ui-vue/math'

export const fn = mergeTransitions
```
