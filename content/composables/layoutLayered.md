---
name: layoutLayered
kind: function
entry: "@m3ui-vue/m3ui-vue/flow"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [layoutTree, useFlow, MFlow, parseDot, parseMermaid, getSmoothStepPath]
keywords: [layered layout, dag, directed graph, workflow, pipeline, sugiyama, crossing reduction, auto layout, node positions, układ warstwowy, graf skierowany, przepływ pracy, potok, redukcja przecięć, automatyczny układ, rozmieszczenie węzłów]
sources:
  - "pkg:src/composables/flowLayout.ts"
  - "pkg:src/components/MFlow.vue"
  - "pkg:src/__tests__/flowLayout.test.ts"
  - "pkg:src/flow.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/examples/automations/useWorkflow.ts"
  - "https://m3ui.dev/llms-full.txt"
  - "pkg:src/composables/flowFormats.ts"
  - "docs@a6d865f:src/examples/automations/README.md"
verified: { by: "v05-flow", at: "2026-11-28", method: "test-read" }
---

## Summary

`layoutLayered(nodes, edges, options?)` lays out a directed graph in layers: each edge points one level onwards where it can (longest path from the sources), nodes in a level are ordered to reduce crossings, and nodes line up with what they connect to without overlapping. It returns the top-left corner of each node by id (source: pkg:src/composables/flowLayout.ts:173-178; pkg:src/composables/flowLayout.ts:178-297).

## Usage

- Use it for workflows, pipelines, state machines, dependency graphs: anything with joins, several parents or long edges. For plain trees use `layoutTree` (source: pkg:src/composables/flowLayout.ts:108-112).
- By hand: `const at = layoutLayered(nodes, edges, { direction: 'LR', defaultSize, gap, levelGap })`. Through the canvas: `<MFlow layout="layered">` (re-runs when the shape changes) or `useFlow().layout('layered')` (once, animated, undoable) (source: pkg:src/components/MFlow.vue:1051-1076).
- The options are those of `layoutTree`: `direction` (`TB` default, `BT`, `LR`, `RL`), `gap` (40) between nodes of a level, `levelGap` (80) between levels, `sizes`, `defaultSize` (180 x 60) (source: pkg:src/composables/flowLayout.ts:9-20).
- `parseDot` and `parseMermaid` call it for what they read, unless `layout: 'tree'` or `layout: false` is asked for (source: pkg:src/composables/flowFormats.ts:142-146).
- Import from `@m3ui-vue/m3ui-vue/flow`.

## Returns

`FlowLayoutResult`: `Record<string, { x, y }>` of top-left corners, normalised so the smallest breadth coordinate is 0. Only top-level, visible nodes are included (source: pkg:src/composables/flowLayout.ts:292-296; pkg:src/composables/flowLayout.ts:51).

## Lifecycle and SSR

- A pure function; safe on the server and in workers (source: pkg:src/composables/flowLayout.ts:1-5).
- Nuxt: not auto-imported; import from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:67-69).
- It is deterministic for the same input (fixed number of sweeps: 4 crossing-reduction rounds, 3 relaxation rounds) (inferred from source: pkg:src/composables/flowLayout.ts:262; pkg:src/composables/flowLayout.ts:288-291).

## Behavior

- Cycles: edges back to a node still on the depth-first stack are dropped for layering (laid out "as if reversed"), so a cycle still gets distinct levels. `a > b > c > a` gives `a (0,0)`, `b (0,120)`, `c (0,240)` with 100 x 40 nodes (source: pkg:src/composables/flowLayout.ts:180-195; pkg:src/__tests__/flowLayout.test.ts:72-76).
- Levels: longest path from the sources. A source with only outgoing edges is pulled down next to what it feeds, so a lone input sits right before its consumer (source: pkg:src/composables/flowLayout.ts:197-214).
- Long edges: an edge across several levels gets a placeholder in each level between (a lane of 8 px), so nodes keep a gap for the edge instead of running it underneath them (source: pkg:src/composables/flowLayout.ts:219-244; pkg:src/__tests__/flowLayout.test.ts:61-70).
- Crossing reduction: 4 rounds of barycenter sweeps down and up (source: pkg:src/composables/flowLayout.ts:246-262). Test: `a>d` and `b>c` end up in the same order in both levels (source: pkg:src/__tests__/flowLayout.test.ts:55-59).
- Coordinates along a level: packed first, then pulled toward their neighbours' centres 3 times while keeping order and gap (source: pkg:src/composables/flowLayout.ts:264-291).
- Test (`LR`, 100 x 40, `levelGap: 60`; `in > a, b > join > out`): `in.x 0`, `a.x` and `b.x 160`, `join.x 320`, `out.x 480`, and `join.y` midway between `a.y` and `b.y` (source: pkg:src/__tests__/flowLayout.test.ts:43-53). Run once the y's are `in 40`, `a 0`, `b 80`, `join 40`, `out 40` (inferred from source: pkg:src/composables/flowLayout.ts:264-296).
- Nodes in the same level are centred in the band of the level's deepest node (source: pkg:src/composables/flowLayout.ts:84-105).
- Sizes: `sizes` map first, then the node's own `width`/`height` (both set), else `defaultSize` (source: pkg:src/composables/flowLayout.ts:70-73).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { layoutLayered, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const raw: FlowNode[] = ['in', 'a', 'b', 'join', 'out'].map((id) => ({ id, position: { x: 0, y: 0 } }))
const edges: FlowEdge[] = [
  { id: '1', source: 'in', target: 'a' },
  { id: '2', source: 'in', target: 'b' },
  { id: '3', source: 'a', target: 'join' },
  { id: '4', source: 'b', target: 'join' },
  { id: '5', source: 'join', target: 'out' },
]
const at = layoutLayered(raw, edges, { direction: 'LR', defaultSize: { width: 100, height: 40 }, levelGap: 60 })
</script>

<template>
  <pre class="text-body-small">{{ JSON.stringify(at) }}</pre>
</template>
```

### Typical: let `MFlow` do it and keep it live

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'a', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Przyjęcie' } },
  { id: 'b', position: { x: 0, y: 0 }, data: { label: 'Kontrola' } },
  { id: 'c', position: { x: 0, y: 0 }, data: { label: 'Magazynowanie' } },
  { id: 'd', type: 'output', position: { x: 0, y: 0 }, data: { label: 'Wydanie' } },
])
const edges = ref<FlowEdge[]>([
  { id: 'e1', source: 'a', target: 'b' },
  { id: 'e2', source: 'b', target: 'c' },
  { id: 'e3', source: 'b', target: 'd', label: 'pilne' },
  { id: 'e4', source: 'c', target: 'd' },
])
</script>

<template>
  <MFlow
    v-model:nodes="nodes"
    v-model:edges="edges"
    layout="layered"
    :layout-options="{ gap: 32, levelGap: 72 }"
    fit-view
    class="h-96"
  />
</template>
```

### Advanced: a custom layout function with the same signature

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  MFlow,
  layoutLayered,
  type FlowEdge,
  type FlowLayout,
  type FlowNode,
} from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([])
const edges = ref<FlowEdge[]>([])

// A layout is any function (nodes, edges, options) => positions (or a promise of them).
// `options.sizes` holds the measured sizes and `options.direction` the direction.
const layered: FlowLayout = (ns, es, options) => {
  const at = layoutLayered(ns, es, options)
  // push everything 40 px right of the origin, as an example of post-processing
  return Object.fromEntries(Object.entries(at).map(([id, p]) => [id, { x: p.x + 40, y: p.y }]))
}
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" :layout="layered" fit-view class="h-96" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { layoutLayered } from '@m3ui-vue/m3ui-vue/flow'

const at = layoutLayered(
  [{ id: 'a', position: { x: 0, y: 0 } }, { id: 'b', position: { x: 0, y: 0 } }],
  [{ id: 'e', source: 'a', target: 'b' }],
  { direction: 'LR' },
)
</script>

<template>
  <code>{{ at }}</code>
</template>
```

### Scenario: order statuses as a flow for the manager

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MFlow, layoutLayered, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

// Status names are shown exactly as they come from Base: no trimming, no renaming
const props = defineProps<{ statuses: { id: string; name: string; to: string[] }[] }>()

const graph = computed(() => {
  const edges: FlowEdge[] = props.statuses.flatMap((s) =>
    s.to.map((t) => ({ id: `${s.id}>${t}`, source: s.id, target: t, type: 'smoothstep' })),
  )
  const base: FlowNode[] = props.statuses.map((s) => ({ id: s.id, position: { x: 0, y: 0 }, width: 220, height: 56, data: { label: s.name } }))
  const at = layoutLayered(base, edges, { direction: 'LR', gap: 24, levelGap: 64 })
  return { edges, nodes: base.map((n) => ({ ...n, position: at[n.id] ?? n.position })) }
})
</script>

<template>
  <MFlow :nodes="graph.nodes" :edges="graph.edges" direction="horizontal" :nodes-connectable="false" fit-view class="h-[26rem]" />
</template>
```

## Pitfalls

- Results are top-left corners, normalised to start at 0 along the level; call `fit-view` to bring them on screen (source: pkg:src/composables/flowLayout.ts:292-296).
- Fixed `width` and `height` on a node are used only when **both** are set; otherwise `defaultSize` applies (source: pkg:src/composables/flowLayout.ts:71).
- Nodes in groups (with `parentId`) are not laid out; edges into them count as edges into the group. `parseDot` / `parseMermaid` handle groups for you (source: pkg:src/composables/flowLayout.ts:43-62; pkg:src/composables/flowFormats.ts:81-83).
- Duplicate edges and self loops are dropped from the layering (an edge `a > a` is ignored) (source: pkg:src/composables/flowLayout.ts:59-60).
- `layout="layered"` rewrites positions whenever the set of nodes or edges changes, including ones the user dragged; use `useFlow().layout('layered')` on a button when manual placement should survive (source: pkg:src/components/MFlow.vue:1068-1076).
- Very large graphs: the placeholders add one entry per level crossed by a long edge, so layout time grows with edge length x edges (inferred from source: pkg:src/composables/flowLayout.ts:219-244).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/flow/MFlow.vue; site: https://m3ui.dev/components/flow/mflow. The `automations` example places its starting steps with it and offers a "tidy up" button (source: docs@a6d865f:src/examples/automations/useWorkflow.ts:49-50; docs@a6d865f:src/examples/automations/README.md:33).
