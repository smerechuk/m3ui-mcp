---
id: search-url-sync
title: "Search page synced with the URL: query, filters, sort and page in the address (Nuxt)"
devices: [phone, tablet, desktop]
components: [MSearchField, MChip, MSelect, MList, MListItem, MPagination, MEmptyState, MLoadingIndicator, MButton]
composables: [useDebounce]
guidelines: [accessibility, interaction-states]
keywords: [search page, search results, url sync, query string, query params, shareable search, back button, filters in url, deep link, debounce search, router query]
sources:
  - "pkg:src/components/MSearchField.vue:2-14"
  - "pkg:src/components/MSearchField.vue:71"
  - "pkg:src/components/MSearchField.vue:105-107"
  - "pkg:src/components/MChip.vue:210"
  - "pkg:src/components/MPagination.vue:32-40"
verified:
  by: "R3"
  at: "2026-12-04"
  method: source-read
---

## When

Use it for a results page that people share, bookmark or return to with the Back button: the search text, the filters, the sort order and the page number live in the URL (`/szukaj?q=karton&kat=Taśmy&sort=price&page=2`). Opening that link shows the same results, and Back goes to the previous search, not to the previous site.

For a small list filtered in memory with nothing to share see `list-search-empty-state`; this recipe asks the server for every change.

## Components

- `MSearchField`: the search pill. `v-model` on every keystroke, `search` on Enter, `clear` from the clear button or Escape; it renders `<input type="search">` named by `label` (source: pkg:src/components/MSearchField.vue:2-14; pkg:src/components/MSearchField.vue:71; pkg:src/components/MSearchField.vue:105-107).
- `MChip type="filter"` for categories (`aria-pressed`), `MSelect` for the sort (source: pkg:src/components/MChip.vue:210).
- `MPagination` (`v-model:page`, `perPage`, `total`) under the results.
- `MList` / `MListItem` for the results, `MEmptyState` for none, `MLoadingIndicator` while the first page loads.
- `useDebounce` (Nuxt: `useM3Debounce`): the URL changes once the typing pauses, not on every key.

## M3 guideline

The search field stays where it was, with the text the person typed; results change below it without a full reload, and the number of results is said in words. Filters show their state (selected chips) and can be cleared in one action.

## Code

### Results page whose state is the URL (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
import type { SelectOption } from '@m3ui-vue/m3ui-vue'

interface Result { id: number, name: string, category: string, price: number }
interface Page { items: Result[], total: number }

const PER_PAGE = 20
const CATEGORIES = ['Kartony', 'Taśmy', 'Koperty', 'Wypełniacze']
const sortOptions: SelectOption[] = [
  { label: 'Trafność', value: 'relevance' },
  { label: 'Cena rosnąco', value: 'price' },
  { label: 'Nazwa A–Z', value: 'name' },
]

const route = useRoute()
const router = useRouter()

// The URL is the single source of truth: everything below is read from route.query
const first = (v: unknown) => (Array.isArray(v) ? v[0] : v)
const query = computed(() => ({
  q: String(first(route.query.q) ?? ''),
  kat: ([] as unknown[]).concat(route.query.kat ?? []).map(String).filter((c) => CATEGORIES.includes(c)),
  sort: ['relevance', 'price', 'name'].includes(String(first(route.query.sort))) ? String(first(route.query.sort)) : 'relevance',
  page: Math.max(1, Number(first(route.query.page)) || 1),
}))

// Writing: a new search is a new history entry (push); defaults are left out so the URL stays short
function update(patch: Partial<typeof query.value>, replace = false) {
  const next = { ...query.value, page: 1, ...patch }
  const params: Record<string, string | string[]> = {}
  if (next.q) params.q = next.q
  if (next.kat.length) params.kat = next.kat
  if (next.sort !== 'relevance') params.sort = next.sort
  if (next.page > 1) params.page = String(next.page)
  void (replace ? router.replace({ query: params }) : router.push({ query: params }))
}

// The field has its own text while typing; the URL follows 400 ms after the last key (replace: no entry per letter)
const text = ref(query.value.q)
watch(() => query.value.q, (q) => { if (q !== text.value) text.value = q }) // Back / Forward
const { debounced: typed } = useM3Debounce((value: string) => update({ q: value.trim() }, true), 400)

function toggleCategory(c: string, on: boolean) {
  update({ kat: on ? [...query.value.kat, c] : query.value.kat.filter((x) => x !== c) })
}

// Re-fetched whenever the URL changes, on the server for the first render too
const { data, pending, error, refresh } = await useFetch<Page>('/api/search', {
  query: computed(() => ({ ...query.value, perPage: PER_PAGE })),
  default: () => ({ items: [], total: 0 }),
})

const price = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' })
</script>

<template>
  <main class="mx-auto flex max-w-3xl flex-col gap-4 bg-surface p-4">
    <h1 class="sr-only">Wyszukiwarka produktów</h1>

    <MSearchField
      v-model="text"
      label="Szukaj produktów"
      @update:model-value="typed"
      @search="update({ q: $event.trim() })"
      @clear="update({ q: '' })"
    />

    <div class="flex flex-wrap items-center gap-2">
      <div role="group" aria-label="Kategorie" class="flex flex-wrap gap-2">
        <MChip
          v-for="c in CATEGORIES"
          :key="c"
          type="filter"
          :selected="query.kat.includes(c)"
          @update:selected="toggleCategory(c, $event)"
        >
          {{ c }}
        </MChip>
      </div>
      <MSelect
        :model-value="query.sort"
        :options="sortOptions"
        label="Sortuj"
        variant="outlined"
        class="ms-auto w-48"
        @update:model-value="update({ sort: String($event) })"
      />
    </div>

    <p class="text-body-medium text-on-surface-variant" aria-live="polite">
      {{ pending ? 'Wyszukiwanie…' : `Wyniki: ${data.total}` }}
    </p>

    <div v-if="pending && !data.items.length" class="flex justify-center py-12">
      <MLoadingIndicator label="Wyszukiwanie" />
    </div>
    <MEmptyState v-else-if="error" icon="cloud_off" title="Nie udało się wyszukać" description="Sprawdź połączenie i spróbuj ponownie.">
      <template #actions>
        <MButton icon="refresh" @click="refresh()">Spróbuj ponownie</MButton>
      </template>
    </MEmptyState>
    <MEmptyState
      v-else-if="!data.items.length"
      icon="search_off"
      :title="query.q ? `Brak wyników dla „${query.q}”` : 'Brak wyników'"
      description="Zmień słowa albo odznacz filtry."
    >
      <template #actions>
        <MButton variant="text" @click="update({ q: '', kat: [] })">Wyczyść wyszukiwanie</MButton>
      </template>
    </MEmptyState>
    <template v-else>
      <MList dividers :class="{ 'opacity-60': pending }">
        <MListItem
          v-for="r in data.items"
          :key="r.id"
          :title="r.name"
          :subtitle="`${r.category} · ${price.format(r.price)}`"
          :to="`/produkt/${r.id}`"
        />
      </MList>
      <MPagination
        v-if="data.total > PER_PAGE"
        :page="query.page"
        :per-page="PER_PAGE"
        :total="data.total"
        @update:page="update({ page: $event })"
      />
    </template>
  </main>
</template>
```

In plain Vue with Vue Router the code is the same with `useRoute` / `useRouter` imported from `vue-router`, `useDebounce` from the package, and your own fetch in a `watch(query, …, { immediate: true })`.

## Phone

The search field takes the full width at the top; the chips wrap or scroll in one row, and the sort select can move into a filter sheet (`MBottomSheet`) when space is short. Keep the result count visible: on a phone it is the only sign that a filter changed anything off screen.

## Wide window

Put the filters in a left column (more than categories: price range, availability) and the results on the right, still driven by the same `update()`. The URL stays the same shape, so a link from a phone opens the same filters on a desktop.

## Pitfalls

- Every state change goes through the URL, never into a second copy: read from `route.query` in a computed and write with `router.push` / `replace`. Two sources (a ref and the URL) drift apart on Back.
- `route.query` values are strings or arrays of strings, chosen by whoever wrote the link: validate them (known categories, a positive page number) before use, as the computed above does.
- Typing with `push` adds one history entry per letter, and Back walks through "k", "ka", "kar"…: write the typed text with `replace` and the debounce, and use `push` for deliberate changes (Enter, a chip, a page).
- Reset `page` to 1 whenever the query, a filter or the sort changes, or the new search opens on page 7 of nothing; `update()` does it by default.
- `MPagination` needs `perPage` above 0; with 0 it shows "Infinity" pages (source: pkg:src/components/MPagination.vue:32-40).
- `MSearchField` sends `search` only on Enter; the debounced `update:modelValue` handles typing. Do not also fetch on every keystroke.
- Keep personal data out of the URL (e-mails, phone numbers): addresses end up in logs, history and shared links.
