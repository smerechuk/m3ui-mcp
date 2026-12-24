---
name: formatBytes
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [format, bytes, byte, count, largest, unit, keeps, written, intl, lang]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/_runStatus.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A byte count in the largest unit that keeps it ≥ 1 (B, kB, MB, GB, TB), written by `Intl` in `lang`.

## Examples

### Import

```ts
import { formatBytes } from '@m3ui-vue/m3ui-vue'

export const fn = formatBytes
```
