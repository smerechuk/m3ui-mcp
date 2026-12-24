---
name: mockViewport
kind: function
entry: "@m3ui-vue/m3ui-vue/testing"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.3.0"
related: []
keywords: [mock, viewport, testing, sets, window, size, innerwidth, innerheight, fires, resize, breakpoint-driven, components]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/testing.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Sets the window's size (`innerWidth`/`innerHeight`) and fires `resize`, for breakpoint-driven components.

## Examples

### Import

```ts
import { mockViewport } from '@m3ui-vue/m3ui-vue/testing'

export const fn = mockViewport
```
