---
name: customColorTokens
kind: function
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.14.0"
related: []
keywords: [custom, color, tokens, kit, four, roles, name, on-name, name-container, on-name-container, light, dark]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/pluginColors.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The four roles of a custom color (`name`, `on-name`, `name-container`, `on-name-container`) in light and dark. With `seed`, the color is harmonized toward it (unless `harmonize` is false).

## Examples

### Import

```ts
import { customColorTokens } from '@m3ui-vue/m3ui-vue/kit'

export const fn = customColorTokens
```
