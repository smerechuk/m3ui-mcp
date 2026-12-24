---
name: runAutomaton
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [run, automaton, math, runs, input, returns, every, step, what, mautomaton, highlights, verdict]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/automaton.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Runs the automaton on an input and returns every step (what MAutomaton highlights) and the verdict.

## Examples

### Import

```ts
import { runAutomaton } from '@m3ui-vue/m3ui-vue/math'

export const fn = runAutomaton
```
