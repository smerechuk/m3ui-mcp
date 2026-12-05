---
id: i18n-auto
title: "Built-in text and locale: 'auto' with @nuxtjs/i18n"
summary: "How the module chooses the text built into components (pagination, pickers, dialogs): English by default, a preset code (Polish 'pl' since 0.8.0), your own strings, or 'auto' to follow @nuxtjs/i18n."
keywords: [locale, i18n, nuxtjs i18n, auto, preset, translation, polish, pl, pllocale, m3locale, language]
options: [locale]
sources:
  - "nuxt:dist/module.d.mts:4-23"
  - "nuxt:dist/module.mjs:6"
  - "nuxt:dist/module.mjs:90-111"
  - "nuxt:dist/runtime/plugin.js:35-40"
  - "nuxt:README.md:119-136"
  - "pkg:src/composables/useLocale.ts:1318-1340"
  - "pkg:src/composables/useLocale.ts:3-5"
  - "pkg:src/composables/useLocale.ts:62"
  - "pkg:src/composables/useLocale.ts:271"
  - "pkg:src/composables/useLocale.ts:707"
  - "pkg:src/components/MRelativeTime.vue:21"
  - "nuxtrepo@3a11195:test/i18n.test.ts:5-18"
  - "nuxtrepo@3a11195:CHANGELOG.md:77-84"
  - "issue:m3ui-vue/m3ui-vue#1"
  - "pkg:src/locales/ar.ts:4-6"
  - "pkg:src/locales/pl.ts:1-6"
  - "nuxtrepo@3a11195:CHANGELOG.md:21-25"
  - "pkg:src/composables/useLocale.ts:1852"
verified:
  by: "R2"
  at: "2026-12-02"
  method: test-read
---

# Built-in text and locale: 'auto' with @nuxtjs/i18n

## Summary

Some components carry text of their own (a pagination "Next page", pickers, dialogs, search placeholders, heatmap legends). The module's `locale` option decides which language that text uses. It does not translate your own labels. The library ships presets for Spanish, French, Portuguese, German, Japanese, Chinese, Korean, Arabic and, since library 1.11.0 and module 0.8.0, Polish (`'pl'`, with plural forms); English is built in (source: nuxt:dist/module.d.mts:4-16; nuxt:dist/module.mjs:6; nuxtrepo@3a11195:CHANGELOG.md:21-25).

## Details

### The four forms of `locale`

| Value | Result |
|---|---|
| omitted or `'en'` | The built-in English. |
| `'es'`, `'fr'`, `'pt'`, `'de'`, `'ja'`, `'zh'`, `'ko'`, `'ar'`, `'pl'` | That preset, imported from `@m3ui-vue/m3ui-vue/locales` (`esLocale`, `frLocale`, …). An unknown code logs a warning and uses English. |
| An object of your own strings (`Partial<M3Locale>`) | Your strings override English key by key. |
| `'auto'` | Follow `@nuxtjs/i18n`'s current language, on the server and when the user switches it. |

(source: nuxt:dist/module.d.mts:18-23; nuxt:dist/module.mjs:90-92; nuxt:README.md:105)

### How `'auto'` resolves a language

The plugin computes the strings from the i18n instance on every access: it takes the current locale's language tag (`localeProperties.value.language`, else the locale code), lower-cases it, keeps the part before the first `-`, and looks it up in the presets. Anything not found gives an empty object, which means English (source: nuxt:dist/runtime/plugin.js:35-39). So `es-AR` selects the Spanish preset and `pl-PL` the Polish one (since 0.8.0); a language without a preset shows English (source: nuxtrepo@3a11195:test/i18n.test.ts:15-17; nuxt:dist/module.d.mts:5-15).

With `'auto'` all nine presets (`es`, `fr`, `pt`, `de`, `ja`, `zh`, `ko`, `ar`, `pl`) are bundled (the README still quotes about 11 kB gzipped for the seven that existed before `ar`), because the language can change at any time. If `@nuxtjs/i18n` is not installed the module warns and uses English (source: nuxt:README.md:136; nuxt:dist/module.mjs:93-97).

### How the strings are applied

The library builds the locale object in `useLocale()` by assigning its English defaults first and then the provided object, so a partial object only overrides what it lists and the rest stays English (source: pkg:src/composables/useLocale.ts:1333-1340). The configured locale is also stored for components that mount outside the app: toasts and notifications create their host with an app of their own, where the plugin's provide does not reach (source: pkg:src/composables/useLocale.ts:1320-1331).

The `lang` key of the object is a BCP-47 tag used by components that format with `Intl`, such as `MRelativeTime`, so a custom locale should set it (source: pkg:src/composables/useLocale.ts:3-5) (inferred from source: pkg:src/components/MRelativeTime.vue:21).

A locale object given in `nuxt.config.ts` is serialized with `JSON.stringify` into a generated file, so it must be plain data (source: nuxt:dist/module.mjs:103).

### Polish

`m3ui: { locale: 'pl' }` gives the complete Polish preset, `plLocale`, with plural forms resolved by `formatMessage` (source: nuxt:dist/module.d.mts:14; pkg:src/locales/pl.ts:1-6). An object of your own still works and is the way to change single strings (untouched keys fall back to English, not to Polish, so copy the preset's values you need); if the file is imported by `nuxt.config.ts`, avoid importing from `@m3ui-vue/m3ui-vue` there so it loads before the app builds.

### Switching the language while the app runs

Only through `'auto'`: a preset code or an object is fixed at build time, and the injection key the components read is not exported. Since 0.8.0 `'auto'` covers Polish too, so a Polish and English app with `@nuxtjs/i18n` switches both (source: nuxt:dist/runtime/plugin.js:35-40; pkg:src/composables/useLocale.ts:1852).

## Examples

### The Polish preset

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt'],
  m3ui: { locale: 'pl' }
})
```

### Following @nuxtjs/i18n

```ts
export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt', '@nuxtjs/i18n'],
  i18n: {
    locales: [{ code: 'en', language: 'en-US' }, { code: 'pl', language: 'pl-PL' }],
    defaultLocale: 'en'
  },
  m3ui: { locale: 'auto' }
})
```

(source: nuxt:README.md:125-134)

## Pitfalls

- `'auto'` and a custom object are alternatives; you cannot combine your own changed strings with automatic switching through the module option (inferred from source: nuxt:dist/runtime/plugin.js:35-40).
- A language without a preset silently shows English under `'auto'` (source: nuxt:dist/runtime/plugin.js:38).
- Placeholders such as `{count}` or `{used}` inside a string must be kept in a translation; the library replaces them (source: pkg:src/composables/useLocale.ts:62; pkg:src/composables/useLocale.ts:271; pkg:src/composables/useLocale.ts:707).
- New library versions add keys (775 in 1.11.0); an old custom object keeps working but the new strings appear in English until added (source: pkg:src/composables/useLocale.ts:1333-1340).
- `locale: 'ar'` does not make the page right-to-left. Set `dir: 'rtl'` in the module options (or `app.head.htmlAttrs.dir`) so the server renders the right direction; with `'auto'` the direction does not follow an i18n language switch, so set it from your own code when the language changes (source: pkg:src/locales/ar.ts:4-6; nuxt:dist/module.mjs:38-43).
