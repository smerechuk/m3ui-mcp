---
name: formatMatrixValue
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [format, matrix, value, math, number, text, fraction, else, digits, significant]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/matrix.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A number as text: a fraction when it is one (`-3/4`), else up to `digits` significant digits. `fractions: false` always gives decimals.

## Examples

### Import

```ts
import { formatMatrixValue } from '@m3ui-vue/m3ui-vue/math'

export const fn = formatMatrixValue
```
