---
id: i18n-auto
title: "Built-in text and locale: 'auto' with @nuxtjs/i18n"
titlePl: "Teksty wbudowane i język: 'auto' z @nuxtjs/i18n"
summary: "How the module chooses the text built into components (pagination, pickers, dialogs): English by default, a preset code, your own strings, or 'auto' to follow @nuxtjs/i18n; there is no Polish preset, so a Polish app passes its own strings."
keywords: [locale, i18n, nuxtjs i18n, auto, preset, translation, polish, m3locale, language, tłumaczenie, polski, język, teksty komponentów, lokalizacja, brak polskiego zestawu]
options: [locale]
sources:
  - "nuxt:dist/module.d.mts:4-21"
  - "nuxt:dist/module.mjs:6"
  - "nuxt:dist/module.mjs:83-104"
  - "nuxt:dist/runtime/plugin.js:35-40"
  - "nuxt:README.md:113-130"
  - "pkg:src/composables/useLocale.ts:1198-1220"
  - "pkg:src/composables/useLocale.ts:3-5"
  - "pkg:src/composables/useLocale.ts:58"
  - "pkg:src/composables/useLocale.ts:256"
  - "pkg:src/composables/useLocale.ts:666"
  - "pkg:src/components/MRelativeTime.vue:21"
  - "nuxtrepo@df2bc63:test/i18n.test.ts:5-18"
  - "nuxtrepo@df2bc63:CHANGELOG.md:55-62"
  - "issue:SrWither/m3ui-vue#1"
  - "packio:nuxt.config.ts:26"
verified:
  by: "A5"
  at: "2026-11-26"
  method: test-read
---

# Built-in text and locale: 'auto' with @nuxtjs/i18n

## Summary

Some components carry text of their own (a pagination "Next page", pickers, dialogs, search placeholders, heatmap legends). The module's `locale` option decides which language that text uses. It does not translate your own labels. The library ships presets for Spanish, French, Portuguese, German, Japanese, Chinese and Korean; English is built in; there is no Polish preset (source: nuxt:dist/module.d.mts:4-14; nuxt:dist/module.mjs:6).

## Details

### The four forms of `locale`

| Value | Result |
|---|---|
| omitted or `'en'` | The built-in English. |
| `'es'`, `'fr'`, `'pt'`, `'de'`, `'ja'`, `'zh'`, `'ko'` | That preset, imported from `@m3ui-vue/m3ui-vue/locales` (`esLocale`, `frLocale`, …). An unknown code logs a warning and uses English. |
| An object of your own strings (`Partial<M3Locale>`) | Your strings override English key by key. |
| `'auto'` | Follow `@nuxtjs/i18n`'s current language, on the server and when the user switches it. |

(source: nuxt:dist/module.d.mts:16-21; nuxt:dist/module.mjs:83-85; nuxt:README.md:103)

### How `'auto'` resolves a language

The plugin computes the strings from the i18n instance on every access: it takes the current locale's language tag (`localeProperties.value.language`, else the locale code), lower-cases it, keeps the part before the first `-`, and looks it up in the presets. Anything not found gives an empty object, which means English (source: nuxt:dist/runtime/plugin.js:35-39). So `es-AR` selects the Spanish preset and a tag such as `pl-PL` selects nothing and shows English (source: nuxtrepo@df2bc63:test/i18n.test.ts:15-17; nuxt:README.md:115-117).

With `'auto'` all seven presets are bundled (about 11 kB gzipped), because the language can change at any time. If `@nuxtjs/i18n` is not installed the module warns and uses English (source: nuxt:README.md:130; nuxt:dist/module.mjs:86-90).

### How the strings are applied

The library builds the locale object in `useLocale()` by assigning its English defaults first and then the provided object, so a partial object only overrides what it lists and the rest stays English (source: pkg:src/composables/useLocale.ts:1213-1220). The configured locale is also stored for components that mount outside the app: toasts and notifications create their host with an app of their own, where the plugin's provide does not reach (source: pkg:src/composables/useLocale.ts:1200-1211).

The `lang` key of the object is a BCP-47 tag used by components that format with `Intl`, such as `MRelativeTime`, so a custom locale should set it (source: pkg:src/composables/useLocale.ts:3-5) (inferred from source: pkg:src/components/MRelativeTime.vue:21).

A locale object given in `nuxt.config.ts` is serialized with `JSON.stringify` into a generated file, so it must be plain data (source: nuxt:dist/module.mjs:97).

### Polish

No preset exists, and `'auto'` cannot produce Polish because it only knows the bundled presets (inferred from source: nuxt:dist/runtime/plugin.js:35-39). A Polish app therefore passes its own object. The complete list of keys, with English values and the components that use them, is available from this server's `get_locale_keys` tool; the recipe `polish-locale` shows the pattern.

### Comparison with Packio

The sibling project `packio-m3` passes its own object, `locale: m3uiPl`, defined in `app/locale/m3uiPl.ts`. The file sets `lang: 'pl'` and translates only about 70 of the library's 545 keys, those of the components Packio uses; the rest falls back to English. Its comment says a new component with built-in text needs its keys added there. The file imports nothing from the library so that `nuxt.config.ts` can read it before the app is built. This repository's `nuxt.config.ts` does not use the module yet (source: packio:nuxt.config.ts:26).

## Examples

### Own Polish strings

```ts
// app/locale/m3uiPl.ts
export const m3uiPl = {
  lang: 'pl',
  search: 'Szukaj…',
  noResults: 'Brak wyników',
  close: 'Zamknij',
  cancel: 'Anuluj',
  confirm: 'Potwierdź'
}
```

```ts
// nuxt.config.ts
import { m3uiPl } from './app/locale/m3uiPl'

export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt'],
  m3ui: { locale: m3uiPl }
})
```

### Following @nuxtjs/i18n

```ts
export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt', '@nuxtjs/i18n'],
  i18n: {
    locales: [{ code: 'en', language: 'en-US' }, { code: 'es', language: 'es-AR' }],
    defaultLocale: 'en'
  },
  m3ui: { locale: 'auto' }
})
```

(source: nuxt:README.md:119-128)

## Pitfalls

- `'auto'` and a custom object are alternatives; you cannot combine Polish strings with automatic switching through the module option (inferred from source: nuxt:dist/runtime/plugin.js:35-40).
- A language without a preset silently shows English under `'auto'` (source: nuxt:dist/runtime/plugin.js:38).
- Placeholders such as `{count}` or `{used}` inside a string must be kept in a translation; the library replaces them (source: pkg:src/composables/useLocale.ts:58; pkg:src/composables/useLocale.ts:256; pkg:src/composables/useLocale.ts:666).
- New library versions add keys (545 in 1.6.0); an old custom object keeps working but the new strings appear in English until added (source: pkg:src/composables/useLocale.ts:1213-1220).
- Right-to-left layout is not documented: upstream issue 1 asks about it and is open (source: issue:SrWither/m3ui-vue#1).
