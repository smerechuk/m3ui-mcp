---
id: i18n-auto
title: "Built-in text and locale: 'auto' with @nuxtjs/i18n"
summary: "How the module chooses the text built into components (pagination, pickers, dialogs): English by default, a preset code, your own strings, or 'auto' to follow @nuxtjs/i18n; there is no Polish preset, so a Polish app passes its own strings."
keywords: [locale, i18n, nuxtjs i18n, auto, preset, translation, polish, m3locale, language]
options: [locale]
sources:
  - "nuxt:dist/module.d.mts:4-22"
  - "nuxt:dist/module.mjs:6"
  - "nuxt:dist/module.mjs:88-109"
  - "nuxt:dist/runtime/plugin.js:35-40"
  - "nuxt:README.md:116-133"
  - "pkg:src/composables/useLocale.ts:1242-1264"
  - "pkg:src/composables/useLocale.ts:3-5"
  - "pkg:src/composables/useLocale.ts:58"
  - "pkg:src/composables/useLocale.ts:256"
  - "pkg:src/composables/useLocale.ts:692"
  - "pkg:src/components/MRelativeTime.vue:21"
  - "nuxtrepo@24c58d9:test/i18n.test.ts:5-18"
  - "nuxtrepo@24c58d9:CHANGELOG.md:55-62"
  - "issue:SrWither/m3ui-vue#1"
  - "pkg:src/locales/ar.ts:4-6"
  - "pkg:src/composables/useLocale.ts:1734"
verified:
  by: "R2"
  at: "2026-12-02"
  method: test-read
---

# Built-in text and locale: 'auto' with @nuxtjs/i18n

## Summary

Some components carry text of their own (a pagination "Next page", pickers, dialogs, search placeholders, heatmap legends). The module's `locale` option decides which language that text uses. It does not translate your own labels. The library ships presets for Spanish, French, Portuguese, German, Japanese, Chinese, Korean and Arabic; English is built in; there is no Polish preset (source: nuxt:dist/module.d.mts:4-15; nuxt:dist/module.mjs:6).

## Details

### The four forms of `locale`

| Value | Result |
|---|---|
| omitted or `'en'` | The built-in English. |
| `'es'`, `'fr'`, `'pt'`, `'de'`, `'ja'`, `'zh'`, `'ko'`, `'ar'` | That preset, imported from `@m3ui-vue/m3ui-vue/locales` (`esLocale`, `frLocale`, …). An unknown code logs a warning and uses English. |
| An object of your own strings (`Partial<M3Locale>`) | Your strings override English key by key. |
| `'auto'` | Follow `@nuxtjs/i18n`'s current language, on the server and when the user switches it. |

(source: nuxt:dist/module.d.mts:17-22; nuxt:dist/module.mjs:88-90; nuxt:README.md:104)

### How `'auto'` resolves a language

The plugin computes the strings from the i18n instance on every access: it takes the current locale's language tag (`localeProperties.value.language`, else the locale code), lower-cases it, keeps the part before the first `-`, and looks it up in the presets. Anything not found gives an empty object, which means English (source: nuxt:dist/runtime/plugin.js:35-39). So `es-AR` selects the Spanish preset and a tag such as `pl-PL` selects nothing and shows English (source: nuxtrepo@24c58d9:test/i18n.test.ts:15-17; nuxt:README.md:118-120).

With `'auto'` all eight presets (`es`, `fr`, `pt`, `de`, `ja`, `zh`, `ko`, `ar`) are bundled (the README quotes about 11 kB gzipped for the seven that existed before `ar`), because the language can change at any time. If `@nuxtjs/i18n` is not installed the module warns and uses English (source: nuxt:README.md:133; nuxt:dist/module.mjs:91-95).

### How the strings are applied

The library builds the locale object in `useLocale()` by assigning its English defaults first and then the provided object, so a partial object only overrides what it lists and the rest stays English (source: pkg:src/composables/useLocale.ts:1257-1264). The configured locale is also stored for components that mount outside the app: toasts and notifications create their host with an app of their own, where the plugin's provide does not reach (source: pkg:src/composables/useLocale.ts:1244-1255).

The `lang` key of the object is a BCP-47 tag used by components that format with `Intl`, such as `MRelativeTime`, so a custom locale should set it (source: pkg:src/composables/useLocale.ts:3-5) (inferred from source: pkg:src/components/MRelativeTime.vue:21).

A locale object given in `nuxt.config.ts` is serialized with `JSON.stringify` into a generated file, so it must be plain data (source: nuxt:dist/module.mjs:101).

### Switching to Polish while the app runs

Not possible with the module alone: an object is fixed at build time, `'auto'` knows only the presets, and the injection key the components read is not exported. Keep one language per deployment, or use `'auto'` when the second language is a preset; the recipe `polish-locale` lists the component props that can still change on one screen (source: nuxt:dist/runtime/plugin.js:35-40; pkg:src/composables/useLocale.ts:1734).

### Polish

No preset exists, and `'auto'` cannot produce Polish because it only knows the bundled presets (inferred from source: nuxt:dist/runtime/plugin.js:35-39). A Polish app therefore passes its own object (`Partial<M3Locale>`, containing only the keys needed; untouched keys fall back to English). If keeping the file importable from `nuxt.config.ts`, avoid importing from `@m3ui-vue/m3ui-vue` in that locale file so it loads before the app builds. The complete list of keys is available from `get_setup` (topic "locale-keys") and the `polish-locale` recipe.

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

(source: nuxt:README.md:122-131)

## Pitfalls

- `'auto'` and a custom object are alternatives; you cannot combine Polish strings with automatic switching through the module option (inferred from source: nuxt:dist/runtime/plugin.js:35-40).
- A language without a preset silently shows English under `'auto'` (source: nuxt:dist/runtime/plugin.js:38).
- Placeholders such as `{count}` or `{used}` inside a string must be kept in a translation; the library replaces them (source: pkg:src/composables/useLocale.ts:58; pkg:src/composables/useLocale.ts:256; pkg:src/composables/useLocale.ts:692).
- New library versions add keys (768 in 1.10.1); an old custom object keeps working but the new strings appear in English until added (source: pkg:src/composables/useLocale.ts:1257-1264).
- `locale: 'ar'` does not make the page right-to-left. Set `dir: 'rtl'` in the module options (or `app.head.htmlAttrs.dir`) so the server renders the right direction; with `'auto'` the direction does not follow an i18n language switch, so set it from your own code when the language changes (source: pkg:src/locales/ar.ts:4-6; nuxt:dist/module.mjs:38-41).
