---
name: parseMermaid
kind: function
entry: "@m3ui-vue/m3ui-vue/flow"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [toMermaid, parseDot, toDot, layoutLayered, layoutTree, MFlow, useFlow]
keywords: [mermaid, flowchart, import diagram, parse diagram, text to diagram, subgraph, graph td, markdown diagram, schemat blokowy, import diagramu, diagram z tekstu, parser, podgrafy, wykres przepływu]
sources:
  - "pkg:src/composables/flowFormats.ts"
  - "pkg:src/__tests__/flowFormats.test.ts"
  - "pkg:src/flow.ts"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md"
  - "https://m3ui.dev/llms-full.txt"
verified: { by: "v05-flow", at: "2026-11-28", method: "test-read" }
---

## Summary

`parseMermaid(source, options?)` reads a Mermaid flowchart (`flowchart` or `graph` with `TB`, `TD`, `BT`, `LR` or `RL`) into `{ nodes, edges, rankdir, direction, directed, attrs }` for `<MFlow v-model:nodes v-model:edges>`. Nodes are laid out in layers along the direction, subgraphs become groups, and the Mermaid shape of a node stays in `data.shape` (source: pkg:src/composables/flowFormats.ts:666-673; pkg:src/composables/flowFormats.ts:834-838).

## Usage

- Use it to display a flowchart that lives as Mermaid text (documentation, a stored process definition) as an interactive diagram, and with `toMermaid` to write it back (source: pkg:src/composables/flowFormats.ts:666-673; pkg:src/composables/flowFormats.ts:862-868).
- Supported: node shapes (`A[text]`, `A(text)`, `A{text}`, `A((circle))`, `A(((double)))`, `A([stadium])`, `A[[subroutine]]`, `A[(cylinder)]`, `A{{hexagon}}`, `A>odd]`, `A[/lean/]` and the trapezoids), the `A@{ shape: ..., label: "..." }` syntax, chains (`A --> B --> C`), `&` groups (`A & B --> C`), `:::class` suffixes (ignored), subgraphs (`subgraph id[Title] ... end`, nested), one-line `graph TD; A-->B` (source: pkg:src/composables/flowFormats.ts:610-625; pkg:src/composables/flowFormats.ts:673-681; pkg:src/composables/flowFormats.ts:740-783).
- Links: `-->`, `---`, `-.->`, `==>`, `~~~` (hidden), `<-->`, `--o`, `--x`, with labels as `-->|text|` or `-- text -->` (source: pkg:src/composables/flowFormats.ts:664-672; pkg:src/composables/flowFormats.ts:785-820).
- Skipped without error: `classDef`, `class`, `style`, `linkStyle`, `click`, `accTitle`, `accDescr`, `direction`, `%%` comments, and a leading YAML front matter block (source: pkg:src/composables/flowFormats.ts:626; pkg:src/composables/flowFormats.ts:655; pkg:src/composables/flowFormats.ts:674).
- Result mapping:

| Mermaid | Result |
|---|---|
| node text | `data.label` (default the id; `<br>` becomes a newline; `#quot;`, `#35;` entities decoded; `"..."` and markdown backticks unwrapped) |
| node shape | `data.shape` (`rect`, `rounded`, `diamond`, `circle`, `doublecircle`, `stadium`, `subroutine`, `cylinder`, `hexagon`, `odd`, ...); `circle` and `doublecircle` also make `type: 'circle'` (the second with `data.ring: 'primary'`) |
| `subgraph` | a `type: 'group'` node with `data.label`; members have `parentId` |
| `-.->` | `dashed: true` |
| `==>` | `width: 4` |
| `~~~` | `hidden: true` |
| `<-->` | `markerStart: 'arrow-closed'` |
| `--o`, `--x` | an open `'arrow'` marker (the `o` / `x` end) |
| `---` | `markerEnd: 'none'` |
| the link as written | `edge.data.link` (for example `"-- tak -->"`) |

(source: pkg:src/composables/flowFormats.ts:629-640; pkg:src/composables/flowFormats.ts:688-709; pkg:src/composables/flowFormats.ts:841-857).
- Options (`FlowImportOptions`): `layout` (`'layered'` default, `'tree'`, `false` to leave everything at 0,0 for `MFlow`'s `layout` prop), `layoutOptions`, `nodeType`, `edgeType` (source: pkg:src/composables/flowFormats.ts:25-34).
- Import from `@m3ui-vue/m3ui-vue/flow`.

## Returns

`FlowGraph`: `nodes` (parents before children), `edges` (ids `e1`, `e2`, ... in the order written), `rankdir` (`TB` for `TD`), `direction` (`'horizontal'` for `LR` / `RL`), `directed: true`, `attrs: {}` (source: pkg:src/composables/flowFormats.ts:832-838; pkg:src/composables/flowFormats.ts:7-23).

## Lifecycle and SSR

- A pure function, safe on the server and in workers (source: pkg:src/composables/flowFormats.ts:1-3).
- Nuxt: not auto-imported; import from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:62-64).
- It throws `SyntaxError` with `(line N, column M)` for: a missing `flowchart` / `graph` header, an `end` without a subgraph, a subgraph without `end`, an unreadable node or link, an unclosed `@{` or `|` (source: pkg:src/composables/flowFormats.ts:148-153; pkg:src/composables/flowFormats.ts:677; pkg:src/composables/flowFormats.ts:717; pkg:src/composables/flowFormats.ts:743; pkg:src/composables/flowFormats.ts:750; pkg:src/composables/flowFormats.ts:806; pkg:src/composables/flowFormats.ts:819; pkg:src/composables/flowFormats.ts:825; pkg:src/__tests__/flowFormats.test.ts:139-141).

## Behavior

- Test: shapes, chains, `&` and every kind of link are read in one flowchart; subgraphs become groups; `graph TD` on one line works; `@{ shape, label }` and quoted labels with brackets are handled (source: pkg:src/__tests__/flowFormats.test.ts:85-137).
- Run once for `flowchart LR / A[Start] --> B{Ok?} / B -- tak --> C((Koniec)) / B -.-> D@{ shape: hexagon, label: "Inny" } / subgraph S[Grupa] / E --> F / end / A ==> E`: `A` shape `rect`, `B` `diamond`, `C` a `circle` node, `D` `hexagon`, group `S` with `E` and `F` inside; edges `e1` A-B, `e2` B-C labelled `tak`, `e3` B-D `dashed`, `e4` E-F, `e5` A-E `width 4` (inferred from source: pkg:src/composables/flowFormats.ts:688-820).
- A node named again inside a subgraph moves into it, as in Mermaid (source: pkg:src/composables/flowFormats.ts:695-699).
- Sizes for the layout are estimated from the labels, like `parseDot`; groups are laid out from the inside out (source: pkg:src/composables/flowFormats.ts:66-139).
- `end` closes a subgraph: a statement that is only `end` is never read as a node (a node named `end` can still appear inside a link, `end --> b`, run once, but not alone on a line) (source: pkg:src/composables/flowFormats.ts:716-719).
- A statement that starts with `style`, `class`, `classDef`, `linkStyle`, `click`, `accTitle`, `accDescr` or `direction` is skipped whole, so `style --> b` yields no nodes (run once) (source: pkg:src/composables/flowFormats.ts:626; pkg:src/composables/flowFormats.ts:736).
- The result of `toMermaid` reads back with the same labels, circles and groups (source: pkg:src/__tests__/flowFormats.test.ts:172-184).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, parseMermaid } from '@m3ui-vue/m3ui-vue/flow'

const g = parseMermaid('flowchart LR\n  A[Start] --> B[Krok] --> C((Koniec))')
const nodes = ref(g.nodes)
const edges = ref(g.edges)
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" :direction="g.direction" fit-view class="h-64" />
</template>
```

### Typical: a text area with live parsing and an error line

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { MFlow, parseMermaid, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const text = ref(`flowchart TD
  start((Przyjęcie)) --> check{Kompletne?}
  check -- tak --> pack[Pakowanie]
  check -- nie --> hold[Wstrzymane]
  hold -.-> check`)
const nodes = ref<FlowNode[]>([])
const edges = ref<FlowEdge[]>([])
const direction = ref<'horizontal' | 'vertical'>('vertical')
const error = ref('')

watchEffect(() => {
  try {
    const g = parseMermaid(text.value, { edgeType: 'smoothstep' })
    nodes.value = g.nodes
    edges.value = g.edges
    direction.value = g.direction
    error.value = ''
  } catch (e) {
    error.value = e instanceof SyntaxError ? e.message : String(e)
  }
})
</script>

<template>
  <textarea v-model="text" class="h-40 w-full rounded-lg bg-surface-container p-2 font-mono text-body-small" />
  <p v-if="error" class="text-error" role="alert">{{ error }}</p>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" :direction="direction" fit-view class="h-96" />
</template>
```

### Advanced: let `MFlow` measure and lay out; use the kept shape in a node slot

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, MFlowHandle, parseMermaid } from '@m3ui-vue/m3ui-vue/flow'

const g = parseMermaid(
  `flowchart LR
    A[Zamówienie] --> B{Płatne?}
    B -->|tak| C[Wysyłka]
    B -->|nie| D[Anulowanie]`,
  // positions stay at 0,0; MFlow's layout prop places the measured nodes
  { layout: false, nodeType: 'step', edgeType: 'smoothstep' },
)
const nodes = ref(g.nodes)
const edges = ref(g.edges)
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" layout="layered" :direction="g.direction" fit-view class="h-80">
    <template #node-step="{ data }">
      <div
        class="px-4 py-2 text-body-medium"
        :class="data.shape === 'diamond' ? 'rotate-0 rounded-full bg-tertiary-container' : 'rounded-lg bg-surface-container'"
      >
        <MFlowHandle type="target" position="left" />
        {{ data.label }}
        <MFlowHandle type="source" position="right" />
      </div>
    </template>
  </MFlow>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { parseMermaid } from '@m3ui-vue/m3ui-vue/flow'

const g = parseMermaid('graph TD; A-->B')
const nodes = ref(g.nodes)
const edges = ref(g.edges)
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" direction="vertical" fit-view class="h-64" />
</template>
```

## Pitfalls

- Only the **flowchart** syntax is read; `sequenceDiagram`, `stateDiagram` and the rest throw `Expected "flowchart" or "graph"` (source: pkg:src/composables/flowFormats.ts:677).
- Styling statements are skipped: colours from `classDef` / `style` do not reach `color` or `labelTone`; map `:::class` or `data.shape` to your own props (source: pkg:src/composables/flowFormats.ts:626; pkg:src/composables/flowFormats.ts:736).
- All shapes except `circle` / `doublecircle` become the default node; the shape survives only in `data.shape`. To draw a diamond you need a `#node-<type>` slot and `nodeType` (source: pkg:src/composables/flowFormats.ts:703-709).
- An id that is also a Mermaid keyword is unsafe as a node: a line that is only `end` closes a subgraph, and a line that starts with `style`, `class`, `click`, `direction`... is skipped. `toMermaid` renames such ids (`end`, `graph`, `flowchart`, `subgraph`, `style`, `class`, `classdef`, `linkstyle`, `click`, `direction`) to `n1`, `n2`... (source: pkg:src/composables/flowFormats.ts:626-627; pkg:src/composables/flowFormats.ts:716-719; pkg:src/composables/flowFormats.ts:875).
- Edge ids are `e1`, `e2`... by order of appearance; they change when you insert a line in the text, so do not use them as stable keys across edits (source: pkg:src/composables/flowFormats.ts:844-845).
- `direction` inside a subgraph is skipped; the whole graph follows the header's direction (source: pkg:src/composables/flowFormats.ts:626).

## Demo

- No demo page of its own; described in the changelog entry of the flow family (source: lib@9a05736:CHANGELOG.md:260). Site: https://m3ui.dev/components/flow/mflow. Function reference: https://m3ui.dev/llms-full.txt.
