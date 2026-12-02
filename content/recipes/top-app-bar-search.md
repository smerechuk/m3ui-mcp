---
id: top-app-bar-search
title: "Top app bar with search"
titlePl: "Górny pasek z wyszukiwaniem"
devices: [phone, tablet, desktop]
components: [MAppBarWithSearch, MTopAppBar, MList, MListItem, MIconButton, MMenu, MMenuItem, MEmptyState]
composables: [useDebounce]
guidelines: [layout-adaptive, accessibility, motion]
keywords: [top app bar, search bar, app bar with search, search, scroll behavior, title bar, header, pasek górny, wyszukiwanie, pasek wyszukiwania, nagłówek, przewijanie, szukaj produktu]
sources:
  - "https://m3.material.io/components/app-bars/overview"
  - "https://m3.material.io/components/app-bars/accessibility"
  - "https://m3.material.io/components/search/overview"
  - "pkg:src/components/MAppBarWithSearch.vue:2-16"
  - "pkg:src/components/MAppBarWithSearch.vue:18-68"
  - "pkg:src/components/MSearchBar.vue:105-155"
  - "pkg:src/components/MSearchBar.vue:181-185"
  - "pkg:src/components/MTopAppBar.vue:2-14"
  - "pkg:src/components/MTopAppBar.vue:34-60"
  - "pkg:src/composables/useDebounce.ts:3-24"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## When

Use `MAppBarWithSearch` when search is the main way into the screen: finding a product, an order, a location from anywhere in a long list. Use `MTopAppBar` when the bar mainly carries the screen title, a back or menu button and a few actions, and search, if there is any, is a field in the content (`list-search-empty-state` recipe).

Do not use both bars on one screen. Do not use a fullscreen search for a handful of items: filter the list in place.

## Components

- `MAppBarWithSearch`: a 64 px bar whose title is a search bar. Props: `v-model` (the query), `v-model:expanded`, `placeholder`, `searchVariant` (`fullscreen` default, `fullscreen-contained`, `docked`), `loading`, `clearable`, `navigationIcon`, `navigationLabel`, `transparent`, `scrollBehavior` (`pinned` or `enter-always`), `scrollTarget`. Slots: `navigation`, `leading`, `trailing`, `actions`, and the default slot for the results shown while it is expanded. Events: `search` (Enter), `navigation`, `update:modelValue`, `update:expanded` (source: pkg:src/components/MAppBarWithSearch.vue:2-16; pkg:src/components/MAppBarWithSearch.vue:18-68).
- `MTopAppBar`: `title`, `subtitle`, `variant` (`center`, `small`, `medium`, `large`), `navigationIcon`, `navigationLabel`, `scrollBehavior` (`pinned`, `enter-always`, `exit-until-collapsed`), `scrollTarget`, slots `navigation`, `title`, `subtitle`, `actions` (source: pkg:src/components/MTopAppBar.vue:2-14; pkg:src/components/MTopAppBar.vue:34-60).
- `MList`, `MListItem`, `MEmptyState`: the results and the states.
- `MIconButton` and `MMenu` with `MMenuItem`: the actions.
- `useDebounce(fn, ms)` (Nuxt: `useM3Debounce`): the delay before a server query.

## M3 guideline

A top app bar gives the screen its title and its main actions, and it reacts to scrolling: it takes a tinted container once content is under it, and large bars collapse (source: https://m3.material.io/components/app-bars/overview). A search bar in the bar expands into a full-screen view on compact windows or a docked panel with suggestions on larger ones, and its results should appear as the user types (source: https://m3.material.io/components/search/overview). Icon buttons in the bar need a text label for assistive technology (source: https://m3.material.io/components/app-bars/accessibility). M3UI implements the expanded states and the scroll tinting; the library does not filter or fetch anything, and it does not shorten a long query.

## Code

### Product search in the app bar with live results (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
interface Product { sku: string, name: string, location: string }

const query = ref('')
const expanded = ref(false)
const results = ref<Product[]>([])
const loading = ref(false)
let latest = 0

async function runSearch(term: string) {
  const ticket = ++latest
  try {
    const found = await $fetch<Product[]>('/api/products/search', { query: { q: term } })
    // A late response to an older request does not overwrite a newer one.
    if (ticket === latest) results.value = found
  }
  finally {
    if (ticket === latest) loading.value = false
  }
}
const { debounced } = useM3Debounce(runSearch, 250)

watch(query, (value) => {
  const term = value.trim()
  if (term.length < 2) {
    latest++
    results.value = []
    loading.value = false
    return
  }
  loading.value = true
  debounced(term)
})

function pick(product: Product) {
  expanded.value = false
  query.value = ''
  void navigateTo(`/products/${product.sku}`)
}
</script>

<template>
  <MAppBarWithSearch
    v-model="query"
    v-model:expanded="expanded"
    placeholder="Szukaj produktu lub lokalizacji"
    navigation-icon="menu"
    navigation-label="Otwórz menu"
    :loading="loading"
    scroll-behavior="enter-always"
    @search="debounced(query)"
  >
    <MList v-if="results.length" :lines="2">
      <MListItem
        v-for="product in results"
        :key="product.sku"
        icon="inventory_2"
        :title="product.name"
        :subtitle="`${product.sku} · ${product.location}`"
        @click="pick(product)"
      />
    </MList>
    <MEmptyState
      v-else-if="query.trim().length >= 2 && !loading"
      compact
      icon="search_off"
      title="Brak wyników"
      description="Spróbuj kodu EAN, SKU albo fragmentu nazwy."
    />
    <p v-else class="px-6 py-4 text-body-medium text-on-surface-variant">Wpisz co najmniej dwa znaki.</p>
  </MAppBarWithSearch>
</template>
```

### Top bar with a back button, a title and a menu (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{ title: string, subtitle?: string }>()
const router = useRouter()
const emit = defineEmits<{ refresh: [] }>()

function back() {
  if (window.history.state?.back) router.back()
  else void router.push('/')
}
</script>

<template>
  <MTopAppBar
    :title="props.title"
    :subtitle="props.subtitle"
    navigation-icon="arrow_back"
    navigation-label="Wstecz"
    scroll-behavior="pinned"
    @navigation="back"
  >
    <template #actions>
      <MIconButton icon="refresh" label="Odśwież" @click="emit('refresh')" />
      <MMenu>
        <template #trigger>
          <MIconButton icon="more_vert" label="Więcej" />
        </template>
        <MMenuItem icon="print">Drukuj</MMenuItem>
        <MMenuItem icon="delete" danger>Usuń</MMenuItem>
      </MMenu>
    </template>
  </MTopAppBar>
</template>
```

### Plain Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAppBarWithSearch, MList, MListItem } from '@m3ui-vue/m3ui-vue'

const query = ref('')
const names = ['Karton mały', 'Karton duży', 'Taśma pakowa']
</script>

<template>
  <MAppBarWithSearch v-model="query" navigation-icon="menu" navigation-label="Menu">
    <MList>
      <MListItem v-for="name in names.filter(n => n.toLowerCase().includes(query.toLowerCase()))" :key="name" :title="name" />
    </MList>
  </MAppBarWithSearch>
</template>
```

## Phone

Keep the default `fullscreen` variant: tapping the bar expands it to the whole screen with the input at the top and your results below, and the page cannot scroll behind it (the library locks scrolling while it is expanded) (source: pkg:src/components/MSearchBar.vue:105-155). Use `scroll-behavior="enter-always"` so the bar leaves while the user scrolls down a long list and returns on any scroll up, and put the bar at the top of the scrolling element (source: pkg:src/components/MAppBarWithSearch.vue:18-68). Under a hardware scanner workflow keep a scan field, not a search bar, as the main control (see `mobile-scan-screen`).

## Wide window

Switch to `search-variant="docked"`: the bar stays in place and the results open as a panel under it, which closes on an outside click and when the page scrolls (source: pkg:src/components/MSearchBar.vue:105-155). Cap the bar's width in a container (`max-w-2xl`) instead of stretching it across the window, and put the menu and actions in `#actions`. Add a keyboard shortcut for focusing the search (`MHotkeys` with `mod+k` or `/`).

## Pitfalls

- The library does not debounce, filter or limit results; the default slot shows whatever you render. Handle loading (the `loading` prop swaps the clear button for a spinner), "no results" and "too short" yourself.
- Always guard against out-of-order responses (the `latest` ticket above), or a slow response for "ka" overwrites the answer for "karton".
- `update:expanded` is also emitted by the library on Escape, so a controlled `expanded` must accept `false` or the bar cannot close (source: pkg:src/components/MSearchBar.vue:105-155).
- The docked variant closes on every page scroll that does not start inside its panel; do not use it on a screen where the list under it keeps auto-scrolling.
- `navigationLabel` defaults to the locale's "Menu". Set it when the icon is `arrow_back` (source: pkg:src/components/MTopAppBar.vue:34-60).
- `scrollBehavior` values other than `pinned` make the bar sticky over the content: it must be the first child of the scrolling element (or of the page) (source: pkg:src/components/MTopAppBar.vue:34-60).
- The collapsed search input opens the expanded view on `focus`, not only on click: tabbing through the page with the keyboard lands in the bar and opens it (full screen, with scroll lock) at once, and Escape closes it again. Keep the bar early in the tab order or accept that; there is no prop to open on Enter only (source: pkg:src/components/MSearchBar.vue:103-108; pkg:src/components/MSearchBar.vue:188).
- The expanded panel (full screen, contained and docked) is teleported to `<body>` and rendered as soon as `expanded` is true. With `v-model:expanded` starting as `true` (a search-first screen) the teleport content is part of the first render and not of the Nuxt server HTML, which can warn on hydration; start it `false` and set it in `onMounted`. The collapsed bar renders normally on the server (source: pkg:src/components/MSearchBar.vue:84; pkg:src/components/MSearchBar.vue:205-208).
- `MAppBarWithSearch` is a `<header class="w-full">`, so `class` lands on it; with a `scrollBehavior` set it gets `overflow-hidden`, and `enter-always` makes it `sticky top-0 z-10` and resizes its height inline while scrolling. It listens for `scroll` on `window` (or on `scrollTarget`, an element or selector resolved in `onMounted`) and detaches on unmount (source: pkg:src/components/MAppBarWithSearch.vue:156-186; pkg:src/components/MAppBarWithSearch.vue:190-198).
- `MSearchBar` and `MAppBarWithSearch` render `role="searchbox"` on the input, but nothing announces the result count (inferred from source: pkg:src/components/MSearchBar.vue:181-185). Add a `role="status"` line with the count as in `list-search-empty-state`.
