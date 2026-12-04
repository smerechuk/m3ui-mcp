---
name: useFlowNode
kind: composable
entry: "@m3ui-vue/m3ui-vue/flow"
nuxt: { autoImport: true, name: useM3FlowNode }
ssr: caveats
since: "1.3.0"
related: [useFlow, MFlow, MFlowNode, MFlowHandle]
keywords: [flow node, node state, selected, dragging, custom node, node slot, inject, current node, węzeł, stan węzła, zaznaczony, przeciągany, własny węzeł, bieżący węzeł]
sources:
  - "pkg:src/composables/_flowSlot.ts"
  - "pkg:src/composables/useFlow.ts"
  - "pkg:src/components/_MFlowNodeShell.vue"
  - "pkg:src/components/MFlowNode.vue"
  - "pkg:src/components/MFlowHandle.vue"
  - "pkg:src/flow.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/composables/useFlow.vue"
  - "docs@a6d865f:src/examples/circuits/components/PartView.vue"
  - "https://m3ui.dev/llms-full.txt"
  - "pkg:src/components/MFlow.vue"
  - "docs@a6d865f:src/pages/NuxtPage.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`useFlowNode()` returns the state of the node the calling component is drawn in (`id`, `node`, `selected`, `dragging`), or `null` when the component is not inside an `MFlow` node. It lets a component nested deep inside a `#node-<type>` slot read its node without prop drilling (source: pkg:src/composables/useFlow.ts:270-277; pkg:src/composables/useFlow.ts:289-292).

## Usage

- Use it in a child component of a custom node (a `#node-<type>` slot) that needs the node's id, data, or whether it is selected or being dragged. The slot itself already receives `{ node, data, selected, dragging }` as props, so a node component written directly in the slot does not need the composable (source: pkg:src/components/MFlow.vue:41; pkg:src/components/_MFlowNodeShell.vue:20-22).
- It returns `null` outside a node, which makes it a cheap way to ask "am I rendered inside a flow node?" before calling `useFlow()`, which throws outside `MFlow` (source: pkg:src/composables/useFlow.ts:283-292).
- Import from `@m3ui-vue/m3ui-vue/flow`. For the whole canvas (viewport, selection, `updateNode`) use `useFlow`.
- `MFlowNode` and `MFlowHandle` use the same injection internally (to know their node id and handle positions), so they work in any `#node-<type>` slot without you passing the id (source: pkg:src/components/MFlowNode.vue:34-35; pkg:src/components/MFlowHandle.vue:24-25).

## Returns

`FlowNodeState | null`:

| Field | Type | Meaning |
|---|---|---|
| `id` | `string` | The node's id |
| `node` | `ComputedRef<FlowNode>` | The node object (reactive: a new object when something changed) |
| `selected` | `ComputedRef<boolean>` | In the canvas selection |
| `dragging` | `ComputedRef<boolean>` | Lifted: it is being dragged, or one of its ancestors (a group) is |

(source: pkg:src/composables/useFlow.ts:270-277; pkg:src/components/_MFlowNodeShell.vue:17-22). `dragging` comes from `isLifted`, which also covers groups being dragged with their children (source: pkg:src/components/MFlow.vue:804).

## Lifecycle and SSR

- A plain `inject` with a `null` default: call it in `setup` of a descendant of the node, no cleanup needed (source: pkg:src/composables/useFlow.ts:290-292).
- The state is provided by the node shell around every node; it is fixed to one node for the life of the component, because `id` is read once from the props when the shell is created (source: pkg:src/components/_MFlowNodeShell.vue:16-22).
- SSR: `inject` works on the server. Positions and sizes are measured only after mount, and nothing is being dragged yet, so `dragging` is `false` on the server; `selected` follows the canvas selection, which starts from the `selection` prop of `MFlow` (empty unless you pass one) (inferred from source: pkg:src/components/MFlow.vue:271; pkg:src/components/_MFlowNodeShell.vue:20-21; pkg:src/components/_MFlowNodeShell.vue:60).
- Nuxt: auto-imported as `useM3FlowNode`, from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:67-69; docs@a6d865f:src/pages/NuxtPage.vue).

## Behavior

- `node` is a computed over the shell's `node` prop, so it follows replacements of the node object (a drag, `updateNode`) while `id` stays put (source: pkg:src/components/_MFlowNodeShell.vue:16-22).
- The shell around a node is a `div.m3-flow-node` that is `absolute top-0 left-0`, moved with an inline `transform: translate(x, y)`, with `tabindex="0"`, `role="group"` and an `aria-label` from `data.label` or the id. It gets an inline `width` / `height` only from `node.width` / `node.height` (or the measured size of a `group`); otherwise your slot content decides the size, which `MFlow` measures with a `ResizeObserver`. The wrapper shrinks to its content (it is absolutely positioned), so give your content its own width (for example `w-48`) or set `node.width`; a percentage width on the content has no definite parent to resolve against (inferred from the classes) (source: pkg:src/components/_MFlowNodeShell.vue:26-31; pkg:src/components/_MFlowNodeShell.vue:65-84; pkg:src/components/MFlow.vue:2253-2259).
- The slot function is called through a functional component (`SlotOutlet`), so a `#node-<type>` slot re-renders when `node`, `selected` or `dragging` change, not only when your own state changes (source: pkg:src/composables/_flowSlot.ts:5-6; pkg:src/components/_MFlowNodeShell.vue:84).
- `selected` reflects the canvas selection (`selectedNodes.has(id)`), `dragging` reflects `isLifted(id)` (source: pkg:src/components/_MFlowNodeShell.vue:20-21).
- A component that can live both in a node and in a panel can branch on the result: take the node when present, call `useFlow()` for canvas actions. The `circuits` app of the docs does exactly this (source: docs@a6d865f:src/examples/circuits/components/PartView.vue:41-42).

## Examples

### Minimal: highlight when selected

```vue
<script setup lang="ts">
// NodeBadge.vue: used inside a #node-<type> slot
import { computed } from 'vue'
import { useFlowNode } from '@m3ui-vue/m3ui-vue/flow'

const state = useFlowNode()
const selected = computed(() => state?.selected.value ?? false)
</script>

<template>
  <span
    class="rounded-full px-2 py-0.5 text-label-small"
    :class="selected ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface-variant'"
  >
    {{ state?.id ?? '-' }}
  </span>
</template>
```

### Typical: a custom node with handles and a child that reads its node

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, MFlowHandle, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'
import NodeBadge from './NodeBadge.vue'

const nodes = ref<FlowNode[]>([
  { id: 'a', type: 'task', position: { x: 0, y: 0 }, data: { label: 'Zadanie A' } },
  { id: 'b', type: 'task', position: { x: 300, y: 40 }, data: { label: 'Zadanie B' } },
])
const edges = ref<FlowEdge[]>([{ id: 'e1', source: 'a', target: 'b' }])
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" fit-view class="h-80">
    <template #node-task="{ data, selected }">
      <div
        class="flex items-center gap-2 rounded-lg px-4 py-3 text-body-medium"
        :class="selected ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container text-on-surface'"
      >
        <MFlowHandle type="target" position="left" />
        <span>{{ data.label }}</span>
        <NodeBadge />
        <MFlowHandle type="source" position="right" />
      </div>
    </template>
  </MFlow>
</template>
```

### Advanced: one component for a node and for a panel

```vue
<script setup lang="ts">
// SelectionHint.vue: in a node it reports its own node, in the default slot the whole selection
import { computed } from 'vue'
import { useFlow, useFlowNode } from '@m3ui-vue/m3ui-vue/flow'

const node = useFlowNode()
// useFlow() throws outside <MFlow>; this component is always rendered inside one, node or panel
const flow = useFlow()

const text = computed(() => {
  if (node) return node.dragging.value ? 'Przeciągany' : node.selected.value ? 'Zaznaczony' : ''
  const n = flow.selection.value.nodes.length
  return n ? `Zaznaczone: ${n}` : ''
})
</script>

<template>
  <span v-if="text" class="text-label-medium text-primary">{{ text }}</span>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
// auto-imported as useM3FlowNode
const node = useM3FlowNode()
</script>

<template>
  <span v-if="node?.selected.value" class="text-label-small text-primary">wybrany</span>
</template>
```

## Pitfalls

- It is `null` outside a node: a panel in the default slot gets `null`, not an error. Do not write `useFlowNode().id` without a check (source: pkg:src/composables/useFlow.ts:289-292).
- Do not confuse it with `useFlow`: `useFlowNode` carries no canvas controls. To change the node use `useFlow().updateNode(state.id, patch)` (source: pkg:src/composables/useFlow.ts:200).
- Treat `node.value` as immutable; replace it through `updateNode` so history and `v-model:nodes` stay correct (source: pkg:src/composables/useFlow.ts:10-14).
- Interactive controls inside a node (buttons, inputs) do not start a drag; mark other areas that should not drag with `data-flow-nodrag` and scrolling areas with `data-flow-nowheel` (source: pkg:src/components/MFlow.vue:32-35).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/examples/circuits/components/PartView.vue (the `circuits` example uses it); site: https://m3ui.dev/composables/useflow (`useFlowNode` is described on the `useFlow` page).
