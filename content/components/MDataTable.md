---
name: MDataTable
category: tables
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDataTable }
related: [MTable, MVirtualTable, MTreeTable, MPagination, MList, MSkeleton, MEmptyState, MCheckbox, MIconButton]
keywords: [data table, table, grid, datagrid, sortable, column resize, column toggle, expandable rows, striped, dense, sticky header, server side, tabela, tabela danych, kolumny, rozwijane wiersze, sortowanie, zaznaczanie, panel kierownika, stronicowanie]
sources:
  - "pkg:src/components/MDataTable.vue"
  - "pkg:src/components/MTable.vue"
  - "pkg:src/components/MPagination.vue"
  - "pkg:dist/index.d.ts"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/tables/MDataTable.vue"
  - "packio@f05b3c5:app/components/admin/AdminDataTable.vue"
  - "packio:CLAUDE.md"
verified: { by: "B4", at: "2026-11-27", method: "test-read" }
---

## Summary

The feature-rich table: everything `MTable` does (sort, search, paging, checkbox selection, `serverSide` mode) plus resizable and hideable columns, striped and dense rows, a sticky header, expandable detail rows, a reserved minimum height, a record counter and a CSV export button (source: pkg:src/components/MDataTable.vue:2-5; pkg:src/components/MDataTable.vue:46-119).

## Usage

### When to use

- A manager-side list on a wide screen with several columns, selectable rows and a detail area per row (`#row-expand`) (source: pkg:src/components/MDataTable.vue:9; pkg:src/components/MDataTable.vue:558-568).
- Users should hide columns or drag column widths (`columnToggle`, per-column `resizable`) (source: pkg:src/components/MDataTable.vue:83-84; pkg:src/components/MDataTable.vue:474-478).
- Data paged on a server: `serverSide` with `total` and the `fetch` event (source: pkg:src/components/MDataTable.vue:87-92; pkg:src/components/MDataTable.vue:237-262).

### When not to use

- A simple list with search and paging only: `MTable` (lighter, no footer counter).
- Thousands of rows with no paging: `MVirtualTable`.
- Nested rows: `MTreeTable`.
- Phones and scanner screens: the table is wide and pointer-oriented; use `MList` with `MListItem` rows.
- Material 3 has no data table; the component is built from M3 surface and outline roles, not from a spec (inferred from source: pkg:src/components/MDataTable.vue:404-448).

## Anatomy and variants

- Root: bordered box with toolbar, scrollable `<table>`, footer (source: pkg:src/components/MDataTable.vue:404-582).
- Toolbar (shown when `searchable`, `columnToggle`, `exportable` or `#toolbar` is present): search pill, `#toolbar` slot, selected-count pill, column-toggle icon button, CSV icon button (source: pkg:src/components/MDataTable.vue:407-442).
- Column: `{ key, label, sortable?, filterable?, resizable?, width?, minWidth?, align?, pinned?, hidden? }`. `hidden` removes a column from the start; users can also hide columns through `columnToggle` (source: pkg:src/components/MDataTable.vue:26-37; pkg:src/components/MDataTable.vue:175-177).
- `pinned` and `filterable` are declared in the type but nothing else in the component reads them: the file contains no pinning or per-column filter code (searched the file for both names; only the type declaration matches) (inferred from source: pkg:src/components/MDataTable.vue:30-35).
- Density: `dense` uses smaller paddings and row heights (36px skeleton estimate against 48px) (source: pkg:src/components/MDataTable.vue:301-302; pkg:src/components/MDataTable.vue:449-481).
- `striped` gives even rows `surface-container-lowest` (source: pkg:src/components/MDataTable.vue:526).
- `stickyHeader` adds `sticky top-0` to the `<thead>` (source: pkg:src/components/MDataTable.vue:447).
- `expandable` needs the `#row-expand` slot; it adds a first column with a chevron button and a second `<tr>` under every row (source: pkg:src/components/MDataTable.vue:163-164; pkg:src/components/MDataTable.vue:449; pkg:src/components/MDataTable.vue:531-568).
- Slots: `#toolbar`, `#empty`, `#row-actions` (`{ row }`), `#row-expand` (`{ row }`), and per-column cell slots `cell-<key>` with `{ row, value, col }`; the last are dynamic names missing from the generated API table (source: pkg:src/components/MDataTable.vue:419; pkg:src/components/MDataTable.vue:509; pkg:src/components/MDataTable.vue:549-551; pkg:src/components/MDataTable.vue:554; pkg:src/components/MDataTable.vue:563).
- Footer: `<count> <recordsText ?? locale recordCount>` on the left (an `s` is appended unless the count is 1), `MPagination` on the right (source: pkg:src/components/MDataTable.vue:576-581).

## Behavior

- Sorting, searching, paging, selection and `rowClick` follow the same rules as `MTable`: sort cycles asc, desc, off with textual numeric-aware comparison; search matches the stringified values of the visible columns, so hidden columns are not searched; selection is by row object matched on `rowKey`, kept across pages; the header checkbox acts on the current page; a row click emits `rowClick` unless `selectOnRowClick` makes it toggle selection (source: pkg:src/components/MDataTable.vue:179-213; pkg:src/components/MDataTable.vue:264-279; pkg:src/components/MDataTable.vue:529; lib@9a05736:CHANGELOG.md:714).
- Server mode: rows are shown as given, `total` feeds the pager and the counter, and `fetch` carries `{ page, perPage, search, sortKey, sortDir }` once on mount and after each change of search, sort or page (source: pkg:src/components/MDataTable.vue:185-191; pkg:src/components/MDataTable.vue:226-262; lib@9a05736:CHANGELOG.md:1257).
- Expansion: open rows are tracked by `rowKey` in a set, so they stay open across sorting and paging. The panel animates its height over 250ms (`grid-template-rows` from `0fr` to `1fr`). The `#row-expand` content is rendered for every visible row, open or not (source: pkg:src/components/MDataTable.vue:281-287; pkg:src/components/MDataTable.vue:558-568; pkg:src/components/MDataTable.vue:585-597).
- Column toggle: the icon button opens a small absolutely positioned list of checkboxes; it closes only by pressing the button again (no click-away or Escape handler in the file). Hidden state is per instance and not persisted (source: pkg:src/components/MDataTable.vue:171-173; pkg:src/components/MDataTable.vue:428-439) (inferred from source: pkg:src/components/MDataTable.vue:428-439).
- Column resize: a 4px handle on the right edge of a `resizable` header; dragging uses pointer events on `window`, the starting width is 150px unless it was resized before, and the minimum is 60px. The width is applied as an inline pixel width; it is not persisted and there is no keyboard resize (source: pkg:src/components/MDataTable.vue:357-378; pkg:src/components/MDataTable.vue:396-400; pkg:src/components/MDataTable.vue:474-478).
- Minimum height: `minHeight` (CSS value) is set on the table wrapper. While loading, the skeleton draws enough rows to fill it, capped at `perPage`, but only when the value is in `px` or `rem`; with any other unit, or none, it draws `perPage` rows. The empty state always keeps at least 200px, or the `minHeight` minus a header height when given in `px` or `rem` (source: pkg:src/components/MDataTable.vue:301-355; pkg:src/components/MDataTable.vue:445; lib@9a05736:CHANGELOG.md:1000-1012).
- Export: the button builds a CSV from the visible columns and all filtered and sorted rows (all pages in client mode, only the rows you passed in server mode), downloads it as `data.csv`, and quotes only values containing a comma or a quote (a value with a line break is not quoted). The file has no BOM, so Excel may misread non-ASCII text (source: pkg:src/components/MDataTable.vue:380-394).
- Row-actions and row-expand slots are detected on every render, so they can appear and disappear (`v-if` on the template) (source: pkg:src/components/MDataTable.vue:154-164; lib@9a05736:CHANGELOG.md:983).
- Every visible row is in the DOM; there is no virtualization (source: pkg:src/components/MDataTable.vue:520-569).

## Styling

- Same M3 role utilities as `MTable`: `border-outline-variant`, `bg-surface-container-high` header, `bg-surface-container-lowest` toolbar and footer, `bg-primary/6` selected rows, `shadow-elevation-3` on the column menu (source: pkg:src/components/MDataTable.vue:404-448; pkg:src/components/MDataTable.vue:430).
- Size and density are props (`dense`, `minHeight`, column `width`/`minWidth`), not classes. Set the table's own width with a `class` on the root (inferred from source: pkg:src/components/MDataTable.vue:404).
- Expansion animation is a scoped CSS rule (`.dt-expand-grid`); do not override it from outside (source: pkg:src/components/MDataTable.vue:585-597).

## Accessibility

- Native `<table>`, `<thead>`, `<th>`, `<td>`, so structure is exposed (source: pkg:src/components/MDataTable.vue:446-572).
- Not provided: table caption or label, `aria-sort`, `aria-busy`, focusable sortable headers, keyboard row activation, keyboard column resize. Sorting and row clicks are mouse and touch only (inferred from source: pkg:src/components/MDataTable.vue:453-472; pkg:src/components/MDataTable.vue:521-530).
- Icon buttons are named from the locale: clear search (`clearSearch`), column toggle (`columnsLabel` or `columns`), export (`exportLabel` or `exportCsv`), row expander (`expandLabel` or `expand`) (source: pkg:src/components/MDataTable.vue:414; pkg:src/components/MDataTable.vue:429; pkg:src/components/MDataTable.vue:441; pkg:src/components/MDataTable.vue:534; lib@9a05736:CHANGELOG.md:403).
- The expander has the same label open and closed and no `aria-expanded` (inferred from source: pkg:src/components/MDataTable.vue:532-539).
- Checkboxes (header and rows, and in the column menu) are `MCheckbox` without their own label; the column menu rows wrap the text in a `<label>`, the table checkboxes do not (inferred from source: pkg:src/components/MDataTable.vue:431-437; pkg:src/components/MDataTable.vue:451; pkg:src/components/MDataTable.vue:542).
- The search input has only a placeholder (source: pkg:src/components/MDataTable.vue:413).
- Locale keys used: `search`, `clearSearch`, `selectedCount`, `recordCount`, `columns`, `exportCsv`, `expand`, `noGroup`, `noResults` (source: pkg:src/composables/useLocale.ts:628-648; pkg:src/composables/useLocale.ts:800).

## SSR / Nuxt

- Auto-imported as `<MDataTable>`. It renders without a DOM on the server (the library SSR test renders it with one column and one row); `window` and `document` are touched only inside drag and export handlers (source: pkg:src/__tests__/ssr.test.ts:24; pkg:src/components/MDataTable.vue:361-394).
- In `serverSide` mode `fetch` is emitted after mount, so the first request is made on the client (source: pkg:src/components/MDataTable.vue:247-251).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MDataTable } from '@m3ui-vue/m3ui-vue'

const columns = [
  { key: 'sku', label: 'SKU' },
  { key: 'name', label: 'Nazwa' },
]
const rows = [
  { id: 1, sku: 'A-100', name: 'Kubek' },
  { id: 2, sku: 'B-200', name: 'Talerz' },
]
</script>

<template>
  <MDataTable :columns="columns" :rows="rows" />
</template>
```

### Typical: dense, selection, column toggle, row actions

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDataTable, MIconButton } from '@m3ui-vue/m3ui-vue'

interface Row { id: number; name: string; location: string; qty: number }

const props = defineProps<{ rows: Row[] }>()

const columns = [
  { key: 'name', label: 'Produkt', sortable: true, minWidth: '12rem' },
  { key: 'location', label: 'Lokalizacja', sortable: true },
  { key: 'qty', label: 'Ilość', sortable: true, align: 'right' as const, resizable: true },
]
const selected = ref<Row[]>([])
</script>

<template>
  <MDataTable
    v-model="selected"
    :columns="columns"
    :rows="props.rows"
    selectable
    column-toggle
    dense
    :per-page="25"
    search-placeholder="Szukaj produktu"
    min-height="20rem"
  >
    <template #row-actions="{ row }">
      <MIconButton icon="edit" label="Edytuj" @click="console.log(row)" />
    </template>
  </MDataTable>
</template>
```

### Advanced: expandable rows and server-side data

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDataTable } from '@m3ui-vue/m3ui-vue'

interface Fetch { page: number; perPage: number; search: string; sortKey: string; sortDir: 'asc' | 'desc' | '' }

const props = defineProps<{
  load: (params: Fetch, signal: AbortSignal) => Promise<{ items: Record<string, any>[]; total: number }>
}>()

const columns = [
  { key: 'number', label: 'Numer', sortable: true },
  { key: 'status', label: 'Status' },
  { key: 'lines', label: 'Pozycje', align: 'right' as const },
]
const rows = ref<Record<string, any>[]>([])
const total = ref(0)
const page = ref(1)
const loading = ref(false)
let controller: AbortController | null = null
let last = ''

async function onFetch(params: Fetch) {
  // Zmiana wyszukiwania lub sortowania wraca na pierwszą stronę.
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
  <MDataTable
    v-model:page="page"
    :columns="columns"
    :rows="rows"
    :total="total"
    :loading="loading"
    :per-page="20"
    server-side
    expandable
    @fetch="onFetch"
  >
    <template #row-expand="{ row }">
      <p class="text-body-medium text-on-surface-variant">Szczegóły zamówienia {{ row.number }}</p>
    </template>
  </MDataTable>
</template>
```

### Packio: manager's table with selection and bulk bar in the toolbar

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MDataTable, MButton } from '@m3ui-vue/m3ui-vue'

// Wiersze to widok z własnych danych (np. z useWarehouseData) zmapowany na te klucze.
const props = defineProps<{ rows: { id: string; number: string; status: string; basket: string }[] }>()
const emit = defineEmits<{ open: [id: string]; bulk: [ids: string[]] }>()

const columns = [
  { key: 'number', label: 'Numer', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'basket', label: 'Koszyk' },
]
const selected = ref<typeof props.rows>([])
const ids = computed(() => selected.value.map(row => row.id))
</script>

<template>
  <MDataTable
    v-model="selected"
    :columns="columns"
    :rows="props.rows"
    selectable
    :per-page="25"
    search-placeholder="Szukaj zamówienia"
    empty-text="Brak zamówień"
    @row-click="(row) => emit('open', String(row.id))"
  >
    <template #toolbar>
      <MButton v-if="ids.length" variant="tonal" @click="emit('bulk', ids)">Przekaż do pakowania</MButton>
    </template>
    <template #cell-status="{ value }">
      <!-- Nazwa statusu dokładnie jak w Base; przy braku miejsca wielokropek i pełna nazwa w podpowiedzi. -->
      <span class="block max-w-64 truncate" :title="String(value)">{{ value }}</span>
    </template>
  </MDataTable>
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
  <MDataTable :columns="columns" :rows="rows" striped dense />
</template>
```

## Pitfalls

- `groupBy` does not produce visible groups in the installed source: the grouped map is computed from it but never used by the template, which renders only the current page of rows. The demo page describes group headers, so treat `groupBy` as unreliable and group rows yourself (searched the file; the grouped map appears only at its definition) (inferred from source: pkg:src/components/MDataTable.vue:215-224; pkg:src/components/MDataTable.vue:519-570).
- The selected-count pill and the record counter append a literal `s` when the number is not 1, in every locale (`selectedText`/`recordsText` + `s`). In Polish this gives "3 zaznaczones" and "25 rekords". The counter cannot be hidden, so if that matters, use `MTable` (which has no counter) and show your own count in `#toolbar` (source: pkg:src/components/MDataTable.vue:423; pkg:src/components/MDataTable.vue:578; pkg:src/composables/useLocale.ts:641-642).
- In server mode, a new search or sort does not change the page sent in `fetch` (it comes from the `page` prop), and each page change fires another `fetch`. Reset your `page` to 1 yourself when search or sort changed (see the advanced example) and cancel stale requests (source: pkg:src/components/MDataTable.vue:185-191; pkg:src/components/MDataTable.vue:253-262) (inferred from source: pkg:src/components/MDataTable.vue:253-262).
- Server-side search emits `fetch` on every keystroke with no debounce (source: pkg:src/components/MDataTable.vue:253-257).
- `exportable` downloads a file called `data.csv` with no BOM and incomplete quoting. Packio does not offer CSV export unless asked for (project rule); leave it off (source: pkg:src/components/MDataTable.vue:380-394; packio:CLAUDE.md).
- `stickyHeader` sticks the header inside the table's own horizontal scroll wrapper (`overflow-x-auto`), which has no fixed height, so on a long page it does not follow the page scroll. Put the table in a scrolling container of fixed height to get the effect, and test it (inferred from source: pkg:src/components/MDataTable.vue:445-447).
- With `striped` and `expandable` together the striping can disappear, because the hidden detail row is also a `<tr>` and the `even:` rule counts both (inferred from source: pkg:src/components/MDataTable.vue:526; pkg:src/components/MDataTable.vue:558).
- Detail content is mounted for all visible rows even when closed; keep `#row-expand` cheap and do not start requests in it (source: pkg:src/components/MDataTable.vue:558-568).
- `minHeight` in units other than `px` or `rem` (for example `50vh`) keeps the wrapper height but not the skeleton sizing (source: pkg:src/components/MDataTable.vue:304-314).
- Column widths set by dragging are lost on reload; persist them in your own state (through `usePersistentState` in Packio) if needed. Column visibility also resets and cannot be set from outside except by `hidden` on the column definition (source: pkg:src/components/MDataTable.vue:171-173).
- Packio's earlier admin table (`AdminDataTable`) remembered columns, sorting and page size in a cookie and offered bulk-action bars and a page-size menu; `MDataTable` has none of these (no controlled sort, no page-size choice), so they must be built around it (source: packio@f05b3c5:app/components/admin/AdminDataTable.vue:7-9; packio@f05b3c5:app/components/admin/AdminDataTable.vue:24; packio@f05b3c5:app/components/admin/AdminDataTable.vue:58-67).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/tables/MDataTable.vue; site: https://m3ui.dev/components/tables/mdatatable.
- Example apps that use it: `dashboard` (https://m3ui.dev/examples).
