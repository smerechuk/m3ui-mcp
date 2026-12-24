---
name: automatonStep
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [automaton, step, math, states, reached, current, symbol, transitions, taken]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/automaton.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

One step: the states reached from `current` on `symbol`, then their ε-closure, and the transitions taken.

## Examples

### Import

```ts
import { automatonStep } from '@m3ui-vue/m3ui-vue/math'

export const fn = automatonStep
```
