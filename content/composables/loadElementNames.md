---
name: loadElementNames
kind: function
entry: "@m3ui-vue/m3ui-vue/science"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [load, element, names, science, language, pt-br, first, two, letters, indexed, atomic, number]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/elements.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The element names in a language (`es`, `pt-BR`… by its first two letters), indexed by atomic number − 1; null for English or a language without names (use each element's `name`).

## Examples

### Import

```ts
import { loadElementNames } from '@m3ui-vue/m3ui-vue/science'

export const fn = loadElementNames
```
