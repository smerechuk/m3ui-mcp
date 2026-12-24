---
name: mergeParticlesOptions
kind: function
entry: "@m3ui-vue/m3ui-vue/particles"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [merge, particles, options, deep, plain, objects, arrays, other, values, replace]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useParticles.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Deep merge for plain objects; arrays and other values from `b` replace `a`'s.

## Examples

### Import

```ts
import { mergeParticlesOptions } from '@m3ui-vue/m3ui-vue/particles'

export const fn = mergeParticlesOptions
```
