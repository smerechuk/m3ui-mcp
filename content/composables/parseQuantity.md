---
name: parseQuantity
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [parse, quantity, math, reads, people, type, lone, comma, decimal]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/units.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Reads a quantity people type: `"5 km"`, `"3.2kg"`, `"72 °F"`, `"1,5 l"` (a lone comma is a decimal comma), `"-4 C"`. Null when there's no number or no unit it knows.

## Examples

### Import

```ts
import { parseQuantity } from '@m3ui-vue/m3ui-vue/math'

export const fn = parseQuantity
```
