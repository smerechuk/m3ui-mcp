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
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/tables/MDataTable.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

The feature-rich table: everything `MTable` does (sort, search, paging, checkbox selection, `serverSide` mode) plus resizable and hideable columns, striped and dense rows, a sticky header, expandable detail rows, a reserved minimum height, a record counter and a CSV export button (source: pkg:src/components/MDataTable.vue:2-5; pkg:src/components/MDataTable.vue:46-125).

## Usage

### When to use

- A wide-screen list or admin table with several columns, selectable rows and a detail area per row (`#row-expand`) (source: pkg:src/components/MDataTable.vue:9; pkg:src/components/MDataTable.vue:568-578).
- Users should hide columns or drag column widths (`columnToggle`, per-column `resizable`) (source: pkg:src/components/MDataTable.vue:89-90; pkg:src/components/MDataTable.vue:484-488).
- Data paged on a server: `serverSide` with `total` and the `fetch` event (source: pkg:src/components/MDataTable.vue:93-98; pkg:src/components/MDataTable.vue:244-269).

### When not to use

- A simple list with search and paging only: `MTable` (lighter, no footer counter).
- Thousands of rows with no paging: `MVirtualTable`.
- Nested rows: `MTreeTable`.
- Phones and scanner screens: the table is wide and pointer-oriented; use `MList` with `MListItem` rows.
- Material 3 has no data table; the component is built from M3 surface and outline roles, not from a spec (inferred from source: pkg:src/components/MDataTable.vue:414-458).

## Anatomy and variants

- Root: bordered box with toolbar, scrollable `<table>`, footer (source: pkg:src/components/MDataTable.vue:414-592).
- Toolbar (shown when `searchable`, `columnToggle`, `exportable` or `#toolbar` is present): search pill, `#toolbar` slot, selected-count pill, column-toggle icon button, CSV icon button (source: pkg:src/components/MDataTable.vue:417-452).
- Column: `{ key, label, sortable?, filterable?, resizable?, width?, minWidth?, align?, pinned?, hidden? }`. `hidden` removes a column from the start; users can also hide columns through `columnToggle` (source: pkg:src/components/MDataTable.vue:26-37; pkg:src/components/MDataTable.vue:182-184).
- `pinned` and `filterable` are declared in the type but nothing else in the component reads them: the file contains no pinning or per-column filter code (searched the file for both names; only the type declaration matches) (inferred from source: pkg:src/components/MDataTable.vue:30-35).
- Density: `dense` uses smaller paddings and row heights (36px skeleton estimate against 48px) (source: pkg:src/components/MDataTable.vue:311-312; pkg:src/components/MDataTable.vue:459-491).
- `striped` gives even rows `surface-container-lowest` (source: pkg:src/components/MDataTable.vue:536).
- `stickyHeader` adds `sticky top-0` to the `<thead>` (source: pkg:src/components/MDataTable.vue:457).
- `expandable` needs the `#row-expand` slot; it adds a first column with a chevron button and a second `<tr>` under every row (source: pkg:src/components/MDataTable.vue:170-171; pkg:src/components/MDataTable.vue:459; pkg:src/components/MDataTable.vue:541-578).
- Slots: `#toolbar`, `#empty`, `#row-actions` (`{ row }`), `#row-expand` (`{ row }`), and per-column cell slots `cell-<key>` with `{ row, value, col }`; the last are dynamic names missing from the generated API table (source: pkg:src/components/MDataTable.vue:429; pkg:src/components/MDataTable.vue:519; pkg:src/components/MDataTable.vue:559-561; pkg:src/components/MDataTable.vue:564; pkg:src/components/MDataTable.vue:573).
- Footer: `<count> <recordsText ?? locale recordCount>` on the left (an `s` is appended unless the count is 1), `MPagination` on the right (source: pkg:src/components/MDataTable.vue:586-591).

## Behavior

- Sorting, searching, paging, selection and `rowClick` follow the same rules as `MTable`: sort cycles asc, desc, off with textual numeric-aware comparison; search matches the stringified values of the visible columns, so hidden columns are not searched; selection is by row object matched on `rowKey`, kept across pages; the header checkbox acts on the current page; a row click emits `rowClick` unless `selectOnRowClick` makes it toggle selection (source: pkg:src/components/MDataTable.vue:186-220; pkg:src/components/MDataTable.vue:271-289; pkg:src/components/MDataTable.vue:539; lib@63e26b0:CHANGELOG.md:857).
- Server mode: rows are shown as given, `total` feeds the pager and the counter, and `fetch` carries `{ page, perPage, search, sortKey, sortDir }` once on mount and after each change of search, sort or page (source: pkg:src/components/MDataTable.vue:192-198; pkg:src/components/MDataTable.vue:233-269; lib@63e26b0:CHANGELOG.md:1400).
- Expansion: open rows are tracked by `rowKey` in a set, so they stay open across sorting and paging. The panel animates its height over 250ms (`grid-template-rows` from `0fr` to `1fr`). The `#row-expand` content is rendered for every visible row, open or not (source: pkg:src/components/MDataTable.vue:291-297; pkg:src/components/MDataTable.vue:568-578; pkg:src/components/MDataTable.vue:595-607).
- `checkboxes` (with `selectable`): `always` (default) shows every row checkbox; `hover` hides them while nothing is selected and shows a row's checkbox on hover or focus, and all of them once anything is selected; touch screens always show them (since 1.10.0; source: pkg:src/components/MDataTable.vue:54-68; pkg:src/components/MDataTable.vue:130; pkg:src/components/MDataTable.vue:277).
- Column toggle: the icon button opens a small absolutely positioned list of checkboxes; it closes only by pressing the button again (no click-away or Escape handler in the file). Hidden state is per instance and not persisted (source: pkg:src/components/MDataTable.vue:178-180; pkg:src/components/MDataTable.vue:438-449) (inferred from source: pkg:src/components/MDataTable.vue:438-449).
- Column resize: a 4px handle on the right edge of a `resizable` header; dragging uses pointer events on `window`, the starting width is 150px unless it was resized before, and the minimum is 60px. The width is applied as an inline pixel width; it is not persisted and there is no keyboard resize (source: pkg:src/components/MDataTable.vue:367-388; pkg:src/components/MDataTable.vue:406-410; pkg:src/components/MDataTable.vue:484-488).
- Minimum height: `minHeight` (CSS value) is set on the table wrapper. While loading, the skeleton draws enough rows to fill it, capped at `perPage`, but only when the value is in `px` or `rem`; with any other unit, or none, it draws `perPage` rows. The empty state always keeps at least 200px, or the `minHeight` minus a header height when given in `px` or `rem` (source: pkg:src/components/MDataTable.vue:311-365; pkg:src/components/MDataTable.vue:455; lib@63e26b0:CHANGELOG.md:1143-1155).
- Export: the button builds a CSV from the visible columns and all filtered and sorted rows (all pages in client mode, only the rows you passed in server mode), downloads it as `data.csv`, and quotes only values containing a comma or a quote (a value with a line break is not quoted). The file has no BOM, so Excel may misread non-ASCII text (source: pkg:src/components/MDataTable.vue:390-404).
- Row-actions and row-expand slots are detected on every render, so they can appear and disappear (`v-if` on the template) (source: pkg:src/components/MDataTable.vue:161-171; lib@63e26b0:CHANGELOG.md:1126).
- Every visible row is in the DOM; there is no virtualization (source: pkg:src/components/MDataTable.vue:530-579).

## Styling

- Same M3 role utilities as `MTable`: `border-outline-variant`, `bg-surface-container-high` header, `bg-surface-container-lowest` toolbar and footer, `bg-primary/6` selected rows, `shadow-elevation-3` on the column menu (source: pkg:src/components/MDataTable.vue:414-458; pkg:src/components/MDataTable.vue:440).
- Size and density are props (`dense`, `minHeight`, column `width`/`minWidth`), not classes. Set the table's own width with a `class` on the root (inferred from source: pkg:src/components/MDataTable.vue:414).
- Expansion animation is a scoped CSS rule (`.dt-expand-grid`); do not override it from outside (source: pkg:src/components/MDataTable.vue:595-607).

## Accessibility

- Native `<table>`, `<thead>`, `<th>`, `<td>`, so structure is exposed (source: pkg:src/components/MDataTable.vue:456-582).
- Not provided: table caption or label, `aria-sort`, `aria-busy`, focusable sortable headers, keyboard row activation, keyboard column resize. Sorting and row clicks are mouse and touch only (inferred from source: pkg:src/components/MDataTable.vue:463-482; pkg:src/components/MDataTable.vue:531-540).
- Icon buttons are named from the locale: clear search (`clearSearch`), column toggle (`columnsLabel` or `columns`), export (`exportLabel` or `exportCsv`), row expander (`expandLabel` or `expand`) (source: pkg:src/components/MDataTable.vue:424; pkg:src/components/MDataTable.vue:439; pkg:src/components/MDataTable.vue:451; pkg:src/components/MDataTable.vue:544; lib@63e26b0:CHANGELOG.md:546).
- The expander has the same label open and closed and no `aria-expanded` (inferred from source: pkg:src/components/MDataTable.vue:542-549).
- Checkboxes (header and rows, and in the column menu) are `MCheckbox` without their own label; the column menu rows wrap the text in a `<label>`, the table checkboxes do not (inferred from source: pkg:src/components/MDataTable.vue:441-447; pkg:src/components/MDataTable.vue:461; pkg:src/components/MDataTable.vue:552).
- The search input has only a placeholder (source: pkg:src/components/MDataTable.vue:423).
- Locale keys used: `search`, `clearSearch`, `selectedCount`, `recordCount`, `columns`, `exportCsv`, `expand`, `noGroup`, `noResults` (source: pkg:src/composables/useLocale.ts:654-674; pkg:src/composables/useLocale.ts:826).

## SSR / Nuxt

- Auto-imported as `<MDataTable>`. It renders without a DOM on the server (the library SSR test renders it with one column and one row); `window` and `document` are touched only inside drag and export handlers (source: pkg:src/__tests__/ssr.test.ts:24; pkg:src/components/MDataTable.vue:371-404).
- In `serverSide` mode `fetch` is emitted after mount, so the first request is made on the client (source: pkg:src/components/MDataTable.vue:254-258).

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
    checkboxes="hover"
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
  // A search or sort change resets to page 1.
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

### Scenario: table with selection and bulk bar in the toolbar

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MDataTable, MButton } from '@m3ui-vue/m3ui-vue'

// Wiersze zmapowane na klucze kolumn z danych aplikacji.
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
      <!-- The full status name in the tooltip; an ellipsis when there is no room. -->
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

- `groupBy` does not produce visible groups in the installed source: the grouped map is computed from it but never used by the template, which renders only the current page of rows. The demo page describes group headers, so treat `groupBy` as unreliable and group rows yourself (searched the file; the grouped map appears only at its definition) (inferred from source: pkg:src/components/MDataTable.vue:222-231; pkg:src/components/MDataTable.vue:529-580).
- The selected-count pill and the record counter append a literal `s` when the number is not 1, in every locale (`selectedText`/`recordsText` + `s`). In Polish this gives "3 zaznaczones" and "25 rekords". The counter cannot be hidden, so if that matters, use `MTable` (which has no counter) and show your own count in `#toolbar` (source: pkg:src/components/MDataTable.vue:433; pkg:src/components/MDataTable.vue:588; pkg:src/composables/useLocale.ts:667-668).
- In server mode, a new search or sort does not change the page sent in `fetch` (it comes from the `page` prop), and each page change fires another `fetch`. Reset your `page` to 1 yourself when search or sort changed (see the advanced example) and cancel stale requests (source: pkg:src/components/MDataTable.vue:192-198; pkg:src/components/MDataTable.vue:260-269) (inferred from source: pkg:src/components/MDataTable.vue:260-269).
- Server-side search emits `fetch` on every keystroke with no debounce (source: pkg:src/components/MDataTable.vue:260-264).
- `exportable` downloads a file called `data.csv` with no BOM and incomplete quoting; disable or omit it when strict CSV formatting (e.g. Excel UTF-8 BOM) is required (source: pkg:src/components/MDataTable.vue:390-404).
- `stickyHeader` sticks the header inside the table's own horizontal scroll wrapper (`overflow-x-auto`), which has no fixed height, so on a long page it does not follow the page scroll. Put the table in a scrolling container of fixed height to get the effect, and test it (inferred from source: pkg:src/components/MDataTable.vue:455-457).
- With `striped` and `expandable` together the striping can disappear, because the hidden detail row is also a `<tr>` and the `even:` rule counts both (inferred from source: pkg:src/components/MDataTable.vue:536; pkg:src/components/MDataTable.vue:568).
- Detail content is mounted for all visible rows even when closed; keep `#row-expand` cheap and do not start requests in it (source: pkg:src/components/MDataTable.vue:568-578).
- `minHeight` in units other than `px` or `rem` (for example `50vh`) keeps the wrapper height but not the skeleton sizing (source: pkg:src/components/MDataTable.vue:314-324).
- **Server mode renders "no results" on the first paint**: `fetch` is emitted in `onMounted`, so until the first response arrives (and in the server HTML) `rows` is empty and `loading` is `false`, which draws the empty state (200 px tall by default). Start with `:loading="true"` (or reuse the `useAsyncData` result) so the skeleton shows instead. The server HTML and the first client render still match, because the table has no client-only state in its first render (source: pkg:src/components/MDataTable.vue:255-258; pkg:src/components/MDataTable.vue:511-525).
- **Sortable and resizable on one column**: the resize handle is a child of the `<th>` whose `@click` toggles the sort, and the handle has no `stopPropagation` on click, so a drag that ends over the header can also change the sort (inferred from source: pkg:src/components/MDataTable.vue:466-488).
- **Cells and headers do not truncate**: header cells are `whitespace-nowrap` (a long label widens the column), body cells have no `truncate`, so long text wraps and grows the row. The `<table>` is `w-full` inside an `overflow-x-auto` wrapper; set a column `width`/`minWidth` (inline style on the `<th>`) and truncate in a `#cell-<key>` slot when rows must stay one line (source: pkg:src/components/MDataTable.vue:455-473; pkg:src/components/MDataTable.vue:526-532).
- **Window listeners while resizing**: dragging a handle adds `pointermove`/`pointerup` listeners on `window` that are removed on release; there is no `onBeforeUnmount` cleanup, so unmounting the table in the middle of a drag leaves them until the next `pointerup` (inferred from source: pkg:src/components/MDataTable.vue:367-388).
- Column widths set by dragging are lost on reload, and column visibility, controlled sorting, bulk-action toolbars and a page-size selector are not built in — wrap `MDataTable` in a custom table container with `serverSide` / `fetch` when your app needs persisted table preferences (source: pkg:src/components/MDataTable.vue:178-180).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/tables/MDataTable.vue; site: https://m3ui.dev/components/tables/mdatatable.
- Example apps that use it: `dashboard` (https://m3ui.dev/examples).
