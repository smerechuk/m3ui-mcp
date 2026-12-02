---
name: MFlowMinimap
category: flow
entry: "@m3ui-vue/m3ui-vue/flow"
m3: null
since: "1.3.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFlowMinimap }
related: [MFlow, MFlowControls, MFlowNode, useFlow]
keywords: [minimap, overview, navigator, flow, viewport, pan, zoom, minimapa, podgląd, nawigacja, schemat]
sources:
  - "pkg:src/components/MFlowMinimap.vue:1-134"
  - "pkg:src/composables/_flowPanel.ts:1-13"
  - "pkg:src/composables/useFlow.ts:283-287"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md:395"
  - "docs@b784151:src/pages/components/flow/MFlowMinimap.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MFlowMinimap` renders a live SVG overview inside `MFlow`'s default slot, showing visible nodes as scaled rectangles and outlining the active viewport area with click/drag panning and wheel zooming (source: pkg:src/components/MFlowMinimap.vue:1-134).

## Usage

### When to use

- Large `MFlow` graphs that extend beyond the visible canvas, so users can see their position and jump across clusters quickly (source: pkg:src/components/MFlowMinimap.vue:33-62; docs@b784151:src/pages/components/flow/MFlowMinimap.vue).
- Workflows where status colors on the minimap (`nodeColor`) help spot running, blocked, or error nodes at a glance (source: pkg:src/components/MFlowMinimap.vue:15-16; pkg:src/components/MFlowMinimap.vue:124-127).

### When not to use

- Small 2–5 node diagrams that fit entirely on screen, where a 200×140px overlay obscures canvas space.
- Outside an `<MFlow>` component: `MFlowMinimap` calls `useFlow()` directly and throws without an `MFlow` ancestor (source: pkg:src/components/MFlowMinimap.vue:29; pkg:src/composables/useFlow.ts:283-287).

## Anatomy and variants

- **Container**: `<div class="m3-flow-minimap absolute z-20 m-4 overflow-hidden rounded-lg bg-surface-container shadow-elevation-3">` placed via `position` (`bottom-right` default, or any `FlowPanelPosition`) (source: pkg:src/components/MFlowMinimap.vue:22; pkg:src/components/MFlowMinimap.vue:97-100; pkg:src/composables/_flowPanel.ts:1-13).
- **SVG viewport**: `<svg>` sized by `width` (default `200`) and `height` (default `140`), rendering:
  - one `<rect>` per visible node (`!node.hidden` with positive measured width/height), stroked for `group` nodes and filled for others;
  - an even-odd `<path>` dimming everything outside the current viewport;
  - a `primary`-stroked `<rect>` framing the visible canvas region (source: pkg:src/components/MFlowMinimap.vue:33-67; pkg:src/components/MFlowMinimap.vue:102-132).

## Behavior

- Computes the bounding box enclosing both the current viewport and all visible nodes, expanded by 10% (`* 1.1`) while preserving the minimap's aspect ratio (source: pkg:src/components/MFlowMinimap.vue:43-62).
- When `pannable` is `true` (default), pointerdown animates `flow.setCenter` to the clicked point, freezes the minimap bounding box for the duration of the drag (`frozen`), and tracks pointermove continuously without animation until pointerup/cancel (source: pkg:src/components/MFlowMinimap.vue:42-44; pkg:src/components/MFlowMinimap.vue:74-89).
- When `zoomable` is `true` (default), scrolling the wheel over the minimap stops event propagation and calls `flow.zoomTo` without spring animation (source: pkg:src/components/MFlowMinimap.vue:90-93; pkg:src/components/MFlowMinimap.vue:100).

## Styling

- Uses `bg-surface-container` with `shadow-elevation-3` and `rounded-lg`; node rects default to `fill-outline-variant` (`fill-primary` when selected, or `stroke-outline-variant` with `fill-none` for `group` nodes) (source: pkg:src/components/MFlowMinimap.vue:98; pkg:src/components/MFlowMinimap.vue:124-126).
- Pass `nodeColor` to return any CSS color (such as `'var(--color-tertiary)'`) for non-group nodes; returning `undefined` falls back to the default selected/unselected token fill (source: pkg:src/components/MFlowMinimap.vue:126-127).

## Accessibility

- Renders `<svg role="img" :aria-label="locale.flowMinimap">`, providing an accessible name from the active locale (source: pkg:src/components/MFlowMinimap.vue:109-110).
- Navigation inside the minimap is pointer and wheel only; keyboard panning and zooming happen on the parent `MFlow` root (inferred from source: pkg:src/components/MFlowMinimap.vue:111-114).

## SSR / Nuxt

- Renders safely on SSR inside `<MFlow>`; initial node blocks are empty until `MFlow` mounts and measures nodes on the client (source: pkg:src/components/MFlowMinimap.vue:33-41).
- Auto-imported in Nuxt as `<MFlowMinimap>` from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, MFlowMinimap, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: '1', position: { x: 0, y: 0 }, data: { label: 'Start' } },
  { id: '2', position: { x: 500, y: 200 }, data: { label: 'Koniec' } },
])
const edges = ref<FlowEdge[]>([{ id: 'e1', source: '1', target: '2' }])
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" class="h-80 rounded-xl border border-outline-variant">
    <MFlowMinimap />
  </MFlow>
</template>
```

### Typical: custom position, dimensions, and status colors

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, MFlowMinimap, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'n1', position: { x: 0, y: 40 }, data: { label: 'Import', state: 'ok' } },
  { id: 'n2', position: { x: 280, y: 40 }, data: { label: 'Walidacja', state: 'warn' } },
  { id: 'n3', position: { x: 560, y: 40 }, data: { label: 'Błąd etykiety', state: 'error' } },
])
const edges = ref<FlowEdge[]>([
  { id: 'e1', source: 'n1', target: 'n2' },
  { id: 'e2', source: 'n2', target: 'n3' },
])

function colorByState(node: FlowNode) {
  const state = (node.data as { state?: string } | undefined)?.state
  if (state === 'error') return 'var(--color-error)'
  if (state === 'warn') return 'var(--color-tertiary)'
  return undefined
}
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" class="h-80 rounded-xl border border-outline-variant">
    <MFlowMinimap position="top-right" :width="160" :height="110" :node-color="colorByState" />
  </MFlow>
</template>
```

### Advanced: Static indicator minimap in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const nodes = ref([
  { id: 'g1', type: 'group', position: { x: 0, y: 0 }, width: 460, height: 180, data: { label: 'Strefa A' } },
  { id: 'a1', parentId: 'g1', position: { x: 24, y: 56 }, data: { label: 'Regał A1' } },
  { id: 'a2', parentId: 'g1', position: { x: 240, y: 56 }, data: { label: 'Regał A2' } },
  { id: 'pack', position: { x: 540, y: 60 }, data: { label: 'Pakowanie' } },
])
const edges = ref([
  { id: 'e1', source: 'a1', target: 'a2' },
  { id: 'e2', source: 'a2', target: 'pack' },
])
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" fit-view class="h-80 rounded-xl border border-outline-variant">
    <MFlowMinimap position="bottom-left" :pannable="false" :zoomable="false" />
  </MFlow>
</template>
```

## Pitfalls

- `MFlowMinimap` throws `useFlow() must be called inside <MFlow>` when rendered outside `MFlow` (source: pkg:src/composables/useFlow.ts:283-286).
- `nodeColor` is ignored for `type: 'group'` nodes, which always render as `fill-none stroke-outline-variant` outlines so child nodes inside them stay visible (source: pkg:src/components/MFlowMinimap.vue:124-127).
- Returning a non-CSS color role name like `'primary'` from `nodeColor` will not resolve to a token; pass a CSS color or `var(--color-primary)` (source: pkg:src/components/MFlowMinimap.vue:127).
- **Fixed pixel size, not responsive**: the SVG gets `width`/`height` attributes (default 200 by 140) and the wrapper is `absolute z-20 m-4 overflow-hidden`, so it never shrinks on a narrow canvas; on a phone-width flow pass smaller `width`/`height` or hide it with `v-if`. Only the graph's aspect is fitted (viewBox is rescaled to the same aspect with 10% margin) (source: pkg:src/components/MFlowMinimap.vue:56-61; pkg:src/components/MFlowMinimap.vue:97-106).
- **Only measured nodes appear**: a node is drawn when `getSize` reports width and height above 0, so nodes with `hidden: true`, or not yet measured (before `MFlow` mounts, or all of them during SSR), are missing; the server markup is just the frame, the dimming path and the viewport rectangle. No hydration mismatch comes from it (source: pkg:src/components/MFlowMinimap.vue:33-41; pkg:src/components/MFlowMinimap.vue:130-131).
- **Edges, node labels and node content are not drawn**: only one rect per node. Selected nodes use `fill-primary` unless `nodeColor` returns a color for them, which then also applies to selected nodes (source: pkg:src/components/MFlowMinimap.vue:124-127).
- **The wheel zooms the flow, not the page**: `@wheel.stop.prevent` on the wrapper blocks page scroll while the pointer is over it, and `zoomable` only switches the handler's effect off, not the `preventDefault`; a click or drag also recentres with `setCenter` (animated on press, not while dragging) (source: pkg:src/components/MFlowMinimap.vue:74-93; pkg:src/components/MFlowMinimap.vue:100).
- **Same corner conflicts as `MFlowControls`**: the minimap defaults to `bottom-right`, the controls bar to `bottom-left`; both are `absolute m-4` over the canvas (source: pkg:src/components/MFlowMinimap.vue:22; pkg:src/components/MFlowMinimap.vue:98).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/flow/MFlowMinimap.vue; site: https://m3ui.dev/components/flow/mflowminimap.
- Example apps that use it: `automations`, `circuits`, `org` (https://m3ui.dev/examples).
