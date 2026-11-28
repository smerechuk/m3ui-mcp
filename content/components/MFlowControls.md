---
name: MFlowControls
category: flow
entry: "@m3ui-vue/m3ui-vue/flow"
m3: null
since: "1.3.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFlowControls }
related: [MFlow, MFlowMinimap, MFlowNode, MFlowHandle, useFlow, MIconButton]
keywords: [flow controls, zoom, fit view, lock, undo, redo, toolbar, flow, panel sterowania, powiększenie, blokada, cofnij, ponów]
sources:
  - "pkg:src/components/MFlowControls.vue:1-110"
  - "pkg:src/composables/_flowPanel.ts:1-13"
  - "pkg:src/composables/useFlow.ts:283-287"
  - "pkg:src/components/MFlow.vue:258"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md:257"
  - "docs@51b7fdc:src/pages/components/flow/MFlowControls.vue"
verified:
  by: "B6"
  at: "2026-11-28"
  method: source-read
---

## Summary

`MFlowControls` is a floating M3 toolbar placed inside `MFlow`'s default slot to control zoom, fit-to-view, lock state, optional undo/redo history, and contextual deletion of selected nodes or edges (source: pkg:src/components/MFlowControls.vue:1-75).

## Usage

### When to use

- Any interactive `MFlow` canvas where users need visible zoom, fit, lock, or touch-friendly delete controls alongside pointer gestures (source: pkg:src/components/MFlowControls.vue:14-32; pkg:src/components/MFlowControls.vue:54-74).
- Editing flows that enable `history` on `MFlow` and want explicit undo/redo buttons (`history` prop) or extra custom action buttons via the default slot (source: pkg:src/components/MFlowControls.vue:59-74).

### When not to use

- Outside an `<MFlow>` component: `MFlowControls` calls `useFlow()` directly and throws if no `MFlow` ancestor provides `FLOW_KEY` (source: pkg:src/components/MFlowControls.vue:34; pkg:src/composables/useFlow.ts:283-287).
- Gantt or resource timelines: use `MGanttControls`.

## Anatomy and variants

- **Toolbar container**: `<div role="toolbar">` with `rounded-full bg-surface-container p-1 shadow-elevation-3`, positioned via `position` (`top-left`, `top-center`, `top-right`, `bottom-left` default, `bottom-center`, `bottom-right`, `center-left`, `center-right`) and laid out vertically (`orientation="vertical"` default) or horizontally (`orientation="horizontal"`) (source: pkg:src/components/MFlowControls.vue:14-53; pkg:src/composables/_flowPanel.ts:1-13).
- **Control buttons**: `MIconButton` items for zoom in/out (`zoom`, disabled at `maxZoom`/`minZoom`), fit view (`fit`), undo/redo (`history`, disabled when `canUndo`/`canRedo` are false), contextual error-colored delete (`delete`, animating in when deletable items are selected and unlocked), and lock/unlock toggle (`lock`), followed by the default slot (source: pkg:src/components/MFlowControls.vue:54-73).

## Behavior

- Reads the enclosing `MFlow` state and actions via `useFlow()` (source: pkg:src/components/MFlowControls.vue:34).
- Because it sits inside `MFlow`'s default slot outside the transformed viewport layer, `MFlow` excludes it from canvas pan, marquee, and wheel zoom handling (source: pkg:src/components/MFlow.vue:258).
- The delete button appears only when `delete` is `true`, the canvas is not `locked`, and at least one selected node or edge does not have `deletable: false`; clicking it calls `flow.remove(deletable)` (which still respects `MFlow`'s `beforeDelete` guard) (source: pkg:src/components/MFlowControls.vue:37-44; pkg:src/components/MFlowControls.vue:64-66).
- The lock button toggles `flow.locked.value`, syncing with `MFlow.locked` (source: pkg:src/components/MFlowControls.vue:67-72).

## Styling

- Positioned absolutely inside `MFlow` with `m-4 z-20` and a pill container (`rounded-full bg-surface-container p-1 shadow-elevation-3`) (source: pkg:src/components/MFlowControls.vue:49).
- Delete button transition respects `prefers-reduced-motion: reduce` by disabling `.m3-flow-ctl-v-*` and `.m3-flow-ctl-h-*` transitions (source: pkg:src/components/MFlowControls.vue:78-109).

## Accessibility

- Uses `role="toolbar"` and binds `aria-orientation` to the `orientation` prop on the root container (source: pkg:src/components/MFlowControls.vue:51-52).
- Every built-in `MIconButton` receives a localized `label` from `useLocale()` (`flowZoomIn`, `flowZoomOut`, `flowFitView`, `flowUndo`, `flowRedo`, `flowDelete`, `flowLock`, `flowUnlock`) (source: pkg:src/components/MFlowControls.vue:55-72).

## SSR / Nuxt

- Renders cleanly on SSR when placed inside `<MFlow>`, emitting standard `<div role="toolbar">` and `<button>` markup without accessing `window` or `document` (source: pkg:src/components/MFlowControls.vue:47-75).
- Auto-imported in Nuxt as `<MFlowControls>` from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:52-57).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, MFlowControls, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: '1', type: 'input', position: { x: 20, y: 40 }, data: { label: 'Start' } },
  { id: '2', type: 'output', position: { x: 260, y: 40 }, data: { label: 'Koniec' } },
])
const edges = ref<FlowEdge[]>([{ id: 'e1', source: '1', target: '2' }])
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" class="h-72 rounded-xl border border-outline-variant">
    <MFlowControls />
  </MFlow>
</template>
```

### Typical: horizontal bar with history and custom layout button

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MIconButton } from '@m3ui-vue/m3ui-vue'
import { MFlow, MFlowControls, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const flowRef = ref<{ layout: (fn?: 'tree' | 'layered') => Promise<void> } | null>(null)
const nodes = ref<FlowNode[]>([
  { id: 'a', position: { x: 0, y: 0 }, data: { label: 'Skanowanie' } },
  { id: 'b', position: { x: 240, y: 0 }, data: { label: 'Sortowanie' } },
])
const edges = ref<FlowEdge[]>([{ id: 'e1', source: 'a', target: 'b' }])
</script>

<template>
  <MFlow ref="flowRef" v-model:nodes="nodes" v-model:edges="edges" class="h-80 rounded-xl border border-outline-variant">
    <MFlowControls position="bottom-center" orientation="horizontal" history>
      <MIconButton icon="account_tree" label="Ułóż automatycznie" @click="flowRef?.layout('layered')" />
    </MFlowControls>
  </MFlow>
</template>
```

### Advanced: Packio read-only view controls in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const nodes = ref([
  { id: 'dock', type: 'input', position: { x: 20, y: 60 }, data: { label: 'Rampa 1' } },
  { id: 'zone', position: { x: 260, y: 60 }, data: { label: 'Bufor przyjęć' } },
  { id: 'rack', type: 'output', position: { x: 500, y: 60 }, data: { label: 'Regał A1' } },
])
const edges = ref([
  { id: 'e1', source: 'dock', target: 'zone' },
  { id: 'e2', source: 'zone', target: 'rack' },
])
</script>

<template>
  <MFlow
    v-model:nodes="nodes"
    v-model:edges="edges"
    locked
    fit-view
    class="h-80 rounded-xl border border-outline-variant"
  >
    <MFlowControls position="top-right" :lock="false" :delete="false" />
  </MFlow>
</template>
```

## Pitfalls

- `MFlowControls` throws `useFlow() must be called inside <MFlow>` if rendered outside `MFlow` (source: pkg:src/composables/useFlow.ts:283-286).
- `history` defaults to `false`, so undo/redo buttons are hidden unless `:history="true"` or `history` is passed (source: pkg:src/components/MFlowControls.vue:30).
- Custom buttons in the default slot are not automatically disabled when `MFlow` is `locked`; check `flow.locked.value` or your own state if they mutate the graph (inferred from source: pkg:src/components/MFlowControls.vue:67-73).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/flow/MFlowControls.vue; site: https://m3ui.dev/components/flow/mflowcontrols.
- Example apps that use it: `automations`, `circuits`, `maxflow`, `org` (https://m3ui.dev/examples).
