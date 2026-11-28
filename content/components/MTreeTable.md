---
name: MTreeTable
category: tables
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTreeTable }
related: [MTree, MTable, MDataTable, MList, MExpansionPanel]
keywords: [tree table, hierarchical table, nested rows, expandable rows, tree grid, file system, org chart, locations, tabela drzewiasta, drzewo, zagnieżdżone wiersze, hierarchia, lokalizacje magazynowe, struktura]
sources:
  - "pkg:src/components/MTreeTable.vue"
  - "pkg:src/components/MTable.vue"
  - "pkg:dist/index.d.ts"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/iconButtonNames.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/tables/MTreeTable.vue"
verified: { by: "B4", at: "2026-11-27", method: "test-read" }
---

## Summary

A table for hierarchical data: a row may carry a `children` array, and the first column shows the indentation and an expand or collapse chevron for it (source: pkg:src/components/MTreeTable.vue:2-5).

## Usage

### When to use

- Data that is naturally nested and read as a table: warehouse structure (warehouse, zone, rack, shelf), categories with counts, file trees, org charts.
- A small to medium tree already in memory.

### When not to use

- A plain nested list without columns: `MTree`.
- Sorting, searching, paging or selection: this component has none of them (no such props in the source). Use `MTable` or `MDataTable` with a flat list and an indent in a cell slot (source: pkg:src/components/MTreeTable.vue:26-46).
- Large or lazily loaded trees: children must be present in `rows`; there is no lazy-load event (source: pkg:src/components/MTreeTable.vue:83-95).
- Phones: wide, pointer-oriented rows; use `MList` with `MListItem` and its `expandable` and `children` slot instead.
- Material 3 has no tree table; the component is built from M3 surface and outline roles (inferred from source: pkg:src/components/MTreeTable.vue:108-117).

## Anatomy and variants

- Root: bordered box with an optional toolbar band (only when `#toolbar` is used), a scrollable `<table>`, no footer (source: pkg:src/components/MTreeTable.vue:108-177).
- Column: `{ key, label, width?, align? }`. There is no `sortable`. Row: any object with an `id` (or the key named by `rowKey`) and an optional `children` array of rows (source: pkg:src/components/MTreeTable.vue:14-24).
- Only the first column carries the tree: indentation of `depth × indent` pixels (`indent` default 24), a 24px chevron button when the row has children, or a 24px spacer when it has none. Rows with children get a medium font weight in the first column when no cell slot is used (source: pkg:src/components/MTreeTable.vue:44-45; pkg:src/components/MTreeTable.vue:146-160).
- Nested rows get a faint background tint; `dense` reduces paddings (source: pkg:src/components/MTreeTable.vue:124; pkg:src/components/MTreeTable.vue:137; pkg:src/components/MTreeTable.vue:143).
- Slots: `#toolbar` with `{ expandAll, collapseAll }`, and per-column cell slots `cell-<key>` with `{ row, value, depth }` (dynamic names, not in the generated API table). In the first column, your cell slot replaces only the content after the chevron, so the tree controls stay (source: pkg:src/components/MTreeTable.vue:111; pkg:src/components/MTreeTable.vue:158-165).
- Empty state: an icon and `emptyText`, or the locale `noResults` (source: pkg:src/components/MTreeTable.vue:169-175).

## Behavior

- Expansion state is an internal set of row keys; there is no model and no exposed method. The only ways to drive it from outside are `defaultExpanded` and the `expandAll` and `collapseAll` functions passed to the `#toolbar` slot (source: pkg:src/components/MTreeTable.vue:52-54; pkg:src/components/MTreeTable.vue:97-102; pkg:src/components/MTreeTable.vue:111).
- `defaultExpanded` is read once when the component is created, so rows that arrive later (after an async load) start collapsed. Call `expandAll` or mount the table after the data is there (source: pkg:src/components/MTreeTable.vue:52-65) (inferred from source: pkg:src/components/MTreeTable.vue:52-54).
- Expand and collapse apply to rows by `rowKey`, in any depth. The flat row list is recomputed from `rows` and the expansion set, so replacing `rows` keeps the open state of keys that still exist (source: pkg:src/components/MTreeTable.vue:83-95).
- `rowClick` is emitted for a click anywhere on a row, with the row object (including its `children`). The chevron stops propagation, so toggling does not emit it (source: pkg:src/components/MTreeTable.vue:138; pkg:src/components/MTreeTable.vue:153).
- Rows are keyed by `row[rowKey]`, falling back to the index; expansion is also stored by `rowKey` (source: pkg:src/components/MTreeTable.vue:135; pkg:src/components/MTreeTable.vue:67-72).
- No animation: the CHANGELOG once listed a height and opacity transition for the table, but the installed template swaps rows without a transition (searched the file for `Transition`; none) (source: lib@9a05736:CHANGELOG.md:1055) (inferred from source: pkg:src/components/MTreeTable.vue:107-179).

## Styling

- Roles: `bg-surface-container-high` header, `border-outline-variant`, `hover:bg-on-surface/4` rows, chevron hover `bg-on-surface/8` (source: pkg:src/components/MTreeTable.vue:117; pkg:src/components/MTreeTable.vue:136; pkg:src/components/MTreeTable.vue:151).
- Spacing is controlled by `indent` and `dense`, not classes. The chevron rotates 90 degrees over 200ms when open (source: pkg:src/components/MTreeTable.vue:152).

## Accessibility

- Native `<table>` structure. The chevron is a real `button` with `aria-expanded` and an accessible name from the locale (`expand` or `collapse`), and the test suite checks that icon buttons like it have names (source: pkg:src/components/MTreeTable.vue:147-155; pkg:src/__tests__/iconButtonNames.test.ts:41; lib@9a05736:CHANGELOG.md:403).
- Not provided: `role="treegrid"`, `aria-level`, arrow-key navigation, a caption, keyboard row activation. Rows are clickable by mouse and touch only (inferred from source: pkg:src/components/MTreeTable.vue:133-139).
- The chevron button is 24px, below a 48px touch target (source: pkg:src/components/MTreeTable.vue:151).
- Locale keys: `expand`, `collapse`, `noResults` (the CHANGELOG records that an earlier hard-coded Spanish empty text was replaced by the locale) (source: pkg:src/components/MTreeTable.vue:148; pkg:src/components/MTreeTable.vue:172; lib@9a05736:CHANGELOG.md:757).

## SSR / Nuxt

- Auto-imported as `<MTreeTable>`. It renders on the server (the SSR test renders it with empty rows). Expansion state is created in setup, so server and client agree as long as `defaultExpanded` and `rows` are the same on both (source: pkg:src/__tests__/ssr.test.ts:27; pkg:src/components/MTreeTable.vue:52-54).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MTreeTable } from '@m3ui-vue/m3ui-vue'

const columns = [
  { key: 'name', label: 'Nazwa' },
  { key: 'type', label: 'Typ' },
]
const rows = [
  {
    id: 1,
    name: 'src',
    type: 'folder',
    children: [{ id: 2, name: 'App.vue', type: 'plik' }],
  },
]
</script>

<template>
  <MTreeTable :columns="columns" :rows="rows" />
</template>
```

### Typical: expanded by default, custom cell, row click

```vue
<script setup lang="ts">
import { MTreeTable, MChip } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ rows: Record<string, any>[] }>()
const emit = defineEmits<{ select: [id: unknown] }>()

const columns = [
  { key: 'name', label: 'Lokalizacja' },
  { key: 'count', label: 'Sztuk', align: 'right' as const, width: '8rem' },
  { key: 'kind', label: 'Rodzaj', width: '10rem' },
]
</script>

<template>
  <MTreeTable :columns="columns" :rows="props.rows" default-expanded dense @row-click="(row) => emit('select', row.id)">
    <template #cell-kind="{ value, depth }">
      <MChip v-if="value">{{ value }} · poziom {{ depth + 1 }}</MChip>
    </template>
  </MTreeTable>
</template>
```

### Advanced: toolbar with expand and collapse all

```vue
<script setup lang="ts">
import { MTreeTable, MButton } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ rows: Record<string, any>[]; columns: { key: string; label: string; width?: string; align?: 'left' | 'center' | 'right' }[] }>()
</script>

<template>
  <MTreeTable :columns="props.columns" :rows="props.rows" :indent="20" empty-text="Brak lokalizacji">
    <template #toolbar="{ expandAll, collapseAll }">
      <MButton variant="text" icon="unfold_more" @click="expandAll()">Rozwiń wszystko</MButton>
      <MButton variant="text" icon="unfold_less" @click="collapseAll()">Zwiń wszystko</MButton>
    </template>
  </MTreeTable>
</template>
```

### Scenario: structure of warehouse locations

```vue
<script setup lang="ts">
import { MTreeTable } from '@m3ui-vue/m3ui-vue'

// Drzewo budujesz z własnych danych (np. lokalizacje z useWarehouseData): magazyn > strefa > regał.
const props = defineProps<{ tree: Record<string, any>[] }>()
const emit = defineEmits<{ open: [id: string] }>()

const columns = [
  { key: 'name', label: 'Lokalizacja' },
  { key: 'items', label: 'Pozycje', align: 'right' as const, width: '8rem' },
]
</script>

<template>
  <MTreeTable
    :columns="columns"
    :rows="props.tree"
    default-expanded
    empty-text="Brak lokalizacji"
    @row-click="(row) => emit('open', String(row.id))"
  />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const columns = [{ key: 'name', label: 'Nazwa' }]
const rows = [{ id: 1, name: 'Magazyn', children: [{ id: 2, name: 'Strefa A' }] }]
</script>

<template>
  <MTreeTable :columns="columns" :rows="rows" default-expanded />
</template>
```

## Pitfalls

- Every row needs a unique value under `rowKey` (default `id`). A missing key makes all such rows share one expansion state, because the set is keyed by that value (source: pkg:src/components/MTreeTable.vue:67-74).
- `defaultExpanded` does not react to `rows` changes; with data loaded after mount nothing is open until the user clicks or you call `expandAll` (source: pkg:src/components/MTreeTable.vue:52-54).
- The table has no search, sort, paging, selection, loading state or sticky header. Do not expect `MTable` props to work here (source: pkg:src/components/MTreeTable.vue:26-46).
- Only the first column indents; a cell slot for the first column must not draw its own chevron, because the component already draws one before the slot content (source: pkg:src/components/MTreeTable.vue:146-160).
- `rowClick` fires for any click inside a row, including links and buttons you put in cell slots; stop the click event in your own controls (source: pkg:src/components/MTreeTable.vue:138).
- Expansion is not persisted. If users should return to the same open nodes, keep your own state and rebuild `rows` with it (there is no model for it), or remount with `defaultExpanded` (inferred from source: pkg:src/components/MTreeTable.vue:52-54).
- The package exports the `TreeTableRow` and `TreeTableColumn` types from its entry point (`dist/index.d.ts`), but they are not in the generated type list; plain objects with an optional `children` array are accepted (source: pkg:dist/index.d.ts:314).
- The CHANGELOG mentions an expand animation, but the installed template shows none; do not count on motion (source: lib@9a05736:CHANGELOG.md:1055; pkg:src/components/MTreeTable.vue:132-168).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/tables/MTreeTable.vue; site: https://m3ui.dev/components/tables/mtreetable.
