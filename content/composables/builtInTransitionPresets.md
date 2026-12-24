---
name: builtInTransitionPresets
kind: constant
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [built, transition, presets, built-in, names]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useRouteTransition.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The built-in presets' names.

## Examples

### Import

```ts
import { builtInTransitionPresets } from '@m3ui-vue/m3ui-vue'

export const value = builtInTransitionPresets
```
