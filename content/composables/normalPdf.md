---
name: normalPdf
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [normal, pdf, math, density, distribution, mean]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/stats.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The density of the normal distribution N(mean, sd²) at x.

## Examples

### Import

```ts
import { normalPdf } from '@m3ui-vue/m3ui-vue/math'

export const fn = normalPdf
```
