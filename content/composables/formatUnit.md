---
name: formatUnit
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [format, unit, math, value, language, formatunit, locale, unitdisplay, long, kil, metros]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/units.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A value with its unit, in the language's format: `formatUnit(5.5, 'km', { locale: 'es', unitDisplay: 'long' })` → "5,5 kilómetros". Units Intl has no name for show their symbol after the number (`12 m²`)

## Examples

### Import

```ts
import { formatUnit } from '@m3ui-vue/m3ui-vue/math'

export const fn = formatUnit
```
