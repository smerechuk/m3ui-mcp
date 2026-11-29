---
name: moveItem
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: null }
ssr: ok
since: "1.6.1"
covers: [compactLayout, normalizeLayout, layoutRows, clampItem]
related: [MDashboardGrid]
keywords: [dashboard grid, moveItem, compactLayout, normalizeLayout, layoutRows, clampItem, widget layout, drag and drop, układ widgetów, siatka pulpitu]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "api.json"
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

```ts
import { compactLayout, normalizeLayout, layoutRows } from '@m3ui-vue/m3ui-vue'

// Restore from localStorage and normalize:
const saved = JSON.parse(localStorage.getItem('layout') ?? '[]')
const layout = ref(normalizeLayout(saved, 12))

// After adding a new widget:
function addWidget(id: string) {
  layout.value = compactLayout([
    ...layout.value,
    { id, x: 0, y: Infinity, w: 4, h: 3 }
  ], 12)
}
```
