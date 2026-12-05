---
name: defaultLocale
kind: constant
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "0.2.0"
related: [useLocale, createM3UI]
keywords: [default locale, english strings, base locale, locale template, translation base, missing keys, locale presets]
sources:
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/locales/es.ts"
  - "pkg:src/locales/index.ts"
  - "pkg:src/__tests__/useLocale.test.ts"
  - "pkg:src/__tests__/localePresets.test.ts"
  - "nuxt:dist/module.mjs"
  - "lib@ed784d6:CHANGELOG.md"
  - "docs@a6729cf:src/pages/composables/useLocale.vue"
  - "https://m3ui.dev/composables/uselocale.md"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "source-read" }
---

## Summary

The complete English `M3Locale` object the library falls back to: every built-in string with `lang: 'en'`. It is the base that `useLocale()` merges any provided locale over, and the reference for writing a locale of your own (source: pkg:src/composables/useLocale.ts:1005-1006; pkg:src/composables/useLocale.ts:1932).

## Usage

- Use it to build a full translation: spread it and override what you translate, or loop over its keys to list what is still English (source: docs@a6729cf:src/pages/composables/useLocale.vue:21-24).
- For normal use you do not need it: pass a `Partial<M3Locale>` to `createM3UI({ locale })` and read strings with `useLocale()` (see those cards).
- The packaged presets (`esLocale`, `frLocale`, `ptLocale`, `deLocale`, `jaLocale`, `zhLocale`, `koLocale`, `arLocale` and, since 1.11.0, `plLocale` from `@m3ui-vue/m3ui-vue/locales`) have exactly the keys of this object. For Polish use `plLocale` and override single keys on top of it instead of translating from this object (source: pkg:src/__tests__/localePresets.test.ts:26-40; pkg:src/locales/index.ts:1-10).

## Returns

A constant of type `M3Locale`; every value is a non-empty string, including `lang: 'en'` (source: pkg:src/__tests__/useLocale.test.ts:59-65; pkg:src/composables/useLocale.ts:1006).

## Behavior

- Plain object, not reactive: changing its fields would change the fallback for every consumer in the page, since `useLocale()` copies from it on each re-merge. Treat it as read-only (inferred from source: pkg:src/composables/useLocale.ts:1929-1934).
- Some values contain placeholders, for example `meterUsedOf: '{used} of {max}'`; a translation must keep them (source: pkg:src/composables/useLocale.ts:1048).
- A preset must contain no key outside this object, so it is the complete list of translatable strings (source: pkg:src/__tests__/localePresets.test.ts:35-40).

## Examples

### Minimal

```ts
import { defaultLocale } from '@m3ui-vue/m3ui-vue'

console.log(defaultLocale.lang, defaultLocale.cancel) // en Cancel
```

### Typical: a locale for a language without a preset

```ts
import { createM3UI, defaultLocale, type M3Locale } from '@m3ui-vue/m3ui-vue'

// Czech has no preset. Spreading the defaults keeps every key defined, so a missed translation falls back to English
export const csLocale: M3Locale = {
  ...defaultLocale,
  lang: 'cs',
  search: 'Hledat...',
  noResults: 'Žádné výsledky',
  close: 'Zavřít',
  cancel: 'Zrušit',
  confirm: 'Potvrdit',
  previous: 'Předchozí',
  next: 'Další',
  today: 'Dnes',
}

export const m3ui = createM3UI({ locale: csLocale })
```

### Advanced: list the keys still in English

```ts
import { defaultLocale, type M3Locale } from '@m3ui-vue/m3ui-vue'

export function untranslated(locale: Partial<M3Locale>): string[] {
  return (Object.keys(defaultLocale) as (keyof M3Locale)[])
    .filter((key) => locale[key] === undefined || locale[key] === defaultLocale[key])
}

// Keys whose value is identical to English may be deliberate (for example `menu`): review them by hand
```

The library's own tests make a similar comparison for its presets: they count differing values (source: pkg:src/__tests__/localePresets.test.ts:42-48).

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { defaultLocale } from '@m3ui-vue/m3ui-vue'

const total = Object.keys(defaultLocale).length
</script>

<template>
  <p>Kluczy w lokalizacji: {{ total }}</p>
</template>
```

`defaultLocale` is a constant, so it is not auto-imported in Nuxt; import it from the package (source: nuxt:dist/module.mjs:68-69).

## Pitfalls

- Mutating it (`defaultLocale.cancel = 'Anuluj'`) changes the English fallback for every `useLocale()` call; pass a locale to `createM3UI` instead (inferred from source: pkg:src/composables/useLocale.ts:1928-1934).
- A locale object built only from your keys is a `Partial<M3Locale>`; assigning it to `M3Locale` without spreading the defaults is a type error, which is the compiler asking for the missing keys (inferred from source: pkg:src/composables/useLocale.ts:3-5).
- The `lang` field is a BCP-47 tag used for `Intl` formatting by locale-aware components; forgetting to change it from `'en'` in a locale of your own leaves dates formatted in English (source: pkg:src/composables/useLocale.ts:3-5; lib@ed784d6:CHANGELOG.md:1164).

## Demo

- Docs: https://m3ui.dev/composables/uselocale.md
- Source: docs@a6729cf:src/pages/composables/useLocale.vue
