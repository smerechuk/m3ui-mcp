---
name: MFlowHandle
category: flow
entry: "@m3ui-vue/m3ui-vue/flow"
m3: null
since: "1.3.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFlowHandle }
related: [MFlow, MFlowNode, useFlow, useFlowNode]
keywords: [flow handle, port, connector, socket, edge anchor, node, custom node, port połączenia, gniazdo, węzeł, krawędź]
sources:
  - "pkg:src/components/MFlowHandle.vue:1-62"
  - "pkg:src/components/MFlow.vue:548-639"
  - "pkg:src/components/MFlow.vue:1190-1208"
  - "pkg:src/components/MFlow.vue:2002-2085"
  - "pkg:src/components/_MFlowNodeShell.vue:19-22"
  - "pkg:src/components/_MFlowNodeShell.vue:106-108"
  - "pkg:src/__tests__/MFlow.test.ts:481-493"
  - "pkg:src/__tests__/MFlow.test.ts:512-536"
  - "pkg:src/components/MFlowNode.vue:84-85"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md:329"
  - "lib@5999b7c:CHANGELOG.md:395"
  - "docs@b784151:src/pages/components/flow/MFlowHandle.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MFlowHandle` defines a connection port inside an `MFlow` node (`MFlowNode` or a custom node template) (source: pkg:src/components/MFlowHandle.vue:1-6). It registers its measured DOM position with `MFlow` so edges and connection previews snap accurately to its center and rim (source: pkg:src/components/MFlowHandle.vue:40-45; pkg:src/components/MFlow.vue:554-561).

## Usage

### When to use

- Custom nodes rendered in `MFlow`'s `node-<type>` slot that need typed inputs/outputs, multiple handles per side (with distinct `id`s), or custom handle placement (source: pkg:src/components/MFlowHandle.vue:3-22; docs@b784151:src/pages/components/flow/MFlowHandle.vue).
- Junction or hub nodes using `position="auto"` so each connected edge enters or leaves from whichever side faces its opposite endpoint (source: pkg:src/components/MFlowHandle.vue:13-14; pkg:src/__tests__/MFlow.test.ts:512-536).

### When not to use

- Standard single-input / single-output nodes: `MFlowNode` already renders the appropriate handles via its `handles` prop (source: pkg:src/components/MFlowNode.vue:84-85).
- Outside a node inside `MFlow`: without both `FLOW_KEY` and `FLOW_NODE_KEY` injected, the mount hook returns early and the handle does not register (source: pkg:src/components/MFlowHandle.vue:24-25; pkg:src/components/MFlowHandle.vue:41-44).

## Anatomy and variants

- **Root element**: `<div aria-hidden="true">` styled as a 10×10px circle (`size-2.5 rounded-full border-2`) with an expanded invisible touch hit target (`before:absolute before:-inset-2.5 before:rounded-full`) (source: pkg:src/components/MFlowHandle.vue:49-61).
- **`type`**: `"source"` (default, outgoing edges) or `"target"` (incoming edges) (source: pkg:src/components/MFlowHandle.vue:11-18).
- **`position`**: `"top"`, `"right"`, `"bottom"`, `"left"`, or `"auto"`; when omitted, defaults to `"right"` / `"left"` in horizontal flows and `"bottom"` / `"top"` in vertical flows depending on `type` (source: pkg:src/components/MFlowHandle.vue:27).
- **`id`**: optional string identifying a specific port in `FlowEdge.sourceHandle` / `FlowEdge.targetHandle` when a node has multiple handles of the same `type` (source: pkg:src/components/MFlowHandle.vue:15; pkg:src/components/MFlow.vue:629-630).
- **`connectable`**: `true` by default; combined with `MFlow`'s `nodesConnectable` and the node's own `connectable` flag (source: pkg:src/components/MFlowHandle.vue:16-28).

## Behavior

- On mount, registers a callback (`FlowHandleBounds`) with `flow.registerHandle` that reads `el.getBoundingClientRect()` relative to the node element and divides by current zoom to compute flow coordinates; unregisters on unmount (source: pkg:src/components/MFlowHandle.vue:40-45; pkg:src/components/MFlow.vue:554-561).
- Dragging from a connectable handle starts a connection gesture; dragging from a `target` handle that already has a reconnectable incoming edge pulls that edge off to reconnect or disconnect it (source: pkg:src/components/MFlow.vue:1190-1208).
- Tapping a handle without dragging selects its node and emits `node-click` instead of starting a connection (source: pkg:src/components/MFlow.vue:2049-2056; pkg:src/__tests__/MFlow.test.ts:481-493).
- While dragging a connection, the candidate target handle highlights in `primary` when `isValidConnection` accepts it or `error` when rejected (source: pkg:src/components/MFlowHandle.vue:30; pkg:src/components/MFlowHandle.vue:54).

## Styling

- Uses `PLACE[side]` utility classes (`top-0`, `right-0`, `bottom-0`, `left-0`, or `top-1/2 left-1/2`) centered with `-translate-x-1/2 -translate-y-1/2`; override placement via `class` or `style` (for example placing it inside a `relative` row for stacked ports) (source: pkg:src/components/MFlowHandle.vue:32-38; pkg:src/components/MFlowHandle.vue:49-56).
- Non-connectable handles (`connectable="false"` or node/canvas non-connectable) get `opacity-0` so they stay invisible while still anchoring edges (source: pkg:src/components/MFlowHandle.vue:55).

## Accessibility

- Explicitly sets `aria-hidden="true"` and is not keyboard-focusable; keyboard selection happens at the node and edge wrapper level in `MFlow` (source: pkg:src/components/MFlowHandle.vue:60; pkg:src/components/_MFlowNodeShell.vue:78-82).

## SSR / Nuxt

- Safe for SSR: measurement and registration happen strictly inside the client mount lifecycle (source: pkg:src/components/MFlowHandle.vue:40-45).
- Auto-imported in Nuxt as `<MFlowHandle>` from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, MFlowHandle, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'a', type: 'box', position: { x: 40, y: 60 }, data: { label: 'Punkt A' } },
  { id: 'b', type: 'box', position: { x: 300, y: 60 }, data: { label: 'Punkt B' } },
])
const edges = ref<FlowEdge[]>([{ id: 'e1', source: 'a', target: 'b' }])
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" class="h-64 rounded-xl border border-outline-variant">
    <template #node-box="{ data }">
      <div class="relative rounded-md border border-outline-variant bg-surface px-4 py-3 text-body-medium">
        {{ data.label }}
        <MFlowHandle type="target" position="left" />
        <MFlowHandle type="source" position="right" />
      </div>
    </template>
  </MFlow>
</template>
```

### Typical: multi-port custom node with distinct handle IDs

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, MFlowHandle, type FlowConnection, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'gate', type: 'gate', position: { x: 40, y: 40 }, data: { label: 'Bramka 1' } },
  { id: 'ok', type: 'output', position: { x: 320, y: 20 }, data: { label: 'Przyjęcie' } },
  { id: 'hold', type: 'output', position: { x: 320, y: 120 }, data: { label: 'Kwarantanna' } },
])
const edges = ref<FlowEdge[]>([
  { id: 'e1', source: 'gate', sourceHandle: 'pass', target: 'ok', type: 'smoothstep' },
  { id: 'e2', source: 'gate', sourceHandle: 'fail', target: 'hold', type: 'smoothstep' },
])

function onlySingleOutgoing(c: FlowConnection) {
  return !edges.value.some((e) => e.source === c.source && e.sourceHandle === c.sourceHandle)
}
</script>

<template>
  <MFlow
    v-model:nodes="nodes"
    v-model:edges="edges"
    :is-valid-connection="onlySingleOutgoing"
    class="h-72 rounded-xl border border-outline-variant"
  >
    <template #node-gate="{ data, selected }">
      <section
        class="w-44 overflow-hidden rounded-lg border-2 bg-surface"
        :class="selected ? 'border-secondary' : 'border-transparent shadow-elevation-1'"
      >
        <header class="bg-tertiary-container px-3 py-2 text-label-large text-on-tertiary-container">{{ data.label }}</header>
        <ul class="divide-y divide-outline-variant">
          <li class="relative px-3 py-1.5 text-right text-body-medium">
            Zgodne
            <MFlowHandle id="pass" type="source" position="right" />
          </li>
          <li class="relative px-3 py-1.5 text-right text-body-medium">
            Brak / Błąd
            <MFlowHandle id="fail" type="source" position="right" />
          </li>
        </ul>
      </section>
    </template>
  </MFlow>
</template>
```

### Advanced: Junction hub with auto-positioned handles in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const nodes = ref([
  { id: 'in', type: 'input', position: { x: 20, y: 80 }, data: { label: 'Strefa przyjęć' } },
  { id: 'hub', type: 'junction', position: { x: 260, y: 92 }, data: {} },
  { id: 'out1', type: 'output', position: { x: 440, y: 20 }, data: { label: 'Antresola' } },
  { id: 'out2', type: 'output', position: { x: 440, y: 160 }, data: { label: 'Palety' } },
])
const edges = ref([
  { id: 'e1', source: 'in', target: 'hub', type: 'step' },
  { id: 'e2', source: 'hub', target: 'out1', type: 'step' },
  { id: 'e3', source: 'hub', target: 'out2', type: 'step' },
])
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" class="h-72 rounded-xl border border-outline-variant">
    <template #node-junction="{ selected }">
      <div
        class="relative size-6 rounded-full border-2 bg-surface"
        :class="selected ? 'border-primary' : 'border-outline'"
      >
        <MFlowHandle type="target" position="auto" :connectable="!selected" />
        <MFlowHandle type="source" position="auto" :connectable="!selected" />
      </div>
    </template>
  </MFlow>
</template>
```

## Pitfalls

- `MFlowHandle` relies on CSS absolute positioning inside a positioned parent (`relative`). If its parent wrapper is static, the handle will align to the outer `.m3-flow-node` instead of the intended row (source: pkg:src/components/MFlowHandle.vue:32-38; pkg:src/components/MFlowHandle.vue:51).
- When a node has multiple handles of the same `type`, every handle must have a unique `id`; without it, handle lookup falls back to the first matching handle (source: pkg:src/components/MFlow.vue:629-630).
- **A wrong `sourceHandle`/`targetHandle` is silent**: the edge looks up the handle by `id` among the node's handles of that `type`, and when none matches it uses the first one instead of failing, so a typo draws the edge to the wrong port (source: pkg:src/components/MFlow.vue:626-630).
- **`type` defaults to `"source"`**: a node meant to receive edges needs `type="target"` explicitly; two bare `<MFlowHandle />` are two outputs (source: pkg:src/components/MFlowHandle.vue:17-19).
- **`id` is not a DOM id**: the prop is rendered as `data-handle-id` (used by connection hit-testing); do not query it with an id selector. The registration key is `<nodeId>:<handle id>:<type>`, so the same `id` is allowed on a source and a target handle of one node (source: pkg:src/components/MFlowHandle.vue:29; pkg:src/components/MFlowHandle.vue:57-58).
- **Handles inside `data-flow-nodrag` or interactive elements still work**: connection start is checked on the handle before the node-drag filter, but only when `data-flow-connectable="true"`, i.e. `connectable`, `MFlow`'s `nodesConnectable` and the node's `connectable !== false` all allow it. `MFlow`'s effective `nodesConnectable` is `props.nodesConnectable && !locked`, so the lock button of `MFlowControls` hides all handles (`opacity-0`) and stops connecting (source: pkg:src/components/MFlowHandle.vue:28; pkg:src/components/MFlow.vue:325; pkg:src/components/MFlow.vue:1190-1210).
- **No SSR risk from the handle itself**: its classes depend only on injected state, with no random ids; registration (`getBoundingClientRect`) runs in `onMounted`. The random-id hydration warning belongs to the `MFlow` background pattern, not to handles (source: pkg:src/components/MFlowHandle.vue:40-45; pkg:src/components/MFlow.vue:2166).
- On tiny junction nodes covered by a handle, a connectable handle captures pointerdown for connections instead of node dragging; set `:connectable="!selected"` when you want a selected junction to be draggable (source: pkg:src/components/MFlow.vue:1190-1208; docs@b784151:src/pages/components/flow/MFlowHandle.vue:31).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/flow/MFlowHandle.vue; site: https://m3ui.dev/components/flow/mflowhandle.
- Example apps that use it: `automations`, `circuits` (https://m3ui.dev/examples).
