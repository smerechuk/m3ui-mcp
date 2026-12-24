---
name: epsilonClosure
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [epsilon, closure, math, states, reachable, alone, themselves, included, taken]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/automaton.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The states reachable from `states` through ε-moves alone (themselves included), with the ε-transitions taken.

## Examples

### Import

```ts
import { epsilonClosure } from '@m3ui-vue/m3ui-vue/math'

export const fn = epsilonClosure
```
