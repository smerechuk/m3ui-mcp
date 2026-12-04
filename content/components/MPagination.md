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
keywords: [pagination, pager, page, previous next, range label, paging, table footer, page numbers, first last page, go to page]
sources:
  - "pkg:src/components/MPagination.vue"
  - "pkg:src/__tests__/MPagination.test.ts"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/plugin.ts"
  - "lib@79fce0d:CHANGELOG.md"
  - "docs@6fd42e9:src/pages/components/navigation/MPagination.vue"
  - "pkg:src/locales/pl.ts"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "source-read" }
---

## Summary

A pager in two variants: `simple` (default), a range label ("11–20 of 25"), a page label ("Page 2 of 3") and previous/next icon buttons; and, since 1.11.0, `pages`, the page numbers between the arrows (1 … 4 5 6 … 20) with the current one highlighted. `showFirstLast` adds first/last buttons. It does not slice your data: you pass `page`, `perPage` and `total` and apply the page yourself (source: pkg:src/components/MPagination.vue:1-28; pkg:src/components/MPagination.vue:70-133; lib@79fce0d:CHANGELOG.md:14).

## Usage

### When to use

- The footer of a list or table loaded page by page, on the admin side.
- With `MDataTable` or `MTable` when you page by hand (check whether the table already has its own paging before adding this).

### When not to use

- Typing a page number: there is no "go to page" field; `variant="pages"` lets the user click a visible number.
- Endless lists on a phone: `MInfiniteScroll`.
- Material Design 3 defines no pagination component; the look is the library's own (inferred from source).

## Anatomy and variants

- `simple`: left the range label; right the page label and two `MIconButton`s (`chevron_left`, `chevron_right`), with `first_page` / `last_page` around them when `showFirstLast`. The row wraps (`flex-wrap`) and puts the two groups at the ends (source: pkg:src/components/MPagination.vue:70-92).
- `pages`: a `<nav>` with a list of round 40 px page buttons between the arrows; the current page is `secondary-container`, gaps are `…`. `siblings` (default 1) is how many pages show on each side of the current one; `showRange` adds the range label on the left, otherwise the list is centred (source: pkg:src/components/MPagination.vue:20-28; pkg:src/components/MPagination.vue:93-133).
- Empty list (`total === 0`): the range label shows the locale's "No results" text (`noResults`), the page label reads "Page 1 of 1" (source: pkg:src/components/MPagination.vue:32-40; pkg:src/__tests__/MPagination.test.ts:16-19).
- No sizes.

## Behavior

- Pages are 1-based. The total page count is `max(1, ceil(total / perPage))` (source: pkg:src/components/MPagination.vue:32).
- The previous button is disabled at `page <= 1`, the next at `page >= totalPages`; each click emits `update:page` with `page - 1` or `page + 1` (source: pkg:src/components/MPagination.vue:79-90; pkg:src/__tests__/MPagination.test.ts:31-35).
- `page` is a `v-model:page` pair: the component never changes `page` itself, so without a listener the buttons do nothing visible (source: pkg:src/components/MPagination.vue:3-8; pkg:src/components/MPagination.vue:29).
- The range label is `{from}–{to} of {total}` with `to` clamped to `total` (source: pkg:src/components/MPagination.vue:34-39).
- Page numbers (`pages`): always the first and last page and the current one with `siblings` on each side; a gap replaces two or more hidden pages, a single hidden page is shown as its number, so the bar keeps the same width while paging through the middle. A click on a number emits `update:page`, clamped to the range (source: pkg:src/components/MPagination.vue:42-66).
- Nothing clamps an out-of-range `page`: with `page` greater than the last page the next button is disabled and the range label shows a "from" beyond `total` (inferred from source: pkg:src/components/MPagination.vue:34-39; pkg:src/components/MPagination.vue:85-90).

## Styling

- Text is `body-medium` in `text-on-surface-variant`; the arrows are `MIconButton` and follow its styling (source: pkg:src/components/MPagination.vue:71-84).
- Layout through `class` on the root `<div>` (single root, attributes fall through) (inferred from source: pkg:src/components/MPagination.vue:71).

## Accessibility

- The arrows have `aria-label`s from the locale (`previousPage`, `nextPage`, `firstPage`, `lastPage`) and are disabled at the ends (source: pkg:src/components/MPagination.vue:79-91; pkg:src/__tests__/MPagination.test.ts:8-14).
- `pages` is a `<nav>` named by the locale key `pagination`; each number is a button named "Page N" (`goToPage`), and the current one has `aria-current="page"`. The `…` gaps are hidden from screen readers (source: pkg:src/components/MPagination.vue:93-123).
- The range and page labels are plain `<span>`s with no live region, so a screen reader is not told when the page changes (inferred from source: pkg:src/components/MPagination.vue:75-77).

## SSR / Nuxt

- Auto-imported as `<MPagination>`. Strings come from `useLocale()`, which reads the app locale provided by `createM3UI({ locale })` or the Nuxt module's `locale` option (source: pkg:src/composables/useLocale.ts:1819-1832; pkg:src/plugin.ts:206-208).
- Without any locale the text is English: "1–10 of 25", "Page 1 of 3", "Previous page", "Next page". The texts are filled with `formatMessage` in the locale's `lang` (source: pkg:src/components/MPagination.vue:33-40; pkg:src/composables/useLocale.ts:1134-1137).
- Since 1.11.0 the Polish preset covers all of them: `createM3UI({ locale: plLocale })`, or `m3ui: { locale: 'pl' }` in Nuxt (see the `polish-locale` recipe) (source: pkg:src/locales/pl.ts:195-196).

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

### Scenario: page numbers in the admin table footer (Nuxt, Polish)

With `m3ui: { locale: 'pl' }` in `nuxt.config.ts` the texts are Polish ("1–25 z 240", "Strona 3").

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
  <MPagination v-model:page="page" :per-page="perPage" :total="total" variant="pages" show-range show-first-last />
</template>
```

## Pitfalls

- Without a locale the texts are English; install `plLocale` (see SSR / Nuxt).
- `variant="pages"` with `siblings` 1 and both first/last buttons is about 11 buttons of 40 px; on a phone use the `simple` variant (inferred from source: pkg:src/components/MPagination.vue:52-66; pkg:src/components/MPagination.vue:100-131).
- Changing the filter without resetting `page` can leave you past the last page (see Behavior); reset it in a watcher (Examples, "Advanced: server-side paging that resets on a filter change").
- `perPage` of 0 gives `Infinity` pages (`NaN` when `total` is also 0) in the page label and a range label like "1–0 of 25": never pass 0 (inferred from source: pkg:src/components/MPagination.vue:32-40).
- The component paginates nothing: with `MDataTable` check whether the table already pages internally so you do not stack two pagers.

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/navigation/MPagination.vue; site: https://m3ui.dev/components/navigation/mpagination.
- No example app uses it directly.
