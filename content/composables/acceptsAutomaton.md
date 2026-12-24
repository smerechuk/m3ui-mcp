---
name: acceptsAutomaton
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [accepts, automaton, math, whether, input]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/automaton.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Whether the automaton accepts the input.

## Examples

### Import

```ts
import { acceptsAutomaton } from '@m3ui-vue/m3ui-vue/math'

export const fn = acceptsAutomaton
```
