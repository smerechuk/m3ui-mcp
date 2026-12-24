---
name: parseHexOffset
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [parse, hex, offset, reads, typed, person, plain, digits, decimal, letter]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/hexInspect.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Reads an offset typed by a person: `0x1f`, `1Fh`, `$1F` or `#1F` as hex, plain digits as decimal, or hex digits with a letter in them (`1f`) as hex. `null` when it isn't a number.

## Examples

### Import

```ts
import { parseHexOffset } from '@m3ui-vue/m3ui-vue'

export const fn = parseHexOffset
```
