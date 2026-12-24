---
name: mountM3
kind: function
entry: "@m3ui-vue/m3ui-vue/testing"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.3.0"
related: []
keywords: [mount, testing, library, plugin, installed, page, set, way, options, say]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/testing.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

`mount()` with the library's plugin installed and the page set up the way the options say. Same return as `mount()`; call `resetM3()` after each test so the next one starts from a clean `<html>`.

## Examples

### Import

```ts
import { mountM3 } from '@m3ui-vue/m3ui-vue/testing'

export const fn = mountM3
```
