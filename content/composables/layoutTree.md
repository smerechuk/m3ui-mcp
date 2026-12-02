---
name: layoutTree
kind: function
entry: "@m3ui-vue/m3ui-vue/flow"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [layoutLayered, useFlow, MFlow, parseDot, parseMermaid, getSmoothStepPath]
keywords: [tree layout, org chart, hierarchy, mind map, auto layout, tidy tree, positions, node positions, układ drzewa, schemat organizacyjny, hierarchia, mapa myśli, automatyczny układ, rozmieszczenie węzłów, pozycje węzłów]
sources:
  - "pkg:src/composables/flowLayout.ts"
  - "pkg:src/components/MFlow.vue"
  - "pkg:src/__tests__/flowLayout.test.ts"
  - "pkg:src/__tests__/MFlow.test.ts"
  - "pkg:src/flow.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/examples/org/OrgExample.vue"
  - "https://m3ui.dev/llms-full.txt"
  - "pkg:src/composables/flowFormats.ts"
verified: { by: "v05-flow", at: "2026-11-28", method: "test-read" }
---

## Summary

`layoutTree(nodes, edges, options?)` computes positions for a tree: each parent centred over its children, subtrees side by side without overlapping, every level aligned. It returns the top-left corner of each node by id and does not change the nodes (source: pkg:src/composables/flowLayout.ts:108-171).

## Usage

- Use it for org charts, mind maps, category trees, decision trees: graphs where each node has one parent. For workflows with joins and several parents use `layoutLayered` (source: pkg:src/composables/flowLayout.ts:173-178).
- Two ways to run it. By hand: `const at = layoutTree(nodes, edges, { defaultSize, gap })` then map `at[id]` onto `position`. Through the canvas: `<MFlow layout="tree">` (re-runs when the graph's shape changes) or `useFlow().layout('tree')` (once, animated, undoable) (source: pkg:src/components/MFlow.vue:1051-1076).
- In `MFlow` the layout gets the measured size of each node and the direction from the `direction` prop; the tree layout is also the fallback of `layout()` when no layout is chosen (source: pkg:src/components/MFlow.vue:1050-1061).
- Options (`FlowLayoutOptions`): `direction` (`'TB'` default, `'BT'`, `'LR'`, `'RL'`), `gap` between neighbours in a level (default 40), `levelGap` between levels (default 80), `sizes` (a `Map` or a record `id -> { width, height }`), `defaultSize` for nodes without a size (default 180 x 60). A node's own `width` / `height` are used before `defaultSize` (source: pkg:src/composables/flowLayout.ts:7-20; pkg:src/composables/flowLayout.ts:64-72).
- Roots are nodes that nothing points to, in the order of `nodes`; the order of children follows the order of `edges` (source: pkg:src/composables/flowLayout.ts:108-112).
- Import from `@m3ui-vue/m3ui-vue/flow`.

## Returns

`FlowLayoutResult`: `Record<string, { x, y }>`, the top-left corner of each laid-out node by id (source: pkg:src/composables/flowLayout.ts:22-23). Only top-level, visible nodes are in it: nodes with a `parentId` and `hidden` nodes are left out, and edges into a group's children count as edges into the group (source: pkg:src/composables/flowLayout.ts:43-62; pkg:src/__tests__/flowLayout.test.ts:35-39).

## Lifecycle and SSR

- A pure function: no Vue, no DOM; safe on the server and in workers (source: pkg:src/composables/flowLayout.ts:1-5).
- Nuxt: not auto-imported; import from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:67-69).
- Without `sizes` it assumes 180 x 60 per node. On the server nothing is measured, so compute with sizes that match what you render (inferred from source: pkg:src/composables/flowLayout.ts:67-72).

## Behavior

- Test: with nodes 100 x 40, `gap: 20`, `levelGap: 50` and the tree `a > b, a > c, b > d`: `b.y` is 90, `d.y` is 180, `a` is centred over `b` and `c`, `d` sits under `b` (source: pkg:src/__tests__/flowLayout.test.ts:18-25).
- Run once, default sizes, `a > b, a > c`: `a (110, 0)`, `b (0, 140)`, `c (220, 140)`. With `direction: 'LR'`: `a (0, 50)`, `b (260, 0)`, `c (260, 100)`. With `'BT'` the levels are mirrored, `a (110, 140)` and `b`, `c` at `y = 0` (inferred from source: pkg:src/composables/flowLayout.ts:84-106).
- Extra parents and cycles are ignored: a node goes under the first parent that reaches it (breadth-first); nodes only a cycle reaches become roots of their own, and a graph that is all cycles still gets a root (source: pkg:src/composables/flowLayout.ts:110-143; pkg:src/__tests__/flowLayout.test.ts:27-33).
- Several roots sit side by side, separated by `2 * gap` (source: pkg:src/composables/flowLayout.ts:164-169).
- Levels share one band depth: a level is as deep as its tallest (or widest, for `LR`) node, and nodes are centred in the band (source: pkg:src/composables/flowLayout.ts:84-105).
- `MFlow` rounds the positions it writes and skips nodes that moved by less than half a pixel (source: pkg:src/components/MFlow.vue:1058-1066). The component test with `layout="tree"`, `direction="vertical"`, `gap 20`, `levelGap 40` and 180 x 60 nodes writes `root (100, 0)`, `l (0, 100)`, `r (200, 100)` (source: pkg:src/__tests__/MFlow.test.ts:290-298).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { layoutTree, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const raw: FlowNode[] = ['a', 'b', 'c'].map((id) => ({ id, position: { x: 0, y: 0 } }))
const edges: FlowEdge[] = [
  { id: 'ab', source: 'a', target: 'b' },
  { id: 'ac', source: 'a', target: 'c' },
]
const at = layoutTree(raw, edges, { defaultSize: { width: 120, height: 40 }, gap: 24, levelGap: 48 })
// { a: { x: ..., y: 0 }, b: { ... }, c: { ... } }
</script>

<template>
  <pre class="text-body-small">{{ JSON.stringify(at) }}</pre>
</template>
```

### Typical: positions from data, drawn by `MFlow`

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MFlow, layoutTree, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const props = defineProps<{ items: { id: string; name: string; parentId: string | null }[] }>()

const edges = computed<FlowEdge[]>(() =>
  props.items.filter((i) => i.parentId).map((i) => ({ id: `${i.parentId}>${i.id}`, source: i.parentId!, target: i.id, type: 'smoothstep' })),
)
const nodes = computed<FlowNode[]>(() => {
  const base: FlowNode[] = props.items.map((i) => ({ id: i.id, position: { x: 0, y: 0 }, data: { label: i.name } }))
  const at = layoutTree(base, edges.value, { direction: 'TB', gap: 32, levelGap: 64 })
  return base.map((n) => ({ ...n, position: at[n.id] ?? n.position }))
})
</script>

<template>
  <MFlow :nodes="nodes" :edges="edges" direction="vertical" :nodes-connectable="false" fit-view class="h-96" />
</template>
```

### Advanced: let the canvas lay out with measured sizes, and re-run on demand

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MFlow, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'root', position: { x: 0, y: 0 }, data: { label: 'Magazyn' } },
  { id: 'a', position: { x: 0, y: 0 }, data: { label: 'Strefa A', subtitle: 'regały 1-12' } },
  { id: 'b', position: { x: 0, y: 0 }, data: { label: 'Strefa B' } },
])
const edges = ref<FlowEdge[]>([
  { id: 'e1', source: 'root', target: 'a' },
  { id: 'e2', source: 'root', target: 'b' },
])
const flow = ref<InstanceType<typeof MFlow>>()

function add() {
  const id = `n${nodes.value.length}`
  nodes.value = [...nodes.value, { id, position: { x: 0, y: 0 }, data: { label: `Strefa ${id}` } }]
  edges.value = [...edges.value, { id: `r>${id}`, source: 'root', target: id }]
  // layout="tree" re-runs by itself when the shape changes; no history entry for that
}
</script>

<template>
  <div class="flex gap-2">
    <MButton variant="tonal" @click="add">Dodaj strefę</MButton>
    <MButton variant="text" @click="flow?.layout('tree', { gap: 24 })">Uporządkuj (z cofnięciem)</MButton>
  </div>
  <MFlow ref="flow" v-model:nodes="nodes" v-model:edges="edges" layout="tree" :layout-options="{ levelGap: 72 }" fit-view class="h-96" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { layoutTree } from '@m3ui-vue/m3ui-vue/flow'

const at = layoutTree(
  [{ id: 'a', position: { x: 0, y: 0 } }, { id: 'b', position: { x: 0, y: 0 } }],
  [{ id: 'e', source: 'a', target: 'b' }],
)
</script>

<template>
  <code>{{ at }}</code>
</template>
```

### Scenario: storage zones as a tree for the manager

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MFlow, layoutTree, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

// The data comes from the warehouse data layer; this component only draws what it is given
const props = defineProps<{ locations: { id: string; label: string; parentId: string | null }[] }>()

const graph = computed(() => {
  const edges: FlowEdge[] = props.locations
    .filter((l) => l.parentId)
    .map((l) => ({ id: `${l.parentId}>${l.id}`, source: l.parentId!, target: l.id, type: 'smoothstep', markerEnd: 'none' }))
  const base: FlowNode[] = props.locations.map((l) => ({ id: l.id, position: { x: 0, y: 0 }, data: { label: l.label } }))
  const at = layoutTree(base, edges, { direction: 'LR', gap: 16, levelGap: 48, defaultSize: { width: 200, height: 56 } })
  return { edges, nodes: base.map((n) => ({ ...n, position: at[n.id] ?? n.position })) }
})
</script>

<template>
  <MFlow :nodes="graph.nodes" :edges="graph.edges" direction="horizontal" :nodes-draggable="false" :nodes-connectable="false" fit-view class="h-[28rem]" />
</template>
```

## Pitfalls

- Positions are **top-left corners**, not centres, and in the layout's own origin: the first root starts at `(0, 0)`. Call `fitView` or `fit-view` to bring them into view (source: pkg:src/composables/flowLayout.ts:84-106; pkg:src/composables/flowLayout.ts:164-169).
- With default sizes (180 x 60) but nodes that render larger, nodes overlap. Give real `sizes`, or let `MFlow` measure them via the `layout` prop (source: pkg:src/composables/flowLayout.ts:67; pkg:src/components/MFlow.vue:1054).
- The automatic relayout that `layout="tree"` triggers when edges or nodes change **overwrites positions the user dragged**; use `useFlow().layout()` on a button if users should arrange by hand in between (source: pkg:src/components/MFlow.vue:1068-1076).
- Group children (`parentId`) are not laid out: only top-level nodes move. For nested groups from DOT or Mermaid, `parseDot` / `parseMermaid` lay out each group from the inside (source: pkg:src/composables/flowLayout.ts:51; pkg:src/composables/flowFormats.ts:81-83).
- A node with two parents appears under only one of them (the first reached breadth-first); the other edge still draws, crossing the tree. Use `layoutLayered` for graphs like that (source: pkg:src/composables/flowLayout.ts:108-112).
- For a vertical `MFlow` the layout direction defaults to `TB`, for a horizontal one (the default of the `direction` prop) to `LR`; unless `layoutOptions.direction` says otherwise (source: pkg:src/components/MFlow.vue:1050).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/flow/MFlow.vue (layouts); site: https://m3ui.dev/components/flow/mflow. The `org` example uses `layout="tree"` with `layoutOptions` (source: docs@b784151:src/examples/org/OrgExample.vue:128-129); the `automations` example uses `layoutLayered` (see that card).
