---
name: useLocale
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Locale }
ssr: ok
since: "0.1.0"
related: [defaultLocale, createM3UI, MConfirmDialog, MRelativeTime, useToast]
keywords: [locale, i18n, translation, internationalization, strings, labels, language, polish, built-in text, ui text]
sources:
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/plugin.ts"
  - "pkg:src/locales/index.ts"
  - "pkg:src/locales/es.ts"
  - "pkg:src/__tests__/useLocale.test.ts"
  - "pkg:src/__tests__/localePresets.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "nuxt:dist/runtime/plugin.js"
  - "nuxt:dist/module.d.mts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/composables/useLocale.vue"
  - "docs@a6d865f:src/pages/I18nPage.vue"
  - "https://m3ui.dev/composables/uselocale.md"
  - "https://m3ui.dev/getting-started/i18n.md"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-27", method: "test-read" }
---

## Summary

Returns the library's built-in strings (`cancel`, `confirm`, `noResults`, ...) in the app's language as a reactive `M3Locale` object: the English `defaultLocale` with the locale given to `createM3UI({ locale })` merged over it (source: pkg:src/composables/useLocale.ts:1749-1758).

## Usage

- Use it in your own components so a button you write says the same as the one inside `MConfirmDialog` (source: docs@a6d865f:src/pages/composables/useLocale.vue:32-35).
- The language itself is set once with `createM3UI({ locale })` (Vue) or the `m3ui.locale` module option (Nuxt); `useLocale()` only reads it (source: pkg:src/plugin.ts:190-193; nuxt:dist/module.d.mts:16-21).
- The object has a `lang` BCP-47 tag you can pass to `Intl.*` formatters; components such as `MRelativeTime` and the date pickers already do the same (source: pkg:src/composables/useLocale.ts:3-6; lib@63e26b0:CHANGELOG.md:1095).
- There is no Polish preset: the presets are `es`, `fr`, `pt`, `de`, `ja`, `zh`, `ko` and the right-to-left `ar` (Arabic, since 1.9.0) (source: pkg:src/locales/index.ts:1-8; lib@63e26b0:CHANGELOG.md:60). Give `createM3UI` a partial object with `lang: 'pl'` and the strings you need; missing keys stay English (source: pkg:src/composables/useLocale.ts:1753-1755; pkg:src/__tests__/useLocale.test.ts:32-41).

## Returns

`M3Locale`: a plain reactive object with `lang` and one string per built-in label (see `get_setup` (topic "locale-keys") for the list). Some strings hold placeholders, for example `meterUsedOf: '{used} of {max}'` (source: pkg:src/composables/useLocale.ts:59; pkg:src/composables/useLocale.ts:979).

## Lifecycle and SSR

- Right-to-left: the locale only supplies strings. Mirroring comes from `dir="rtl"` on the page (or `createM3UI({ dir })` / the Nuxt `dir` option for server rendering), so `arLocale` alone does not flip a layout; pass both (source: pkg:src/plugin.ts:99-106; lib@63e26b0:CHANGELOG.md:59-63).
- Each call builds its own `reactive` copy and a `watchEffect` that re-merges `defaultLocale` with the provided locale; a locale passed as a `ref` updates the object live (source: pkg:src/composables/useLocale.ts:1750-1757; pkg:src/__tests__/useLocale.test.ts:43-57).
- Which locale it merges: the one provided to the current app (an internal injection key: it is not exported, so an app cannot provide its own), otherwise an app-wide fallback registered by `createM3UI`, otherwise nothing (English) (source: pkg:src/composables/useLocale.ts:1750; pkg:src/composables/useLocale.ts:1754). To switch languages at runtime pass a ref to `createM3UI({ locale })`; in Nuxt see recipe `polish-locale`, section "Switching the language in Nuxt".
- The app-wide fallback exists for `useToast()` and `useNotification()`, whose hosts are mounted in an app of their own where the plugin's `provide` does not reach (source: pkg:src/composables/useLocale.ts:1736-1747; lib@63e26b0:CHANGELOG.md:724).
- Works in `setup` on the server; renders English when no locale was installed (source: pkg:src/__tests__/ssr.test.ts:184-194).
- Call it in `setup`: it uses `inject`, so outside a component only the app-wide fallback can apply (inferred from source: pkg:src/composables/useLocale.ts:1750-1754).

## Behavior

- Merge is shallow: `Object.assign(locale, defaultLocale, provided)`. A provided key replaces the English value; an unprovided key keeps it (source: pkg:src/composables/useLocale.ts:1754; pkg:src/__tests__/useLocale.test.ts:32-41).
- The shipped presets are complete: every preset has every key of `defaultLocale` and no extras, which the library tests (source: pkg:src/__tests__/localePresets.test.ts:26-38).
- In Nuxt, `locale: 'auto'` follows `@nuxtjs/i18n`: the tag is cut to its language (`es-AR` to `es`), a preset is used if one exists, English otherwise, and it switches with the i18n locale (source: nuxt:dist/module.d.mts:16-21; nuxt:dist/runtime/plugin.js:35-39).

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

const pl: Partial<M3Locale> = {
  lang: 'pl', cancel: 'Anuluj', confirm: 'Potwierdź', close: 'Zamknij',
  search: 'Szukaj...', noResults: 'Brak wyników', loading: 'Ładowanie',
}

// A ref: every component reading the locale updates when it changes
export const currentLocale = ref<Partial<M3Locale>>(pl)

export function setGerman() {
  currentLocale.value = deLocale
}

createApp({ render: () => h('div', 'Magazyn') }).use(createM3UI({ locale: currentLocale })).mount('#app')
```

### Nuxt

```vue
<!-- nuxt -->
<!-- nuxt.config.ts: export default defineNuxtConfig({ modules: ['@m3ui-vue/nuxt'], m3ui: { locale: { lang: 'pl', cancel: 'Anuluj', confirm: 'Potwierdź', close: 'Zamknij', search: 'Szukaj...', noResults: 'Brak wyników' } } }) -->
<script setup lang="ts">
const locale = useM3Locale()
</script>

<template>
  <MButton variant="text">{{ locale.cancel }}</MButton>
</template>
```

### Scenario: a Polish locale for the whole app

The strings your own screens need beside the library's labels live in the same object, so keep one `pl` object and pass it to the module (see also the `polish-locale` recipe).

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

- A partial locale is not an error: forgetting a key silently leaves the English string. The presets are complete, your own object usually is not (source: pkg:src/composables/useLocale.ts:1754; pkg:src/__tests__/localePresets.test.ts:26-31).
- Mutating the returned object does not change the app's locale; the next re-merge overwrites it. Change the ref you gave `createM3UI` (inferred from source: pkg:src/composables/useLocale.ts:1751-1756).
- The `locale` prop of date components and `MRelativeTime` overrides `lang` per instance; without it they follow the app locale (source: lib@63e26b0:CHANGELOG.md:898).
- Placeholders such as `{used}` and `{max}` are replaced by the component using the string; keep them when translating (source: pkg:src/composables/useLocale.ts:59).
- In Nuxt the auto-import name is `useM3Locale` (prefix `M3` by default, configurable); a bare `useLocale` is not auto-imported (source: nuxt:dist/module.mjs:66-67).

## Demo

- Docs: https://m3ui.dev/composables/uselocale.md and https://m3ui.dev/getting-started/i18n.md
- Source: docs@a6d865f:src/pages/composables/useLocale.vue; docs@a6d865f:src/pages/I18nPage.vue
