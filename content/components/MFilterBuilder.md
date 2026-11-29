---
name: MFilterBuilder
category: undocumented
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFilterBuilder }
related: [MDataTable, MForm]
keywords: [filter, filter builder, conditions, rules, and or, query builder, data filter, visual filter, filtr, kreator filtrów, warunki, reguły, filtrowanie danych, zapytanie]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

`MFilterBuilder` is a visual filter editor: rows of field · operator · value conditions, combined with AND/OR, with optional nested groups (up to `maxDepth` levels). Each field's `type` (`text`, `number`, `date`, `select`, `boolean`) determines its operators and its value input. The filter is a plain JSON tree (`FilterGroup`) that is the `v-model`; `filterRows(rows, filter, fields)` applies it to any array of objects, or forward it to a server. Rules still being filled in match everything. The layout responds to the grid's own width (rows wrap when narrow). Helper functions `createFilter`, `createRule`, `createGroup`, `operatorsFor`, `countRules`, `matchesFilter`, `filterRows`, `fieldVisible`, `fieldMissing`, `isValueField`, `emptyValue`, and `normalizeOptions` are exported.

## Usage

### When to use

- Advanced search or filter panels on data tables, report builders, or any list where users need compound conditions.
- When filter state must be serialized (URL params, saved views, server-side queries).

### When not to use

- Simple single-field search: use `MSearchBar` or a text field.
- Pre-defined filter chips: use `MChip` in filter mode.

## Behavior
`fields` (required): `FilterField[]` — defines which fields can be filtered: `{ key, label, type, options? }`. `modelValue`: the filter tree (`FilterGroup | null`), emitting `update:modelValue` on every change. `maxDepth` (default 1): 0 means no nested groups, only flat conditions. `disabled` makes it read-only.

Apply the filter client-side: `filterRows(rows, filter, fields)` returns the matching rows; `matchesFilter(row, filter, fields)` checks one. For a "Filters (3)" badge: `countRules(filter)`. Build filters programmatically: `createFilter()`, `createRule(field, operator, value)`, `createGroup()`, `operatorsFor(field)`.

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { MFilterBuilder, filterRows } from '@m3ui-vue/m3ui-vue'
import type { FilterGroup, FilterField } from '@m3ui-vue/m3ui-vue'

const fields: FilterField[] = [
  { key: 'status', label: 'Status', type: 'select', options: [{ label: 'Open', value: 'open' }, { label: 'Closed', value: 'closed' }] },
  { key: 'amount', label: 'Amount', type: 'number' },
  { key: 'createdAt', label: 'Created', type: 'date' },
]

const filter = ref<FilterGroup | null>(null)
const rows = [{ status: 'open', amount: 120, createdAt: '2026-11-01' }]
const filtered = computed(() => filterRows(rows, filter.value, fields))
</script>

<template>
  <MFilterBuilder v-model="filter" :fields="fields" />
  <p>{{ filtered.length }} results</p>
</template>
```


### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
import type { FilterField, FilterGroup } from '@m3ui-vue/m3ui-vue'

const fields: FilterField[] = [
  { key: 'name', label: 'Name', type: 'text' },
  { key: 'active', label: 'Active', type: 'boolean' },
]
const filter = ref<FilterGroup | null>(null)
</script>
<template>
  <MFilterBuilder v-model="filter" :fields="fields" />
</template>
```


### Nested groups with server-side filtering

```vue
<script setup lang="ts">
import { ref, watch } from 'vue'
import { MFilterBuilder, countRules } from '@m3ui-vue/m3ui-vue'
import type { FilterField, FilterGroup } from '@m3ui-vue/m3ui-vue'

const fields: FilterField[] = [
  { key: 'status', label: 'Status', type: 'select', options: [{ label: 'New', value: 'new' }, { label: 'Active', value: 'active' }, { label: 'Closed', value: 'closed' }] },
  { key: 'amount', label: 'Amount', type: 'number' },
]
const filter = ref<FilterGroup | null>(null)
function fetchData(_f: unknown) {}
watch(filter, (f) => fetchData(f))
</script>
<template>
  <span>Active filters: {{ countRules(filter) }}</span>
  <MFilterBuilder v-model="filter" :fields="fields" :max-depth="2" />
</template>
```

## Pitfalls
- A `FilterGroup` is `{ combinator: 'and'|'or', rules: (FilterRule | FilterGroup)[] }`. Serialize to JSON for URLs or server queries.
- Rules with an empty value still match everything — this is intentional so the user can fill in the value before the filter is applied.
- For a compact "Filters (N)" indicator button, use `countRules(filter)` which counts only fully filled rules.

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
