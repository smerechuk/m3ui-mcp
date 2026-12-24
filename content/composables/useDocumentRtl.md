---
name: useDocumentRtl
kind: composable
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: true, name: useM3DocumentRtl }
ssr: ok
since: null
related: []
keywords: [document, rtl, kit, whether, page, reads, right, left, kept, date, dir, attribute]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/_rtl.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Whether the page reads right to left, kept up to date when the `dir` attribute of `<html>` or `<body>` changes. For things decided at render time (which edge a drawer sits on); pointer math should ask `isRtl(el)` at the event instead, which also sees a `dir` set on a closer ancestor. Server-rendered apps pass `createM3UI({ dir })`, which the server renders and hydration starts from.

## Examples

### Import

```ts
import { useDocumentRtl } from '@m3ui-vue/m3ui-vue/kit'

export const fn = useDocumentRtl
```
