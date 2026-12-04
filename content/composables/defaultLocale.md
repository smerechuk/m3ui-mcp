---
name: defaultLocale
kind: constant
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "0.2.0"
related: [useLocale, createM3UI]
keywords: [default locale, english strings, base locale, locale template, translation base, missing keys, domyślna lokalizacja, angielskie teksty, baza tłumaczenia, brakujące klucze, własne tłumaczenie, polski preset]
sources:
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/locales/es.ts"
  - "pkg:src/locales/index.ts"
  - "pkg:src/__tests__/useLocale.test.ts"
  - "pkg:src/__tests__/localePresets.test.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/composables/useLocale.vue"
  - "https://m3ui.dev/composables/uselocale.md"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-27", method: "test-read" }
---

## Summary

The complete English `M3Locale` object the library falls back to: every built-in string with `lang: 'en'`. It is the base that `useLocale()` merges any provided locale over, and the reference for writing a locale of your own (source: pkg:src/composables/useLocale.ts:938-939; pkg:src/composables/useLocale.ts:1754).

## Usage

- Use it to build a full translation: spread it and override what you translate, or loop over its keys to list what is still English (source: docs@a6d865f:src/pages/composables/useLocale.vue:21-24).
- For normal use you do not need it: pass a `Partial<M3Locale>` to `createM3UI({ locale })` and read strings with `useLocale()` (see those cards).
- The packaged presets (`esLocale`, `frLocale`, `ptLocale`, `deLocale`, `jaLocale`, `zhLocale`, `koLocale` from `@m3ui-vue/m3ui-vue/locales`) have exactly the keys of this object and are the model for a complete locale. There is no Polish preset (source: pkg:src/__tests__/localePresets.test.ts:24-38; pkg:src/locales/index.ts:1-7).

## Returns

A constant of type `M3Locale`; every value is a non-empty string, including `lang: 'en'` (source: pkg:src/__tests__/useLocale.test.ts:59-65; pkg:src/composables/useLocale.ts:939).

## Behavior

- Plain object, not reactive: changing its fields would change the fallback for every consumer in the page, since `useLocale()` copies from it on each re-merge. Treat it as read-only (inferred from source: pkg:src/composables/useLocale.ts:1751-1756).
- Some values contain placeholders, for example `meterUsedOf: '{used} of {max}'`; a translation must keep them (source: pkg:src/composables/useLocale.ts:979).
- A preset must contain no key outside this object, so it is the complete list of translatable strings (source: pkg:src/__tests__/localePresets.test.ts:33-38).

## Examples

### Minimal

```ts
import { defaultLocale } from '@m3ui-vue/m3ui-vue'

console.log(defaultLocale.lang, defaultLocale.cancel) // en Cancel
```

### Typical: a complete Polish locale for `createM3UI`

```ts
import { createM3UI, defaultLocale, type M3Locale } from '@m3ui-vue/m3ui-vue'

// Spreading the defaults keeps every key defined, so a missed translation falls back to English
export const plLocale: M3Locale = {
  ...defaultLocale,
  lang: 'pl',
  search: 'Szukaj...',
  noResults: 'Brak wyników',
  close: 'Zamknij',
  menu: 'Menu',
  cancel: 'Anuluj',
  confirm: 'Potwierdź',
  loading: 'Ładowanie',
  previous: 'Poprzedni',
  next: 'Następny',
  today: 'Dzisiaj',
}

export const m3ui = createM3UI({ locale: plLocale })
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

The library's own tests make a similar comparison for its presets: they count differing values (source: pkg:src/__tests__/localePresets.test.ts:40-46).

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

`defaultLocale` is a constant, so it is not auto-imported in Nuxt; import it from the package (source: nuxt:dist/module.mjs:66-67).

## Pitfalls

- Mutating it (`defaultLocale.cancel = 'Anuluj'`) changes the English fallback for every `useLocale()` call; pass a locale to `createM3UI` instead (inferred from source: pkg:src/composables/useLocale.ts:1750-1756).
- A locale object built only from your keys is a `Partial<M3Locale>`; assigning it to `M3Locale` without spreading the defaults is a type error, which is the compiler asking for the missing keys (inferred from source: pkg:src/composables/useLocale.ts:3-5).
- The `lang` field is a BCP-47 tag used for `Intl` formatting by locale-aware components; forgetting to change it from `'en'` in a Polish locale leaves dates formatted in English (source: pkg:src/composables/useLocale.ts:3-5; lib@63e26b0:CHANGELOG.md:1095).

## Demo

- Docs: https://m3ui.dev/composables/uselocale.md
- Source: docs@a6d865f:src/pages/composables/useLocale.vue
