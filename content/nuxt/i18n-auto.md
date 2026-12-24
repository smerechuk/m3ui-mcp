---
id: i18n-auto
title: "Built-in text and locale: 'auto' with @nuxtjs/i18n"
summary: "How the module chooses the text built into components (pagination, pickers, dialogs): English by default, a preset code ('de', 'fr', ...), your own strings, or 'auto' to follow @nuxtjs/i18n."
keywords: [locale, i18n, nuxtjs i18n, auto, preset, translation, delocale, m3locale, language]
options: [locale]
sources:
  - "nuxt:dist/module.d.mts:4-23"
  - "nuxt:dist/module.mjs:6"
  - "nuxt:dist/module.mjs:121-144"
  - "nuxt:dist/runtime/plugin.js:39-44"
  - "nuxt:README.md:138-155"
  - "pkg:src/composables/useLocale.ts:2417-2439"
  - "pkg:src/composables/useLocale.ts:3-5"
  - "pkg:src/composables/useLocale.ts:82"
  - "pkg:src/composables/useLocale.ts:409"
  - "pkg:src/composables/useLocale.ts:919"
  - "pkg:src/components/MRelativeTime.vue:22"
  - "nuxtrepo@792a350:test/i18n.test.ts:5-18"
  - "nuxtrepo@792a350:CHANGELOG.md:98-105"
  - "issue:m3ui-vue/m3ui-vue#1"
  - "pkg:src/locales/ar.ts:4-6"
  - "pkg:src/locales/de.ts:3-4"
  - "nuxtrepo@792a350:CHANGELOG.md:42-46"
  - "pkg:src/composables/useLocale.ts:3577"
verified:
  by: "R2"
  at: "2026-12-02"
  method: test-read
---

# Built-in text and locale: 'auto' with @nuxtjs/i18n

## Summary

Some components carry text of their own (a pagination "Next page", pickers, dialogs, search placeholders, heatmap legends). The module's `locale` option decides which language that text uses. It does not translate your own labels. The library ships presets for Spanish, French, Portuguese, German, Japanese, Chinese, Korean, Arabic and Polish (`'pl'`, since library 1.11.0 and module 0.8.0), with plural forms; English is built in (source: nuxt:dist/module.d.mts:4-16; nuxt:dist/module.mjs:6; nuxtrepo@792a350:CHANGELOG.md:42-46).

## Details

### The four forms of `locale`

| Value | Result |
|---|---|
| omitted or `'en'` | The built-in English. |
| `'es'`, `'fr'`, `'pt'`, `'de'`, `'ja'`, `'zh'`, `'ko'`, `'ar'`, `'pl'` | That preset, imported from `@m3ui-vue/m3ui-vue/locales` (`esLocale`, `frLocale`, …). An unknown code logs a warning and uses English. |
| An object of your own strings (`Partial<M3Locale>`) | Your strings override English key by key. |
| `'auto'` | Follow `@nuxtjs/i18n`'s current language, on the server and when the user switches it. |

(source: nuxt:dist/module.d.mts:18-23; nuxt:dist/module.mjs:121-123; nuxt:README.md:123)

### How `'auto'` resolves a language

The plugin computes the strings from the i18n instance on every access: it takes the current locale's language tag (`localeProperties.value.language`, else the locale code), lower-cases it, keeps the part before the first `-`, and looks it up in the presets. Anything not found gives an empty object, which means English (source: nuxt:dist/runtime/plugin.js:39-43). So `es-AR` selects the Spanish preset and `de-DE` the German one; a language without a preset shows English (source: nuxtrepo@792a350:test/i18n.test.ts:15-17; nuxt:dist/module.d.mts:5-15).

With `'auto'` all nine presets (`es`, `fr`, `pt`, `de`, `ja`, `zh`, `ko`, `ar`, `pl`) are bundled (the README still quotes about 11 kB gzipped for the seven that existed before `ar`), because the language can change at any time. If `@nuxtjs/i18n` is not installed the module warns and uses English (source: nuxt:README.md:155; nuxt:dist/module.mjs:124-128).

### How the strings are applied

The library builds the locale object in `useLocale()` by assigning its English defaults first and then the provided object, so a partial object only overrides what it lists and the rest stays English (source: pkg:src/composables/useLocale.ts:2432-2439). The configured locale is also stored for components that mount outside the app: toasts and notifications create their host with an app of their own, where the plugin's provide does not reach (source: pkg:src/composables/useLocale.ts:2419-2430).

The `lang` key of the object is a BCP-47 tag used by components that format with `Intl`, such as `MRelativeTime`, so a custom locale should set it (source: pkg:src/composables/useLocale.ts:3-5) (inferred from source: pkg:src/components/MRelativeTime.vue:22).

A locale object given in `nuxt.config.ts` is serialized with `JSON.stringify` into a generated file, so it must be plain data (source: nuxt:dist/module.mjs:136).

### A preset code

`m3ui: { locale: 'de' }` gives the complete German preset, `deLocale`, with plural forms resolved by `formatMessage` (source: nuxt:dist/module.d.mts:14; pkg:src/locales/de.ts:23-24). An object of your own still works and is the way to change single strings (untouched keys fall back to English, not to the preset, so copy the preset's values you need); if the file is imported by `nuxt.config.ts`, avoid importing from `@m3ui-vue/m3ui-vue` there so it loads before the app builds.

### Switching the language while the app runs

Only through `'auto'`: a preset code or an object is fixed at build time, and the injection key the components read is not exported. A German and English app with `@nuxtjs/i18n` switches both (source: nuxt:dist/runtime/plugin.js:39-44; pkg:src/composables/useLocale.ts:3577).

## Examples

### A preset

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt'],
  m3ui: { locale: 'de' }
})
```

### Following @nuxtjs/i18n

```ts
export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt', '@nuxtjs/i18n'],
  i18n: {
    locales: [{ code: 'en', language: 'en-US' }, { code: 'de', language: 'de-DE' }],
    defaultLocale: 'en'
  },
  m3ui: { locale: 'auto' }
})
```

(source: nuxt:README.md:144-153)

## Pitfalls

- `'auto'` and a custom object are alternatives; you cannot combine your own changed strings with automatic switching through the module option (inferred from source: nuxt:dist/runtime/plugin.js:39-44).
- A language without a preset silently shows English under `'auto'` (source: nuxt:dist/runtime/plugin.js:42).
- Placeholders such as `{count}` or `{used}` inside a string must be kept in a translation; the library replaces them (source: pkg:src/composables/useLocale.ts:82; pkg:src/composables/useLocale.ts:409; pkg:src/composables/useLocale.ts:919).
- New library versions add keys (775 in 1.11.0); an old custom object keeps working but the new strings appear in English until added (source: pkg:src/composables/useLocale.ts:2432-2439).
- `locale: 'ar'` does not make the page right-to-left. Set `dir: 'rtl'` in the module options (or `app.head.htmlAttrs.dir`) so the server renders the right direction; with `'auto'` the direction does not follow an i18n language switch, so set it from your own code when the language changes (source: pkg:src/locales/ar.ts:4-6; nuxt:dist/module.mjs:50-55).
