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
keywords: [data table, table, grid, datagrid, sortable, column resize, column toggle, expandable rows, striped, dense, sticky header, server side, controlled sort, v-model sort, persist table view, hidden columns, row class, table caption, composite row key]
sources:
  - "pkg:src/composables/_countLabel.ts:1-10"
  - "pkg:src/components/MDataTable.vue"
  - "pkg:src/components/MTable.vue"
  - "pkg:src/components/MPagination.vue"
  - "pkg:dist/index.d.ts"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "lib@ed784d6:CHANGELOG.md"
  - "docs@a6729cf:src/pages/components/tables/MDataTable.vue"
  - "pkg:src/index.ts"
verified: { by: "update-1.13.0", at: "2026-12-05", method: "source-read" }
---

## Summary

The feature-rich table: everything `MTable` does (sort, search, paging, checkbox selection, `serverSide` mode) plus resizable and hideable columns, striped and dense rows, a sticky header, expandable detail rows, a reserved minimum height, a record counter and a CSV export button. Since 1.11.0 the sort, the open rows and the hidden columns can be controlled from outside (`v-model:sort`, `v-model:expanded`, `v-model:hidden-columns`), so a view can be kept in the URL or on the device; `rowKey` can be a function, `rowClass` styles rows and `caption` names the table for screen readers (source: pkg:src/components/MDataTable.vue:2-17; pkg:src/components/MDataTable.vue:54-149; lib@ed784d6:CHANGELOG.md:45).

## Usage

### When to use

- A wide-screen list or admin table with several columns, selectable rows and a detail area per row (`#row-expand`) (source: pkg:src/components/MDataTable.vue:9; pkg:src/components/MDataTable.vue:616-626).
- Users should hide columns or drag column widths (`columnToggle`, per-column `resizable`) (source: pkg:src/components/MDataTable.vue:113-114; pkg:src/components/MDataTable.vue:531-535).
- The chosen sort, open rows or hidden columns should survive a reload or live in the URL: bind them with `v-model:sort`, `v-model:expanded`, `v-model:hidden-columns` (source: pkg:src/components/MDataTable.vue:67-80).
- Data paged on a server: `serverSide` with `total` and the `fetch` event (source: pkg:src/components/MDataTable.vue:117-122; pkg:src/components/MDataTable.vue:287-312).

### When not to use

- A simple list with search and paging only: `MTable` (lighter, no footer counter).
- Thousands of rows with no paging: `MVirtualTable`.
- Nested rows: `MTreeTable`.
- Phones and scanner screens: the table is wide and pointer-oriented; use `MList` with `MListItem` rows.
- Material 3 has no data table; the component is built from M3 surface and outline roles, not from a spec (inferred from source: pkg:src/components/MDataTable.vue:460-505).

## Anatomy and variants

- Root: bordered box with toolbar, scrollable `<table>`, footer (source: pkg:src/components/MDataTable.vue:460-640).
- Toolbar (shown when `searchable`, `columnToggle`, `exportable` or `#toolbar` is present): search pill, `#toolbar` slot, selected-count pill, column-toggle icon button, CSV icon button (source: pkg:src/components/MDataTable.vue:463-498).
- Column (`DataTableColumn`, exported as a type): `{ key, label, sortable?, filterable?, resizable?, width?, minWidth?, align?, pinned?, hidden? }`. `hidden` is only where a column starts: the column menu (`columnToggle`) can show it again (source: pkg:src/components/MDataTable.vue:30-42; pkg:src/components/MDataTable.vue:213-214; pkg:src/index.ts:374; lib@ed784d6:CHANGELOG.md:62).
- Rows: `rowKey` (default `'id'`) is a field name or a function of the row, for composite keys; it identifies rows for selection, expansion and the `v-for` key. `rowClass` adds classes to a row: a string for all, or `(row, index) => string | string[] | Record<string, boolean>` with the index on the current page (source: pkg:src/components/MDataTable.vue:63-66; pkg:src/components/MDataTable.vue:316-318; pkg:src/components/MDataTable.vue:577-581).
- `pinned` and `filterable` are declared in the type but nothing else in the component reads them: the file contains no pinning or per-column filter code (searched the file for both names; only the type declaration matches) (inferred from source: pkg:src/components/MDataTable.vue:34-39).
- Density: `dense` uses smaller paddings and row heights (36px skeleton estimate against 48px) (source: pkg:src/components/MDataTable.vue:357-358; pkg:src/components/MDataTable.vue:506-538).
- `striped` gives even rows `surface-container-lowest` (source: pkg:src/components/MDataTable.vue:584).
- `stickyHeader` adds `sticky top-0` to the `<thead>` (source: pkg:src/components/MDataTable.vue:504).
- `expandable` needs the `#row-expand` slot; it adds a first column with a chevron button and a second `<tr>` under every row (source: pkg:src/components/MDataTable.vue:197-198; pkg:src/components/MDataTable.vue:506; pkg:src/components/MDataTable.vue:589-626).
- Slots: `#toolbar`, `#empty`, `#row-actions` (`{ row }`), `#row-expand` (`{ row }`), and per-column cell slots `cell-<key>` with `{ row, value, col }`; the last are dynamic names missing from the generated API table (source: pkg:src/components/MDataTable.vue:475; pkg:src/components/MDataTable.vue:566; pkg:src/components/MDataTable.vue:607-609; pkg:src/components/MDataTable.vue:612; pkg:src/components/MDataTable.vue:621).
- Footer: the record counter on the left, `MPagination` on the right. The counter text is `recordsText ?? locale recordCount`: a text with `{count}` goes through `formatMessage` with the locale's plural rules ("25 rekordów" with `plLocale`), a bare word is shown after the number unchanged (source: pkg:src/components/MDataTable.vue:634-639; pkg:src/composables/_countLabel.ts:8-10).

## Behavior

- Sorting, searching, paging, selection and `rowClick` follow the same rules as `MTable`: sort cycles asc, desc, off with textual numeric-aware comparison; search matches the stringified values of the visible columns, so hidden columns are not searched; selection is by row object matched on `rowKey`, kept across pages; the header checkbox acts on the current page; a row click emits `rowClick` unless `selectOnRowClick` makes it toggle selection (source: pkg:src/components/MDataTable.vue:229-263; pkg:src/components/MDataTable.vue:314-334; pkg:src/components/MDataTable.vue:587; lib@ed784d6:CHANGELOG.md:926).
- Controlled state (since 1.11.0): `sort` (`DataTableSort`: `{ key, dir: 'asc' | 'desc' }` or `null`), `expanded` (row keys) and `hiddenColumns` (column keys) are each controlled when the prop is passed and internal when it is left out. A header click emits `update:sort`, the expander `update:expanded`, the column menu `update:hiddenColumns`; with the prop passed, the table shows only what you pass back (source: pkg:src/components/MDataTable.vue:44-45; pkg:src/components/MDataTable.vue:67-80; pkg:src/components/MDataTable.vue:201-232; pkg:src/components/MDataTable.vue:336-343).
- Server mode: rows are shown as given, `total` feeds the pager and the counter, and `fetch` carries `{ page, perPage, search, sortKey, sortDir }` once on mount and after each change of search, sort or page (source: pkg:src/components/MDataTable.vue:235-241; pkg:src/components/MDataTable.vue:276-312; lib@ed784d6:CHANGELOG.md:1469).
- Expansion: open rows are tracked by `rowKey` in a set, so they stay open across sorting and paging. The panel animates its height over 250ms (`grid-template-rows` from `0fr` to `1fr`). The `#row-expand` content is rendered for every visible row, open or not (source: pkg:src/components/MDataTable.vue:336-343; pkg:src/components/MDataTable.vue:616-626; pkg:src/components/MDataTable.vue:643-655).
- `checkboxes` (with `selectable`): `always` (default) shows every row checkbox; `hover` hides them while nothing is selected and shows a row's checkbox on hover or focus, and all of them once anything is selected; touch screens always show them (since 1.10.0; source: pkg:src/components/MDataTable.vue:62-92; pkg:src/components/MDataTable.vue:154; pkg:src/components/MDataTable.vue:322).
- Column toggle: the icon button opens a small absolutely positioned list of checkboxes; it closes only by pressing the button again (no click-away or Escape handler in the file). Hidden columns are internal unless you bind `v-model:hidden-columns` (source: pkg:src/components/MDataTable.vue:212-223; pkg:src/components/MDataTable.vue:484-495) (inferred from source: pkg:src/components/MDataTable.vue:484-495).
- Column resize: a 4px handle on the right edge of a `resizable` header; dragging uses pointer events on `window`, the starting width is 150px unless it was resized before, and the minimum is 60px. The width is applied as an inline pixel width; it is not persisted and there is no keyboard resize (source: pkg:src/components/MDataTable.vue:413-434; pkg:src/components/MDataTable.vue:452-456; pkg:src/components/MDataTable.vue:531-535).
- Minimum height: `minHeight` (CSS value) is set on the table wrapper. While loading, the skeleton draws enough rows to fill it, capped at `perPage`, but only when the value is in `px` or `rem`; with any other unit, or none, it draws `perPage` rows. The empty state always keeps at least 200px, or the `minHeight` minus a header height when given in `px` or `rem` (source: pkg:src/components/MDataTable.vue:357-411; pkg:src/components/MDataTable.vue:501; lib@ed784d6:CHANGELOG.md:1212-1224).
- Export: the button builds a CSV from the visible columns and all filtered and sorted rows (all pages in client mode, only the rows you passed in server mode), downloads it as `data.csv`, and quotes only values containing a comma or a quote (a value with a line break is not quoted). The file has no BOM, so Excel may misread non-ASCII text (source: pkg:src/components/MDataTable.vue:436-450).
- Row-actions and row-expand slots are detected on every render, so they can appear and disappear (`v-if` on the template) (source: pkg:src/components/MDataTable.vue:188-198; lib@ed784d6:CHANGELOG.md:1195).
- Every visible row is in the DOM; there is no virtualization (source: pkg:src/components/MDataTable.vue:577-627).

## Styling

- Same M3 role utilities as `MTable`: `border-outline-variant`, `bg-surface-container-high` header, `bg-surface-container-lowest` toolbar and footer, `bg-primary/6` selected rows, `shadow-elevation-3` on the column menu (source: pkg:src/components/MDataTable.vue:460-505; pkg:src/components/MDataTable.vue:486).
- Size and density are props (`dense`, `minHeight`, column `width`/`minWidth`), not classes. Set the table's own width with a `class` on the root (inferred from source: pkg:src/components/MDataTable.vue:460).
- Expansion animation is a scoped CSS rule (`.dt-expand-grid`); do not override it from outside (source: pkg:src/components/MDataTable.vue:643-655).

## Accessibility

- Native `<table>`, `<thead>`, `<th>`, `<td>`, so structure is exposed (source: pkg:src/components/MDataTable.vue:502-630).
- `caption` (since 1.11.0) renders a visually hidden `<caption>` that names the table for screen readers; set it whenever the page has more than one table (source: pkg:src/components/MDataTable.vue:67-68; pkg:src/components/MDataTable.vue:503).
- Not provided: `aria-sort`, `aria-busy`, focusable sortable headers, keyboard row activation, keyboard column resize. Sorting and row clicks are mouse and touch only (inferred from source: pkg:src/components/MDataTable.vue:510-529; pkg:src/components/MDataTable.vue:578-588).
- Icon buttons are named from the locale: clear search (`clearSearch`), column toggle (`columnsLabel` or `columns`), export (`exportLabel` or `exportCsv`), row expander (`expandLabel` or `expand`) (source: pkg:src/components/MDataTable.vue:470; pkg:src/components/MDataTable.vue:485; pkg:src/components/MDataTable.vue:497; pkg:src/components/MDataTable.vue:592; lib@ed784d6:CHANGELOG.md:615).
- The expander has the same label open and closed and no `aria-expanded` (inferred from source: pkg:src/components/MDataTable.vue:590-597).
- Checkboxes (header and rows, and in the column menu) are `MCheckbox` without their own label; the column menu rows wrap the text in a `<label>`, the table checkboxes do not (inferred from source: pkg:src/components/MDataTable.vue:487-493; pkg:src/components/MDataTable.vue:508; pkg:src/components/MDataTable.vue:600).
- The search input has only a placeholder (source: pkg:src/components/MDataTable.vue:469).
- Locale keys used: `search`, `clearSearch`, `selectedCount`, `recordCount`, `columns`, `exportCsv`, `expand`, `noGroup`, `noResults` (source: pkg:src/composables/useLocale.ts:669-689; pkg:src/composables/useLocale.ts:841).

## SSR / Nuxt

- Auto-imported as `<MDataTable>`. It renders without a DOM on the server (the library SSR test renders it with one column and one row); `window` and `document` are touched only inside drag and export handlers (source: pkg:src/__tests__/ssr.test.ts:24; pkg:src/components/MDataTable.vue:417-450).
- In `serverSide` mode `fetch` is emitted after mount, so the first request is made on the client (source: pkg:src/components/MDataTable.vue:297-301).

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

### Nuxt: sort and hidden columns kept in the URL

```vue
<!-- nuxt -->
<script setup lang="ts">
import type { DataTableSort } from '@m3ui-vue/m3ui-vue'

const route = useRoute()
const router = useRouter()

const columns = [
  { key: 'name', label: 'Nazwa', sortable: true },
  { key: 'location', label: 'Lokalizacja', sortable: true },
  { key: 'qty', label: 'Ilość', align: 'right' as const },
]
const rows = [{ id: 1, name: 'Kubek', location: 'A-01-02', qty: 12 }]

const sort = computed({
  get: (): DataTableSort => {
    const [key = '', dir] = String(route.query.sort ?? '').split(':')
    if (!key || (dir !== 'asc' && dir !== 'desc')) return null
    return { key, dir }
  },
  set: (v: DataTableSort) => {
    router.replace({ query: { ...route.query, sort: v ? `${v.key}:${v.dir}` : undefined } })
  },
})
const hidden = computed({
  get: (): string[] => String(route.query.hide ?? '').split(',').filter(Boolean),
  set: (v: string[]) => {
    router.replace({ query: { ...route.query, hide: v.join(',') || undefined } })
  },
})
</script>

<template>
  <MDataTable
    v-model:sort="sort"
    v-model:hidden-columns="hidden"
    :columns="columns"
    :rows="rows"
    caption="Produkty w magazynie"
    :row-class="(row) => (row.qty === 0 ? 'text-on-surface-variant' : undefined)"
    column-toggle
    striped
    dense
  />
</template>
```

## Pitfalls

- `groupBy` does not produce visible groups in the installed source: the grouped map is computed from it but never used by the template, which renders only the current page of rows. The demo page describes group headers, so treat `groupBy` as unreliable and group rows yourself (searched the file; the grouped map appears only at its definition) (inferred from source: pkg:src/components/MDataTable.vue:265-274; pkg:src/components/MDataTable.vue:576-628).
- Since 1.11.1 the selected-count pill and the record counter follow the locale's plural rules (`selectedCount` and `recordCount` are templates with `{count}`). A bare word passed to `selected-text` / `records-text` ("rekordy") is shown after the number as it is, for every count: give a template such as `records-text="{count, plural, one {# pozycja} few {# pozycje} many {# pozycji} other {# pozycji}}"` instead. The counter cannot be hidden (source: pkg:src/components/MDataTable.vue:479; pkg:src/components/MDataTable.vue:636; pkg:src/composables/_countLabel.ts:8-10; pkg:src/composables/useLocale.ts:1021-1022).
- In server mode, a new search or sort does not change the page sent in `fetch` (it comes from the `page` prop), and each page change fires another `fetch`. Reset your `page` to 1 yourself when search or sort changed (see the advanced example) and cancel stale requests (source: pkg:src/components/MDataTable.vue:235-241; pkg:src/components/MDataTable.vue:303-312) (inferred from source: pkg:src/components/MDataTable.vue:303-312).
- Server-side search emits `fetch` on every keystroke with no debounce (source: pkg:src/components/MDataTable.vue:303-307).
- `exportable` downloads a file called `data.csv` with no BOM and incomplete quoting; disable or omit it when strict CSV formatting (e.g. Excel UTF-8 BOM) is required (source: pkg:src/components/MDataTable.vue:436-450).
- `stickyHeader` sticks the header inside the table's own horizontal scroll wrapper (`overflow-x-auto`), which has no fixed height, so on a long page it does not follow the page scroll. Put the table in a scrolling container of fixed height to get the effect, and test it (inferred from source: pkg:src/components/MDataTable.vue:501-504).
- With `striped` and `expandable` together the striping can disappear, because the hidden detail row is also a `<tr>` and the `even:` rule counts both (inferred from source: pkg:src/components/MDataTable.vue:584; pkg:src/components/MDataTable.vue:616).
- Detail content is mounted for all visible rows even when closed; keep `#row-expand` cheap and do not start requests in it (source: pkg:src/components/MDataTable.vue:616-626).
- `minHeight` in units other than `px` or `rem` (for example `50vh`) keeps the wrapper height but not the skeleton sizing (source: pkg:src/components/MDataTable.vue:360-370).
- **Server mode renders "no results" on the first paint**: `fetch` is emitted in `onMounted`, so until the first response arrives (and in the server HTML) `rows` is empty and `loading` is `false`, which draws the empty state (200 px tall by default). Start with `:loading="true"` (or reuse the `useAsyncData` result) so the skeleton shows instead. The server HTML and the first client render still match, because the table has no client-only state in its first render (source: pkg:src/components/MDataTable.vue:298-301; pkg:src/components/MDataTable.vue:558-572).
- **Sortable and resizable on one column**: the resize handle is a child of the `<th>` whose `@click` toggles the sort, and the handle has no `stopPropagation` on click, so a drag that ends over the header can also change the sort (inferred from source: pkg:src/components/MDataTable.vue:513-535).
- **Cells and headers do not truncate**: header cells are `whitespace-nowrap` (a long label widens the column), body cells have no `truncate`, so long text wraps and grows the row. The `<table>` is `w-full` inside an `overflow-x-auto` wrapper; set a column `width`/`minWidth` (inline style on the `<th>`) and truncate in a `#cell-<key>` slot when rows must stay one line (source: pkg:src/components/MDataTable.vue:501-520; pkg:src/components/MDataTable.vue:573-579).
- **Window listeners while resizing**: dragging a handle adds `pointermove`/`pointerup` listeners on `window` that are removed on release; there is no `onBeforeUnmount` cleanup, so unmounting the table in the middle of a drag leaves them until the next `pointerup` (inferred from source: pkg:src/components/MDataTable.vue:413-434).
- Column widths set by dragging are lost on reload (they have no `v-model`), and a page-size selector is not built in; sort, open rows and hidden columns can be persisted through their `v-model`s (source: pkg:src/components/MDataTable.vue:67-80; pkg:src/components/MDataTable.vue:222).
- A controlled `v-model:sort` with only `:sort` (no update handler) freezes the sort: a header click emits `update:sort`, but the table draws the prop. The same holds for `expanded` and `hiddenColumns` (source: pkg:src/components/MDataTable.vue:201-220).
- There are no cell render functions in the column definition; format cells with `#cell-<key>` slots (source: pkg:src/components/MDataTable.vue:30-42).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/tables/MDataTable.vue; site: https://m3ui.dev/components/tables/mdatatable.
- Example apps that use it: `dashboard` (https://m3ui.dev/examples).
