---
name: defineTransitionPreset
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.3.0"
related: []
keywords: [define, transition, preset, adds, replaces, name, mroutetransition, route, meta]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useRouteTransition.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Adds a preset (or replaces one) under `name`, for MRouteTransition's `preset` and a route's `meta.transition`.

## Examples

### Import

```ts
import { defineTransitionPreset } from '@m3ui-vue/m3ui-vue'

export const fn = defineTransitionPreset
```
