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
keywords: [table, data table, grid, sortable table, search, pagination, row selection, server side, rows, columns]
sources:
  - "pkg:src/composables/_countLabel.ts:1-10"
  - "pkg:src/components/MTable.vue"
  - "pkg:src/components/MDataTable.vue"
  - "pkg:dist/index.d.ts"
  - "pkg:src/components/MPagination.vue"
  - "pkg:src/components/MTreeTable.vue"
  - "pkg:src/components/MVirtualTable.vue"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:src/__tests__/iconButtonNames.test.ts"
  - "lib@cdd6293:CHANGELOG.md"
  - "docs@e5c48b9:src/pages/components/tables/MTable.vue"
verified: { by: "update-1.13.0", at: "2026-12-05", method: "source-read" }
---

## Summary

A plain data table with sortable columns, a built-in search box, client-side pagination, optional row selection with checkboxes, and a `serverSide` mode that hands search, sort and paging to your backend through the `fetch` event (source: pkg:src/components/MTable.vue:3-16).

## Usage

### When to use

- A modest list of records (hundreds, not thousands) on a wide screen: orders, products, users, with one search box and a few sortable columns.
- Rows that can be selected for a bulk action while still being opened on click (selection is by checkbox by default) (source: pkg:src/components/MTable.vue:70-85; lib@cdd6293:CHANGELOG.md:1561).
- Data that lives on a server: use `serverSide` with `total` and handle `fetch` (source: pkg:src/components/MTable.vue:92-95; pkg:src/components/MTable.vue:229-256).

### When not to use

- Column resizing, column toggle, expandable rows, striping, density, sticky header or CSV export: `MDataTable` (a superset of this component) (source: pkg:src/components/MDataTable.vue:3-6).
- Thousands of rows without paging: `MVirtualTable` (renders only the visible rows, no search).
- Nested rows (folders, org charts): `MTreeTable`.
- A phone screen in the warehouse: a table scrolls sideways inside a rounded box (`overflow-x-auto`) and rows are about 48px; for narrow screens prefer `MList` with `MListItem` rows (source: pkg:src/components/MTable.vue:425) (inferred from source: pkg:src/components/MTable.vue:529-548).
- Material 3 has no data table component; this one is built from M3 roles (surface containers, outline-variant borders, state layers) and is not a port of a spec (inferred from source: pkg:src/components/MTable.vue:350-430).

## Anatomy and variants

- Root: a bordered box (`rounded-sm border border-outline-variant`) with three bands: toolbar, scrollable `<table>`, footer (source: pkg:src/components/MTable.vue:350-596).
- Toolbar (shown when `searchable`, default true, or when the `#toolbar` slot is used): a pill search field with a clear button, your `#toolbar` content, and a pill with the selected count when `selectable` and something is selected (source: pkg:src/components/MTable.vue:353-393).
- Header row on `surface-container-high`. A column is `{ key, label, sortable?, width?, align? }`; `align` is `left` (default), `center` or `right`; `width` is any CSS width applied to the `<th>` (source: pkg:src/components/MTable.vue:33-45; pkg:src/components/MTable.vue:430-453).
- Body states: skeleton rows while `loading` (as many as `perPage`), the empty state, or data rows. Rows have a top border, a hover tint, and a primary tint when selected (source: pkg:src/components/MTable.vue:463-578).
- Extra columns: a leading checkbox column with `selectable`; a trailing column when the `#row-actions` slot is used (source: pkg:src/components/MTable.vue:301-305; pkg:src/components/MTable.vue:456).
- `checkboxes` (with `selectable`): `always` (default) shows every row checkbox; `hover` hides them while nothing is selected and shows a row's checkbox on hover or focus, and all of them once anything is selected; touch screens always show them (since 1.10.0; source: pkg:src/components/MTable.vue:76-81; pkg:src/components/MTable.vue:131; pkg:src/components/MTable.vue:295).
- Footer: always an `MPagination` fed with `page`, `perPage` and the total count; there is no record counter in this component (source: pkg:src/components/MTable.vue:585-594).
- Slots: `#toolbar`, `#empty` (replaces icon and text), `#row-actions` (`{ row }`), and one cell slot per column named `cell-<key>` with `{ row, value, col }`. Cell slots are dynamic names, so they do not appear in the generated API table (source: pkg:src/components/MTable.vue:377; pkg:src/components/MTable.vue:502; pkg:src/components/MTable.vue:541-543; pkg:src/components/MTable.vue:546).
- A cell without a slot shows the value, or an em dash when it is `null` or `undefined` (a `0` or empty string is shown as is) (source: pkg:src/components/MTable.vue:542).

## Behavior

- Sort: clicking a sortable header cycles ascending, descending, off. Only one column is sorted at a time. The comparison turns both values into strings and uses locale-aware numeric comparison that ignores case and accents, so `"10"` sorts after `"9"` but real numbers and dates are compared as text (source: pkg:src/components/MTable.vue:161-171; pkg:src/components/MTable.vue:200-210).
- Search (client mode): case-insensitive substring match over the stringified values of every column in `columns`, not the text your cell slots render. Whitespace around the query is not trimmed for matching (an all-space query does nothing, but `"a "` requires the trailing space) (source: pkg:src/components/MTable.vue:190-198).
- Search or sort returns the client table to page 1 (source: pkg:src/components/MTable.vue:225-227).
- Paging in client mode is internal state; the `page` prop and `update:page` are used only when `serverSide` is true. In client mode you cannot set the page from outside (source: pkg:src/components/MTable.vue:174-182; pkg:src/components/MTable.vue:219-223).
- Server mode: the component never filters or slices `rows`; it shows exactly what you pass and emits `fetch` with `{ page, perPage, search, sortKey, sortDir }` once on mount and after each change of search, sort or page. `total` drives the pager (source: pkg:src/components/MTable.vue:185-186; pkg:src/components/MTable.vue:215-220; pkg:src/components/MTable.vue:242-256).
- Selection: `v-model` is the array of selected row objects; rows are matched by `rowKey` (default `id`), so a refreshed copy of the same row stays selected. Selection survives paging and searching. The header checkbox (with an indeterminate state) acts only on the rows of the current page (source: pkg:src/components/MTable.vue:258-290).
- Row click: by default a click on a row emits `rowClick` with the row, even with `selectable`; the checkbox cell and the actions cell stop propagation. With `selectOnRowClick` a click toggles the selection and `rowClick` is not emitted (source: pkg:src/components/MTable.vue:526-535; pkg:src/components/MTable.vue:545; lib@cdd6293:CHANGELOG.md:1561).
- Rows are keyed by `row[rowKey]`; rows without a unique key value break selection and row reuse (source: pkg:src/components/MTable.vue:514; pkg:src/components/MTable.vue:264-269).
- The table renders every row on the current page; there is no virtualization (source: pkg:src/components/MTable.vue:511-578).

## Styling

- Everything is utility classes on M3 roles: `border-outline-variant`, `bg-surface-container-lowest` (toolbar, footer), `bg-surface-container-high` (header), `text-on-surface`, `text-on-surface-variant`, `bg-primary/6` for selected rows, `bg-primary/12` for the count pill (source: pkg:src/components/MTable.vue:350-430; pkg:src/components/MTable.vue:386-391; pkg:src/components/MTable.vue:523).
- There is no `variant`, `density` or `color` prop. Put your own `class` on the root for width and margin; do not restyle inner classes from outside (inferred from source: pkg:src/components/MTable.vue:349-350).
- Text roles: header `text-label-medium`, cells `text-body-medium` (source: pkg:src/components/MTable.vue:445; pkg:src/components/MTable.vue:539).

## Accessibility

- It renders a native `<table>` with `<thead>`, `<tbody>`, `<th>` and `<td>`, so row and column semantics come for free (source: pkg:src/components/MTable.vue:426-581).
- There is no `<caption>` or `aria-label` on the table, no `aria-sort` on sorted headers and no `aria-busy` while loading. Sortable headers are `<th>` elements with a click handler only: they are not focusable and cannot be sorted with the keyboard. Rows are clickable with the mouse only (no tab stop, no Enter) (inferred from source: pkg:src/components/MTable.vue:440-453; pkg:src/components/MTable.vue:512-527).
- The search input has only a placeholder (no `aria-label`); its clear button is named from `M3Locale.clearSearch`; the placeholder comes from `searchPlaceholder` or `M3Locale.search` (source: pkg:src/components/MTable.vue:360-368; lib@cdd6293:CHANGELOG.md:1258).
- Row and header checkboxes are `MCheckbox` without a label of their own, so screen readers hear an unnamed checkbox (inferred from source: pkg:src/components/MTable.vue:431-438; pkg:src/components/MTable.vue:529-534).
- Locale keys used: `search`, `clearSearch`, `noResults`, `selectedCount` (source: pkg:src/components/MTable.vue:363; pkg:src/components/MTable.vue:367; pkg:src/components/MTable.vue:390; pkg:src/components/MTable.vue:504).
- Touch: rows are about 48px (`py-3` plus text), checkboxes are the `MCheckbox` size; sort targets are header cells (source: pkg:src/components/MTable.vue:539).

## SSR / Nuxt

- Auto-imported as `<MTable>`. It renders on the server without a DOM; the library's SSR test renders it with one column and one row (source: pkg:src/__tests__/ssr.test.ts:45).
- With `serverSide`, `fetch` fires after mount, so the first request starts on the client after hydration; for server-rendered data, pass the first page in `rows` and `total` yourself and ignore the first `fetch` if it repeats the same query (source: pkg:src/components/MTable.vue:242-245).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MTable } from '@m3ui-vue/m3ui-vue'

interface Column { key: string; label: string; sortable?: boolean; width?: string; align?: 'left' | 'center' | 'right' }

const columns: Column[] = [
  { key: 'sku', label: 'SKU' },
  { key: 'name', label: 'Name' },
  { key: 'qty', label: 'Quantity', align: 'right' },
]
const rows = [
  { id: 1, sku: 'A-100', name: 'Mug', qty: 12 },
  { id: 2, sku: 'B-200', name: 'Plate', qty: 4 },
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
  { key: 'name', label: 'Product', sortable: true },
  { key: 'location', label: 'Location', sortable: true },
  { key: 'qty', label: 'Quantity', sortable: true, align: 'right', width: '120px' },
]
const props = defineProps<{ rows: Row[] }>()
const selected = ref<Row[]>([])

function open(row: Row) {
  console.log('open', row.id)
}
</script>

<template>
  <MTable
    v-model="selected"
    :columns="columns"
    :rows="props.rows"
    selectable
    checkboxes="hover"
    :per-page="25"
    search-placeholder="Search products"
    @row-click="(row) => open(row as Row)"
  >
    <template #cell-qty="{ value }">
      <span class="tabular-nums">{{ value }}</span>
    </template>
    <template #row-actions="{ row }">
      <MIconButton icon="edit" label="Edit" @click="open(row as Row)" />
    </template>
    <template #empty>
      <p class="text-body-medium text-on-surface-variant">No products to show.</p>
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
  { key: 'number', label: 'Number', sortable: true },
  { key: 'status', label: 'Status' },
  { key: 'createdAt', label: 'Created', sortable: true },
]
const rows = ref<Record<string, unknown>[]>([])
const total = ref(0)
const page = ref(1)
const loading = ref(false)
let controller: AbortController | null = null
let last = ''

async function onFetch(params: FetchParams) {
  // A search or sort change resets to page 1 (the component does not reset `page` itself).
  const query = `${params.search}|${params.sortKey}|${params.sortDir}`
  const changed = last !== '' && query !== last
  last = query
  const target = changed ? 1 : params.page
  if (target !== page.value) {
    page.value = target
    if (changed) return // the page change triggers another fetch event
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

const props = defineProps<{ rows: { id: string; number: string; status: string; basket: string }[] }>()
const emit = defineEmits<{ open: [id: string] }>()

interface Column { key: string; label: string; sortable?: boolean; width?: string; align?: 'left' | 'center' | 'right' }

const columns: Column[] = [
  { key: 'number', label: 'Number', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'basket', label: 'Basket' },
]
</script>

<template>
  <MTable
    :columns="columns"
    :rows="props.rows"
    :per-page="25"
    search-placeholder="Search orders"
    empty-text="No orders"
    @row-click="(row) => emit('open', String(row.id))"
  >
    <template #cell-status="{ value }">
      <span class="block max-w-64 truncate" :title="String(value)">{{ value }}</span>
    </template>
    <template #row-actions="{ row }">
      <MButton variant="text" @click="emit('open', String(row.id))">Details</MButton>
    </template>
  </MTable>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'qty', label: 'Quantity', align: 'right' as const },
]
const rows = [{ id: 1, name: 'Mug', qty: 12 }]
</script>

<template>
  <MTable :columns="columns" :rows="rows" />
</template>
```

## Pitfalls

- Since 1.11.1 the count pill follows the locale's plural rules: `selectedCount` is a template with `{count}` ("3 ausgewählt" with `deLocale`). A bare word passed to `selected-text` is shown after the number unchanged, for every count, so pass a template (`selected-text="Selected: {count}"` or a plural block) rather than a single word. The pill cannot be hidden while `selectable` is on (source: pkg:src/components/MTable.vue:390; pkg:src/composables/_countLabel.ts:8-10; pkg:src/composables/useLocale.ts:1984).
- In server mode, a new search or sort resets only an internal page counter, but the page sent in `fetch` comes from the `page` prop. If you are on page 3 and type a query, `fetch` still carries `page: 3`; reset your own `page` to 1 when search or sort changed, and treat the handler as idempotent because a page change triggers another `fetch` (source: pkg:src/components/MTable.vue:176-182; pkg:src/components/MTable.vue:247-256).
- Server-side search emits `fetch` on every keystroke, with no debounce. Debounce and cancel in your handler (source: pkg:src/components/MTable.vue:247-251).
- `page` and `update:page` do nothing in client mode (source: pkg:src/components/MTable.vue:176-182).
- Sorting is textual: numbers and dates sort by their string form (numeric-aware for digits in text, not for decimals with commas or ISO dates in other formats). Pre-sort in `serverSide` mode, or pass sortable-ready strings (source: pkg:src/components/MTable.vue:204-207).
- The row-actions column is detected through `useSlots()` inside a `computed`, which Vue does not re-evaluate when a slot appears or disappears later (for example `v-if` on `<template #row-actions>`). The library fixed exactly this in `MDataTable`; `MTable` still has the cached form, so keep the slot static or key the table (inferred from source: pkg:src/components/MTable.vue:301-346; lib@cdd6293:CHANGELOG.md:1838).
- A row click with `selectable` and `selectOnRowClick` does not emit `rowClick`; pick one meaning per table (source: pkg:src/components/MTable.vue:526).
- The `rowClick` handler also fires for clicks on links or buttons inside cell slots (only the checkbox and actions cells stop propagation); stop the click event in your own controls (source: pkg:src/components/MTable.vue:526; pkg:src/components/MTable.vue:536-544).
- The package exports the `TableFetchParams` type but not `TableColumn` from its entry point (`dist/index.d.ts` lists the first only); declare your own column interface or infer it from the `columns` prop (source: pkg:dist/index.d.ts:511).
- **Server mode draws "no results" until the first response**: `fetch` is emitted in `onMounted`, so the server HTML and the first client paint show the empty state (`py-14`) while `rows` is empty and `loading` is `false`. Start with `:loading="true"` to show the skeleton instead (source: pkg:src/components/MTable.vue:242-245; pkg:src/components/MTable.vue:494-510).
- **Headers do not wrap, cells do**: header `<th>` cells are `whitespace-nowrap` and only `width` (inline on the `<th>`) is configurable (no `minWidth`, no resize); body cells have no `truncate`, so truncate inside a `#cell-<key>` slot when rows must stay one line (source: pkg:src/components/MTable.vue:440-453; pkg:src/components/MTable.vue:536-544).
- The skeleton always draws `perPage` rows, so a large `perPage` gives a tall skeleton (source: pkg:src/components/MTable.vue:465-467).
- Every row of the current page is in the DOM; do not set `perPage` to thousands (source: pkg:src/components/MTable.vue:219-223).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/tables/MTable.vue; site: https://m3ui.dev/components/tables/mtable.
- Example apps that use it: `dashboard` (https://m3ui.dev/examples).
