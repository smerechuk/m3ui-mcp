---
name: completeAutomaton
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [complete, automaton, math, dfa, every, missing, transition, sent, new, trap, state, trapid]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/automaton.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A DFA with every missing transition sent to a new trap state `trapId` (unchanged when already complete)

## Examples

### Import

```ts
import { completeAutomaton } from '@m3ui-vue/m3ui-vue/math'

export const fn = completeAutomaton
```
