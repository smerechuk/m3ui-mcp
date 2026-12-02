---
name: toDot
kind: function
entry: "@m3ui-vue/m3ui-vue/flow"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [parseDot, toMermaid, parseMermaid, MFlow, useFlow]
keywords: [dot, graphviz, export graph, serialize, diagram to text, digraph, cluster, neato, export, eksport grafu, serializacja, diagram na tekst, zapis do pliku, klastry]
sources:
  - "pkg:src/composables/flowFormats.ts"
  - "pkg:src/__tests__/flowFormats.test.ts"
  - "pkg:src/flow.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md"
  - "https://m3ui.dev/llms-full.txt"
verified: { by: "v05-flow", at: "2026-11-28", method: "test-read" }
---

## Summary

`toDot(nodes, edges, options?)` writes nodes and edges as a Graphviz DOT graph (a string): labels, circles as `shape=circle`, groups as `cluster` subgraphs, edge labels, colours, widths, dashes, arrowheads and hidden items. Attributes that `parseDot` kept in `data.attrs` are written back, so a graph read from DOT and written again is unchanged (source: pkg:src/composables/flowFormats.ts:538-602; pkg:src/__tests__/flowFormats.test.ts:156-170).

## Usage

- Use it for "Export as DOT" in a diagram editor, to hand a graph to Graphviz, or to store a diagram as text. The nodes and edges are the arrays you bind to `MFlow` (`v-model:nodes`, `v-model:edges`) (source: pkg:src/composables/flowFormats.ts:538-542).
- Options (`FlowDotExportOptions`): `name` (the graph's name), `directed` (default `true`: `digraph`; `false` writes `graph` with `--`), `direction` (a layout direction `TB`/`BT`/`LR`/`RL` or `MFlow`'s `'horizontal'` / `'vertical'`; written as `rankdir` unless `TB`), `positions` (writes each node's place as `pos`, in points, y up, for `neato -n`), and `sizes` (node sizes used by `positions`; default each node's `width` / `height`, else an estimate) (source: pkg:src/composables/flowFormats.ts:36-50; pkg:src/composables/flowFormats.ts:544-547).
- What is written: node `label` (when it differs from the id), `shape=circle` / `doublecircle` for `circle` nodes (`doublecircle` when `data.ring` is set), `style=invis` for hidden nodes; for edges `label`, `color` (CSS colours only), `penwidth`, `style=dashed` / `invis`, `dir` and `arrowhead` / `arrowtail`, plus ports kept from `data.attrs` (source: pkg:src/composables/flowFormats.ts:560-598).
- Import from `@m3ui-vue/m3ui-vue/flow`.

## Returns

A `string` ending with a newline. Ids and values that are not plain words are quoted and escaped (`"` and `\` and newlines); numbers stay unquoted (source: pkg:src/composables/flowFormats.ts:491-499; pkg:src/composables/flowFormats.ts:601).

## Lifecycle and SSR

- A pure function, safe on the server (source: pkg:src/composables/flowFormats.ts:1-3).
- Nuxt: not auto-imported; import from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:67-69).

## Behavior

- Groups (`type: 'group'`) become `subgraph cluster_<id> { ... }` (an id that already starts with `cluster` is kept); their children are written inside, depth first, and the group's `data.label` becomes the cluster `label` (source: pkg:src/composables/flowFormats.ts:551-563).
- Edge colours that are M3 roles (`primary`, `error`, `outline`...) or `var(...)` are **left out**, because Graphviz cannot know them; hex and CSS names are written (source: pkg:src/composables/flowFormats.ts:52; pkg:src/composables/flowFormats.ts:581-582). The test checks that `primary` does not appear in the output (source: pkg:src/__tests__/flowFormats.test.ts:156-163).
- A width other than 2 is written as `penwidth = width / 2` (so 4 becomes 2) (source: pkg:src/composables/flowFormats.ts:583).
- Arrowheads: end `none` and start `none` gives `dir=none`; end `none` only gives `dir=back`; any start marker gives `dir=both`; an open arrow writes `arrowhead=vee` / `arrowtail=vee`. For an undirected graph no `dir` is written (source: pkg:src/composables/flowFormats.ts:585-594).
- The `data.attrs` an import left are copied back except the ones the function writes itself (`label`, `pos`, `shape`, `style` for nodes; `label`, `color`, `penwidth`, `style`, `dir`, `arrowhead`, `arrowtail`, `id`, `tailport`, `headport` for edges); only string values are kept (source: pkg:src/composables/flowFormats.ts:501-507).
- Test: the output for a nested graph contains `rankdir=LR;`, `subgraph cluster_g {`, `a [label="Say \"hi\""];` and `a -> b [label=go, color=red, penwidth=2, style=dashed];`; reading it back with `parseDot` and writing again gives the identical text (source: pkg:src/__tests__/flowFormats.test.ts:156-170).
- Run once on a graph read from `digraph pick { rankdir=LR; node [shape=box]; a [label="Zbieranie"]; a -> b -> c [label="ok", style=dashed]; c [shape=doublecircle] }` with `{ name: 'pick', direction: 'LR' }`:

```text
digraph pick {
  rankdir=LR;
  a [label=Zbieranie, shape=box];
  b [shape=box];
  c [shape=doublecircle];
  a -> b [label=ok, style=dashed];
  b -> c [label=ok, style=dashed];
}
```

(inferred from source: pkg:src/composables/flowFormats.ts:542-601). With `positions: true` each node also gets a `pos="x,y"` attribute (point units, y negated).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { toDot, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes: FlowNode[] = [
  { id: 'a', position: { x: 0, y: 0 }, data: { label: 'Start' } },
  { id: 'b', position: { x: 200, y: 0 }, data: { label: 'Koniec' } },
]
const edges: FlowEdge[] = [{ id: 'e1', source: 'a', target: 'b', label: 'dalej' }]

const text = toDot(nodes, edges, { name: 'plan', direction: 'horizontal' })
</script>

<template>
  <pre class="text-body-small">{{ text }}</pre>
</template>
```

### Typical: an export button on a live canvas

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MFlow, toDot, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'a', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Przyjęcie' } },
  { id: 'b', type: 'output', position: { x: 300, y: 0 }, data: { label: 'Wydanie' } },
])
const edges = ref<FlowEdge[]>([{ id: 'e1', source: 'a', target: 'b' }])

function download() {
  const blob = new Blob([toDot(nodes.value, edges.value, { direction: 'horizontal', name: 'proces' })], { type: 'text/vnd.graphviz' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'proces.dot'
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <MButton variant="tonal" icon="download" @click="download">Eksportuj DOT</MButton>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" fit-view class="h-72" />
</template>
```

### Advanced: positions for `neato -n` and a round trip

```vue
<script setup lang="ts">
import { parseDot, toDot } from '@m3ui-vue/m3ui-vue/flow'

const original = `digraph {
  subgraph cluster_a { label="Strefa A"; x; y }
  x -> y [color="#2e7d32"]
}`

const g = parseDot(original, { layout: 'tree' })

// each node's place as `pos`, for a Graphviz run with fixed places
const fixed = toDot(g.nodes, g.edges, {
  positions: true,
  sizes: { x: { width: 120, height: 40 }, y: { width: 120, height: 40 } },
})

// without positions, text -> graph -> text is stable
const text = toDot(g.nodes, g.edges)
const back = parseDot(text, { layout: false })
const same = toDot(back.nodes, back.edges) === text
</script>

<template>
  <pre class="text-body-small">{{ fixed }}</pre>
  <p class="text-label-medium">{{ same ? 'Odczyt i zapis dają ten sam tekst' : 'Tekst się różni' }}</p>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { toDot } from '@m3ui-vue/m3ui-vue/flow'

const text = toDot(
  [{ id: 'a', position: { x: 0, y: 0 } }, { id: 'b', position: { x: 100, y: 0 } }],
  [{ id: 'e', source: 'a', target: 'b' }],
)
</script>

<template>
  <pre>{{ text }}</pre>
</template>
```

## Pitfalls

- The output is only as faithful as the state: a custom node `type` other than `circle` or `group` has no DOT equivalent and is written as a plain node (source: pkg:src/composables/flowFormats.ts:560-575).
- Group ids that do not start with `cluster` are renamed `cluster_<id>`; reading the text back gives the renamed id (`cluster_g`, not `g`) (source: pkg:src/composables/flowFormats.ts:554; pkg:src/__tests__/flowFormats.test.ts:164-165).
- `sizes` matters only with `positions: true`; without it the option is ignored (source: pkg:src/composables/flowFormats.ts:569-573).
- Positions are the node's centre scaled by 0.75 (px to points) with the y axis flipped; for a group child the absolute position (parents added) is used (source: pkg:src/composables/flowFormats.ts:513-525; pkg:src/composables/flowFormats.ts:569-573).
- M3 role colours are dropped on export: a diagram coloured by `color: 'error'` loses its colour in DOT (source: pkg:src/composables/flowFormats.ts:52; pkg:src/composables/flowFormats.ts:581-582).
- The `parseDot` attributes are typed as strings: do not store numbers in `data.attrs` and expect them to be written (source: pkg:src/composables/flowFormats.ts:503-507).

## Demo

- No demo page of its own; described in the changelog entry of the flow family (source: lib@5999b7c:CHANGELOG.md:398). Site: https://m3ui.dev/components/flow/mflow. Function reference: https://m3ui.dev/llms-full.txt.
