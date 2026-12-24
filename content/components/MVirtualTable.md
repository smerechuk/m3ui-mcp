---
name: MVirtualTable
category: tables
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MVirtualTable }
related: [MTable, MDataTable, MTreeTable, MInfiniteScroll, MList]
keywords: [virtual table, virtual scroll, windowed list, large table, thousands of rows, big data, performance, long list]
sources:
  - "pkg:src/composables/useLocale.ts:3644-3651"
  - "pkg:src/components/MVirtualTable.vue"
  - "pkg:src/components/MTable.vue"
  - "pkg:src/__tests__/ssr.test.ts"
  - "lib@cdd6293:CHANGELOG.md"
  - "docs@e5c48b9:src/pages/components/tables/MVirtualTable.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A table that renders only the rows in or near the viewport, so thousands of rows scroll smoothly without paging. It has sortable columns and a row-count footer, but no search, selection or pagination (source: pkg:src/components/MVirtualTable.vue:3-7).

## Usage

### When to use

- A long, read-mostly list held in memory (stock levels, product catalog, history) where scrolling is better than pages.
- Rows of one fixed height, with simple cells.

### When not to use

- Search, selection, paging, expansion or server-driven data: `MTable` or `MDataTable`. This component has no props for them (source: pkg:src/components/MVirtualTable.vue:25-50).
- Rows of variable height or wrapping text: the math assumes one fixed `rowHeight`, and cells are clipped (source: pkg:src/components/MVirtualTable.vue:30-31; pkg:src/components/MVirtualTable.vue:162).
- Data fetched in chunks while scrolling: `MInfiniteScroll` with a list, or a server-paged table.
- Phones: the columns are laid out in a fixed row; use `MList` for narrow screens.
- Material 3 has no data table; this is built from M3 roles (inferred from source: pkg:src/components/MVirtualTable.vue:119-172).

## Anatomy and variants

- Root: bordered box with a header band, a scrolling body, and a footer line (source: pkg:src/components/MVirtualTable.vue:119-182).
- Not a `<table>`: header and rows are `div` flex rows. A column is `{ key, label, width?, align?, sortable? }`; a column with `width` is fixed, the others share the remaining space equally (`flex: 1`) (source: pkg:src/components/MVirtualTable.vue:17-23; pkg:src/components/MVirtualTable.vue:122-126; pkg:src/components/MVirtualTable.vue:159-164).
- Body: a scroll container with `maxHeight` (default `500px`, any CSS length) holding a relatively positioned spacer of `rows × rowHeight`; each visible row is absolutely positioned at its index (source: pkg:src/components/MVirtualTable.vue:139-158).
- Row height is the `rowHeight` prop in pixels (default 44); rows alternate a faint background by index (source: pkg:src/components/MVirtualTable.vue:26-50; pkg:src/components/MVirtualTable.vue:150-156).
- A cell shows the value truncated to one line, or an em dash when it is `null` or `undefined`; the per-column slot `cell-<key>` with `{ row, value }` replaces it (dynamic slot names, not in the generated API table) (source: pkg:src/components/MVirtualTable.vue:166-168).
- The footer says how many rows exist and, when only part is rendered, which index range is mounted (source: pkg:src/components/MVirtualTable.vue:174-182).
- The footer uses the locale: `recordCount` for the row count and `showingRange` for the mounted range, both formatted for `locale.lang` (source: pkg:src/components/MVirtualTable.vue:177-179).

## Behavior

- Virtualization: the first rendered index is `floor(scrollTop / rowHeight) - overscan`, the last is `ceil((scrollTop + viewport) / rowHeight) + overscan`, clamped to the array. The default `overscan` is 5 rows each side (source: pkg:src/components/MVirtualTable.vue:78-85; pkg:src/components/MVirtualTable.vue:48).
- The viewport height comes from the scroll container and is tracked with a `ResizeObserver`; before mount it is assumed to be 400px (source: pkg:src/components/MVirtualTable.vue:56; pkg:src/components/MVirtualTable.vue:100-108).
- Sorting: a click on a sortable header cycles asc, desc, off. The whole array is copied and sorted on each change with textual, numeric-aware comparison (same as `MTable`); with sorting off the original array order is used as is (source: pkg:src/components/MVirtualTable.vue:61-74).
- Rows are keyed by `row[rowKey]` (default `id`), falling back to the index (source: pkg:src/components/MVirtualTable.vue:148).
- `rowClick` is emitted for any click on a row with the row object. There is no selection, no hover state beyond a background tint, and no keyboard handling (source: pkg:src/components/MVirtualTable.vue:149-157).
- The full array is held in memory; only the DOM is windowed (source: pkg:src/components/MVirtualTable.vue:28-29).
- A change of `rows` is reflected immediately (the sorted copy is computed from it), but the scroll position is not reset (inferred from source: pkg:src/components/MVirtualTable.vue:67-76).
- There is no loading, empty or error state in the component; with zero rows you see only the header and a footer saying 0 rows (inferred from source: pkg:src/components/MVirtualTable.vue:119-182).

## Styling

- Roles: `bg-surface-container-high` header, `bg-surface-container-lowest/50` on odd rows, `border-outline-variant`, `hover:bg-on-surface/4` (source: pkg:src/components/MVirtualTable.vue:121; pkg:src/components/MVirtualTable.vue:149-150).
- Height is `maxHeight` for the body and `rowHeight` per row, both props. Do not size rows through classes: positions are computed from `rowHeight` and a mismatch misplaces rows (source: pkg:src/components/MVirtualTable.vue:88-92; pkg:src/components/MVirtualTable.vue:156).
- A `class` on the root works for width and margin (inferred from source: pkg:src/components/MVirtualTable.vue:119).

## Accessibility

- The structure is `div` elements without `role="table"`, `row`, `columnheader` or `cell`, so assistive technology does not announce a table. Only part of the rows is in the DOM, which also limits screen reader navigation. Sortable headers are not focusable and have no `aria-sort`; rows have no keyboard activation (inferred from source: pkg:src/components/MVirtualTable.vue:121-170).
- If accessibility of the data matters, prefer `MTable` with paging, or give the page another way to reach the same content (inferred from source: pkg:src/components/MVirtualTable.vue:121-170).

## SSR / Nuxt

- Auto-imported as `<MVirtualTable>`. The library SSR test renders it with one column and one row. On the server the viewport is the assumed 400px, so about `ceil(400 / rowHeight) + overscan` rows are rendered, and after mount the real height is measured and the range adjusts (source: pkg:src/__tests__/ssr.test.ts:46; pkg:src/components/MVirtualTable.vue:56; pkg:src/components/MVirtualTable.vue:100-104).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MVirtualTable } from '@m3ui-vue/m3ui-vue'

const columns = [
  { key: 'id', label: '#', width: '5rem' },
  { key: 'name', label: 'Name' },
]
const rows = Array.from({ length: 5000 }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}` }))
</script>

<template>
  <MVirtualTable :columns="columns" :rows="rows" />
</template>
```

### Typical: sortable columns, custom cell, row click

```vue
<script setup lang="ts">
import { MVirtualTable } from '@m3ui-vue/m3ui-vue'

interface Row { id: number; sku: string; name: string; qty: number }

const props = defineProps<{ rows: Row[] }>()
const emit = defineEmits<{ open: [id: number] }>()

const columns = [
  { key: 'sku', label: 'SKU', width: '9rem', sortable: true },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'qty', label: 'Stock', width: '6rem', align: 'right' as const, sortable: true },
]
</script>

<template>
  <MVirtualTable :columns="columns" :rows="props.rows" max-height="60vh" @row-click="(row) => emit('open', row.id)">
    <template #cell-qty="{ value }">
      <span class="ml-auto tabular-nums" :class="value === 0 ? 'text-error' : ''">{{ value }}</span>
    </template>
  </MVirtualTable>
</template>
```

### Advanced: filtering outside, taller rows, bigger overscan

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MVirtualTable, MSearchField } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ rows: { id: string; name: string; location: string }[] }>()

const query = ref('')
// The component has no built-in search: filter the rows yourself and pass the result.
const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return q ? props.rows.filter(row => `${row.name} ${row.location}`.toLowerCase().includes(q)) : props.rows
})

const columns = [
  { key: 'name', label: 'Product', sortable: true },
  { key: 'location', label: 'Location', width: '12rem', sortable: true },
]
</script>

<template>
  <div class="flex flex-col gap-3">
    <MSearchField v-model="query" label="Search stock" />
    <MVirtualTable :columns="columns" :rows="filtered" :row-height="56" :overscan="12" max-height="70vh" />
  </div>
</template>
```

### Scenario: stock list for a manager

```vue
<script setup lang="ts">
import { MVirtualTable } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ rows: { id: string; name: string; location: string; qty: number }[] }>()
const emit = defineEmits<{ open: [id: string] }>()

const columns = [
  { key: 'name', label: 'Product', sortable: true },
  { key: 'location', label: 'Location', width: '10rem', sortable: true },
  { key: 'qty', label: 'Stock', width: '6rem', align: 'right' as const, sortable: true },
]
</script>

<template>
  <MVirtualTable :columns="columns" :rows="props.rows" max-height="65vh" @row-click="(row) => emit('open', row.id)" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const columns = [{ key: 'name', label: 'Name' }]
const rows = Array.from({ length: 2000 }, (_, i) => ({ id: i, name: `Item ${i}` }))
</script>

<template>
  <MVirtualTable :columns="columns" :rows="rows" />
</template>
```

## Pitfalls

- Before 1.13.1 the footer was hard-coded Spanish (`filas`, `mostrando`). It now follows the locale; there is still no prop to change or hide it, so pass your own `recordCount` / `showingRange` in the locale, or choose `MTable` (source: pkg:src/components/MVirtualTable.vue:177-179; lib@cdd6293:CHANGELOG.md:649).
- The default sort with a click goes through a locale-aware string comparison, so numbers sort numerically only when they look like plain digits; decimals with commas and dates in local formats sort as text (source: pkg:src/components/MVirtualTable.vue:71).
- `rowHeight` must match the real content height. Cells are `overflow-hidden` and single line, so wrapped text or taller custom content is cut off (source: pkg:src/components/MVirtualTable.vue:156; pkg:src/components/MVirtualTable.vue:162).
- `maxHeight` is a maximum: with few rows the body shrinks to `rows × rowHeight`; with many it scrolls inside the table, not the page. Use a viewport-relative value such as `60vh` for a full-screen list (source: pkg:src/components/MVirtualTable.vue:139-145).
- The header is outside the scroll body, so with a classic (non-overlay) scrollbar the columns can be a few pixels out of line with the body, because the body loses width to the scrollbar (inferred from source: pkg:src/components/MVirtualTable.vue:121-143).
- No horizontal scroll: columns share the available width, so many columns on a narrow screen are squeezed and truncated. Give columns `width` values and keep their number small (inferred from source: pkg:src/components/MVirtualTable.vue:122-126; pkg:src/components/MVirtualTable.vue:162-164).
- The footer numbers are formatted for `locale.lang` (the plural `#` and the range bounds), so the server and the browser print the same text; before 1.13.1 the count used the runtime's default locale and could mismatch on hydration (source: pkg:src/components/MVirtualTable.vue:177-179; pkg:src/composables/useLocale.ts:3644-3651; lib@cdd6293:CHANGELOG.md:644).
- Rows without a unique `rowKey` value fall back to the row index as key, which breaks row reuse after sorting (source: pkg:src/components/MVirtualTable.vue:148).
- Sorting copies and sorts the full array on each toggle; with hundreds of thousands of rows sort on your side and pass the result (source: pkg:src/components/MVirtualTable.vue:67-74).
- `rowClick` also fires for clicks on controls inside cell slots; stop the click event in them (source: pkg:src/components/MVirtualTable.vue:157).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/tables/MVirtualTable.vue; site: https://m3ui.dev/components/tables/mvirtualtable.
