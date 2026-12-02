---
id: list-search-empty-state
title: "List with search and empty states"
titlePl: "Lista z wyszukiwaniem i pustym stanem"
devices: [phone, tablet, desktop]
components: [MSearchField, MList, MListItem, MEmptyState, MSkeleton, MButton]
composables: [useDebounce]
guidelines: [accessibility, interaction-states]
keywords: [list, search, filter, empty state, no results, skeleton, loading, search field, lista, wyszukiwanie, pusty stan, brak wyników, szukaj, filtr, ładowanie]
sources:
  - "https://m3.material.io/components/lists/overview"
  - "https://m3.material.io/components/search/overview"
  - "pkg:src/components/MSearchField.vue:2-14"
  - "pkg:src/components/MSearchField.vue:27-44"
  - "pkg:src/components/MSearchField.vue:138-140"
  - "pkg:src/components/MList.vue:15-42"
  - "pkg:src/components/MListItem.vue:205-208"
  - "pkg:src/components/MEmptyState.vue:8-20"
  - "pkg:src/components/MSkeleton.vue:7-23"
  - "pkg:src/composables/useDebounce.ts:3-24"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## When

Use it for any list the user filters by typing: orders, products, locations, people. It covers four states that every list screen has and that are easy to forget: loading, no data at all, no results for the current search, and the list itself.

For a search that opens a separate results view or overlay (a global search in the top bar) use `MAppBarWithSearch` or `MSearchBar` instead: see the `top-app-bar-search` recipe. For a table with columns use the `data-table` recipe.

## Components

- `MSearchField`: a pill search input that filters in place. Sizes `sm` 40, `md` 48, `lg` 56 px (default `lg`), `clearable`, and Escape empties it (`clearOnEscape`). Events: `update:modelValue` on every keystroke, `search` on Enter, `clear`. Every attribute except `class` and `style` goes to the inner `<input>`, so `inputmode`, `enterkeyhint`, `name` and `aria-*` work here (source: pkg:src/components/MSearchField.vue:2-14; pkg:src/components/MSearchField.vue:27-44; pkg:src/components/MSearchField.vue:138-140).
- `MList` and `MListItem`: rows of 56, 72 or 88 px for one, two or three lines (source: pkg:src/components/MListItem.vue:205-208). `lines` on the list sets the default for its rows, `dividers` draws separators, `to` makes a row a link.
- `MEmptyState`: icon, `title`, `description` and an `actions` slot (source: pkg:src/components/MEmptyState.vue:8-20).
- `MSkeleton`: placeholders while loading; `variant` `text`, `circular`, `rectangular`, `rounded`, `lines`, `animation` (source: pkg:src/components/MSkeleton.vue:7-23).
- `useDebounce(fn, ms)` (Nuxt: `useM3Debounce`): for a search that goes to the server.

## M3 guideline

M3 asks that a list keep rows consistent and scannable, and that an empty or no-result state say what happened and what to do next (source: https://m3.material.io/components/lists/overview; https://m3.material.io/components/search/overview). Two different empty states are needed: "there is nothing here yet" (offer the way to add or refresh) and "nothing matches your search" (offer to clear the search). M3UI gives the building blocks (`MEmptyState` with an `actions` slot) but no list-level component that switches between the states: the `v-if` chain below is the pattern.

## Code

### Orders list: loading, empty, no results, rows (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
interface Order { id: string, number: string, status: string, items: number }

const { data: orders, status, refresh } = await useFetch<Order[]>('/api/orders', {
  lazy: true,
  default: () => []
})
const pending = computed(() => status.value === 'pending')
const query = ref('')

// Case-insensitive search with Polish diacritics folded. NFD does not decompose 'ł', so it is replaced manually.
function fold(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').replace(/ł/g, 'l').replace(/Ł/g, 'L').toLowerCase()
}

const visible = computed(() => {
  const needle = fold(query.value.trim())
  if (!needle) return orders.value
  return orders.value.filter(order => fold(`${order.number} ${order.status}`).includes(needle))
})
</script>

<template>
  <div class="flex h-full flex-col">
    <div class="p-4">
      <MSearchField
        v-model="query"
        placeholder="Szukaj zamówienia"
        inputmode="search"
        enterkeyhint="search"
      />
    </div>

    <!-- Result count for the screen reader: the list changes while typing. -->
    <p class="sr-only" role="status">{{ query ? `Wyników: ${visible.length}` : '' }}</p>

    <div class="min-h-0 flex-1 overflow-auto" :aria-busy="pending">
      <div v-if="pending && !orders.length" class="flex flex-col gap-4 px-4">
        <div v-for="row in 6" :key="row" class="flex items-center gap-4">
          <MSkeleton variant="circular" width="40px" height="40px" />
          <div class="flex-1">
            <MSkeleton variant="text" width="45%" />
            <MSkeleton variant="text" width="70%" />
          </div>
        </div>
      </div>

      <MEmptyState
        v-else-if="!orders.length"
        icon="inbox"
        title="Brak zamówień"
        description="Nowe zamówienia pojawią się tu po synchronizacji."
      >
        <template #actions>
          <MButton variant="tonal" icon="refresh" @click="refresh()">Odśwież</MButton>
        </template>
      </MEmptyState>

      <MEmptyState
        v-else-if="!visible.length"
        icon="search_off"
        :title="`Brak wyników dla „${query}”`"
        description="Sprawdź pisownię albo wpisz mniej znaków."
      >
        <template #actions>
          <MButton variant="text" @click="query = ''">Wyczyść wyszukiwanie</MButton>
        </template>
      </MEmptyState>

      <MList v-else :dividers="true" :lines="2">
        <MListItem
          v-for="order in visible"
          :key="order.id"
          :title="order.number"
          :subtitle="`${order.items} pozycji`"
          :trailing-text="order.status"
          :to="`/orders/${order.id}`"
        />
      </MList>
    </div>
  </div>
</template>
```

### Server-side search with a debounce (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const query = ref('')
const term = ref('')
const { debounced, cancel } = useM3Debounce((value: string) => { term.value = value }, 300)

const { data, status } = await useFetch<{ id: string, name: string }[]>('/api/products', {
  query: { q: term },
  default: () => [],
  lazy: true
})

watch(query, value => debounced(value))
// Enter submits immediately, bypassing the debounce.
function submit(value: string) {
  cancel()
  term.value = value
}
</script>

<template>
  <MSearchField v-model="query" placeholder="Szukaj produktu" @search="submit" @clear="submit('')" />
  <MList>
    <MListItem v-for="product in data" :key="product.id" :title="product.name" />
  </MList>
  <p v-if="status === 'pending'" class="px-4 py-2 text-body-small text-on-surface-variant">Szukam…</p>
</template>
```

### Plain Vue: the same filter with explicit imports

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MEmptyState, MList, MListItem, MSearchField } from '@m3ui-vue/m3ui-vue'

const items = ref(['Karton mały', 'Karton duży', 'Taśma pakowa'])
const query = ref('')
const visible = computed(() => items.value.filter(name => name.toLowerCase().includes(query.value.toLowerCase())))
</script>

<template>
  <MSearchField v-model="query" />
  <MEmptyState v-if="!visible.length" icon="search_off" title="Brak wyników" />
  <MList v-else>
    <MListItem v-for="name in visible" :key="name" :title="name" />
  </MList>
</template>
```

## Phone

- Put the field above the list and keep it outside the scrolling area (the first example) so it stays visible; or in the top bar with `MAppBarWithSearch`.
- Rows of two lines are 72 px high, comfortably above the 44 px minimum; keep one tap target per row (`to` or `@click` on `MListItem`) and put secondary actions behind a menu or a swipe.
- `inputmode="search"` and `enterkeyhint="search"` give the keyboard a search key; they reach the `<input>` of `MSearchField` (source: pkg:src/components/MSearchField.vue:2-14). They do not on `MTextField` (see gaps.md, section "Text field attributes do not reach the input").
- Do not autofocus the field on a phone: it opens the keyboard over half the list.

## Wide window

Cap the field at about 28 rem (`max-w-md`) next to filters instead of stretching it across the window, and use `size="md"` (48 px) or `sm` (40 px) in dense toolbars. With enough width switch the list to a table (`data-table` recipe) or to list and detail (`list-detail-adaptive`). Keep the same four states.

## Pitfalls

- `MSearchField` has `clearable` and Escape-to-clear on by default; Escape on an empty field is passed on, so it still closes a dialog around the field (source: pkg:src/components/MSearchField.vue:27-44).
- `MSearchField` and `MTextField` treat attributes differently: the first forwards them to the input, the second to its outer `div`. Do not copy attribute handling between them.
- Do not filter with `toLowerCase()` alone for Polish text. "Łódź" typed as "lodz" matches only if you fold diacritics, and `normalize('NFD')` leaves "ł" unchanged, hence the explicit replacement.
- A skeleton has no accessibility semantics of its own (inferred from source: pkg:src/components/MSkeleton.vue:7-23). Mark the container `aria-busy` and keep a text status for screen readers.
- Show the skeleton only for the first load (`pending && !orders.length`). On a refresh keep the old rows and show a small progress indicator, or the list flickers.
- Both empty states need an action. "Brak wyników" without "Wyczyść wyszukiwanie" leaves a user on a gloved phone with a small clear icon inside the field.
- `MSearchField` renders a `<label>` as its root (`class` and `style` go there, every other attribute and listener goes to the `<input type="search">`), so a click anywhere on the pill focuses the input, and the `search` event fires on Enter only. `enterkeyhint="search"` is already set on the input; `inputmode` and `name` come from your attributes. The pill is `display: flex` with no width of its own, so it fills its parent: cap it with `max-w-*` (source: pkg:src/components/MSearchField.vue:20; pkg:src/components/MSearchField.vue:50-55; pkg:src/components/MSearchField.vue:93-114).
- `MSkeleton` has `lines` (a multi-line text block whose last line is 60 % wide), `animation` (`pulse`, `wave`, `none`) and `radius`, and its base-layer size rule lets `w-*`, `h-*`, `aspect-*` and `rounded-*` classes win. It renders plain `<div>`s with no `aria-hidden`, which is harmless but means a screen reader gets no loading text: keep the `aria-busy` container or a visible status line (source: pkg:src/components/MSkeleton.vue:7-23; pkg:src/components/MSkeleton.vue:62-69).
- `useDebounce` registers `onBeforeUnmount(cancel)` itself and fixes `ms` at creation, so call it once in `setup`, never inside a handler or watcher (source: pkg:src/composables/useDebounce.ts:3-24).
