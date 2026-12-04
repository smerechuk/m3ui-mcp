---
name: MFilterBuilder
category: tables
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
  - "pkg:src/components/MFilterBuilder.vue:1-47"
  - "pkg:src/components/_MFilterGroup.vue:1-210"
  - "pkg:src/composables/filterBuilder.ts:1-195"
  - "pkg:src/index.ts:352-354"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MFilterBuilder` is a visual filter editor: rows of field · operator · value conditions, combined with AND/OR, with optional nested groups (up to `maxDepth` levels). Each field's `type` (`text`, `number`, `date`, `select`, `boolean`) determines its operators and its value input. The filter is a plain JSON tree (`FilterGroup`) that is the `v-model`; `filterRows(rows, filter, fields)` applies it to any array of objects, or forward it to a server. Rules still being filled in match everything. The layout responds to the grid's own width (rows wrap when narrow). Exported helpers: `createFilter`, `createRule`, `createGroup`, `operatorsFor`, `countRules`, `isComplete`, `matchesFilter`, `filterRows` and the `FILTER_OPERATORS` table (source: pkg:src/index.ts:353-354). `fieldVisible`, `isValueField`, `emptyValue` and `normalizeOptions` are `MFormRenderer` helpers for form schemas, not filter helpers (source: pkg:src/index.ts:144).

## Usage

### When to use

- Advanced search or filter panels on data tables, report builders, or any list where users need compound conditions.
- When filter state must be serialized (URL params, saved views, server-side queries).

### When not to use

- Simple single-field search: use `MSearchBar` or a text field.
- Pre-defined filter chips: use `MChip` in filter mode.

## Anatomy and variants

- Root `div.m3-filter-builder` (`role="group"`) with no width or height of its own; it fills its parent. Each group is a `flex flex-col gap-3` column; a rule is a `flex flex-wrap` row of two `MSelect`s (field, operator, each `min-w-40`), the value input (`min-w-48`, grows twice as fast) and a close button, so rows wrap on narrow containers (source: pkg:src/components/MFilterBuilder.vue:36-46; pkg:src/components/_MFilterGroup.vue:101; pkg:src/components/_MFilterGroup.vue:132-152; pkg:src/components/_MFilterGroup.vue:201).
- The AND/OR switch (`MSegmentedButton`, "match all / any") shows only when the group has more than one rule or is nested; the empty root shows a "no conditions" hint (source: pkg:src/components/_MFilterGroup.vue:102-115).
- The value input follows the field and operator: none for `isTrue`, `isFalse`, `isEmpty`, `isNotEmpty`; two inputs (`MDatePicker` or `MNumberField`) for `between`; `MMultiSelect` for `in` / `notIn` (so `select` fields only offer those); `MDatePicker` for dates, `MNumberField` for numbers, `MTextField` otherwise (source: pkg:src/components/_MFilterGroup.vue:152-199; pkg:src/composables/filterBuilder.ts:50-59).
- `maxDepth` counts nesting levels below the root: the default 1 lets the root hold groups but those groups cannot hold groups; 0 hides "add group" (source: pkg:src/components/_MFilterGroup.vue:207).

## Behavior
`fields` (required): `FilterField[]` — defines which fields can be filtered: `{ key, label, type, options? }`. `modelValue`: the filter tree (`FilterGroup | null`), emitting `update:modelValue` on every change. `maxDepth` (default 1): 0 means no nested groups, only flat conditions. `disabled` makes it read-only.

Apply the filter client-side: `filterRows(rows, filter, fields)` returns the matching rows; `matchesFilter(row, filter, fields)` checks one. For a "Filters (3)" badge: `countRules(filter)`. Build filters programmatically: `createFilter()`, `createRule(field, operator, value)`, `createGroup()`, `operatorsFor(field)`.

- The component never mutates the filter: every change emits `update:modelValue` with a new root group; use it with `v-model` (source: pkg:src/components/_MFilterGroup.vue:2-3; pkg:src/components/MFilterBuilder.vue:44).
- Changing a rule's field resets operator and value; changing the operator keeps the value only if its shape still fits (none, single, pair, list) (source: pkg:src/components/_MFilterGroup.vue:67-79).
- Matching: text compares case-insensitively with `toLocaleLowerCase`; numbers by `Number`; dates as local `YYYY-MM-DD` day strings (ISO strings, `Date` and timestamps accepted); `FilterField.key` may be a dotted path and `accessor(row)` overrides reading; empty rows with a number or date field match only `notEquals` (source: pkg:src/composables/filterBuilder.ts:98-162).
- `disabled` greys every control; it is not a read-only display of the rules (source: pkg:src/components/_MFilterGroup.vue:112-138).

## SSR / Nuxt

- Renders on the server. Ids come from `Date.now()` plus a counter, so a filter created during SSR (`createFilter()`, `createRule()`) has different ids on the client; ids are used as keys only, never rendered, so there is no hydration mismatch, but do not compare ids across server and client or use them in your own markup (source: pkg:src/composables/filterBuilder.ts:63-64; pkg:src/components/MFilterBuilder.vue:31-33).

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

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/tables/MFilterBuilder.vue and https://m3ui.dev/components/tables/mfilterbuilder