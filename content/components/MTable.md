---
name: MTable
category: tables
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTable }
related: [MDataTable, MVirtualTable, MTreeTable, MPagination, MList, MSkeleton, MEmptyState, MCheckbox]
keywords: [table, data table, grid, sortable table, search, pagination, row selection, server side, rows, columns, tabela, tabela danych, siatka, sortowanie, wyszukiwanie, stronicowanie, zaznaczanie wierszy, lista zamówień, wiersze]
sources:
  - "pkg:src/components/MTable.vue"
  - "pkg:src/components/MDataTable.vue"
  - "pkg:dist/index.d.ts"
  - "pkg:src/components/MPagination.vue"
  - "pkg:src/components/MTreeTable.vue"
  - "pkg:src/components/MVirtualTable.vue"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:src/__tests__/iconButtonNames.test.ts"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/tables/MTable.vue"
verified: { by: "B4", at: "2026-11-27", method: "test-read" }
---

## Summary

A plain data table with sortable columns, a built-in search box, client-side pagination, optional row selection with checkboxes, and a `serverSide` mode that hands search, sort and paging to your backend through the `fetch` event (source: pkg:src/components/MTable.vue:2-14).

## Usage

### When to use

- A modest list of records (hundreds, not thousands) on a wide screen: orders, products, users, with one search box and a few sortable columns.
- Rows that can be selected for a bulk action while still being opened on click (selection is by checkbox by default) (source: pkg:src/components/MTable.vue:54-63; lib@9a05736:CHANGELOG.md:706).
- Data that lives on a server: use `serverSide` with `total` and handle `fetch` (source: pkg:src/components/MTable.vue:70-73; pkg:src/components/MTable.vue:177-204).

### When not to use

- Column resizing, column toggle, expandable rows, striping, density, sticky header or CSV export: `MDataTable` (a superset of this component) (source: pkg:src/components/MDataTable.vue:2-5).
- Thousands of rows without paging: `MVirtualTable` (renders only the visible rows, no search).
- Nested rows (folders, org charts): `MTreeTable`.
- A phone screen in the warehouse: a table scrolls sideways inside a rounded box (`overflow-x-auto`) and rows are about 48px; for narrow screens prefer `MList` with `MListItem` rows (source: pkg:src/components/MTable.vue:304) (inferred from source: pkg:src/components/MTable.vue:410-427).
- Material 3 has no data table component; this one is built from M3 roles (surface containers, outline-variant borders, state layers) and is not a port of a spec (inferred from source: pkg:src/components/MTable.vue:258-309).

## Anatomy and variants

- Root: a bordered box (`rounded-sm border border-outline-variant`) with three bands: toolbar, scrollable `<table>`, footer (source: pkg:src/components/MTable.vue:258-444).
- Toolbar (shown when `searchable`, default true, or when the `#toolbar` slot is used): a pill search field with a clear button, your `#toolbar` content, and a pill with the selected count when `selectable` and something is selected (source: pkg:src/components/MTable.vue:261-301).
- Header row on `surface-container-high`. A column is `{ key, label, sortable?, width?, align? }`; `align` is `left` (default), `center` or `right`; `width` is any CSS width applied to the `<th>` (source: pkg:src/components/MTable.vue:23-29; pkg:src/components/MTable.vue:309-329).
- Body states: skeleton rows while `loading` (as many as `perPage`), the empty state, or data rows. Rows have a top border, a hover tint, and a primary tint when selected (source: pkg:src/components/MTable.vue:355-428).
- Extra columns: a leading checkbox column with `selectable`; a trailing column when the `#row-actions` slot is used (source: pkg:src/components/MTable.vue:241-243; pkg:src/components/MTable.vue:349).
- Footer: always an `MPagination` fed with `page`, `perPage` and the total count; there is no record counter in this component (source: pkg:src/components/MTable.vue:435-442).
- Slots: `#toolbar`, `#empty` (replaces icon and text), `#row-actions` (`{ row }`), and one cell slot per column named `cell-<key>` with `{ row, value, col }`. Cell slots are dynamic names, so they do not appear in the generated API table (source: pkg:src/components/MTable.vue:285; pkg:src/components/MTable.vue:388; pkg:src/components/MTable.vue:420-422; pkg:src/components/MTable.vue:425).
- A cell without a slot shows the value, or an em dash when it is `null` or `undefined` (a `0` or empty string is shown as is) (source: pkg:src/components/MTable.vue:421).

## Behavior

- Sort: clicking a sortable header cycles ascending, descending, off. Only one column is sorted at a time. The comparison turns both values into strings and uses locale-aware numeric comparison that ignores case and accents, so `"10"` sorts after `"9"` but real numbers and dates are compared as text (source: pkg:src/components/MTable.vue:109-119; pkg:src/components/MTable.vue:148-158).
- Search (client mode): case-insensitive substring match over the stringified values of every column in `columns`, not the text your cell slots render. Whitespace around the query is not trimmed for matching (an all-space query does nothing, but `"a "` requires the trailing space) (source: pkg:src/components/MTable.vue:138-146).
- Search or sort returns the client table to page 1 (source: pkg:src/components/MTable.vue:173-175).
- Paging in client mode is internal state; the `page` prop and `update:page` are used only when `serverSide` is true. In client mode you cannot set the page from outside (source: pkg:src/components/MTable.vue:122-130; pkg:src/components/MTable.vue:167-171).
- Server mode: the component never filters or slices `rows`; it shows exactly what you pass and emits `fetch` with `{ page, perPage, search, sortKey, sortDir }` once on mount and after each change of search, sort or page. `total` drives the pager (source: pkg:src/components/MTable.vue:133-134; pkg:src/components/MTable.vue:163-168; pkg:src/components/MTable.vue:190-204).
- Selection: `v-model` is the array of selected row objects; rows are matched by `rowKey` (default `id`), so a refreshed copy of the same row stays selected. Selection survives paging and searching. The header checkbox (with an indeterminate state) acts only on the rows of the current page (source: pkg:src/components/MTable.vue:206-238).
- Row click: by default a click on a row emits `rowClick` with the row, even with `selectable`; the checkbox cell and the actions cell stop propagation. With `selectOnRowClick` a click toggles the selection and `rowClick` is not emitted (source: pkg:src/components/MTable.vue:407-414; pkg:src/components/MTable.vue:424; lib@9a05736:CHANGELOG.md:706).
- Rows are keyed by `row[rowKey]`; rows without a unique key value break selection and row reuse (source: pkg:src/components/MTable.vue:400; pkg:src/components/MTable.vue:212-217).
- The table renders every row on the current page; there is no virtualization (source: pkg:src/components/MTable.vue:397-428).

## Styling

- Everything is utility classes on M3 roles: `border-outline-variant`, `bg-surface-container-lowest` (toolbar, footer), `bg-surface-container-high` (header), `text-on-surface`, `text-on-surface-variant`, `bg-primary/6` for selected rows, `bg-primary/12` for the count pill (source: pkg:src/components/MTable.vue:258-309; pkg:src/components/MTable.vue:294-299; pkg:src/components/MTable.vue:404).
- There is no `variant`, `density` or `color` prop. Put your own `class` on the root for width and margin; do not restyle inner classes from outside (inferred from source: pkg:src/components/MTable.vue:257-258).
- Text roles: header `text-label-medium`, cells `text-body-medium` (source: pkg:src/components/MTable.vue:322; pkg:src/components/MTable.vue:418).

## Accessibility

- It renders a native `<table>` with `<thead>`, `<tbody>`, `<th>` and `<td>`, so row and column semantics come for free (source: pkg:src/components/MTable.vue:305-431).
- There is no `<caption>` or `aria-label` on the table, no `aria-sort` on sorted headers and no `aria-busy` while loading. Sortable headers are `<th>` elements with a click handler only: they are not focusable and cannot be sorted with the keyboard. Rows are clickable with the mouse only (no tab stop, no Enter) (inferred from source: pkg:src/components/MTable.vue:317-329; pkg:src/components/MTable.vue:398-408).
- The search input has only a placeholder (no `aria-label`); its clear button is named from `M3Locale.clearSearch`; the placeholder comes from `searchPlaceholder` or `M3Locale.search` (source: pkg:src/components/MTable.vue:268-276; lib@9a05736:CHANGELOG.md:403).
- Row and header checkboxes are `MCheckbox` without a label of their own, so screen readers hear an unnamed checkbox (inferred from source: pkg:src/components/MTable.vue:310-315; pkg:src/components/MTable.vue:410-413).
- Locale keys used: `search`, `clearSearch`, `noResults`, `selectedCount` (source: pkg:src/components/MTable.vue:271; pkg:src/components/MTable.vue:275; pkg:src/components/MTable.vue:298; pkg:src/components/MTable.vue:390).
- Touch: rows are about 48px (`py-3` plus text), checkboxes are the `MCheckbox` size; sort targets are header cells (source: pkg:src/components/MTable.vue:418).

## SSR / Nuxt

- Auto-imported as `<MTable>`. It renders on the server without a DOM; the library's SSR test renders it with one column and one row (source: pkg:src/__tests__/ssr.test.ts:25).
- With `serverSide`, `fetch` fires after mount, so the first request starts on the client after hydration; for server-rendered data, pass the first page in `rows` and `total` yourself and ignore the first `fetch` if it repeats the same query (source: pkg:src/components/MTable.vue:190-193).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MTable } from '@m3ui-vue/m3ui-vue'

interface Column { key: string; label: string; sortable?: boolean; width?: string; align?: 'left' | 'center' | 'right' }

const columns: Column[] = [
  { key: 'sku', label: 'SKU' },
  { key: 'name', label: 'Nazwa' },
  { key: 'qty', label: 'Ilość', align: 'right' },
]
const rows = [
  { id: 1, sku: 'A-100', name: 'Kubek', qty: 12 },
  { id: 2, sku: 'B-200', name: 'Talerz', qty: 4 },
]
</script>

<template>
  <MTable :columns="columns" :rows="rows" :searchable="false" />
</template>
```

### Typical: sortable, search, selection, row actions

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTable, MIconButton } from '@m3ui-vue/m3ui-vue'

interface Row { id: number; name: string; location: string; qty: number }

interface Column { key: string; label: string; sortable?: boolean; width?: string; align?: 'left' | 'center' | 'right' }

const columns: Column[] = [
  { key: 'name', label: 'Produkt', sortable: true },
  { key: 'location', label: 'Lokalizacja', sortable: true },
  { key: 'qty', label: 'Ilość', sortable: true, align: 'right', width: '120px' },
]
const props = defineProps<{ rows: Row[] }>()
const selected = ref<Row[]>([])

function open(row: Row) {
  console.log('otwórz', row.id)
}
</script>

<template>
  <MTable
    v-model="selected"
    :columns="columns"
    :rows="props.rows"
    selectable
    :per-page="25"
    search-placeholder="Szukaj produktu"
    @row-click="(row) => open(row as Row)"
  >
    <template #cell-qty="{ value }">
      <span class="tabular-nums">{{ value }}</span>
    </template>
    <template #row-actions="{ row }">
      <MIconButton icon="edit" label="Edytuj" @click="open(row as Row)" />
    </template>
    <template #empty>
      <p class="text-body-medium text-on-surface-variant">Brak produktów do pokazania.</p>
    </template>
  </MTable>
</template>
```

### Advanced: server-side paging, sorting and search

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTable } from '@m3ui-vue/m3ui-vue'

interface FetchParams { page: number; perPage: number; search: string; sortKey: string; sortDir: 'asc' | 'desc' | '' }

const props = defineProps<{
  load: (params: FetchParams, signal: AbortSignal) => Promise<{ items: Record<string, unknown>[]; total: number }>
}>()

interface Column { key: string; label: string; sortable?: boolean; width?: string; align?: 'left' | 'center' | 'right' }

const columns: Column[] = [
  { key: 'number', label: 'Numer', sortable: true },
  { key: 'status', label: 'Status' },
  { key: 'createdAt', label: 'Utworzono', sortable: true },
]
const rows = ref<Record<string, unknown>[]>([])
const total = ref(0)
const page = ref(1)
const loading = ref(false)
let controller: AbortController | null = null
let last = ''

async function onFetch(params: FetchParams) {
  // Zmiana wyszukiwania lub sortowania wraca na pierwszą stronę (komponent sam tego nie robi dla `page`).
  const query = `${params.search}|${params.sortKey}|${params.sortDir}`
  const changed = last !== '' && query !== last
  last = query
  const target = changed ? 1 : params.page
  if (target !== page.value) {
    page.value = target
    if (changed) return // zmiana strony wywoła kolejne zdarzenie fetch
  }
  controller?.abort()
  controller = new AbortController()
  loading.value = true
  try {
    const result = await props.load({ ...params, page: target }, controller.signal)
    rows.value = result.items
    total.value = result.total
  } catch (error) {
    if ((error as Error).name !== 'AbortError') throw error
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <MTable
    v-model:page="page"
    :columns="columns"
    :rows="rows"
    :total="total"
    :loading="loading"
    :per-page="20"
    server-side
    @fetch="onFetch"
  />
</template>
```

### Scenario: manager's order list with row click

```vue
<script setup lang="ts">
import { MTable, MButton } from '@m3ui-vue/m3ui-vue'

// Wiersze to widok z własnych danych (np. z useWarehouseData), mapowany na te klucze.
const props = defineProps<{ rows: { id: string; number: string; status: string; basket: string }[] }>()
const emit = defineEmits<{ open: [id: string] }>()

interface Column { key: string; label: string; sortable?: boolean; width?: string; align?: 'left' | 'center' | 'right' }

const columns: Column[] = [
  { key: 'number', label: 'Numer', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'basket', label: 'Koszyk' },
]
</script>

<template>
  <MTable
    :columns="columns"
    :rows="props.rows"
    :per-page="25"
    search-placeholder="Szukaj zamówienia"
    empty-text="Brak zamówień"
    @row-click="(row) => emit('open', String(row.id))"
  >
    <template #cell-status="{ value }">
      <!-- Nazwa statusu dokładnie jak w Base, bez skracania. -->
      <span class="block max-w-64 truncate" :title="String(value)">{{ value }}</span>
    </template>
    <template #row-actions="{ row }">
      <MButton variant="text" @click="emit('open', String(row.id))">Szczegóły</MButton>
    </template>
  </MTable>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const columns = [
  { key: 'name', label: 'Nazwa', sortable: true },
  { key: 'qty', label: 'Ilość', align: 'right' as const },
]
const rows = [{ id: 1, name: 'Kubek', qty: 12 }]
</script>

<template>
  <MTable :columns="columns" :rows="rows" />
</template>
```

## Pitfalls

- The count pill appends a literal `s` when more than one row is selected (`selectedText` + `s`), in every locale. With a Polish text this gives "3 zaznaczones". There is no prop to turn the plural off and the pill cannot be hidden while `selectable` is on; if the wording matters, pick a `selectedText` that reads correctly with an `s` appended, or keep the pill and add your own count in `#toolbar` (source: pkg:src/components/MTable.vue:298; pkg:src/composables/useLocale.ts:641).
- In server mode, a new search or sort resets only an internal page counter, but the page sent in `fetch` comes from the `page` prop. If you are on page 3 and type a query, `fetch` still carries `page: 3`; reset your own `page` to 1 when search or sort changed, and treat the handler as idempotent because a page change triggers another `fetch` (source: pkg:src/components/MTable.vue:124-130; pkg:src/components/MTable.vue:195-204).
- Server-side search emits `fetch` on every keystroke, with no debounce. Debounce and cancel in your handler (source: pkg:src/components/MTable.vue:195-199).
- `page` and `update:page` do nothing in client mode (source: pkg:src/components/MTable.vue:124-130).
- Sorting is textual: numbers and dates sort by their string form (numeric-aware for digits in text, not for decimals with commas or ISO dates in other formats). Pre-sort in `serverSide` mode, or pass sortable-ready strings (source: pkg:src/components/MTable.vue:152-155).
- The row-actions column is detected through `useSlots()` inside a `computed`, which Vue does not re-evaluate when a slot appears or disappears later (for example `v-if` on `<template #row-actions>`). The library fixed exactly this in `MDataTable`; `MTable` still has the cached form, so keep the slot static or key the table (inferred from source: pkg:src/components/MTable.vue:241-254; lib@9a05736:CHANGELOG.md:983).
- A row click with `selectable` and `selectOnRowClick` does not emit `rowClick`; pick one meaning per table (source: pkg:src/components/MTable.vue:407).
- The `rowClick` handler also fires for clicks on links or buttons inside cell slots (only the checkbox and actions cells stop propagation); stop the click event in your own controls (source: pkg:src/components/MTable.vue:407; pkg:src/components/MTable.vue:415-423).
- The package exports the `TableFetchParams` type but not `TableColumn` from its entry point (`dist/index.d.ts` lists the first only); declare your own column interface or infer it from the `columns` prop (source: pkg:dist/index.d.ts:309).
- The skeleton always draws `perPage` rows, so a large `perPage` gives a tall skeleton (source: pkg:src/components/MTable.vue:357-359).
- Every row of the current page is in the DOM; do not set `perPage` to thousands (source: pkg:src/components/MTable.vue:167-171).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/tables/MTable.vue; site: https://m3ui.dev/components/tables/mtable.
- Example apps that use it: `dashboard` (https://m3ui.dev/examples).
