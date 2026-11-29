---
id: data-table
title: "Data table with sorting, paging and selection"
titlePl: "Tabela danych z sortowaniem, paginacją i zaznaczaniem"
devices: [tablet, desktop]
components: [MDataTable, MChip, MButton, MIconButton, MList, MListItem]
composables: [useWindowSizeClass]
guidelines: [layout-adaptive, accessibility]
keywords: [table, data table, sort, pagination, paging, select, bulk actions, server side, columns, tabela, sortowanie, paginacja, zaznaczanie, kolumny, wiersze, zbiorcze akcje, panel kierownika]
sources:
  - "https://m3.material.io/foundations/layout/applying-layout/window-size-classes"
  - "https://m3.material.io/components/lists/overview"
  - "pkg:src/components/MDataTable.vue:2-16"
  - "pkg:src/components/MDataTable.vue:25-37"
  - "pkg:src/components/MDataTable.vue:171-175"
  - "pkg:src/components/MDataTable.vue:190-209"
  - "pkg:src/components/MDataTable.vue:231-257"
  - "pkg:src/components/MDataTable.vue:263-278"
  - "pkg:src/components/MDataTable.vue:405-452"
  - "pkg:src/components/MDataTable.vue:526-560"
  - "pkg:src/components/MDataTable.vue:445"
  - "pkg:src/components/MDataTable.vue:152-165"
  - "pkg:src/components/MDataTable.vue:575-581"
  - "pkg:src/index.ts:306"
verified:
  by: "B8"
  at: "2026-11-26"
  method: source-read
---

## When

Use it for admin or back-office lists with many rows and several comparable columns: orders, products, history, users. A table pays off when people compare values across rows or sort by a column. On a phone, or when a row is mostly one title plus a status, a list of cards or `MListItem` rows reads better: the recipe shows both and switches by width.

For a thousand rows or more use `MVirtualTable` instead; for hierarchical rows `MTreeTable` (check `search` for both). This recipe is about `MDataTable`.

## Components

- `MDataTable`: `columns` (`{ key, label, sortable, width, align, pinned, hidden }`), `rows` (objects), `rowKey` (default `id`), `selectable` with `v-model` (an array of selected rows), `perPage` (default 10), `searchable` (default `true`), `loading`, `emptyText`, `dense`, `striped`, `stickyHeader`, `serverSide` with `total`, `v-model:page` and the `fetch` event. Slots: `toolbar`, `empty`, `row-actions`, `row-expand`, and `cell-<columnKey>` per column with `{ row, value, col }` (source: pkg:src/components/MDataTable.vue:2-16; pkg:src/components/MDataTable.vue:25-37; pkg:src/components/MDataTable.vue:526-560).
- `DataTableColumn` and `DataTableFetchParams` are exported from the package types (source: pkg:src/index.ts:306) but missing from `dist/api.json`; the examples use small local interfaces with the same shape, so they do not depend on the type export.
- `MChip`: a status cell. `MIconButton`: a row action. `MPagination`: built into the table footer; you do not place it.
- `MList` and `MListItem`: the compact-width replacement.
- `useWindowSizeClass()` (Nuxt: `useM3WindowSizeClass`): chooses table or list.

## M3 guideline

M3 has no data table component; the closest guidance is the list pattern and the adaptive layout rules: show the structure that fits the width, and keep a tap or click target per row (source: https://m3.material.io/components/lists/overview; https://m3.material.io/foundations/layout/applying-layout/window-size-classes). `MDataTable` is a library component beyond M3. It uses theme surfaces (`bg-surface-container-high` header, `border-outline-variant`) and primary tints for selection, so it follows the palette and dark mode (source: pkg:src/components/MDataTable.vue:405-452).

## Code

### Orders table: sort, search, paging, selection, bulk bar (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
// Własny typ kolumny: strukturalnie zgodny z DataTableColumn (typ jest w index.d.ts, ale nie ma go w api.json).
interface Column { key: string, label: string, sortable?: boolean, width?: string, align?: 'left' | 'center' | 'right', pinned?: 'left' | 'right' }
interface OrderRow { id: string, number: string, status: string, items: number, created: string }

const { data: orders, status } = await useFetch<OrderRow[]>('/api/orders', { lazy: true, default: () => [] })
const selected = ref<OrderRow[]>([])
const toast = useM3Toast()

const columns: Column[] = [
  { key: 'number', label: 'Numer', sortable: true, width: '9rem' },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'items', label: 'Pozycje', sortable: true, align: 'right' },
  // Data jako ISO (RRRR-MM-DD): sortowanie tekstowe daje poprawną kolejność chronologiczną.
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
// Własne typy: strukturalnie zgodne z DataTableColumn i DataTableFetchParams.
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

// Tabela wywołuje fetch przy montowaniu, a potem po zmianie strony, sortowania lub tekstu wyszukiwania.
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
// Własny typ kolumny, jak wyżej.
interface Column { key: string, label: string, sortable?: boolean, width?: string, align?: 'left' | 'center' | 'right', pinned?: 'left' | 'right' }
interface Row { id: string, number: string, status: string, items: number }
defineProps<{ rows: Row[] }>()

const { widthClass } = useM3WindowSizeClass()
// compact i medium (poniżej 840 px): lista; od expanded: tabela.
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

Do not render `MDataTable` below 840 px: the table scrolls horizontally inside its box (`overflow-x-auto`, source: pkg:src/components/MDataTable.vue:445) but a row of four columns is hard to hit with a thumb and header sort targets are small. Use the list of the third example: one line of title, one of supporting text, status as trailing text. Move sorting and filtering to a `MBottomSheet` or chips (see the `filter-chips` recipe). Selection on a phone is better as a long press that turns the list into a selection mode; M3UI has `v-long-press` for it.

## Wide window

Use the table from 840 px up. Pin the identifying column with `pinned: 'left'` when there are more than five columns, set `stickyHeader` inside a scrolling container with a height, and use `dense` (36 px rows) only for expert views; the default rows are 48 px. Put bulk actions in the `toolbar` slot: the table itself shows "N zaznaczone" next to them (source: pkg:src/components/MDataTable.vue:405-452). For row details keep a click on the row (`rowClick`) and open a side sheet or a page.

## Pitfalls

- Sorting is local to the table: there is no `v-model:sorting`, no way to read it, and it cannot be restored from a cookie. Local sorting cycles ascending, descending, none, and compares `String(value)` with `localeCompare` and numeric collation, which is correct for numbers and ISO dates but not for formatted dates ("12.03.2026") (source: pkg:src/components/MDataTable.vue:171-175; pkg:src/components/MDataTable.vue:190-209). With `serverSide` the table still keeps the state internally and reports it in `fetch` (source: pkg:src/components/MDataTable.vue:231-257). See gaps.md, section "Tabela bez sterowanego stanu i bez renderowania komórek".
- `searchable` is on by default and filters only the visible, non-hidden columns by substring of `String(value)`. If you have your own filter bar, set `:searchable="false"`.
- Footer and toolbar texts append an English plural `s` to the locale words ("pozycja" becomes "pozycjas", "zaznaczone" becomes "zaznaczones" when the count is not 1) (source: pkg:src/components/MDataTable.vue:405-452; pkg:src/components/MDataTable.vue:575-581). Pass `records-text` and `selected-text` that read acceptably with a trailing `s`, or accept it; see gaps.md, section "Polska lokalizacja i liczba mnoga".
- Selection compares rows by `rowKey` (default `id`), so it survives a refetch that returns new objects with the same ids; the selected array still holds the old objects, so read fresh data by id (source: pkg:src/components/MDataTable.vue:263-278). "Select all" selects only the rows on the current page.
- A click on a row emits `rowClick` only when `selectOnRowClick` is off, and rows have no `tabindex` or key handler; sortable headers are clickable cells without `aria-sort` or keyboard handling (inferred from source: pkg:src/components/MDataTable.vue:526-560). Always add a real link or button in a cell or in `row-actions` for keyboard users.
- The `row-actions` slot adds the trailing column only when it is passed; do not wrap it in `v-if` on the `<template>` unless the condition is stable (source: pkg:src/components/MDataTable.vue:152-165).
- The `exportable` prop adds a CSV export button (off by default); leave it disabled unless your screen explicitly requires client-side CSV export.
- Cells render `row[key] ?? '—'` when no `cell-<key>` slot is given; format dates and numbers in the data or in a slot, not in the table.
