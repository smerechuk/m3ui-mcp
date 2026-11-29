---
name: MDashboardGrid
category: undocumented
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDashboardGrid }
related: [MStack, MSplitter]
keywords: [dashboard, widget, grid, drag, resize, layout, responsive, spring, rearrange, dashboard grid, kafelki, pulpit nawigacyjny, układ, przeciąganie, zmiana rozmiaru, widżet]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

`MDashboardGrid` is a drag-to-rearrange widget grid. Drag a widget to move it (others make room, everything floats up to fill gaps); drag its corner handle to resize it — all animated with springs. Touch: a long press picks up a widget so the page keeps scrolling normally. Keyboard: Space to pick up/drop, arrows to move, Shift+arrows to resize, Escape to cancel; accessible to screen readers. The layout (`{ id, x, y, w, h }` in grid cells) is the `v-model`. Below `breakpoint` (the grid's own width), widgets stack in a single column. Layout helpers `moveItem`, `compactLayout`, `normalizeLayout`, `layoutRows`, and `clampItem` are exported for programmatic manipulation.

## Usage

### When to use

- Personalizable dashboards where users rearrange KPI cards, charts, or task panels.
- Admin views where widget visibility and position should persist per-user.

### When not to use

- Fixed non-editable grids: use CSS Grid directly.
- Large content canvases (diagrams, whiteboards): use `MSplitter` or a dedicated canvas library.

## Behavior
`modelValue` (required): `DashboardItem[]` — each item is `{ id, x, y, w, h, minW?, minH?, maxW?, maxH?, static?, label? }`. Emits `update:modelValue` on every move or resize. `columns` (default 12) and `rowHeight` (96 px) define the grid. `gap` controls gutter px. `editable` (default true) allows dragging; `resizable` (default true) shows the resize handle. `breakpoint` (px, default 600): below this the grid uses a single-column stacked view. `handle` (CSS selector): restricts drag start to an element inside the widget (e.g. a title bar).

Slot `#item { item, dragging, resizing }` fills each widget's content.

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDashboardGrid } from '@m3ui-vue/m3ui-vue'

const layout = ref([
  { id: 'kpi', x: 0, y: 0, w: 4, h: 2 },
  { id: 'chart', x: 4, y: 0, w: 8, h: 4 },
  { id: 'table', x: 0, y: 2, w: 4, h: 2 }])
</script>

<template>
  <MDashboardGrid v-model="layout" :row-height="80">
    <template #item="{ item }">
      <div class="h-full rounded-xl bg-surface-container p-4">{{ item.id }}</div>
    </template>
  </MDashboardGrid>
</template>
```


### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
const layout = ref([
  { id: 'a', x: 0, y: 0, w: 6, h: 4 },
  { id: 'b', x: 6, y: 0, w: 6, h: 4 }])
</script>
<template>
  <MDashboardGrid v-model="layout" :columns="12">
    <template #item="{ item }">
      <div class="bg-surface p-4">{{ item.id }}</div>
    </template>
  </MDashboardGrid>
</template>
```


### Fixed read-only layout

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDashboardGrid } from '@m3ui-vue/m3ui-vue'

const layout = ref([{ id: 'chart', x: 0, y: 0, w: 12, h: 6 }])
</script>
<template>
  <MDashboardGrid :model-value="layout" :columns="12" :editable="false">
    <template #item="{ item }">
      <div class="p-4">{{ item.id }}</div>
    </template>
  </MDashboardGrid>
</template>
```

## Pitfalls
- Persist the layout (localStorage, user settings API) by watching the `v-model` and saving on change.
- `static: true` on an item makes it immovable and unresizable.
- `handle` is useful when widget content itself is draggable (e.g. a chart pan), limiting grid drag to a dedicated grab bar.
- The exported `compactLayout(items, columns)` floats all items up to fill gaps without overlaps — useful when removing a widget.

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
