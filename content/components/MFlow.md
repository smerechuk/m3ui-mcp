---
name: MFlow
category: flow
entry: "@m3ui-vue/m3ui-vue/flow"
m3: null
since: "1.3.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MFlow }
related: [MFlowNode, MFlowHandle, MFlowControls, MFlowMinimap, useFlow, useFlowNode, layoutTree, layoutLayered, parseDot, parseMermaid]
keywords: [flow, node editor, graph, workflow, diagram, canvas, edges, nodes, zoom, pan, layout]
sources:
  - "pkg:src/components/MFlow.vue:12-67"
  - "pkg:src/components/MFlow.vue:93-250"
  - "pkg:src/components/MFlow.vue:268-490"
  - "pkg:src/components/MFlow.vue:507-820"
  - "pkg:src/components/MFlow.vue:858-1076"
  - "pkg:src/components/MFlow.vue:1135-1560"
  - "pkg:src/components/MFlow.vue:1561-2163"
  - "pkg:src/components/MFlow.vue:2165-2359"
  - "pkg:src/components/_MFlowNodeShell.vue:1-111"
  - "pkg:src/components/_MFlowEdge.vue:1-172"
  - "pkg:src/components/_MFlowEdgeLabel.vue:1-56"
  - "pkg:src/composables/useFlow.ts:14-292"
  - "pkg:src/__tests__/MFlow.test.ts:51-795"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@9f843a3:CHANGELOG.md:339-349"
  - "lib@9f843a3:CHANGELOG.md:412-422"
  - "lib@9f843a3:CHANGELOG.md:478-483"
  - "docs@5c4de07:src/pages/components/flow/MFlow.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MFlow` is an interactive node-and-edge canvas built with M3 surfaces, spring animations, and a Vue Flow / React Flow-style model API (source: pkg:src/components/MFlow.vue:14-38). It renders draggable nodes (cards, circles, groups, or custom slots), curved or orthogonal edges with markers and labels, pan/zoom gestures, alignment guides, undo/redo history, and optional automatic tree or layered layouts (source: pkg:src/components/MFlow.vue:93-221).

## Usage

### When to use

- Automation builders, state machines, org charts, routing pipelines, or warehouse pick-path / conveyor flow visualizers where nodes connect by handles (source: pkg:src/components/MFlow.vue:14-27; docs@5c4de07:src/pages/components/flow/MFlow.vue).
- Graphs that benefit from built-in undo/redo, copy/paste, marquee selection, edge splicing (`insertOnEdge`), or automatic `layout` (`tree`, `layered`, or a custom function) (source: pkg:src/components/MFlow.vue:150-165; pkg:src/components/MFlow.vue:1051-1065).

### When not to use

- Read-only static illustrations or simple icon-and-arrow diagrams with no pan, zoom, or editing: plain SVG or `MTimeline` is lighter.
- Time-scheduled tasks or resource shifts: use `MGantt` or `MResourceTimeline`.
- Freehand sketching or floor plans: use `MDrawCanvas` or `MFloorPlan`.

## Anatomy and variants

- **Root canvas**: `<div role="application">` with `tabindex="0"`, `overflow-hidden`, `bg-surface`, and `select-none`, plus an optional SVG background pattern (`dots`, `grid`, or `none`) whose spacing doubles dynamically while zoomed out (source: pkg:src/components/MFlow.vue:2166-2304).
- **Viewport layer**: scaled and translated container holding group nodes underneath edges, an SVG layer for edges and the active connection preview line, an HTML layer for edge labels and delete buttons, plain nodes above edges, and alignment guide lines (source: pkg:src/components/MFlow.vue:800-805; pkg:src/components/MFlow.vue:2306-2341).
- **Built-in node types**: `default`, `input` (source handle only), and `output` (target handle only) render `MFlowNode`; `circle` renders a circular vertex (`FlowCircleData` with `label`, `color`, `badge`, `ring`, `size`) with center-to-center rim-cut edges; `group` renders a labeled container that moves its `parentId` children and auto-sizes around them when `width` and `height` are omitted (source: pkg:src/components/_MFlowNodeShell.vue:24-110; pkg:src/components/MFlow.vue:522-536; pkg:src/components/MFlow.vue:660-686).
- **Edge types**: `bezier` (default), `smoothstep`, `step`, and `straight`, styled declaratively via `FlowEdge` fields (`color`, `width`, `dashed`, `animated`, `labelTone`, `markerStart`, `markerEnd`) (source: pkg:src/components/MFlow.vue:641-649; pkg:src/components/_MFlowEdge.vue:80-142).
- **Slots**: `#default` (`{ flow }`) renders overlays above the canvas such as `MFlowControls` and `MFlowMinimap`, `#empty` renders centered when `nodes` is empty, and dynamic slots `node-<type>`, `edge-<type>`, and `edge-label` are resolved via `useSlots()` at runtime (source: pkg:src/components/MFlow.vue:806-807; pkg:src/components/MFlow.vue:2324; pkg:src/components/MFlow.vue:2349-2355).

## Behavior

- **Controlled models and undo history**: `v-model:nodes`, `v-model:edges`, `v-model:viewport`, `v-model:selection`, and `v-model:locked` keep local shallow copies and push snapshots to the undo/redo stack (`history`, `historySize`), coalescing repeated arrow-key nudges within 800ms into a single undo step and ignoring immediate model echo updates from the parent (source: pkg:src/components/MFlow.vue:269-409; pkg:src/__tests__/MFlow.test.ts:104-119).
- **Pan, zoom, and selection**: mouse drag on the pane (or middle-button drag, wheel, or two-finger touch) pans; Ctrl + wheel, `wheel="zoom"`, trackpad/touch pinch, or background double-click (`zoomOnDoubleClick`) zooms between `minZoom` and `maxZoom`; Shift + drag (or `selectionOnDrag`, or a 450ms touch long-press on the background) draws a marquee selection box (source: pkg:src/components/MFlow.vue:1223-1255; pkg:src/components/MFlow.vue:1455-1522; pkg:src/__tests__/MFlow.test.ts:162-182).
- **Connecting, splicing, and branching**: dragging a handle snaps within `connectionRadius` (or over a valid node body), checks `isValidConnection` (blocking self-loops and duplicate handle pairs), and emits `connect` / `connect-end` (source: pkg:src/components/MFlow.vue:1995-2085). Dragging a connected target handle reconnects or disconnects on drop; dropping an unconnected node onto an edge splices it in (`insertOnEdge`) and pushes downstream siblings along `direction` when space is tight (source: pkg:src/components/MFlow.vue:1711-1870; pkg:src/__tests__/MFlow.test.ts:369-388). With `edgeBranching` (`true` or `'junction'`), dragging from an edge starts a branch and emits `branch` (source: pkg:src/components/MFlow.vue:1908-1975; pkg:src/__tests__/MFlow.test.ts:688-731).
- **Routing and layout**: `edgesReroutable` adds segment grips on selected `smoothstep`/`step` edges to persist custom `route` arrays and emit `reroute`; `edgeSpacing` separates overlapping parallel middle runs from different sources (source: pkg:src/components/MFlow.vue:753-797; pkg:src/__tests__/MFlow.test.ts:228-251). When `layout` is set, node positions re-run whenever the visible graph structure, `direction`, or `layoutOptions` change (source: pkg:src/components/MFlow.vue:1051-1076).
- **Keyboard and clipboard**: supports Delete/Backspace (`deleteKeys`, gated by `beforeDelete`), Escape to cancel a gesture or clear selection, arrow keys to nudge selected nodes (or pan when nothing is selected), `+`/`-`/`!` for zoom and fit, and Ctrl/Cmd + Z / Shift+Z / Y / A / C / X / D / V for undo, redo, select all, copy, cut, duplicate, and paste (source: pkg:src/components/MFlow.vue:2105-2148).
- **Spring motion and auto-pan**: external position updates and `fitView()` / `setCenter()` animate via requestAnimationFrame springs unless `animate` is false or reduced motion is preferred; dragging near canvas edges auto-pans (source: pkg:src/components/MFlow.vue:422-490; pkg:src/components/MFlow.vue:1873-1894).

## Styling

- Give `MFlow` an explicit height via `class` (for example `h-[480px]` or `h-full`), because `.m3-flow` sets `position: relative; display: block` without an intrinsic height (source: pkg:src/components/MFlow.vue:2362-2369).
- Canvas surface uses `bg-surface` and `fill-outline-variant` / `stroke-outline-variant` for the background pattern; selection marquee uses `border-primary bg-primary/8`; guides use `stroke-primary` (source: pkg:src/components/MFlow.vue:2283-2347).
- Content inside nodes should mark non-draggable interactive areas with `data-flow-nodrag` and independently scrollable regions with `data-flow-nowheel`; native form controls (`input`, `textarea`, `select`, `button`, `a`, `label`, `[contenteditable]`) are excluded from dragging automatically (source: pkg:src/components/MFlow.vue:1081; pkg:src/components/MFlow.vue:1489).

## Accessibility

- Root element uses `role="application"`, `aria-roledescription` from the locale `flowRoleDescription` ("flow diagram"; before 1.13.1 the fixed "flow"), `tabindex="0"`, and `aria-label` defaulting to the locale `flowCanvas` string (`label` overrides it), plus a polite `aria-live` region announcing moves, connections, and deletions (source: pkg:src/components/MFlow.vue:261-265; pkg:src/components/MFlow.vue:2285-2288; pkg:src/components/MFlow.vue:2357).
- Each node shell has `role="group"`, `tabindex="0"`, `aria-roledescription`, and `aria-label`, supporting Enter/Space selection; each selectable edge `<g>` has `role="img"`, `tabindex="0"`, and Enter/Space selection (source: pkg:src/components/_MFlowNodeShell.vue:78-82; pkg:src/components/_MFlowEdge.vue:113-116).
- Keyboard-only users cannot initiate handle-to-handle connections or edge rerouting without pointer input (inferred from source: pkg:src/components/MFlow.vue:1159-1208).

## SSR / Nuxt

- Marked `ssr: caveats`: `MFlow` initializes `ready` to `false` so the viewport layer renders with `visibility: hidden` until mount runs `ResizeObserver`, node measurement, initial `layout`, and `fitView` (source: pkg:src/components/MFlow.vue:260; pkg:src/components/MFlow.vue:2246-2266; pkg:src/components/MFlow.vue:2309).
- When `background` is not `"none"`, the SVG pattern `id` is generated with `Math.random()`, which produces a different attribute value between SSR and client hydration (inferred from source: pkg:src/components/MFlow.vue:2166; pkg:src/components/MFlow.vue:2298-2303).
- Auto-imported in Nuxt as `<MFlow>` from `@m3ui-vue/m3ui-vue/flow` with no external peer dependencies (source: nuxt:dist/module.mjs:58-63).
- **Hydration**: the root is `role="application" tabindex="0"` and the viewport layer is `visibility: hidden` until `ready`, but nodes and edges are still rendered in SSR HTML at their stored positions (unmeasured, with viewport `x/y/zoom` from the `viewport` prop or defaults). The background pattern `<pattern id>` and the `url(#id)` fill that references it come from `Math.random()` at module/setup time, so SSR and client HTML differ in that attribute (a dev-mode `Hydration attribute mismatch` warning, the DOM keeps the server id and still renders). For clean hydration wrap `<MFlow>` in `<ClientOnly>` or set `background="none"` (source: pkg:src/components/MFlow.vue:2166; pkg:src/components/MFlow.vue:2296-2309).
- Without a prerendered size, `size` is `0x0` until `onMounted` reads `clientWidth/clientHeight`, so `fitView` and `fit()` calls made before mount are no-ops (`if (!b || !size.value.width ...) return`); use the `init` event (fired after initial layout and `fitView`) for programmatic viewport work (source: pkg:src/components/MFlow.vue:911; pkg:src/components/MFlow.vue:2246-2266).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'start', type: 'input', position: { x: 40, y: 60 }, data: { label: 'Receiving', icon: 'inventory_2' } },
  { id: 'end', type: 'output', position: { x: 320, y: 60 }, data: { label: 'Shipping', icon: 'local_shipping' } },
])
const edges = ref<FlowEdge[]>([
  { id: 'e1', source: 'start', target: 'end' },
])
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" class="h-80 rounded-xl border border-outline-variant" />
</template>
```

### Typical: controls, minimap, layout, and custom step edges

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, MFlowControls, MFlowMinimap, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'recv', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Dock A', subtitle: 'Delivery', icon: 'local_shipping' } },
  { id: 'qc', position: { x: 0, y: 0 }, data: { label: 'Inspection', subtitle: 'Station 2', icon: 'fact_check' } },
  { id: 'rack', type: 'output', position: { x: 0, y: 0 }, data: { label: 'Rack B4', subtitle: 'Storage', icon: 'shelves' } },
])
const edges = ref<FlowEdge[]>([
  { id: 'e1', source: 'recv', target: 'qc', type: 'smoothstep', animated: true },
  { id: 'e2', source: 'qc', target: 'rack', type: 'smoothstep', label: 'OK', labelTone: 'primary' },
])
</script>

<template>
  <MFlow
    v-model:nodes="nodes"
    v-model:edges="edges"
    layout="layered"
    fit-view
    :edge-spacing="12"
    edges-reroutable
    class="h-96 rounded-xl border border-outline-variant"
  >
    <MFlowControls history />
    <MFlowMinimap />
  </MFlow>
</template>
```

### Advanced: Wave workflow with Nuxt auto-import and before-delete guard

```vue
<!-- nuxt -->
<script setup lang="ts">
const nodes = ref([
  { id: 'order', type: 'input', position: { x: 40, y: 80 }, data: { label: 'New order', subtitle: 'B2B queue', icon: 'receipt_long' } },
  { id: 'pick', position: { x: 300, y: 20 }, data: { label: 'Picking', subtitle: 'Zone A', icon: 'shopping_basket' } },
  { id: 'pack', type: 'output', position: { x: 580, y: 80 }, data: { label: 'Packing', subtitle: 'Table 4', icon: 'package_2' } },
])
const edges = ref([
  { id: 'e1', source: 'order', target: 'pick', type: 'smoothstep' },
  { id: 'e2', source: 'pick', target: 'pack', type: 'smoothstep', animated: true },
])
const selection = ref({ nodes: [] as string[], edges: [] as string[] })
const locked = ref(false)
const flowRef = ref<{ fitView: () => void } | null>(null)

function guardDelete(items: { nodes: unknown[]; edges: unknown[] }) {
  return items.nodes.length === 0
}
</script>

<template>
  <MFlow
    ref="flowRef"
    v-model:nodes="nodes"
    v-model:edges="edges"
    v-model:selection="selection"
    v-model:locked="locked"
    snap-to-grid
    :grid-size="20"
    :before-delete="guardDelete"
    fit-view
    class="h-[460px] rounded-xl border border-outline-variant"
    @connect="() => flowRef?.fitView()"
  >
    <MFlowControls position="top-left" orientation="horizontal" history />
    <MFlowMinimap position="bottom-right" />
    <template #empty>
      <p class="text-body-medium text-on-surface-variant">Add the first step of the flow</p>
    </template>
  </MFlow>
</template>
```

## Pitfalls

- `MFlow` has no default height: without a height class like `h-96`, the element height is `0`, `fitView` does nothing, and the canvas collapses (source: pkg:src/components/MFlow.vue:911; pkg:src/components/MFlow.vue:2362-2369).
- Do not mutate `FlowNode` or `FlowEdge` objects in place; pass new arrays/objects so `v-model:nodes`, `v-model:edges`, and undo history snapshots remain valid (source: pkg:src/composables/useFlow.ts:11-12).
- `MFlow` suppresses the browser's native context menu by default (`nativeContextMenu` is `false`), except on form inputs inside nodes; listen to `node-contextmenu`, `edge-contextmenu`, or `pane-contextmenu` for custom menus (source: pkg:src/components/MFlow.vue:1523-1535; pkg:src/__tests__/MFlow.test.ts:784-795).
- `node-<type>`, `edge-<type>`, and `edge-label` are dynamic slot names resolved via `useSlots()` rather than `<slot>` tags, so `api.json` only lists `default` and `empty` (source: pkg:src/components/MFlow.vue:806-807; pkg:src/components/MFlow.vue:2324; pkg:dist/api.json).
- Clicking the delete button on a selected edge is ignored for mouse/touch `click` events (`detail >= 1`) and handled on `pointerdown` instead, so the tap that selects the edge does not immediately delete it (source: pkg:src/components/_MFlowEdgeLabel.vue:16-20; pkg:src/__tests__/MFlow.test.ts:330-337).
- **Generated ids are random**: edges created by dragging a connection, and nodes/edges created by paste or duplicate, get ids like `e-x7k2q9a` from `Math.random()` unless you pass the `getId` prop; `addNodes`/`addEdges` use the ids you give. Ids therefore differ between runs, so use `getId` when you persist or diff the graph (source: pkg:src/components/MFlow.vue:8; pkg:src/components/MFlow.vue:266; pkg:src/components/MFlow.vue:1035-1043; pkg:src/components/MFlow.vue:2078).
- **Root swallows wheel/touch gestures**: the non-passive `wheel` listener calls `preventDefault()` for every wheel event over the canvas (pan with the plain wheel, or zoom with Ctrl/Meta or `wheel="zoom"`), except over panels or inside `[data-flow-nowheel]`, and `.m3-flow` sets `touch-action: none`, so the page cannot scroll while the pointer is over the flow; the root is also `select-none` and a focusable `role="application"` (source: pkg:src/components/MFlow.vue:1486-1503; pkg:src/components/MFlow.vue:2248; pkg:src/components/MFlow.vue:2280-2288; pkg:src/components/MFlow.vue:2362-2369).
- **`fitView` defaults to `false`**: the default viewport is `0,0` at zoom 1, so nodes positioned far from the origin appear off-screen until you enable `fit-view` or call `fitView()` (source: pkg:src/components/MFlow.vue:111; pkg:src/components/MFlow.vue:198; pkg:src/components/MFlow.vue:2263).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/flow/MFlow.vue; site: https://m3ui.dev/components/flow/mflow.
- Example apps that use it: `automations`, `circuits`, `maxflow`, `org` (https://m3ui.dev/examples).
