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
  - "pkg:src/components/MSpotlightSearch.vue:1-292"
  - "pkg:src/composables/_useScrollLock.ts:1-67"
  - "pkg:src/composables/_useEscapeStack.ts:1-51"
  - "pkg:src/composables/useLocale.ts:8-9"
  - "pkg:src/composables/useLocale.ts:194-197"
  - "pkg:src/composables/useLocale.ts:349"
  - "pkg:src/composables/useLocale.ts:881-882"
  - "pkg:src/composables/useLocale.ts:1009-1012"
  - "pkg:src/composables/useLocale.ts:1122"
  - "pkg:src/__tests__/ssr.test.ts:78-122"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:71-75"
  - "lib@cdd6293:CHANGELOG.md:1207"
  - "lib@cdd6293:CHANGELOG.md:1258"
  - "lib@cdd6293:CHANGELOG.md:1291"
  - "lib@cdd6293:CHANGELOG.md:1460"
  - "lib@cdd6293:CHANGELOG.md:1590"
  - "lib@cdd6293:CHANGELOG.md:1696"
  - "lib@cdd6293:CHANGELOG.md:1757"
  - "docs@e5c48b9:src/pages/components/advanced/MSpotlightSearch.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MSpotlightSearch` is a teleported search overlay (`v-model`) built for external or async search: unlike `MCommandPalette`, it performs no filtering internally, emits debounced `@search` queries, renders caller-supplied `SpotlightResult[]` grouped by `category` with an optional `loading` spinner, and opens on a bare single-key `hotkey` (`/` by default) (source: pkg:src/components/MSpotlightSearch.vue:24-75; pkg:src/components/MSpotlightSearch.vue:84-171). Not an M3 spec component.

## Usage

### When to use

- Global search over remote APIs, large datasets, files, or products where the parent owns filtering/fetching and supplies `results` + `loading` (source: pkg:src/components/MSpotlightSearch.vue:3-9; pkg:src/components/MSpotlightSearch.vue:37-44).
- Single-key launcher (`/` by default, or any bare key like `t`) that stays silent while typing inside inputs, textareas, or `contenteditable` elements (source: pkg:src/components/MSpotlightSearch.vue:48-51; pkg:src/components/MSpotlightSearch.vue:144-149).

### When not to use

- Fixed list of client-side actions with keyboard shortcuts and item selection callbacks: use `MCommandPalette`.
- Persistent search input inside a top bar or page header: use `MSearchBar` or `MSearchField`.

## Anatomy and variants

- Teleported to `body` inside `<Transition name="m3-spot" appear>`, rendered on a `fixed inset-0 z-50 bg-scrim/32 pt-[12vh]` backdrop (source: pkg:src/components/MSpotlightSearch.vue:183-189; lib@cdd6293:CHANGELOG.md:1696).
- Overlay card (`max-w-xl rounded-2xl bg-surface-container-high shadow-elevation-3`):
  - Search input row: 24px `search` `MIcon` (`text-primary`), `<input type="text">` (`h-14`), and on the right either a 20px `MSpinner` when `loading` is true or a clear button (`close` icon) when query text is non-empty (source: pkg:src/components/MSpotlightSearch.vue:190-212).
  - Results panel (`max-h-96`, rendered only when trimmed query is non-empty): grouped by `category`, each result `<button>` showing optional circular `bg-primary-container` icon badge, `title`, optional `description`, and trailing `arrow_forward` icon; when `results` is empty and `!loading`, shows `search_off` icon and `noResultsText` (source: pkg:src/components/MSpotlightSearch.vue:82-92; pkg:src/components/MSpotlightSearch.vue:215-251).
  - Footer hint bar with `navigateHint` (`↑↓`), `openHint` (`↵`), and `closeHint` (`esc`) (source: pkg:src/components/MSpotlightSearch.vue:254-264).
- No slots and no exposed members (source: pkg:dist/api.json).

## Behavior

- **External filtering & debounce**: the component displays `results` as passed. Every change to the input clears any pending timer and either emits `search` immediately (`debounce: 0`, default) or after `debounce` ms via a timer (source: pkg:src/components/MSpotlightSearch.vue:37-40; pkg:src/components/MSpotlightSearch.vue:105-112; pkg:src/components/MSpotlightSearch.vue:167-170).
- **Results visibility**: the entire results drawer is hidden while the trimmed input is empty, even if `results` is non-empty (source: pkg:src/components/MSpotlightSearch.vue:82; pkg:src/components/MSpotlightSearch.vue:215).
- **Selection & reset**: clicking a result or pressing `Enter` emits `select` with the `SpotlightResult`, resets the query and active index, and emits `update:modelValue` `false` (note clearing the query triggers one `search` with `""`) (source: pkg:src/components/MSpotlightSearch.vue:94-103; pkg:src/components/MSpotlightSearch.vue:167-170).
- **Keyboard navigation**: `ArrowDown` / `ArrowUp` cycle the active index through `results` and scroll `[data-spot-active="true"]` into view; `Enter` picks the active result (source: pkg:src/components/MSpotlightSearch.vue:114-135).
- **Global hotkey**: listens on `document` `keydown` for `e.key === props.hotkey` with no Meta/Ctrl/Alt modifier keys, ignores events when `e.defaultPrevented` or target is `INPUT`, `TEXTAREA`, or content-editable, calls `e.preventDefault()`, and opens the overlay (source: pkg:src/components/MSpotlightSearch.vue:137-150; lib@cdd6293:CHANGELOG.md:1590).
- **Scroll lock & Escape stack**: shares `_useScrollLock` and `_useEscapeStack` while `modelValue` is true; Escape or clicking the backdrop closes the overlay (source: pkg:src/components/MSpotlightSearch.vue:159-164; pkg:src/components/MSpotlightSearch.vue:188; lib@cdd6293:CHANGELOG.md:1207; lib@cdd6293:CHANGELOG.md:1291).

## Styling

- Uses `bg-scrim/32`, `bg-surface-container-high`, `bg-primary-container`, `text-on-primary-container`, `bg-primary/12` on the active row, `hover:bg-on-surface/4`, `border-outline-variant`, and `shadow-elevation-3` (source: pkg:src/components/MSpotlightSearch.vue:187-264).
- Scoped transition `.m3-spot-*` animates backdrop opacity and `.spot-box` scale/offset over `150ms ease` (source: pkg:src/components/MSpotlightSearch.vue:271-292).

## Accessibility

- Clear button has an aria-label from `clearSearch`; result items are `<button type="button">` elements (source: pkg:src/components/MSpotlightSearch.vue:204; pkg:src/components/MSpotlightSearch.vue:221-224; lib@cdd6293:CHANGELOG.md:1258).
- Like `MCommandPalette`, since 1.11.0 the box is `role="dialog"` with `aria-modal="true"` and an `aria-label`, and traps focus (input focused on open, Tab kept inside, focus returned on close); there are no combobox/listbox ARIA roles (source: pkg:src/components/MSpotlightSearch.vue:162; pkg:src/components/MSpotlightSearch.vue:190-251).
- Uses locale keys `search`, `clearSearch`, `noResults`, `navigateHint`, `openHint`, and `closeHint` (source: pkg:src/components/MSpotlightSearch.vue:198-263; pkg:src/composables/useLocale.ts:881-882; pkg:src/composables/useLocale.ts:1009-1012; pkg:src/composables/useLocale.ts:1122).

## SSR / Nuxt

- Renders on SSR including when `modelValue: true` (`ssr.test.ts` covers `MSpotlightSearch` open under Node); global key listener attaches only in the mount hook, and `_useScrollLock` / `_useEscapeStack` guard `document` (source: pkg:src/__tests__/ssr.test.ts:78-122; pkg:src/components/MSpotlightSearch.vue:172-176; pkg:src/composables/_useScrollLock.ts:33; pkg:src/composables/_useEscapeStack.ts:39).
- Auto-imported in Nuxt as `<MSpotlightSearch>` (source: nuxt:dist/module.mjs:71-75).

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
  { id: 'ORD-410', title: 'Order #410', description: 'To pack · 5 items', icon: 'receipt_long', category: 'Orders' },
  { id: 'BSK-03', title: 'Basket #03', description: 'Active · 12 orders', icon: 'shopping_basket', category: 'Baskets' },
  { id: 'RCK-B12', title: 'Rack B-12', description: 'Fast zone', icon: 'shelves', category: 'Locations' },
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
    placeholder="Search orders, baskets or racks..."
    no-results-text="No results"
    navigate-hint="navigate"
    open-hint="open"
    close-hint="close"
    @search="handleSearch"
    @select="(item) => console.log('Selected', item.id)"
  />
</template>
```

## Pitfalls

- `MSpotlightSearch` never filters `results` by itself: passing a static array without handling `@search` shows all items on every query, and an empty query hides the results panel completely (source: pkg:src/components/MSpotlightSearch.vue:37-40; pkg:src/components/MSpotlightSearch.vue:215).
- Unlike `MCommandPalette` (which toggles on `Cmd/Ctrl+hotkey`), `MSpotlightSearch`'s `hotkey` opens only (`emit('update:modelValue', true)`) and requires **no** modifier keys (`!e.metaKey && !e.ctrlKey && !e.altKey`), so pressing `/` while already open does not close it (source: pkg:src/components/MSpotlightSearch.vue:146-149).
- Selecting a result or pressing Escape resets the internal query to `""`, which triggers `@search` with `""`; guard against empty queries in your async handler so you don't fire an unnecessary request on close (source: pkg:src/components/MSpotlightSearch.vue:94-103; pkg:src/components/MSpotlightSearch.vue:167-170).
- `results` grouped by `category` should have items with the same `category` adjacent, because keyboard `ArrowUp`/`ArrowDown` indexes directly into `props.results` rather than flattened groups (inferred from source: pkg:src/components/MSpotlightSearch.vue:84-92; pkg:src/components/MSpotlightSearch.vue:225-229).
- **Do not mount it already open in Nuxt SSR**: the overlay is teleported to the `body` element, and the Nuxt docs (the Teleport component page, https://nuxt.com/docs/4.x/api/components/teleports) say SSR supports only the Nuxt teleport container, with other targets needing a `ClientOnly` wrapper. A component rendered with `v-model` initially `true` on the server therefore has its content missing from the server HTML and can mismatch on hydration (inferred from the Nuxt docs and the `body` target). Keep the model `false` on first render and open it after mount (a keyboard or button trigger does), or wrap it in `ClientOnly` (source: pkg:src/components/MSpotlightSearch.vue:182-189).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/advanced/MSpotlightSearch.vue and https://m3ui.dev/components/advanced/mspotlightsearch
- Used by example app: `forge` (https://m3ui.dev/examples).
