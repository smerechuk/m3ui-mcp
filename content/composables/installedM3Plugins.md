---
name: installedM3Plugins
kind: function
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [installed, plugins, kit, m3ui-vue, page, far]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/definePlugin.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The m3ui-vue plugins installed in this page so far.

## Examples

### Import

```ts
import { installedM3Plugins } from '@m3ui-vue/m3ui-vue/kit'

export const fn = installedM3Plugins
```
