---
name: moveItem
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.6.1"
covers: [compactLayout, normalizeLayout, layoutRows, clampItem]
related: [MDashboardGrid]
keywords: [dashboard grid, moveitem, compactlayout, normalizelayout, layoutrows, clampitem, widget layout, drag and drop, układ widgetów, siatka pulpitu]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

Layout utilities exported from `MDashboardGrid` for programmatic manipulation of grid layouts.

- `moveItem(layout, item, x, y, cols)` — moves an item to a new position, pushing others aside.
- `compactLayout(layout, cols)` — floats all items upward to remove gaps.
- `normalizeLayout(layout, cols)` — clamps and de-overlaps items into a valid state; use to validate a layout from storage.
- `layoutRows(layout)` — returns the number of rows the layout occupies.
- `clampItem(item, cols)` — clamps a single item's position and size to stay within the column count.

The `v-model` of `MDashboardGrid` is a `GridItem[]` array; these functions return a new array (immutable updates).

## Examples

### Example 1

```ts
import { compactLayout, normalizeLayout, layoutRows } from '@m3ui-vue/m3ui-vue'

// Restore from localStorage and normalize:
const saved = JSON.parse(localStorage.getItem('layout') ?? '[]')
let layout = normalizeLayout(saved, 12)

// After adding a new widget:
function addWidget(id: string) {
  layout = compactLayout([...layout, { id, x: 0, y: Infinity, w: 4, h: 3 }])
}
```

### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
import { moveItem } from '@m3ui-vue/m3ui-vue'
import type { DashboardItem } from '@m3ui-vue/m3ui-vue'

const layout = ref<DashboardItem[]>([
  { id: 'a', x: 0, y: 0, w: 6, h: 4 },
  { id: 'b', x: 6, y: 0, w: 6, h: 4 },
])

function drag(id: string | number, x: number, y: number) {
  layout.value = moveItem(layout.value, id, { x, y }, 12)
}
</script>
<template>
  <MDashboardGrid v-model="layout" :columns="12" />
</template>
```

### Normalize and compact layout

```ts
import { compactLayout, normalizeLayout, layoutRows } from '@m3ui-vue/m3ui-vue'
import type { DashboardItem } from '@m3ui-vue/m3ui-vue'

const raw: DashboardItem[] = [
  { id: 'a', x: 0, y: 0, w: 6, h: 4 },
  { id: 'b', x: 7, y: 2, w: 5, h: 4 },
]
const cols = 12
const normalized = normalizeLayout(raw, cols)
const compacted = compactLayout(normalized)
console.log(layoutRows(compacted))
```
