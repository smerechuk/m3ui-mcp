---
name: useFlow
kind: composable
entry: "@m3ui-vue/m3ui-vue/flow"
nuxt: { autoImport: true, name: useM3Flow }
ssr: caveats
since: "1.3.0"
related: [useFlowNode, MFlow, MFlowControls, MFlowMinimap, MFlowHandle, layoutTree, layoutLayered]
keywords: [flow, node editor, canvas, context, viewport, fit view, selection, undo redo, layout, palette drag, screen to flow, edytor węzłów, diagram, kontekst, widok, zaznaczenie, cofnij ponów, układ automatyczny, paleta, stan grafu]
sources:
  - "pkg:src/composables/useFlow.ts"
  - "pkg:src/components/MFlow.vue"
  - "pkg:src/__tests__/MFlow.test.ts"
  - "pkg:src/flow.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/composables/useFlow.vue"
  - "https://m3ui.dev/composables/useflow.md"
  - "pkg:src/composables/flowLayout.ts"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`useFlow()` returns the state and controls of the `MFlow` canvas that encloses the calling component (nodes, edges, viewport, selection, `fitView`, `layout`, `undo`, `startDrag`, ...), so a panel in `MFlow`'s default slot or a `#node-<type>` component of yours can drive the canvas without props or events (source: pkg:src/composables/useFlow.ts:279-287; pkg:src/composables/useFlow.ts:158-223).

## Usage

- Use it in components rendered **inside** `<MFlow>`: toolbars and status bars in the default slot, custom node bodies in a `#node-<type>` slot, a palette panel. It is an `inject` of a key that `MFlow` provides (source: pkg:src/composables/useFlow.ts:283-287; pkg:src/components/MFlow.vue:2242).
- Outside the canvas (the page that owns `<MFlow>`) use a template ref on `MFlow`: it exposes the same context via `defineExpose` (source: pkg:src/components/MFlow.vue:2276; docs@a6d865f:src/pages/composables/useFlow.vue).
- For the node a component is drawn in, use `useFlowNode` (source: pkg:src/composables/useFlow.ts:289-292).
- To change nodes and edges you can either bind `v-model:nodes` / `v-model:edges` and replace arrays yourself, or call `addNodes`, `updateNode`, `remove`, `change` here: those go through `MFlow`'s history so they are undoable (source: pkg:src/composables/useFlow.ts:196-203; pkg:src/components/MFlow.vue:371-373).
- Import from the `/flow` entry (`@m3ui-vue/m3ui-vue/flow`), not the main entry (source: pkg:src/flow.ts:6).

## Returns

An object (`FlowContext`) whose reactive parts are refs and computed refs. Group by purpose; the full signature table is generated.

| Group | Members | Notes |
|---|---|---|
| State | `nodes`, `edges`, `selection`, `viewport`, `size`, `minZoom`, `maxZoom`, `locked`, `canUndo`, `canRedo` | `locked` is a writable `Ref<boolean>`; `viewport` and `size` are read-only refs (source: pkg:src/composables/useFlow.ts:159-169; pkg:src/composables/useFlow.ts:209-210) |
| Lookup | `getNode`, `getAbsolutePosition`, `getSize`, `getIntersectingNodes`, `getEdgeAt`, `getEdgePath` | `getAbsolutePosition` adds parents' offsets; `getEdgePath` returns the `d` of the edge as drawn now, or `null` (source: pkg:src/composables/useFlow.ts:170-185; pkg:src/components/MFlow.vue:2213-2216) |
| Coordinates | `screenToFlow`, `flowToScreen` | page (client) coordinates to flow coordinates and back (source: pkg:src/composables/useFlow.ts:186-188) |
| View | `setViewport`, `fitView`, `setCenter`, `zoomIn`, `zoomOut`, `zoomTo` | animated by default; `animate: false` jumps (source: pkg:src/composables/useFlow.ts:189-195; pkg:src/composables/useFlow.ts:147-156) |
| Edit | `addNodes`, `addEdges`, `change`, `updateNode`, `updateEdge`, `remove`, `setSelection` | `change({ nodes?, edges? })` replaces each list given and is one undo step (source: pkg:src/composables/useFlow.ts:196-204) |
| Layout | `layout(fn?, options?)` | returns a promise; default is `MFlow`'s `layout` prop, else the tree layout (source: pkg:src/composables/useFlow.ts:205-206; pkg:src/components/MFlow.vue:1051-1053) |
| History and clipboard | `undo`, `redo`, `copy`, `cut`, `paste(at?)`, `duplicate` | the clipboard is shared by every `MFlow` on the page; `duplicate` leaves it alone (source: pkg:src/composables/useFlow.ts:207-216; docs@a6d865f:src/pages/composables/useFlow.vue) |
| Dragging | `startDrag(id, event)` | hands an already-down pointer to a node (a palette item) (source: pkg:src/composables/useFlow.ts:217-222) |

## Lifecycle and SSR

- Call it synchronously in `setup` of a descendant of `MFlow` (like any `inject`). Outside one it throws `useFlow() must be called inside <MFlow>` (source: pkg:src/composables/useFlow.ts:283-287). Use `useFlowNode` (returns `null` outside a node) when the component may live elsewhere (source: pkg:src/composables/useFlow.ts:290-292).
- Nothing is registered on the composable side: no listeners, no cleanup. The canvas owns its `ResizeObserver` and window pointer listeners (source: pkg:src/components/MFlow.vue:1107-1114; pkg:src/components/MFlow.vue:2245-2273).
- `size` and node sizes come from measuring in `onMounted`; before mount (and on the server) the canvas is `ready = false`, so `getSize` and `layout` give meaningful numbers only after the `init` event or a tick after mount (inferred from source: pkg:src/components/MFlow.vue:2246-2266). Call controls from event handlers, `onMounted` or the `init` event, not at the top level of `setup`.
- SSR: the composable itself is safe (it is only `inject`), but `MFlow` is marked `caveats` (see its card). On the server `size` is `{ width: 0, height: 0 }`, `ready` is false and nothing is measured; the `<pattern id>` of the dot or grid background is made with `Math.random()` in `MFlow`'s setup, so server and client HTML differ there unless `background="none"` or `<ClientOnly>` is used (source: pkg:src/components/MFlow.vue:259-260; pkg:src/components/MFlow.vue:2166; pkg:src/components/MFlow.vue:2296-2303).
- Ids made by the context itself (a node or edge created by paste, duplicate or a dragged connection) use `Math.random()` unless `MFlow` has a `getId` prop; ids you pass to `addNodes` / `addEdges` are kept. Those run in event handlers, never during render, so they cause no hydration mismatch (source: pkg:src/components/MFlow.vue:8; pkg:src/components/MFlow.vue:266).
- Nuxt: auto-imported as `useM3Flow` (the `use` prefix is replaced by `useM3`), from `@m3ui-vue/m3ui-vue/flow`; the flow entry has no optional peer (source: nuxt:dist/module.mjs:67-69; nuxt:dist/module.mjs:7-18).

## Behavior

- Treat `FlowNode` and `FlowEdge` objects as immutable: `MFlow` emits new arrays with new objects for whatever changed and the history keeps the old ones. Use `updateNode(id, patch)` or `(n) => ({ ...n, ... })` instead of mutating (source: pkg:src/composables/useFlow.ts:10-14; pkg:src/composables/useFlow.ts:200-201).
- A `layout()` call you make is one undo step. The automatic relayout triggered by the `layout` prop when the graph's shape changes is not recorded in history (source: pkg:src/components/MFlow.vue:1051-1075; pkg:src/components/MFlow.vue:1066-1076).
- `layout()` passes the measured size of every top-level node and the direction from `layoutOptions.direction`, else `TB` for a vertical canvas and `LR` for a horizontal one; only nodes without `parentId` are positioned (source: pkg:src/components/MFlow.vue:1050-1061; pkg:src/composables/flowLayout.ts:51).
- `getEdgeAt(point, { radius, ignore })` returns the nearest edge within `radius` (default 8 flow units) with the point on it and the direction it runs; the test (with `snapToGrid`, grid 20) pins `{ position: { x: 240, y: 30 }, direction: 'right' }` for the point `(243, 34)`, 4 units off a horizontal edge at `y = 30`, and `null` for `(243, 60)` (source: pkg:src/composables/useFlow.ts:177-183; pkg:src/__tests__/MFlow.test.ts:473-479).
- `getEdgePath(id)` equals the `d` attribute of the drawn edge line (source: pkg:src/__tests__/MFlow.test.ts:244-245).
- `startDrag` keeps the page from scrolling under a finger; start it from a long press if the palette must still scroll with a swipe (source: pkg:src/composables/useFlow.ts:217-222).
- Through a template ref Vue **unwraps** the refs (`flow.value.viewport.zoom`, `flow.value.canUndo`), while `useFlow()` returns them as refs (`flow.viewport.value.zoom`) (source: docs@a6d865f:src/pages/composables/useFlow.vue).

## Examples

### Minimal: zoom readout in the default slot

```vue
<script setup lang="ts">
// FlowZoom.vue: rendered inside <MFlow>
import { computed } from 'vue'
import { useFlow } from '@m3ui-vue/m3ui-vue/flow'

const flow = useFlow()
const percent = computed(() => Math.round(flow.viewport.value.zoom * 100))
</script>

<template>
  <div class="absolute bottom-3 left-3 rounded-lg bg-surface-container px-3 py-1 text-label-large text-on-surface">
    {{ percent }}%
  </div>
</template>
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'
import FlowZoom from './FlowZoom.vue'

const nodes = ref<FlowNode[]>([
  { id: 'a', type: 'input', position: { x: 0, y: 40 }, data: { label: 'Start' } },
  { id: 'b', type: 'output', position: { x: 280, y: 40 }, data: { label: 'Koniec' } },
])
const edges = ref<FlowEdge[]>([{ id: 'e1', source: 'a', target: 'b' }])
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" fit-view class="h-80">
    <FlowZoom />
  </MFlow>
</template>
```

### Typical: toolbar with tidy-up, fit and undo

```vue
<script setup lang="ts">
// FlowToolbar.vue: rendered inside <MFlow>
import { MButton, MIconButton } from '@m3ui-vue/m3ui-vue'
import { useFlow } from '@m3ui-vue/m3ui-vue/flow'

const flow = useFlow()

async function tidy() {
  // animated, one undo step; sizes are the measured ones
  await flow.layout('layered', { direction: 'LR', gap: 32, levelGap: 72 })
  flow.fitView({ padding: 0.15 })
}
</script>

<template>
  <div class="absolute left-3 top-3 flex items-center gap-1 rounded-xl bg-surface-container p-1">
    <MButton variant="text" icon="account_tree" @click="tidy">Uporządkuj</MButton>
    <MIconButton icon="fit_screen" label="Dopasuj widok" @click="flow.fitView()" />
    <MIconButton icon="undo" label="Cofnij" :disabled="!flow.canUndo.value" @click="flow.undo()" />
    <MIconButton icon="redo" label="Ponów" :disabled="!flow.canRedo.value" @click="flow.redo()" />
  </div>
</template>
```

### Typical: controlling the canvas from the page (template ref)

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MFlow, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const flow = ref<InstanceType<typeof MFlow>>()
const nodes = ref<FlowNode[]>([])
const edges = ref<FlowEdge[]>([])

// through the template ref the refs are already unwrapped
function logZoom() {
  console.log(flow.value?.viewport.zoom)
}
</script>

<template>
  <MButton @click="flow?.fitView()">Dopasuj</MButton>
  <MButton @click="logZoom">Zoom</MButton>
  <MFlow ref="flow" v-model:nodes="nodes" v-model:edges="edges" class="h-96" />
</template>
```

### Advanced: palette that drops a new node under the pointer

```vue
<script setup lang="ts">
// FlowPalette.vue: rendered inside <MFlow>
import { useFlow } from '@m3ui-vue/m3ui-vue/flow'

const flow = useFlow()
const kinds = [
  { type: 'default', label: 'Krok', icon: 'check_box' },
  { type: 'circle', label: 'Punkt', icon: 'circle' },
] as const

let seq = 0
function drag(kind: (typeof kinds)[number], e: PointerEvent) {
  const id = `n-${Date.now()}-${seq++}`
  const at = flow.screenToFlow({ x: e.clientX, y: e.clientY })
  flow.addNodes({
    id,
    type: kind.type,
    position: at,
    data: kind.type === 'circle' ? { label: '' } : { label: kind.label, icon: kind.icon },
  })
  // the node now follows the pointer that is already down, with guides and splicing into edges
  flow.startDrag(id, e)
}
</script>

<template>
  <div class="absolute right-3 top-3 flex flex-col gap-2 rounded-xl bg-surface-container p-2">
    <button
      v-for="k in kinds"
      :key="k.type"
      type="button"
      class="touch-none rounded-lg px-3 py-2 text-label-large text-on-surface"
      @pointerdown.prevent="drag(k, $event)"
    >
      {{ k.label }}
    </button>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
// auto-imported as useM3Flow; MFlow is a global component
const flow = useM3Flow()
const percent = computed(() => Math.round(flow.viewport.value.zoom * 100))
</script>

<template>
  <span class="text-label-large">{{ percent }}%</span>
</template>
```

### Scenario: read-only status map for the manager (`/admin`)

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MFlow, MFlowControls, layoutLayered, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

// Statuses come from the warehouse data layer (names exactly as in Base), never hard-coded here
const props = defineProps<{ statuses: { id: string; name: string; next: string[] }[] }>()

const nodes = computed<FlowNode[]>(() => {
  const raw = props.statuses.map((s) => ({ id: s.id, position: { x: 0, y: 0 }, data: { label: s.name } }))
  const edgeList = props.statuses.flatMap((s) => s.next.map((t) => ({ id: `${s.id}>${t}`, source: s.id, target: t })))
  const at = layoutLayered(raw, edgeList, { direction: 'LR' })
  return raw.map((n) => ({ ...n, position: at[n.id] ?? n.position }))
})
const edges = computed<FlowEdge[]>(() =>
  props.statuses.flatMap((s) => s.next.map((t) => ({ id: `${s.id}>${t}`, source: s.id, target: t, type: 'smoothstep' }))),
)
</script>

<template>
  <MFlow
    :nodes="nodes"
    :edges="edges"
    :nodes-draggable="false"
    :nodes-connectable="false"
    :edges-reconnectable="false"
    fit-view
    class="h-96 rounded-xl"
  >
    <MFlowControls />
  </MFlow>
</template>
```

## Pitfalls

- `useFlow()` exposes no ready flag: until `MFlow` emits `init`, `getSize`, `getAbsolutePosition` and `screenToFlow` work on unmeasured nodes and a zero-size canvas (source: pkg:src/components/MFlow.vue:2246-2265).
- Calling `useFlow()` in the component that **renders** `<MFlow>` throws: that component is the parent, not a descendant. Use a template ref there (source: pkg:src/composables/useFlow.ts:283-287; pkg:src/components/MFlow.vue:2242).
- Mixed unwrapping: `flow.viewport.zoom` works on a template ref but is `undefined` on the `useFlow()` result, where you need `.value` (source: docs@a6d865f:src/pages/composables/useFlow.vue).
- `layout()` and `getSize()` before the canvas has measured nodes use fallback sizes (`180 x 60` in the layouts); wait for `init` or `onMounted` plus `nextTick` (inferred from source: pkg:src/composables/flowLayout.ts:67; pkg:src/components/MFlow.vue:2246-2266).
- `layout()` moves only top-level nodes (no `parentId`) and nodes missing from its result keep their position (source: pkg:src/components/MFlow.vue:1051-1066).
- `paste`, `copy` and `cut` share one clipboard across all canvases on the page (source: docs@a6d865f:src/pages/composables/useFlow.vue).
- Drop positions: `screenToFlow` gives the point, but `position` is the node's **top-left corner**; subtract half the size to centre a node on the pointer (source: pkg:src/composables/useFlow.ts:22-23).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/composables/useFlow.vue; site: https://m3ui.dev/composables/useflow.
- Apps using the flow family: `automations` (palette, tidy-up) and `circuits` (own nodes with `useFlow` and `useFlowNode`).
