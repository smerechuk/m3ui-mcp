---
name: createFilter
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.6.1"
covers: [createRule, createGroup, operatorsFor, countRules, FILTER_OPERATORS, filterRows, matchesFilter, isComplete]
related: [MFilterBuilder, MForm]
keywords: [filter, filter builder, createfilter, createrule, filterrows, matchesfilter, countrules, operatorsfor, filter_operators, filtr, budowniczy filtrów, filtrowanie wierszy]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/filterBuilder.ts:89-96"
  - "pkg:src/index.ts:144"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

Helper functions for `MFilterBuilder`'s JSON filter model.

- `createFilter(rules?, combinator?)` — creates an empty `FilterGroup` (the root of a filter).
- `createRule(field)` — creates an incomplete `FilterRule` with the field's first operator; add a value and optionally override the operator to make it active.
- `createGroup(combinator?)` — creates a nested `FilterGroup`.
- `operatorsFor(field)` — returns the operators available for a field.
- `countRules(filter)` — number of complete rules (for a "Filters (3)" badge).
- `FILTER_OPERATORS` — constant with all operator definitions.
- `filterRows(rows, filter, fields)` — applies a filter to any array of rows.
- `matchesFilter(row, filter, fields)` — tests a single row against a filter.
- `isComplete(rule)` — whether a rule takes part in filtering: valueless operators always, `between` with at least one end, others with a non-empty value; incomplete rules match everything (source: pkg:src/composables/filterBuilder.ts:89-96).

The form-schema helpers `fieldVisible`, `isValueField`, `emptyValue` and `normalizeOptions` belong to `MFormRenderer`, not to the filter: see get_composable({"name":"fieldVisible"}).

## Examples

### Example 1

```ts
import { createFilter, createRule, filterRows, countRules, operatorsFor, FILTER_OPERATORS } from '@m3ui-vue/m3ui-vue'
import type { FilterField } from '@m3ui-vue/m3ui-vue'

const statusField: FilterField = { key: 'status', label: 'Status', type: 'select' }
const ageField: FilterField = { key: 'age', label: 'Age', type: 'number' }

const filter = createFilter([
  { ...createRule(statusField), value: ['active'] },
  { ...createRule(ageField), operator: 'gt', value: 18 },
])

const rows: Record<string, unknown>[] = [
  { status: 'active', age: 25 },
  { status: 'closed', age: 16 },
]
const fields = [statusField, ageField]
const filtered = filterRows(rows, filter, fields) // [{ status: 'active', age: 25 }]
const count = countRules(filter) // 2

const statusOps = operatorsFor(statusField)
```

### Nuxt usage — apply filter to a table

```vue
<!-- nuxt -->
<script setup lang="ts">
import type { FilterField, FilterGroup } from '@m3ui-vue/m3ui-vue'
import { filterRows } from '@m3ui-vue/m3ui-vue'

const fields: FilterField[] = [{ key: 'status', label: 'Status', type: 'select', options: [{ label: 'Open', value: 'open' }, { label: 'Closed', value: 'closed' }] }]
const filter = ref<FilterGroup | null>(null)
const rows = [{ status: 'open' }, { status: 'closed' }]
const result = computed(() => filterRows(rows, filter.value, fields))
</script>
<template>
  <MFilterBuilder v-model="filter" :fields="fields" />
  <p>{{ result.length }} rows</p>
</template>
```

### Programmatic filter creation

```ts
import { createFilter, createRule, filterRows } from '@m3ui-vue/m3ui-vue'
import type { FilterField } from '@m3ui-vue/m3ui-vue'

const fields: FilterField[] = [
  { key: 'amount', label: 'Amount', type: 'number' },
  { key: 'active', label: 'Active', type: 'boolean' },
]

// Build an amount > 100 filter without the UI
const filter = createFilter([
  { ...createRule(fields[0]!), operator: 'gt', value: 100 },
])
const rows: Record<string, unknown>[] = [{ amount: 50, active: true }, { amount: 200, active: true }]
const result = filterRows(rows, filter, fields)
// result = [{ amount: 200, active: true }]
console.log(result)
```
