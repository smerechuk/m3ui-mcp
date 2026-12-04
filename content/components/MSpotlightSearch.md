---
name: MSpotlightSearch
category: advanced
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSpotlightSearch }
related: [MCommandPalette, MSearchBar, MSearchField, MKbd, MSpinner]
keywords: [spotlight, search overlay, async search, global search, hotkey, debounce]
sources:
  - "pkg:src/components/MSpotlightSearch.vue:1-285"
  - "pkg:src/composables/_useScrollLock.ts:1-41"
  - "pkg:src/composables/_useEscapeStack.ts:1-35"
  - "pkg:src/composables/useLocale.ts:8-9"
  - "pkg:src/composables/useLocale.ts:133-136"
  - "pkg:src/composables/useLocale.ts:207"
  - "pkg:src/composables/useLocale.ts:661-662"
  - "pkg:src/composables/useLocale.ts:763-766"
  - "pkg:src/composables/useLocale.ts:833"
  - "pkg:src/__tests__/ssr.test.ts:54-82"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:58-62"
  - "lib@79fce0d:CHANGELOG.md:535"
  - "lib@79fce0d:CHANGELOG.md:586"
  - "lib@79fce0d:CHANGELOG.md:619"
  - "lib@79fce0d:CHANGELOG.md:788"
  - "lib@79fce0d:CHANGELOG.md:918"
  - "lib@79fce0d:CHANGELOG.md:1024"
  - "lib@79fce0d:CHANGELOG.md:1085"
  - "docs@6fd42e9:src/pages/components/advanced/MSpotlightSearch.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MSpotlightSearch` is a teleported search overlay (`v-model`) built for external or async search: unlike `MCommandPalette`, it performs no filtering internally, emits debounced `@search` queries, renders caller-supplied `SpotlightResult[]` grouped by `category` with an optional `loading` spinner, and opens on a bare single-key `hotkey` (`/` by default) (source: pkg:src/components/MSpotlightSearch.vue:21-72; pkg:src/components/MSpotlightSearch.vue:81-167). Not an M3 spec component.

## Usage

### When to use

- Global search over remote APIs, large datasets, files, or products where the parent owns filtering/fetching and supplies `results` + `loading` (source: pkg:src/components/MSpotlightSearch.vue:3-9; pkg:src/components/MSpotlightSearch.vue:34-41).
- Single-key launcher (`/` by default, or any bare key like `t`) that stays silent while typing inside inputs, textareas, or `contenteditable` elements (source: pkg:src/components/MSpotlightSearch.vue:45-48; pkg:src/components/MSpotlightSearch.vue:141-146).

### When not to use

- Fixed list of client-side actions with keyboard shortcuts and item selection callbacks: use `MCommandPalette`.
- Persistent search input inside a top bar or page header: use `MSearchBar` or `MSearchField`.

## Anatomy and variants

- Teleported to `body` inside `<Transition name="m3-spot" appear>`, rendered on a `fixed inset-0 z-50 bg-scrim/32 pt-[12vh]` backdrop (source: pkg:src/components/MSpotlightSearch.vue:176-182; lib@79fce0d:CHANGELOG.md:1024).
- Overlay card (`max-w-xl rounded-2xl bg-surface-container-high shadow-elevation-3`):
  - Search input row: 24px `search` `MIcon` (`text-primary`), `<input type="text">` (`h-14`), and on the right either a 20px `MSpinner` when `loading` is true or a clear button (`close` icon) when query text is non-empty (source: pkg:src/components/MSpotlightSearch.vue:183-205).
  - Results panel (`max-h-96`, rendered only when trimmed query is non-empty): grouped by `category`, each result `<button>` showing optional circular `bg-primary-container` icon badge, `title`, optional `description`, and trailing `arrow_forward` icon; when `results` is empty and `!loading`, shows `search_off` icon and `noResultsText` (source: pkg:src/components/MSpotlightSearch.vue:79-89; pkg:src/components/MSpotlightSearch.vue:208-244).
  - Footer hint bar with `navigateHint` (`↑↓`), `openHint` (`↵`), and `closeHint` (`esc`) (source: pkg:src/components/MSpotlightSearch.vue:247-257).
- No slots and no exposed members (source: pkg:dist/api.json).

## Behavior

- **External filtering & debounce**: the component displays `results` as passed. Every change to the input clears any pending timer and either emits `search` immediately (`debounce: 0`, default) or after `debounce` ms via a timer (source: pkg:src/components/MSpotlightSearch.vue:34-37; pkg:src/components/MSpotlightSearch.vue:102-109; pkg:src/components/MSpotlightSearch.vue:163-166).
- **Results visibility**: the entire results drawer is hidden while the trimmed input is empty, even if `results` is non-empty (source: pkg:src/components/MSpotlightSearch.vue:79; pkg:src/components/MSpotlightSearch.vue:208).
- **Selection & reset**: clicking a result or pressing `Enter` emits `select` with the `SpotlightResult`, resets the query and active index, and emits `update:modelValue` `false` (note clearing the query triggers one `search` with `""`) (source: pkg:src/components/MSpotlightSearch.vue:91-100; pkg:src/components/MSpotlightSearch.vue:163-166).
- **Keyboard navigation**: `ArrowDown` / `ArrowUp` cycle the active index through `results` and scroll `[data-spot-active="true"]` into view; `Enter` picks the active result (source: pkg:src/components/MSpotlightSearch.vue:111-132).
- **Global hotkey**: listens on `document` `keydown` for `e.key === props.hotkey` with no Meta/Ctrl/Alt modifier keys, ignores events when `e.defaultPrevented` or target is `INPUT`, `TEXTAREA`, or content-editable, calls `e.preventDefault()`, and opens the overlay (source: pkg:src/components/MSpotlightSearch.vue:134-147; lib@79fce0d:CHANGELOG.md:918).
- **Scroll lock & Escape stack**: shares `_useScrollLock` and `_useEscapeStack` while `modelValue` is true; Escape or clicking the backdrop closes the overlay (source: pkg:src/components/MSpotlightSearch.vue:156-161; pkg:src/components/MSpotlightSearch.vue:181; lib@79fce0d:CHANGELOG.md:535; lib@79fce0d:CHANGELOG.md:619).

## Styling

- Uses `bg-scrim/32`, `bg-surface-container-high`, `bg-primary-container`, `text-on-primary-container`, `bg-primary/12` on the active row, `hover:bg-on-surface/4`, `border-outline-variant`, and `shadow-elevation-3` (source: pkg:src/components/MSpotlightSearch.vue:180-257).
- Scoped transition `.m3-spot-*` animates backdrop opacity and `.spot-box` scale/offset over `150ms ease` (source: pkg:src/components/MSpotlightSearch.vue:264-285).

## Accessibility

- Clear button has an aria-label from `clearSearch`; result items are `<button type="button">` elements (source: pkg:src/components/MSpotlightSearch.vue:197; pkg:src/components/MSpotlightSearch.vue:214-217; lib@79fce0d:CHANGELOG.md:586).
- Like `MCommandPalette`, since 1.11.0 the box is `role="dialog"` with `aria-modal="true"` and an `aria-label`, and traps focus (input focused on open, Tab kept inside, focus returned on close); there are no combobox/listbox ARIA roles (source: pkg:src/components/MSpotlightSearch.vue:159; pkg:src/components/MSpotlightSearch.vue:183-244).
- Uses locale keys `search`, `clearSearch`, `noResults`, `navigateHint`, `openHint`, and `closeHint` (source: pkg:src/components/MSpotlightSearch.vue:191-256; pkg:src/composables/useLocale.ts:661-662; pkg:src/composables/useLocale.ts:763-766; pkg:src/composables/useLocale.ts:833).

## SSR / Nuxt

- Renders on SSR including when `modelValue: true` (`ssr.test.ts` covers `MSpotlightSearch` open under Node); global key listener attaches only in the mount hook, and `_useScrollLock` / `_useEscapeStack` guard `document` (source: pkg:src/__tests__/ssr.test.ts:54-82; pkg:src/components/MSpotlightSearch.vue:168-172; pkg:src/composables/_useScrollLock.ts:33; pkg:src/composables/_useEscapeStack.ts:23).
- Auto-imported in Nuxt as `<MSpotlightSearch>` (source: nuxt:dist/module.mjs:58-62).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MSpotlightSearch } from '@m3ui-vue/m3ui-vue'

type SpotlightResult = NonNullable<InstanceType<typeof MSpotlightSearch>['$props']['results']>[number]

const open = ref(false)
const catalog: SpotlightResult[] = [
  { id: '1', title: 'SKU-1042 · Cardboard Box M', category: 'Products', icon: 'inventory_2' },
  { id: '2', title: 'ORD-8812 · Express', category: 'Orders', icon: 'local_shipping' },
]
const results = ref<SpotlightResult[]>([])

function onSearch(query: string) {
  const q = query.trim().toLowerCase()
  results.value = q ? catalog.filter((r) => r.title.toLowerCase().includes(q)) : []
}
</script>

<template>
  <MButton @click="open = true">Quick search (/)</MButton>
  <MSpotlightSearch v-model="open" :results="results" @search="onSearch" />
</template>
```

### Typical: debounced async search with loading state

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MSpotlightSearch } from '@m3ui-vue/m3ui-vue'

type SpotlightResult = NonNullable<InstanceType<typeof MSpotlightSearch>['$props']['results']>[number]

const open = ref(false)
const loading = ref(false)
const results = ref<SpotlightResult[]>([])
const picked = ref<SpotlightResult | null>(null)

let requestId = 0

async function onSearch(query: string) {
  const id = ++requestId
  const q = query.trim().toLowerCase()
  if (!q) {
    results.value = []
    loading.value = false
    return
  }
  loading.value = true
  await new Promise((r) => setTimeout(r, 250))
  if (id !== requestId) return
  results.value = [
    { id: 'bin-a1', title: `Bin A-01 (${q})`, description: 'Zone A · Shelf 2', category: 'Locations', icon: 'location_on' },
    { id: 'sku-99', title: `Product ${q.toUpperCase()}`, description: '18 units in stock', category: 'Inventory', icon: 'package_2' },
  ]
  loading.value = false
}
</script>

<template>
  <div class="flex items-center gap-3">
    <MButton variant="outlined" icon="search" @click="open = true">Search warehouse (/)</MButton>
    <span v-if="picked" class="text-body-medium">Opened: {{ picked.title }}</span>
    <MSpotlightSearch
      v-model="open"
      :results="results"
      :loading="loading"
      :debounce="200"
      placeholder="Search SKU, order, or bin..."
      @search="onSearch"
      @select="(r) => (picked = r)"
    />
  </div>
</template>
```

### Advanced: global finder with custom hotkey in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = ref(false)
const results = ref<{ id: string; title: string; description?: string; icon?: string; category?: string }[]>([])

const records = [
  { id: 'ZAM-410', title: 'Zamówienie #410', description: 'Do spakowania · 5 pozycji', icon: 'receipt_long', category: 'Zamówienia' },
  { id: 'KOSZ-03', title: 'Koszyk #03', description: 'Aktywny · 12 zamówień', icon: 'shopping_basket', category: 'Koszyki' },
  { id: 'REG-B12', title: 'Regał B-12', description: 'Strefa szybka', icon: 'shelves', category: 'Lokalizacje' },
]

function handleSearch(query: string) {
  const q = query.trim().toLowerCase()
  results.value = q
    ? records.filter((r) => r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q))
    : []
}
</script>

<template>
  <MSpotlightSearch
    v-model="open"
    :results="results"
    hotkey="t"
    placeholder="Szukaj zamówienia, koszyka lub regału..."
    no-results-text="Brak wyników"
    navigate-hint="nawigacja"
    open-hint="otwórz"
    close-hint="zamknij"
    @search="handleSearch"
    @select="(item) => console.log('Selected', item.id)"
  />
</template>
```

## Pitfalls

- `MSpotlightSearch` never filters `results` by itself: passing a static array without handling `@search` shows all items on every query, and an empty query hides the results panel completely (source: pkg:src/components/MSpotlightSearch.vue:34-37; pkg:src/components/MSpotlightSearch.vue:208).
- Unlike `MCommandPalette` (which toggles on `Cmd/Ctrl+hotkey`), `MSpotlightSearch`'s `hotkey` opens only (`emit('update:modelValue', true)`) and requires **no** modifier keys (`!e.metaKey && !e.ctrlKey && !e.altKey`), so pressing `/` while already open does not close it (source: pkg:src/components/MSpotlightSearch.vue:143-146).
- Selecting a result or pressing Escape resets the internal query to `""`, which triggers `@search` with `""`; guard against empty queries in your async handler so you don't fire an unnecessary request on close (source: pkg:src/components/MSpotlightSearch.vue:91-100; pkg:src/components/MSpotlightSearch.vue:163-166).
- `results` grouped by `category` should have items with the same `category` adjacent, because keyboard `ArrowUp`/`ArrowDown` indexes directly into `props.results` rather than flattened groups (inferred from source: pkg:src/components/MSpotlightSearch.vue:81-89; pkg:src/components/MSpotlightSearch.vue:218-222).
- **Do not mount it already open in Nuxt SSR**: the overlay is teleported to the `body` element, and the Nuxt docs (the Teleport component page, https://nuxt.com/docs/4.x/api/components/teleports) say SSR supports only the Nuxt teleport container, with other targets needing a `ClientOnly` wrapper. A component rendered with `v-model` initially `true` on the server therefore has its content missing from the server HTML and can mismatch on hydration (inferred from the Nuxt docs and the `body` target). Keep the model `false` on first render and open it after mount (a keyboard or button trigger does), or wrap it in `ClientOnly` (source: pkg:src/components/MSpotlightSearch.vue:175-182).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/advanced/MSpotlightSearch.vue and https://m3ui.dev/components/advanced/mspotlightsearch
- Used by example app: `forge` (https://m3ui.dev/examples).
