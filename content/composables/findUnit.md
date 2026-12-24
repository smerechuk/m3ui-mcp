---
name: findUnit
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [find, unit, math, symbol, alias, kilometres, undefined, there, none]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/units.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A unit by id, symbol or alias (`'km'`, `'kilometres'`, `'°F'`); undefined when there's none.

## Examples

### Import

```ts
import { findUnit } from '@m3ui-vue/m3ui-vue/math'

export const fn = findUnit
```
