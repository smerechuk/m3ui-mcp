---
name: useFormat
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Format }
ssr: ok
since: "2.3.0"
related: []
keywords: [format, formatters, app, language, lang, locale, given, createm3ui, english]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useFormat.ts"
  - "docs@e5c48b9:src/pages/composables/useFormat.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Formatters in the app's language (the `lang` of the locale given to `createM3UI({ locale })`, English without one). Templates that call them follow a change of language by themselves.

## Examples

### Import

```ts
import { useFormat } from '@m3ui-vue/m3ui-vue'

export const fn = useFormat
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/composables/useFormat.vue and https://m3ui.dev/composables/useformat
