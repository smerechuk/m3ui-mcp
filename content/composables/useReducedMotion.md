---
name: useReducedMotion
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3ReducedMotion }
ssr: ok
since: "2.3.0"
related: []
keywords: [reduced, motion, reduce, choice, switchable, app, runs, accessibility, setting]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useReducedMotion.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The "reduce motion" choice, switchable while the app runs (an accessibility setting in the app). `mode` is the choice, stored like the theme; `reduced` is whether animations are cut down now, also when the user turns the device's setting on. The library's components follow it; read `reduced` for your own animations.

## Examples

### Import

```ts
import { useReducedMotion } from '@m3ui-vue/m3ui-vue'

export const fn = useReducedMotion
```
