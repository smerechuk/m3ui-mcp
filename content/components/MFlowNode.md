---
name: MFlowNode
category: flow
entry: "@m3ui-vue/m3ui-vue/flow"
m3: null
since: "1.3.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFlowNode }
related: [MFlow, MFlowHandle, MFlowControls, MFlowMinimap, useFlowNode]
keywords: [flow node, node card, vertex, handle, flow, slot, węzeł, karta węzła, schemat, graf]
sources:
  - "pkg:src/components/MFlowNode.vue:1-98"
  - "pkg:src/components/_MFlowNodeShell.vue:19-38"
  - "pkg:src/components/_MFlowNodeShell.vue:109"
  - "pkg:src/composables/useFlow.ts:289-292"
  - "pkg:src/components/MFlow.vue:1081"
  - "pkg:src/components/MFlowHandle.vue:1-6"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md:395"
  - "docs@b784151:src/pages/components/flow/MFlowNode.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MFlowNode` is the default M3 card used by `MFlow` for `default`, `input`, and `output` nodes, and is also exported so custom `node-<type>` templates can reuse its card styling, icon container, header slots, and automatic source/target `MFlowHandle` placement (source: pkg:src/components/MFlowNode.vue:1-98; pkg:src/components/_MFlowNodeShell.vue:32-38).

## Usage

### When to use

- Custom nodes in `MFlow` that want the standard M3 card shell (`outlined`, `filled`, or `elevated`), colored icon badge, selection ring, drag lift elevation, and automatic handles while adding a status chip in `#trailing` or interactive controls in `#default` (source: pkg:src/components/MFlowNode.vue:16-86; docs@b784151:src/pages/components/flow/MFlowNode.vue).

### When not to use

- Plain `default`, `input`, or `output` nodes that only display `data.label`, `data.subtitle`, and `data.icon`: `MFlow` renders `MFlowNode` for those types automatically without needing a slot (source: pkg:src/components/_MFlowNodeShell.vue:109).
- Custom nodes with non-card shapes (circles, junction dots, multi-port tables): build a custom element with `MFlowHandle` directly (source: pkg:src/components/MFlowHandle.vue:1-6).

## Anatomy and variants

- **Card container**: `<div class="m3-flow-card rounded-md border text-on-surface">` with `min-width: 11rem` and `max-width: 18rem` in `@layer base` (source: pkg:src/components/MFlowNode.vue:59-66; pkg:src/components/MFlowNode.vue:90-97).
- **`variant`**: `"outlined"` (default, `bg-surface border-outline-variant`), `"filled"` (`bg-surface-container-highest`), or `"elevated"` (`bg-surface-container-low shadow-elevation-1`) (source: pkg:src/components/MFlowNode.vue:21-48).
- **`color`**: `"primary"` (default), `"secondary"`, `"tertiary"`, `"error"`, or `"neutral"`, coloring the 40×40px Material Symbol icon square (source: pkg:src/components/MFlowNode.vue:23-55; pkg:src/components/MFlowNode.vue:69-71).
- **Header and slots**: optional `#icon` slot (replacing the `icon` prop), `label` (`text-title-small`) and `subtitle` (`text-body-small`), `#trailing` wrapped in `data-flow-nodrag` so interactive controls inside it do not start a node drag, and `#default` below the header (source: pkg:src/components/MFlowNode.vue:67-83).
- **Handles**: `handles` (`"both"` default, `"source"`, `"target"`, or `"none"`) renders `MFlowHandle` components positioned by `sourcePosition` / `targetPosition` or inherited from `MFlow`'s `direction` (source: pkg:src/components/MFlowNode.vue:24-42; pkg:src/components/MFlowNode.vue:84-85).

## Behavior

- Injects `FLOW_KEY` and `FLOW_NODE_KEY` (`null` fallback when rendered outside `MFlow`) to read `selected` and `dragging` state plus computed handle sides (source: pkg:src/components/MFlowNode.vue:34-42).
- When `selected` is true, applies `border-primary! ring-1 ring-primary`; while `dragging` is true, elevates to `shadow-elevation-4!` (source: pkg:src/components/MFlowNode.vue:63-64).
- `MFlowHandle` elements are only rendered when `FLOW_NODE_KEY` (`state`) is present (source: pkg:src/components/MFlowNode.vue:84-85).

## Styling

- `.m3-flow-card` sizing (`min-width: 11rem; max-width: 18rem`) is placed in `@layer base`, so Tailwind width utilities on `<MFlowNode class="w-72">` override it cleanly (source: pkg:src/components/MFlowNode.vue:90-97).
- Selection and elevation transitions respect standard CSS `duration-200` on `box-shadow` and `border-color` (source: pkg:src/components/MFlowNode.vue:60).

## Accessibility

- `MFlowNode` relies on `MFlow`'s outer node shell (`role="group"`, `tabindex="0"`, `aria-label`) for focus and screen-reader semantics; its internal Material Symbol icon sets `aria-hidden="true"` (source: pkg:src/components/MFlowNode.vue:70; pkg:src/components/_MFlowNodeShell.vue:78-82).

## SSR / Nuxt

- Renders cleanly on SSR both inside `MFlow` and standalone (with handles omitted when `FLOW_NODE_KEY` is absent) (source: pkg:src/components/MFlowNode.vue:34-37; pkg:src/components/MFlowNode.vue:84-85).
- Auto-imported in Nuxt as `<MFlowNode>` from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, MFlowNode, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: '1', type: 'card', position: { x: 40, y: 60 }, data: { label: 'Przyjęcie', icon: 'inventory_2' } },
  { id: '2', type: 'card', position: { x: 320, y: 60 }, data: { label: 'Wysyłka', icon: 'local_shipping' } },
])
const edges = ref<FlowEdge[]>([{ id: 'e1', source: '1', target: '2' }])
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" class="h-64 rounded-xl border border-outline-variant">
    <template #node-card="{ data }">
      <MFlowNode :label="data.label" :icon="data.icon" variant="elevated" />
    </template>
  </MFlow>
</template>
```

### Typical: variants, icon colors, and trailing status chip

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MChip } from '@m3ui-vue/m3ui-vue'
import { MFlow, MFlowNode, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'a', type: 'step', position: { x: 20, y: 40 }, data: { label: 'Skanowanie', subtitle: 'Terminal 1', icon: 'qr_code_scanner', color: 'primary', variant: 'outlined', status: 'Gotowe' } },
  { id: 'b', type: 'step', position: { x: 300, y: 40 }, data: { label: 'Ważenie', subtitle: 'Waga B', icon: 'scale', color: 'tertiary', variant: 'filled', status: 'W toku' } },
])
const edges = ref<FlowEdge[]>([{ id: 'e1', source: 'a', target: 'b' }])
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" class="h-72 rounded-xl border border-outline-variant">
    <template #node-step="{ data }">
      <MFlowNode :label="data.label" :subtitle="data.subtitle" :icon="data.icon" :color="data.color" :variant="data.variant">
        <template #trailing>
          <MChip>{{ data.status }}</MChip>
        </template>
      </MFlowNode>
    </template>
  </MFlow>
</template>
```

### Advanced: Packing station node with interactive action in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import type { FlowEdge, FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'pick', type: 'input', position: { x: 20, y: 60 }, data: { label: 'Zbiórka strefa A', icon: 'shopping_basket' } },
  { id: 'pack', type: 'station', position: { x: 300, y: 40 }, data: { label: 'Stanowisko 3', subtitle: 'Kurier DPD', active: true } },
])
const edges = ref<FlowEdge[]>([{ id: 'e1', source: 'pick', target: 'pack', animated: true }])

function toggleStation(id: string) {
  nodes.value = nodes.value.map((n) =>
    n.id === id ? { ...n, data: { ...n.data, active: !n.data.active } } : n,
  )
}
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" fit-view class="h-72 rounded-xl border border-outline-variant">
    <template #node-station="{ node, data }">
      <MFlowNode
        :label="data.label"
        :subtitle="data.subtitle"
        icon="package_2"
        :color="data.active ? 'primary' : 'neutral'"
        handles="target"
      >
        <template #trailing>
          <MIconButton
            :icon="data.active ? 'pause' : 'play_arrow'"
            :label="data.active ? 'Wstrzymaj' : 'Wznów'"
            size="xs"
            @click="toggleStation(node.id)"
          />
        </template>
        <div class="text-body-small text-on-surface-variant">
          {{ data.active ? 'Aktywne stanowisko pakowania' : 'Wstrzymane' }}
        </div>
      </MFlowNode>
    </template>
  </MFlow>
</template>
```

## Pitfalls

- `MFlow` only propagates `data.label`, `data.subtitle`, and `data.icon` to built-in `default`/`input`/`output` nodes; `variant` and `color` from `node.data` are ignored unless you render `<MFlowNode>` inside a custom `node-<type>` slot and bind those props explicitly (source: pkg:src/components/_MFlowNodeShell.vue:109; pkg:src/components/MFlowNode.vue:16-32).
- Interactive elements placed in `#default` (unlike `#trailing`) do not get an automatic `data-flow-nodrag` wrapper; native controls (`button`, `input`, `select`, `textarea`, `a`, `label`) are skipped automatically, while custom interactive `div`s need `data-flow-nodrag` (source: pkg:src/components/MFlowNode.vue:77-83; pkg:src/components/MFlow.vue:1081).
- Handles are omitted if `<MFlowNode>` is rendered outside `MFlow` (no `FLOW_NODE_KEY` provider) (source: pkg:src/components/MFlowNode.vue:84-85).
- **Long labels are cut, not wrapped**: `label` and `subtitle` are `truncate` (one line, ellipsis) inside `min-w-0 flex-1`, and the card is at most `18rem` wide, so a long Polish label such as "Weryfikacja zgodności zamówienia" is clipped. Widen the card with `class="w-80 max-w-none"` on `<MFlowNode>` (single root, `class` falls through; the `@layer base` defaults lose to utilities) or put the full text in the `#default` slot, which wraps normally (source: pkg:src/components/MFlowNode.vue:59-60; pkg:src/components/MFlowNode.vue:73-76; pkg:src/components/MFlowNode.vue:89-97).
- **Node `width`/`height` do not stretch the card**: the shell sets `style="width:<n>px"` on the absolutely positioned wrapper only when `node.width`/`node.height` exist, and the card inside is a block capped by `max-width: 18rem`. A `width: 400` node therefore shows an 18rem card in a 400px wrapper (handles sit on the card, not the wrapper) unless you add `max-w-none` (source: pkg:src/components/_MFlowNodeShell.vue:27-31; pkg:src/components/_MFlowNodeShell.vue:65-74; pkg:src/components/MFlowNode.vue:92-96).
- **Handle sides follow `MFlow`'s `direction`**: with no `sourcePosition`/`targetPosition` the sides come from `flow.sidePositions(node)` (right/left horizontally, bottom/top vertically); outside `MFlow` they default to right (source) and left (target) (source: pkg:src/components/MFlowNode.vue:38-42).
- **`group` and `circle` node types are not drawn by `MFlowNode`**: the shell renders its own box for `type: 'group'` and a round node for `type: 'circle'` (circle: `data.size`, `color`, `badge`, `ring`, one source handle at the right). Only other types fall back to `MFlowNode`, which receives just `label`, `subtitle` and `icon`; input nodes get only a source handle, output nodes only a target (source: pkg:src/components/_MFlowNodeShell.vue:32-43; pkg:src/components/_MFlowNodeShell.vue:84-109).
- **Slot syntax**: name the slot statically, `<template #node-card="{ data }">`; slot props are `{ node, data, selected, dragging }` (source: pkg:src/components/_MFlowNodeShell.vue:84; pkg:src/components/MFlow.vue:806).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/flow/MFlowNode.vue; site: https://m3ui.dev/components/flow/mflownode.
- Example apps that use it: `automations` (https://m3ui.dev/examples).
