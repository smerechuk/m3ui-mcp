---
name: defineM3Plugin
kind: function
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.14.0"
related: []
keywords: [define, plugin, kit, declares]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/definePlugin.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Declares a plugin. Installing it registers its `colors` (harmonized with the active palette, in the browser) and runs its `install`. ```ts export default defineM3Plugin({ name: 'm3ui-vue-plugin-boats', colors: { boat: '#0077b6' }, install(app) { app.component('MBoat', MBoat) }, }) ```.

## Examples

### Import

```ts
import { defineM3Plugin } from '@m3ui-vue/m3ui-vue/kit'

export const fn = defineM3Plugin
```
