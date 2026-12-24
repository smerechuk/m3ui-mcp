---
name: usePluginLocale
kind: composable
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: true, name: useM3PluginLocale }
ssr: ok
since: "1.14.0"
related: []
keywords: [plugin, locale, kit, strings, app, language, set, closest, ships, pt-br, else, what]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/pluginLocale.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The strings of a plugin in the app's language: the `en` set, then the closest language the plugin ships (`pt-BR`, else `pt`), then what the app set for `namespace` in `createM3UI({ pluginLocales })`. Reactive: it follows a language change. ```ts const messages = { en: { anchor: 'Drop anchor' }, es: { anchor: 'Fondear' } } const t = usePluginLocale('boats', messages) // template: {{ t.anchor }} ```.

## Examples

### Import

```ts
import { usePluginLocale } from '@m3ui-vue/m3ui-vue/kit'

export const fn = usePluginLocale
```
