---
name: useLocale
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Locale }
ssr: ok
since: "0.1.0"
covers: [formatMessage]
related: [defaultLocale, createM3UI, MConfirmDialog, MRelativeTime, useToast]
keywords: [locale, i18n, translation, internationalization, strings, labels, language, presets, built-in text, ui text, plural, pluralization, formatmessage, icu message]
sources:
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/plugin.ts"
  - "pkg:src/locales/index.ts"
  - "pkg:src/locales/es.ts"
  - "pkg:src/locales/de.ts"
  - "pkg:src/components/MPagination.vue"
  - "pkg:src/__tests__/useLocale.test.ts"
  - "pkg:src/__tests__/localePresets.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "nuxt:dist/runtime/plugin.js"
  - "nuxt:dist/module.d.mts"
  - "nuxt:dist/module.mjs"
  - "lib@cdd6293:CHANGELOG.md"
  - "docs@e5c48b9:src/pages/composables/useLocale.vue"
  - "docs@e5c48b9:src/pages/I18nPage.vue"
  - "https://m3ui.dev/composables/uselocale.md"
  - "https://m3ui.dev/getting-started/i18n.md"
  - "pkg:src/components/MBodyMap.vue"
  - "pkg:src/components/MDashboardGrid.vue"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-27", method: "test-read" }
---

## Summary

Returns the library's built-in strings (`cancel`, `confirm`, `noResults`, ...) in the app's language as a reactive `M3Locale` object: the English `defaultLocale` with the locale given to `createM3UI({ locale })` merged over it (source: pkg:src/composables/useLocale.ts:3658-3667).

## Usage

- Use it in your own components so a button you write says the same as the one inside `MConfirmDialog` (source: docs@e5c48b9:src/pages/composables/useLocale.vue:33-38).
- The language itself is set once with `createM3UI({ locale })` (Vue) or the `m3ui.locale` module option (Nuxt); `useLocale()` only reads it (source: pkg:src/plugin.ts:291-294; nuxt:dist/module.d.mts:17-22).
- The object has a `lang` BCP-47 tag you can pass to `Intl.*` formatters; components such as `MRelativeTime` and the date pickers already do the same (source: pkg:src/composables/useLocale.ts:3-6; lib@cdd6293:CHANGELOG.md:1807).
- Presets in `@m3ui-vue/m3ui-vue/locales`: `es`, `fr`, `pt`, `de`, `ja`, `zh`, `ko`, the right-to-left `ar` (since 1.9.0) and `pl` (since 1.11.0), all with plural forms; in Nuxt a preset code such as `locale: 'de'` (source: pkg:src/locales/index.ts:1-10; nuxt:dist/module.d.mts:5-23). A partial object of your own also works: missing keys stay English (source: pkg:src/composables/useLocale.ts:3662-3664; pkg:src/__tests__/useLocale.test.ts:32-41).
- `formatMessage(template, vars, lang)` (also covered here) fills a locale string: `{name}` from `vars`, and plural blocks `{count, plural, one {# file} other {# files}}` by `Intl.PluralRules` for `lang` (`zero`, `one`, `two`, `few`, `many`, `other`, or an exact `=0`), with `#` as the number (since 1.13.1 grouped as `lang` writes numbers, "12.000" in Spanish, when it is given as a number). The components use it since 1.11.0; use it for your own strings in the same syntax (source: pkg:src/composables/useLocale.ts:3588-3655; pkg:src/components/MPagination.vue:43-45; lib@cdd6293:CHANGELOG.md:644).

## Returns

`M3Locale`: a plain reactive object with `lang` and one string per built-in label, 775 keys in 1.11.0 (see `get_setup` (topic "locale-keys") for the list). Some strings hold placeholders, for example `meterUsedOf: '{used} of {max}'`, and in the presets plural blocks (source: pkg:src/composables/useLocale.ts:83; pkg:src/composables/useLocale.ts:2024; pkg:src/locales/de.ts:23-24).

`formatMessage(template: string, vars?: Record<string, string | number>, lang = 'en'): string`: a placeholder without a matching var stays as written; an unknown plural category falls back to `other` (source: pkg:src/composables/useLocale.ts:3594-3613; pkg:src/composables/useLocale.ts:3645).

## Lifecycle and SSR

- Right-to-left: the locale only supplies strings. Mirroring comes from `dir="rtl"` on the page (or `createM3UI({ dir })` / the Nuxt `dir` option for server rendering), so `arLocale` alone does not flip a layout; pass both (source: pkg:src/plugin.ts:120-127; lib@cdd6293:CHANGELOG.md:771-775).
- Each call builds its own `reactive` copy and a `watchEffect` that re-merges `defaultLocale` with the provided locale; a locale passed as a `ref` updates the object live (source: pkg:src/composables/useLocale.ts:3659-3666; pkg:src/__tests__/useLocale.test.ts:43-57).
- Which locale it merges: the one provided to the current app (an internal injection key: it is not exported, so an app cannot provide its own), otherwise an app-wide fallback registered by `createM3UI`, otherwise nothing (English) (source: pkg:src/composables/useLocale.ts:3659; pkg:src/composables/useLocale.ts:3663). To switch languages at runtime pass a ref to `createM3UI({ locale })`; in Nuxt see recipe `app-locale`, section "Switching the language in Nuxt".
- The app-wide fallback exists for `useToast()` and `useNotification()`, whose hosts are mounted in an app of their own where the plugin's `provide` does not reach (source: pkg:src/composables/useLocale.ts:3579-3656; lib@cdd6293:CHANGELOG.md:1436).
- Works in `setup` on the server; renders English when no locale was installed (source: pkg:src/__tests__/ssr.test.ts:288-298).
- Call it in `setup`: it uses `inject`, so outside a component only the app-wide fallback can apply (inferred from source: pkg:src/composables/useLocale.ts:3659-3663).

## Behavior

- Merge is shallow: `Object.assign(locale, defaultLocale, provided)`. A provided key replaces the English value; an unprovided key keeps it (source: pkg:src/composables/useLocale.ts:3663; pkg:src/__tests__/useLocale.test.ts:32-41).
- The shipped presets are complete: every preset has every key of `defaultLocale` and no extras, which the library tests (source: pkg:src/__tests__/localePresets.test.ts:28-40).
- In Nuxt, `locale: 'auto'` follows `@nuxtjs/i18n`: the tag is cut to its language (`es-AR` to `es`), a preset is used if one exists, English otherwise, and it switches with the i18n locale (source: nuxt:dist/module.d.mts:17-22; nuxt:dist/runtime/plugin.js:39-43).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MButton, useLocale } from '@m3ui-vue/m3ui-vue'

const locale = useLocale()
</script>

<template>
  <MButton variant="text">{{ locale.cancel }}</MButton>
</template>
```

### Typical: your own dialog footer next to the library's strings

```vue
<script setup lang="ts">
import { MButton, useLocale } from '@m3ui-vue/m3ui-vue'

const locale = useLocale()
const emit = defineEmits<{ cancel: []; confirm: [] }>()
const today = new Intl.DateTimeFormat(locale.lang, { dateStyle: 'full' }).format(new Date())
</script>

<template>
  <p>{{ today }}</p>
  <div class="flex justify-end gap-2">
    <MButton variant="text" @click="emit('cancel')">{{ locale.cancel }}</MButton>
    <MButton @click="emit('confirm')">{{ locale.confirm }}</MButton>
  </div>
</template>
```

### Advanced (plain Vue): switch the language while the app runs, through a ref given to the plugin

```ts
import { createApp, h, ref } from 'vue'
import { createM3UI, type M3Locale } from '@m3ui-vue/m3ui-vue'
import { deLocale } from '@m3ui-vue/m3ui-vue/locales'

const fr: Partial<M3Locale> = {
  lang: 'fr', cancel: 'Annuler', confirm: 'Confirmer', close: 'Fermer',
  search: 'Rechercher...', noResults: 'Aucun résultat', loading: 'Chargement',
}

// A ref: every component reading the locale updates when it changes
export const currentLocale = ref<Partial<M3Locale>>(fr)

export function setGerman() {
  currentLocale.value = deLocale
}

createApp({ render: () => h('div', 'Warehouse') }).use(createM3UI({ locale: currentLocale })).mount('#app')
```

### Plural forms for your own text

```ts
import { formatMessage } from '@m3ui-vue/m3ui-vue'

const template = '{n, plural, =0 {No parcels} one {# parcel} other {# parcels}} to ship'
// an exact =0 form, then one and other
console.log(formatMessage(template, { n: 0 }, 'en'))
console.log(formatMessage(template, { n: 1 }, 'en'))
console.log(formatMessage(template, { n: 12 }, 'en'))
```

### Nuxt

```vue
<!-- nuxt -->
<!-- nuxt.config.ts: export default defineNuxtConfig({ modules: ['@m3ui-vue/nuxt'], m3ui: { locale: 'de' } }) -->
<script setup lang="ts">
const locale = useM3Locale()
</script>

<template>
  <MButton variant="text">{{ locale.cancel }}</MButton>
</template>
```

### Scenario: one locale for the whole app

The strings your own screens need beside the library's labels live in the same object, so keep one locale object and pass it to the module (see also the `app-locale` recipe).

```vue
<script setup lang="ts">
import { MButton, useLocale } from '@m3ui-vue/m3ui-vue'

const locale = useLocale()
defineProps<{ busy: boolean }>()
defineEmits<{ cancel: []; accept: [] }>()
</script>

<template>
  <div class="flex gap-2">
    <MButton variant="outlined" @click="$emit('cancel')">{{ locale.cancel }}</MButton>
    <MButton :disabled="busy" @click="$emit('accept')">{{ busy ? locale.loading : locale.confirm }}</MButton>
  </div>
</template>
```

## Pitfalls

- A partial locale is not an error: forgetting a key silently leaves the English string. The presets are complete, your own object usually is not (source: pkg:src/composables/useLocale.ts:3663; pkg:src/__tests__/localePresets.test.ts:28-33).
- Mutating the returned object does not change the app's locale; the next re-merge overwrites it. Change the ref you gave `createM3UI` (inferred from source: pkg:src/composables/useLocale.ts:3660-3665).
- The `locale` prop of date components and `MRelativeTime` overrides `lang` per instance; without it they follow the app locale (source: lib@cdd6293:CHANGELOG.md:1610).
- Placeholders such as `{used}` and `{max}` are replaced by the component using the string; keep them when translating (source: pkg:src/composables/useLocale.ts:83). A few components still fill their strings with `String.replace` (`MBodyMap`, `MDashboardGrid`), where a plural block would show as written (source: pkg:src/components/MBodyMap.vue:109-110; pkg:src/components/MDashboardGrid.vue:236).
- `formatMessage` without `lang` uses English plural rules: `formatMessage(t, vars)` picks `other` for every number but 1, which is wrong for languages with more plural forms. Pass `locale.lang` (source: pkg:src/composables/useLocale.ts:3594).
- In Nuxt the auto-import name is `useM3Locale` (prefix `M3` by default, configurable); a bare `useLocale` is not auto-imported (source: nuxt:dist/module.mjs:81-82).

## Demo

- Docs: https://m3ui.dev/composables/uselocale.md and https://m3ui.dev/getting-started/i18n.md
- Source: docs@e5c48b9:src/pages/composables/useLocale.vue; docs@e5c48b9:src/pages/I18nPage.vue
