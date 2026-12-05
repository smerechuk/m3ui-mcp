---
id: app-locale
title: "App locale for M3UI (locale presets) and plural forms"
devices: [phone, tablet, desktop]
components: [MDataTable, MPagination, MBottomSheet, MDatePicker, MSnackbar, MConfirmDialog]
composables: [useLocale, defaultLocale, formatMessage]
guidelines: [i18n, accessibility]
keywords: [locale, i18n, translation, m3locale, preset, delocale, german, plural, plural forms, formatmessage, language, lang, aria labels]
sources:
  - "pkg:src/composables/_countLabel.ts:1-10"
  - "lib@ed784d6:CHANGELOG.md"
  - "nuxtrepo@3a11195:CHANGELOG.md:21-28"
  - "https://m3.material.io/foundations/layout/bidirectionality-rtl"
  - "https://m3ui.dev/getting-started/i18n.md"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/locales/index.ts"
  - "pkg:src/locales/de.ts"
  - "pkg:src/components/MDataTable.vue"
  - "pkg:src/components/MPagination.vue"
  - "pkg:src/plugin.ts"
  - "pkg:src/index.ts"
  - "nuxt:dist/module.d.mts"
  - "nuxt:dist/module.mjs"
  - "nuxt:dist/runtime/plugin.js"
  - "pkg:src/components/MBodyMap.vue"
  - "pkg:src/components/MDashboardGrid.vue"
verified:
  by: "update-1.13.0"
  at: "2026-12-05"
  method: source-read
---

## When

Configure it once at app startup: all built-in texts of M3UI (button labels of pickers, table footers, aria labels, announcements for drag and drop) are English until you pass a locale. The library ships complete presets with plural forms in `@m3ui-vue/m3ui-vue/locales`, and the Nuxt module accepts their codes, for example `locale: 'de'` (source: pkg:src/locales/index.ts:1-10; pkg:src/locales/de.ts:3-4; nuxtrepo@3a11195:CHANGELOG.md:21-28).

You do not write the object yourself. Write only the keys you want to word differently, on top of the preset. The examples below use the German preset, `deLocale`; the other presets work the same way.

## Components

- The presets come from the `@m3ui-vue/m3ui-vue/locales` entry; each is a full `M3Locale` with its `lang`, for example `deLocale` with `lang: 'de'` (source: pkg:src/locales/index.ts:1-10; pkg:src/locales/de.ts:3-4).
- `createM3UI({ locale })` takes a `Partial<M3Locale>`, a plain object or a ref; in Nuxt `m3ui: { locale: 'de' }` (or `'auto'` with `@nuxtjs/i18n`, which maps `de-DE` to the German preset) (source: pkg:src/plugin.ts:59; nuxt:dist/module.d.mts:4-23; nuxt:dist/runtime/plugin.js:35-40).
- `useLocale()` (Nuxt: `useM3Locale()`) returns the merged texts; read it in your own components that must say the same word as a library component (source: pkg:src/composables/useLocale.ts:1927-1936).
- `formatMessage(template, vars, lang)` fills `{name}` placeholders and ICU-style plural blocks `{n, plural, one {…} few {…} many {…} other {…}}` with `Intl.PluralRules`; it is exported, so your own texts can use the same syntax (source: pkg:src/composables/useLocale.ts:1863-1888; pkg:src/index.ts:33).
- `useToast`, `useConfirm` and `useNotification` mount in an app of their own; the plugin hands them the same locale (source: pkg:src/composables/useLocale.ts:1853-1861).

## M3 guideline

Material expects text in the user's language and layouts that tolerate its length; translated labels are often longer than English ones. The M3 guidance on bidirectionality and localization is about layout and direction rather than wording, so the rule that applies here is practical: every string a component shows or announces must be in the user's language, including the ones read by a screen reader (source: https://m3ui.dev/getting-started/i18n.md; https://m3.material.io/foundations/layout/bidirectionality-rtl).

## Code

### Nuxt: the preset

```ts
// nuxt.config.ts (fragment)
export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt'],
  m3ui: { locale: 'de' },
  app: { head: { htmlAttrs: { lang: 'de' } } }
})
```

### Plain Vue: the preset with a few words of your own

```ts
// main.ts
import { createApp } from 'vue'
import { createM3UI, type M3Locale } from '@m3ui-vue/m3ui-vue'
import { deLocale } from '@m3ui-vue/m3ui-vue/locales'
import App from './App.vue'

// Keys you omit come from deLocale; a key missing there would fall back to English.
const locale: M3Locale = {
  ...deLocale,
  // a count key is a template with {count}; a bare word would read "1 Einträge"
  recordCount: '{count, plural, one {# Eintrag} other {# Einträge}}',
  noResults: 'Nichts gefunden'
}

createApp(App).use(createM3UI({ locale })).mount('#app')
```

### Your own counts with the library's plural rules (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
import { formatMessage } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ count: number }>()
const emit = defineEmits<{ clear: [], confirm: [] }>()
const locale = useM3Locale()

// One template; Intl.PluralRules picks the form for the app language.
const ORDERS = '{n, plural, one {# Bestellung} other {# Bestellungen}}'
const label = computed(() => formatMessage(ORDERS, { n: props.count }, locale.lang))
</script>

<template>
  <div class="flex items-center gap-2">
    <span class="text-body-medium text-on-surface-variant">{{ label }}</span>
    <MButton variant="text" @click="emit('clear')">{{ locale.clear }}</MButton>
    <MButton @click="emit('confirm')">{{ locale.confirm }}</MButton>
  </div>
</template>
```

### A test that keeps your overrides honest (vitest)

```ts
// tests/app/m3-locale.test.ts
// pseudo: src/m3Locale.ts is your own module exporting `overrides` (the keys you change in deLocale)
import { defaultLocale } from '@m3ui-vue/m3ui-vue'
import { deLocale } from '@m3ui-vue/m3ui-vue/locales'
import { describe, expect, it } from 'vitest'
import { overrides } from '../../src/m3Locale'

const placeholders = (text: string) => (text.match(/\{(\w+)[},]/g) ?? []).map((p) => p.slice(1, -1)).sort()

describe('M3UI text overrides', () => {
  const entries = Object.entries(overrides) as [keyof typeof defaultLocale, string][]

  it('uses only keys that exist in the library', () => {
    for (const [key] of entries) expect(Object.keys(defaultLocale)).toContain(key)
  })

  it('keeps the placeholders of the preset', () => {
    for (const [key, value] of entries) expect(placeholders(value), key).toEqual(placeholders(String(deLocale[key])))
  })
})
```

### Switching the language while the app runs (plain Vue)

`createM3UI` accepts a ref: the components read it through `toValue` in a `watchEffect`, so changing the ref re-renders every library text, toasts included (source: pkg:src/plugin.ts:206-208; pkg:src/composables/useLocale.ts:1927-1936).

```ts
// locales/active.ts
import { ref } from 'vue'
import type { M3Locale } from '@m3ui-vue/m3ui-vue'
import { deLocale } from '@m3ui-vue/m3ui-vue/locales'

/** Pass it as `locale` to the M3UI plugin in main.ts. */
export const m3Locale = ref<Partial<M3Locale>>(deLocale)

/** English needs only `lang`: missing keys fall back to the English defaults. */
export function setLanguage(lang: 'de' | 'en') {
  m3Locale.value = lang === 'de' ? deLocale : { lang: 'en' }
  document.documentElement.lang = lang
}
```

### Switching the language in Nuxt

A fixed `m3ui.locale` (a preset code or an object) is serialized at build time, so it cannot change while the app runs. To switch, install `@nuxtjs/i18n` and set `m3ui.locale: 'auto'`: the module follows the i18n language on the server and in the browser, and `de` / `de-DE` select `deLocale` (source: nuxt:dist/runtime/plugin.js:35-40; nuxt:dist/module.mjs:6). Everything else is explained in the `nuxt/i18n-auto` card.

## Phone

Check the translated labels at 360 px: translated words are often longer, so a navigation bar label, a chip or a tab can be cut off. The aria texts do not take room but matter on a phone with TalkBack: a screen that looks translated and is read in English is a common miss, and the presets cover those keys too. Keep texts that appear in live feedback or status announcements short.

## Wide window

The table footer and the pagination are the most visible library texts. `MPagination` fills its texts with `formatMessage`, so the preset's "1–10 von 240" and "Seite 1 von 24" are right (source: pkg:src/components/MPagination.vue). Since 1.11.1 the `MDataTable` counter does the same ("240 Datensätze") (source: pkg:src/components/MDataTable.vue:636).

## Pitfalls

- Overrides of `selectedCount`, `recordCount`, `jsonElements` and `jsonFields` (and the `selected-text` / `records-text` props) must be templates with `{count}`, for example `recordCount: '{count, plural, one {# Bestellung} other {# Bestellungen}}'`. A bare word is shown after the number for every count ("1 Bestellungen"); since 1.11.1 nothing is appended to it (source: pkg:src/composables/_countLabel.ts:8-10; pkg:src/locales/de.ts:22-23).
- `formatMessage` without its third argument uses English plural rules, which is wrong for languages with more plural forms. Pass `locale.lang` (source: pkg:src/composables/useLocale.ts:1869).
- A few components (`MBodyMap`, `MDashboardGrid`) still fill placeholders with `String.replace`, which replaces only the first occurrence and ignores plural blocks; do not repeat a placeholder in an override of their keys (source: pkg:src/components/MBodyMap.vue:109-110; pkg:src/components/MDashboardGrid.vue:260).
- An override object without `...deLocale` replaces the preset: every key you did not list falls back to English, not to the preset (source: pkg:src/composables/useLocale.ts:1927-1936).
- A new library version may add keys; the preset comes with it, but your own full copy (an old hand-written locale file) does not. Delete such a copy and keep only the overrides.
- In Nuxt the locale passes through module options, so an object there must be plain strings; a function or a ref will not survive the build (source: nuxt:dist/module.mjs).
- Set `lang="de"` on `<html>` yourself (as in the Nuxt config above): the locale's `lang` key formats dates and plurals but does not touch the document.
