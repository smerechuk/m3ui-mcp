---
name: MPagination
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MPagination }
related: [MDataTable, MTable, MInfiniteScroll, MIconButton, MSearchField]
keywords: [pagination, pager, page, previous next, range label, paging, table footer]
sources:
  - "pkg:src/components/MPagination.vue"
  - "pkg:src/__tests__/MPagination.test.ts"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/plugin.ts"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/navigation/MPagination.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A compact pager: a range label ("11–20 of 25"), a page label ("Page 2 of 3") and previous/next icon buttons. It does not slice your data: you pass `page`, `perPage` and `total` and apply the page yourself (source: pkg:src/components/MPagination.vue:35-53).

## Usage

### When to use

- The footer of a list or table loaded page by page, on the admin side.
- With `MDataTable` or `MTable` when you page by hand (check whether the table already has its own paging before adding this).

### When not to use

- Jumping to an arbitrary page number: there is no page-number list or "go to page" field, only previous and next.
- Endless lists on a phone: `MInfiniteScroll`.
- Material Design 3 defines no pagination component; the look is the library's own (inferred from source).

## Anatomy and variants

- Left: the range label; right: the page label and two `MIconButton`s (`chevron_left`, `chevron_right`). The row wraps (`flex-wrap`) and puts the two groups at the ends (source: pkg:src/components/MPagination.vue:36-52).
- Empty list (`total === 0`): the range label shows the locale's "No results" text (`noResults`), the page label reads "Page 1 of 1" (source: pkg:src/components/MPagination.vue:24-32; pkg:src/__tests__/MPagination.test.ts:16-19).
- No variants or sizes.

## Behavior

- Pages are 1-based. The total page count is `max(1, ceil(total / perPage))` (source: pkg:src/components/MPagination.vue:24).
- The previous button is disabled at `page <= 1`, the next at `page >= totalPages`; each click emits `update:page` with `page - 1` or `page + 1` (source: pkg:src/components/MPagination.vue:40-51; pkg:src/__tests__/MPagination.test.ts:31-35).
- `page` is a `v-model:page` pair: the component never changes `page` itself, so without a listener the buttons do nothing visible (source: pkg:src/components/MPagination.vue:3-8; pkg:src/components/MPagination.vue:21).
- The range label is `{from}–{to} of {total}` with `to` clamped to `total` (source: pkg:src/components/MPagination.vue:26-31).
- Nothing clamps an out-of-range `page`: with `page` greater than the last page the next button is disabled and the range label shows a "from" beyond `total` (inferred from source: pkg:src/components/MPagination.vue:26-31; pkg:src/components/MPagination.vue:46-51).

## Styling

- Text is `body-medium` in `text-on-surface-variant`; the arrows are `MIconButton` and follow its styling (source: pkg:src/components/MPagination.vue:36-45).
- Layout through `class` on the root `<div>` (single root, attributes fall through) (inferred from source: pkg:src/components/MPagination.vue:36).

## Accessibility

- Both buttons have `aria-label`s from the locale (`previousPage`, `nextPage`) and are disabled at the ends (source: pkg:src/components/MPagination.vue:40-50; pkg:src/__tests__/MPagination.test.ts:8-14).
- The range and page labels are plain `<span>`s with no live region, so a screen reader is not told when the page changes (inferred from source: pkg:src/components/MPagination.vue:37-39).

## SSR / Nuxt

- Auto-imported as `<MPagination>`. Strings come from `useLocale()`, which reads the app locale provided by `createM3UI({ locale })` or the Nuxt module's `locale` option (source: pkg:src/composables/useLocale.ts:1745-1758; pkg:src/plugin.ts:190-192).
- Without any locale the text is English: "1–10 of 25", "Page 1 of 3", "Previous page", "Next page". Before 0.8.8 the texts were hardcoded Spanish (source: pkg:src/composables/useLocale.ts:942; pkg:src/composables/useLocale.ts:1121-1124; lib@63e26b0:CHANGELOG.md:762).
- The library has no Polish preset. A Polish app supplies the four keys itself, plus `noResults` (Examples, "Scenario: Polish texts for the admin table footer", and the `polish-locale` recipe).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPagination } from '@m3ui-vue/m3ui-vue'

const page = ref(1)
</script>

<template>
  <MPagination v-model:page="page" :per-page="10" :total="25" />
</template>
```

### Typical: slicing a list

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MPagination, MList, MListItem } from '@m3ui-vue/m3ui-vue'

const rows = Array.from({ length: 47 }, (_, i) => `Pozycja ${i + 1}`)
const page = ref(1)
const perPage = 10

const visible = computed(() => rows.slice((page.value - 1) * perPage, page.value * perPage))
</script>

<template>
  <MList>
    <MListItem v-for="row in visible" :key="row">{{ row }}</MListItem>
  </MList>
  <MPagination v-model:page="page" :per-page="perPage" :total="rows.length" />
</template>
```

### Advanced: server-side paging that resets on a filter change

```vue
<script setup lang="ts">
import { ref, watch } from 'vue'
import { MPagination, MSearchField } from '@m3ui-vue/m3ui-vue'

const query = ref('')
const page = ref(1)
const perPage = ref(25)
const total = ref(0)
const rows = ref<string[]>([])

async function load() {
  // Replace with a real request; return the slice and the total count
  const all = Array.from({ length: 120 }, (_, i) => `Zamówienie ${i + 1}`).filter((r) => r.includes(query.value))
  total.value = all.length
  rows.value = all.slice((page.value - 1) * perPage.value, page.value * perPage.value)
}

// A new filter or page size starts again from the first page
watch([query, perPage], () => { page.value = 1 })
watch([query, page, perPage], load, { immediate: true })
</script>

<template>
  <MSearchField v-model="query" />
  <ul>
    <li v-for="row in rows" :key="row">{{ row }}</li>
  </ul>
  <MPagination v-model:page="page" :per-page="perPage" :total="total" />
</template>
```

### Scenario: Polish texts for the admin table footer

The library does not ship Polish. Provide the five keys once, in the Nuxt config (the module option `locale` accepts your own strings).

```ts
// nuxt.config.ts (excerpt)
export default defineNuxtConfig({
  m3ui: {
    locale: {
      paginationRange: '{from}–{to} z {total}',
      paginationPage: 'Strona {page} z {pages}',
      previousPage: 'Poprzednia strona',
      nextPage: 'Następna strona',
      noResults: 'Brak wyników',
    },
  },
})
```

```vue
<!-- nuxt -->
<script setup lang="ts">
const page = ref(1)
const perPage = 25
// Example endpoint — replace with your own.
const { data } = await useFetch('/api/orders', { query: { page, perPage } })
const total = computed(() => data.value?.total ?? 0)
</script>

<template>
  <MPagination v-model:page="page" :per-page="perPage" :total="total" />
</template>
```

## Pitfalls

- The default `noResults` and the four pagination keys are English. A Polish app that forgets them shows English text (see SSR / Nuxt).
- Changing the filter without resetting `page` can leave you past the last page (see Behavior); reset it in a watcher (Examples, "Advanced: server-side paging that resets on a filter change").
- `perPage` of 0 gives `Infinity` pages (`NaN` when `total` is also 0) in the page label and a range label like "1–0 of 25": never pass 0 (inferred from source: pkg:src/components/MPagination.vue:24-32).
- The component paginates nothing: with `MDataTable` check whether the table already pages internally so you do not stack two pagers.

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/navigation/MPagination.vue; site: https://m3ui.dev/components/navigation/mpagination.
- No example app uses it directly.
