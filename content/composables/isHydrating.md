---
name: isHydrating
kind: function
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.0.2"
related: []
keywords: [hydrating, kit, whether, calling, being, hydrated, server-rendered, html, "false", outside, setup]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/_hydration.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Whether the calling component is being hydrated from server-rendered HTML (false outside a component's setup).

## Examples

### Import

```ts
import { isHydrating } from '@m3ui-vue/m3ui-vue/kit'

export const fn = isHydrating
```
