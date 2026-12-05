---
id: data-table
title: "Data table with sorting, paging and selection"
devices: [tablet, desktop]
components: [MDataTable, MChip, MButton, MIconButton, MList, MListItem]
composables: [useWindowSizeClass]
guidelines: [layout-adaptive, accessibility]
keywords: [table, data table, sort, pagination, paging, select, bulk actions, server side, columns]
sources:
  - "pkg:src/composables/_countLabel.ts:1-10"
  - "https://m3.material.io/foundations/layout/applying-layout/window-size-classes"
  - "https://m3.material.io/components/lists/overview"
  - "pkg:src/components/MDataTable.vue:2-19"
  - "pkg:src/components/MDataTable.vue:29-42"
  - "pkg:src/components/MDataTable.vue:212-225"
  - "pkg:src/components/MDataTable.vue:240-259"
  - "pkg:src/components/MDataTable.vue:281-307"
  - "pkg:src/components/MDataTable.vue:313-333"
  - "pkg:src/components/MDataTable.vue:461-509"
  - "pkg:src/components/MDataTable.vue:584-618"
  - "pkg:src/components/MDataTable.vue:501"
  - "pkg:src/components/MDataTable.vue:186-199"
  - "pkg:src/components/MDataTable.vue:633-639"
  - "pkg:src/index.ts:341"
verified:
  by: "update-1.13.0"
  at: "2026-12-05"
  method: source-read
---

## When

Use it for admin or back-office lists with many rows and several comparable columns: orders, products, history, users. A table pays off when people compare values across rows or sort by a column. On a phone, or when a row is mostly one title plus a status, a list of cards or `MListItem` rows reads better: the recipe shows both and switches by width.

For a thousand rows or more use `MVirtualTable` instead; for hierarchical rows `MTreeTable` (check `search` for both). This recipe is about `MDataTable`.

## Components

- `MDataTable`: `columns` (`{ key, label, sortable, width, align, pinned, hidden }`), `rows` (objects), `rowKey` (default `id`, or a function of the row), `rowClass`, `caption`, `selectable` with `v-model` (an array of selected rows), `v-model:sort`, `v-model:expanded` and `v-model:hidden-columns` (since 1.11.0), `perPage` (default 10), `searchable` (default `true`), `loading`, `emptyText`, `dense`, `striped`, `stickyHeader`, `serverSide` with `total`, `v-model:page` and the `fetch` event. Slots: `toolbar`, `empty`, `row-actions`, `row-expand`, and `cell-<columnKey>` per column with `{ row, value, col }` (source: pkg:src/components/MDataTable.vue:2-19; pkg:src/components/MDataTable.vue:29-42; pkg:src/components/MDataTable.vue:584-618).
- `DataTableColumn`, `DataTableFetchParams` and `DataTableSort` (and `TableColumn` for `MTable`) are exported types (source: pkg:src/index.ts:374; pkg:src/index.ts:395). The examples use small local interfaces with the same shape; importing the types works as well.
- `MChip`: a status cell. `MIconButton`: a row action. `MPagination`: built into the table footer; you do not place it.
- `MList` and `MListItem`: the compact-width replacement.
- `useWindowSizeClass()` (Nuxt: `useM3WindowSizeClass`): chooses table or list.

## M3 guideline

M3 has no data table component; the closest guidance is the list pattern and the adaptive layout rules: show the structure that fits the width, and keep a tap or click target per row (source: https://m3.material.io/components/lists/overview; https://m3.material.io/foundations/layout/applying-layout/window-size-classes). `MDataTable` is a library component beyond M3. It uses theme surfaces (`bg-surface-container-high` header, `border-outline-variant`) and primary tints for selection, so it follows the palette and dark mode (source: pkg:src/components/MDataTable.vue:461-509).

## Code

### Orders table: sort, search, paging, selection, bulk bar (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
// Local column type: structurally compatible with the exported DataTableColumn.
interface Column { key: string, label: string, sortable?: boolean, width?: string, align?: 'left' | 'center' | 'right', pinned?: 'left' | 'right' }
interface OrderRow { id: string, number: string, status: string, items: number, created: string }

const { data: orders, status } = await useFetch<OrderRow[]>('/api/orders', { lazy: true, default: () => [] })
const selected = ref<OrderRow[]>([])
const toast = useM3Toast()

const columns: Column[] = [
  { key: 'number', label: 'Numer', sortable: true, width: '9rem' },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'items', label: 'Pozycje', sortable: true, align: 'right' },
  // Date as ISO (YYYY-MM-DD): string sort gives the correct chronological order.
  { key: 'created', label: 'Utworzone', sortable: true }
]

function open(row: Record<string, any>) {
  void navigateTo(`/admin/orders/${row.id}`)
}

async function archiveSelected() {
  const ids = selected.value.map(row => row.id)
  await $fetch('/api/orders/archive', { method: 'POST', body: { ids } })
  toast.success(`Zarchiwizowano zamówień: ${ids.length}`)
  selected.value = []
}
</script>

<template>
  <MDataTable
    v-model="selected"
    :columns="columns"
    :rows="orders"
    :loading="status === 'pending'"
    selectable
    sticky-header
    :per-page="25"
    search-placeholder="Szukaj w tabeli"
    empty-text="Brak zamówień"
    @row-click="open"
  >
    <template #toolbar>
      <MButton v-if="selected.length" variant="tonal" icon="archive" @click="archiveSelected">
        Archiwizuj ({{ selected.length }})
      </MButton>
    </template>

    <template #cell-status="{ value }">
      <MChip :tone="value === 'Anulowane' ? 'error' : 'neutral'">{{ value }}</MChip>
    </template>

    <template #row-actions="{ row }">
      <MIconButton icon="open_in_new" label="Otwórz zamówienie" :to="`/admin/orders/${row.id}`" />
    </template>
  </MDataTable>
</template>
```

### Server-side paging and sorting (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
// Local types: structurally compatible with DataTableColumn and DataTableFetchParams.
interface Column { key: string, label: string, sortable?: boolean, width?: string, align?: 'left' | 'center' | 'right', pinned?: 'left' | 'right' }
interface FetchParams { page: number, perPage: number, search: string, sortKey: string, sortDir: 'asc' | 'desc' | '' }
interface ProductRow { id: string, sku: string, name: string, stock: number }

const columns: Column[] = [
  { key: 'sku', label: 'SKU', sortable: true },
  { key: 'name', label: 'Nazwa', sortable: true },
  { key: 'stock', label: 'Stan', sortable: true, align: 'right' }
]

const rows = ref<ProductRow[]>([])
const total = ref(0)
const page = ref(1)
const loading = ref(false)

// The table fires fetch on mount and again after a page, sort or search change.
async function load(params: FetchParams) {
  loading.value = true
  try {
    const result = await $fetch<{ rows: ProductRow[], total: number }>('/api/products', {
      query: {
        page: params.page,
        perPage: params.perPage,
        q: params.search || undefined,
        sort: params.sortKey || undefined,
        dir: params.sortDir || undefined
      }
    })
    rows.value = result.rows
    total.value = result.total
  }
  finally {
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
    @fetch="load"
  />
</template>
```

### Table on a wide window, list on a phone (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
// Local column type, same as above.
interface Column { key: string, label: string, sortable?: boolean, width?: string, align?: 'left' | 'center' | 'right', pinned?: 'left' | 'right' }
interface Row { id: string, number: string, status: string, items: number }
defineProps<{ rows: Row[] }>()

const { widthClass } = useM3WindowSizeClass()
// compact and medium (below 840 px): list; expanded and above: table.
const asTable = computed(() => widthClass.value !== 'compact' && widthClass.value !== 'medium')

const columns: Column[] = [
  { key: 'number', label: 'Numer', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'items', label: 'Pozycje', sortable: true, align: 'right' }
]
</script>

<template>
  <MDataTable v-if="asTable" :columns="columns" :rows="rows" @row-click="row => navigateTo(`/orders/${row.id}`)" />
  <MList v-else :dividers="true" :lines="2">
    <MListItem
      v-for="row in rows"
      :key="row.id"
      :title="row.number"
      :subtitle="`${row.items} pozycji`"
      :trailing-text="row.status"
      :to="`/orders/${row.id}`"
    />
  </MList>
</template>
```

## Phone

Do not render `MDataTable` below 840 px: the table scrolls horizontally inside its box (`overflow-x-auto`, source: pkg:src/components/MDataTable.vue:501) but a row of four columns is hard to hit with a thumb and header sort targets are small. Use the list of the third example: one line of title, one of supporting text, status as trailing text. Move sorting and filtering to a `MBottomSheet` or chips (see the `filter-chips` recipe). Selection on a phone is better as a long press that turns the list into a selection mode; M3UI has `v-long-press` for it.

## Wide window

Use the table from 840 px up. Pin the identifying column with `pinned: 'left'` when there are more than five columns, set `stickyHeader` inside a scrolling container with a height, and use `dense` (36 px rows) only for expert views; the default rows are 48 px. Put bulk actions in the `toolbar` slot: the table itself shows "N zaznaczone" next to them (source: pkg:src/components/MDataTable.vue:461-509). For row details keep a click on the row (`rowClick`) and open a side sheet or a page.

## Pitfalls

- Sorting is internal unless you bind `v-model:sort` (since 1.11.0, `{ key, dir }` or `null`): bind it to keep the sort in the URL or on the device, and `v-model:hidden-columns` for the column menu. Local sorting cycles ascending, descending, none, and compares `String(value)` with `localeCompare` and numeric collation, which is correct for numbers and ISO dates but not for formatted dates ("12.03.2026") (source: pkg:src/components/MDataTable.vue:67-80; pkg:src/components/MDataTable.vue:201-232; pkg:src/components/MDataTable.vue:240-259). With `serverSide` the sort also arrives in `fetch` as `sortKey` / `sortDir` (source: pkg:src/components/MDataTable.vue:281-307).
- `searchable` is on by default and filters only the visible, non-hidden columns by substring of `String(value)`. If you have your own filter bar, set `:searchable="false"`.
- Since 1.11.1 the footer counter and the selected-count pill use the locale's plural forms ("25 rekordów", "Zaznaczono: 3" with `plLocale`). `records-text` and `selected-text` take a template with `{count}` (plural blocks allowed); a bare word is shown after the number unchanged, so "pozycje" would read "1 pozycje" (source: pkg:src/components/MDataTable.vue:479; pkg:src/components/MDataTable.vue:636; pkg:src/composables/_countLabel.ts:8-10).
- Selection compares rows by `rowKey` (default `id`), so it survives a refetch that returns new objects with the same ids; the selected array still holds the old objects, so read fresh data by id (source: pkg:src/components/MDataTable.vue:313-333). "Select all" selects only the rows on the current page.
- A click on a row emits `rowClick` only when `selectOnRowClick` is off, and rows have no `tabindex` or key handler; sortable headers are clickable cells without `aria-sort` or keyboard handling (inferred from source: pkg:src/components/MDataTable.vue:584-618). Always add a real link or button in a cell or in `row-actions` for keyboard users.
- The `row-actions` slot adds the trailing column only when it is passed; do not wrap it in `v-if` on the `<template>` unless the condition is stable (source: pkg:src/components/MDataTable.vue:186-199).
- The `exportable` prop adds a CSV export button (off by default); leave it disabled unless your screen explicitly requires client-side CSV export.
- Cells render `row[key] ?? '—'` when no `cell-<key>` slot is given; format dates and numbers in the data or in a slot, not in the table.
