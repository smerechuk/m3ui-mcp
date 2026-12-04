---
name: parseDot
kind: function
entry: "@m3ui-vue/m3ui-vue/flow"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [toDot, parseMermaid, toMermaid, layoutLayered, layoutTree, MFlow, useFlow]
keywords: [dot, graphviz, import graph, parse graph, digraph, cluster, rankdir, text to diagram, plain text graph, flowchart import, graf, import grafu, tekst na diagram, parser, klastry, schemat, diagram z tekstu]
sources:
  - "pkg:src/composables/flowFormats.ts"
  - "pkg:src/__tests__/flowFormats.test.ts"
  - "pkg:src/flow.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md"
  - "https://m3ui.dev/llms-full.txt"
verified: { by: "v05-flow", at: "2026-11-28", method: "test-read" }
---

## Summary

`parseDot(source, options?)` reads a Graphviz DOT graph into `{ nodes, edges, rankdir, direction, directed, name?, label?, attrs }`, ready for `<MFlow v-model:nodes v-model:edges>`. Nodes are laid out in layers along `rankdir` (or kept at the `pos` in the text), `cluster` subgraphs become groups, and every attribute as written is kept in `data.attrs` (source: pkg:src/composables/flowFormats.ts:7-23; pkg:src/composables/flowFormats.ts:260-267).

## Usage

- Use it to show a graph that exists as DOT text (a config, an export from another tool, a pasted snippet) as an interactive diagram, and with `toDot` to round-trip it (source: pkg:src/composables/flowFormats.ts:260-267; pkg:src/composables/flowFormats.ts:538-542).
- Supported: `digraph` / `graph`, `strict`, comments (`//`, `/* */`), chains `a -> b -> c`, subgraph operands `a -> { b c }`, default `node [...]` and `edge [...]` per scope, ports (`a:n`), HTML labels, quoted ids (source: pkg:src/composables/flowFormats.ts:260-267; pkg:src/__tests__/flowFormats.test.ts:7-43).
- Mapping of attributes:

| DOT | Result |
|---|---|
| node `label` | `data.label` (default the id; `\N`, `\G`, `\n`, `\l`, `\r` handled; HTML labels turned into text) |
| node `shape=circle` / `doublecircle` / `point` | `type: 'circle'` (`doublecircle` adds `data.ring: 'primary'`, `point` a 16 px circle with no label) |
| node `style=invis` | `hidden: true` |
| node `pos="x,y"` | position (points, y up, centre of the node), only when **every** node has one |
| edge `label` | `label` |
| edge `style=dashed` / `dotted` / `bold`, `invis` | `dashed: true`, width 4, `hidden: true` |
| edge `color` | `color` (a CSS name or `#hex`; for a list `red:blue` the first; others dropped) |
| edge `penwidth` | `width = penwidth * 2` |
| edge `dir`, `arrowhead`, `arrowtail` | `markerEnd` / `markerStart` (`none`, `arrow` for open heads such as `vee`, else `arrow-closed`) |
| edge `id` | the edge id (default `e1`, `e2`, ...; duplicates get `_` appended) |
| `subgraph cluster_*` | a `group` node with the cluster's `label`, children have `parentId` |
| `rankdir` | `rankdir` (`TB` default) and `direction` (`horizontal` for `LR` / `RL`) |

(source: pkg:src/composables/flowFormats.ts:220-257; pkg:src/composables/flowFormats.ts:422-488).
- Options (`FlowImportOptions`): `layout` (`'layered'` default, `'tree'`, or `false` to keep everything at 0,0 and let `MFlow`'s own `layout` prop place measured nodes), `layoutOptions` (gaps, sizes, direction; direction defaults to the graph's), `nodeType` (type for plain nodes) and `edgeType` (type for every edge, for example `'smoothstep'`) (source: pkg:src/composables/flowFormats.ts:25-34).
- Import from `@m3ui-vue/m3ui-vue/flow`.

## Returns

`FlowGraph`: `nodes` (parents before children), `edges`, `rankdir` (`TB` | `BT` | `LR` | `RL`), `direction` (`'horizontal'` | `'vertical'`, for `MFlow`'s prop), `directed` (false for `graph`), optional `name` and `label`, and `attrs` (graph-level attributes as written) (source: pkg:src/composables/flowFormats.ts:7-23; pkg:src/composables/flowFormats.ts:459-471).

## Lifecycle and SSR

- A pure function, safe on the server and in workers. It runs synchronously; large graphs block the thread while laying out (source: pkg:src/composables/flowFormats.ts:1-3).
- Nuxt: not auto-imported; import from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:67-69).
- It throws `SyntaxError` with `(line N, column M)` appended to the message on text that is not DOT (source: pkg:src/composables/flowFormats.ts:148-153; pkg:src/__tests__/flowFormats.test.ts:78-82).

## Behavior

- Node sizes for the layout are estimated, not measured: a label-based guess (176-288 px wide, 36 + 20 px per line), a circle uses its `size` (default 56) (source: pkg:src/composables/flowFormats.ts:66-79).
- Groups are laid out from the inside out: children inside a group's padding (24) and header (36), then groups as boxes in their level (source: pkg:src/composables/flowFormats.ts:81-139; pkg:src/__tests__/flowFormats.test.ts:44-62).
- When every node (and no group) has a `pos`, the positions are kept, shifted to start at 0,0 (source: pkg:src/composables/flowFormats.ts:422-457; pkg:src/__tests__/flowFormats.test.ts:64-69).
- `strict` drops duplicate edges (undirected: `a -- b` and `b -- a` count as the same) (source: pkg:src/composables/flowFormats.ts:398; pkg:src/__tests__/flowFormats.test.ts:35-43).
- A `graph` (undirected) gives edges with `markerEnd: 'none'` (source: pkg:src/composables/flowFormats.ts:246-257; pkg:src/__tests__/flowFormats.test.ts:35-43).
- Attribute defaults of the scope (`node [shape=box]`) are copied into each node's `data.attrs`, so `data.attrs.shape` is `box` for all of them (source: pkg:src/composables/flowFormats.ts:315-323; pkg:src/__tests__/flowFormats.test.ts:7-33).
- Run once: `digraph pick { rankdir=LR; a [label="Zbieranie"]; a -> b -> c [label="ok", style=dashed] }` gives nodes `a`, `b`, `c` at x 0, 256, 512 (y 0) and edges `e1`, `e2`, both labelled `ok` and `dashed` (the attribute list after a chain applies to every edge of it) (inferred from source: pkg:src/composables/flowFormats.ts:385-404).
- Subgraph names that do not start with `cluster` are only scopes (they share defaults and operands), not groups (source: pkg:src/composables/flowFormats.ts:339-358).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, parseDot } from '@m3ui-vue/m3ui-vue/flow'

const graph = parseDot('digraph { a -> b -> c }')
const nodes = ref(graph.nodes)
const edges = ref(graph.edges)
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" :direction="graph.direction" fit-view class="h-72" />
</template>
```

### Typical: a pasted DOT text, with an error message

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, parseDot, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const source = ref(`digraph build {
  rankdir=LR;
  node [shape=box];
  fetch [label="Pobranie"];
  fetch -> compile -> test [label="ok"];
  test -> deploy [style=dashed];
}`)
const nodes = ref<FlowNode[]>([])
const edges = ref<FlowEdge[]>([])
const direction = ref<'horizontal' | 'vertical'>('horizontal')
const error = ref('')

function load() {
  try {
    const g = parseDot(source.value, { edgeType: 'smoothstep' })
    nodes.value = g.nodes
    edges.value = g.edges
    direction.value = g.direction
    error.value = ''
  } catch (e) {
    // the message ends with "(line N, column M)"
    error.value = e instanceof SyntaxError ? e.message : String(e)
  }
}
load()
</script>

<template>
  <textarea v-model="source" class="h-40 w-full rounded-lg bg-surface-container p-2 font-mono text-body-small" @input="load" />
  <p v-if="error" class="text-error" role="alert">{{ error }}</p>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" :direction="direction" fit-view class="h-80" />
</template>
```

### Advanced: clusters, own sizing through `MFlow`, and the attributes kept

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, parseDot } from '@m3ui-vue/m3ui-vue/flow'

const g = parseDot(
  `digraph {
    subgraph cluster_a { label="Strefa A"; x; y }
    x -> y [color="#2e7d32", penwidth=2, tooltip="przesunięcie"]
    y -> z
  }`,
  // layout: false leaves positions at 0,0; MFlow then lays them out with measured sizes
  { layout: false, edgeType: 'smoothstep' },
)
const nodes = ref(g.nodes)
const edges = ref(g.edges)
// the original attributes are kept for what the mapping does not cover
const tooltip = g.edges.find((e) => e.source === 'x')?.data?.attrs?.tooltip
</script>

<template>
  <p class="text-label-medium">{{ tooltip }}</p>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" layout="layered" :direction="g.direction" fit-view class="h-80" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { parseDot } from '@m3ui-vue/m3ui-vue/flow'

const g = parseDot('graph { a -- b -- c }')
const nodes = ref(g.nodes)
const edges = ref(g.edges)
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" fit-view class="h-64" />
</template>
```

## Pitfalls

- Only **cluster** subgraphs become groups; a plain `subgraph x { ... }` does not (source: pkg:src/composables/flowFormats.ts:339-358).
- `pos` is used only if every non-group node has one and there are no clusters; otherwise it is laid out anyway (source: pkg:src/composables/flowFormats.ts:422-457; pkg:src/composables/flowFormats.ts:471).
- Colours: only CSS names and `#hex` carry over; a Graphviz scheme colour is dropped (`/x11/red` loses its scheme, other names that are not plain letters are ignored) (source: pkg:src/composables/flowFormats.ts:238-244).
- Widths: `penwidth` is doubled (DOT's 1 is MFlow's 2); `bold` gives 4 (source: pkg:src/composables/flowFormats.ts:483-485).
- Node `data.attrs` values are always strings; numbers must be read back with `Number(...)` (source: pkg:src/composables/flowFormats.ts:502-507).
- Nodes referenced only in edges are created with `data.label` equal to their id (source: pkg:src/composables/flowFormats.ts:429-443).
- The label of the whole graph is in `graph.label`, but `MFlow` has a `label` prop of its own that is for accessibility; they are not linked (inferred from source: pkg:src/composables/flowFormats.ts:459-471).
- It is not a full Graphviz: `splines` and `ranksep` at the top level stay in `graph.attrs`, and `shape=record` stays in the node's `data.attrs`, but none of them affects the layout; `rank=same` inside a plain (non-cluster) subgraph is dropped (run once: only the top-level graph's and clusters' attributes are kept) (inferred from source: pkg:src/composables/flowFormats.ts:339-358; pkg:src/composables/flowFormats.ts:422-488).

## Demo

- No demo page of its own; the formats are described in the changelog entry of the flow family (source: lib@63e26b0:CHANGELOG.md:403). Site: https://m3ui.dev/components/flow/mflow. Function reference: https://m3ui.dev/llms-full.txt.
