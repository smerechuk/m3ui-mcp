---
name: isCompleteAutomaton
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [complete, automaton, math, whether, dfa, transition, every, state, symbol, alphabet, default]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/automaton.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Whether a DFA has a transition from every state on every symbol of `alphabet` (its own by default)

## Examples

### Import

```ts
import { isCompleteAutomaton } from '@m3ui-vue/m3ui-vue/math'

export const fn = isCompleteAutomaton
```
