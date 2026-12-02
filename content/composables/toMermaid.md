---
name: toMermaid
kind: function
entry: "@m3ui-vue/m3ui-vue/flow"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [parseMermaid, toDot, parseDot, MFlow, useFlow]
keywords: [mermaid, export flowchart, serialize, diagram to text, markdown, subgraph, graph export, documentation, eksport diagramu, serializacja, diagram na tekst, dokumentacja, podgrafy, schemat blokowy]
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

`toMermaid(nodes, edges, options?)` writes nodes and edges as a Mermaid flowchart (a string starting with `flowchart TB` or the direction you give): labels, circles as `(( ))`, the shape kept in `data.shape`, groups as subgraphs, and edges as `-->`, `---`, `-.->`, `==>`, `~~~` or `<-->` with their labels. Ids Mermaid cannot take are renamed `n1`, `n2`... (source: pkg:src/composables/flowFormats.ts:862-916).

## Usage

- Use it for "Copy as Mermaid" or to put a diagram into Markdown documentation, or to store a diagram as text. The arrays are those bound to `MFlow` (source: pkg:src/composables/flowFormats.ts:862-869).
- The only option is `direction` (`FlowExportOptions`): `'TB'` (default), `'BT'`, `'LR'`, `'RL'`, or `MFlow`'s `'horizontal'` (becomes `LR`) / `'vertical'` (becomes `TB`) (source: pkg:src/composables/flowFormats.ts:36-41; pkg:src/composables/flowFormats.ts:57-61).
- Positions and sizes are **not** written: Mermaid has no layout input. Reading the text back lays the graph out again (source: pkg:src/composables/flowFormats.ts:1-3).
- Import from `@m3ui-vue/m3ui-vue/flow`.

## Returns

A `string` ending with a newline: the header line, the nodes (groups as `subgraph id["Title"] ... end`), then one line per edge (source: pkg:src/composables/flowFormats.ts:870-916).

## Lifecycle and SSR

- A pure function, safe on the server (source: pkg:src/composables/flowFormats.ts:1-3).
- Nuxt: not auto-imported; import from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:67-69).

## Behavior

- Node ids that are not `[A-Za-z_][\w-]*`, that end with `-`, or that are Mermaid keywords (`end`, `graph`, `flowchart`, `subgraph`, `style`, `class`, `classdef`, `linkstyle`, `click`, `direction`) are renamed `n1`, `n2`... (skipping names already used); edges use the new names (source: pkg:src/composables/flowFormats.ts:627; pkg:src/composables/flowFormats.ts:874-881; pkg:src/__tests__/flowFormats.test.ts:172-176).
- The node's shape: a `circle` node gives `(( ))` (`((( )))` when `data.ring` is set); else `data.shape` when it is one the function knows; else `[ ]` when the label differs from the id; else the bare id (source: pkg:src/composables/flowFormats.ts:893-897).
- Labels are quoted: `A["text"]`; `"` becomes `#quot;` and newlines `<br>` (source: pkg:src/composables/flowFormats.ts:858-860).
- Edge line by priority: hidden `~~~`; otherwise dashed `-.->` / `-.-`; else width 3 or more `==>` / `===`; else `-->` / `---`. A `markerStart` other than `none` adds `<` in front. The `-->` head is dropped when `markerEnd` is `none` (source: pkg:src/composables/flowFormats.ts:904-912).
- A label is written `|"text"|` after the link (not for hidden edges) (source: pkg:src/composables/flowFormats.ts:913).
- Colours, `animated`, `route`, handles and labelTone have no Mermaid equivalent and are not written (inferred from source: pkg:src/composables/flowFormats.ts:900-915).
- Test: output starts with `flowchart LR`, a node called `end` is not written as `end[`, and reading it back gives the same group, circle, labels, `dashed` and `markerEnd: 'none'` (source: pkg:src/__tests__/flowFormats.test.ts:172-184).
- Run once on the graph read from `flowchart LR / A[Start] --> B{Ok?} / B -- tak --> C((Koniec)) / B -.-> D@{ shape: hexagon, label: "Inny" } / subgraph S[Grupa] / E --> F / end / A ==> E`:

```text
flowchart LR
  A["Start"]
  B{"Ok?"}
  C(("Koniec"))
  D{{"Inny"}}
  subgraph S["Grupa"]
    E
    F
  end
  A --> B
  B -->|"tak"| C
  B -.-> D
  E --> F
  A ==> E
```

(inferred from source: pkg:src/composables/flowFormats.ts:869-916).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { toMermaid, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes: FlowNode[] = [
  { id: 'a', position: { x: 0, y: 0 }, data: { label: 'Start' } },
  { id: 'b', position: { x: 200, y: 0 }, data: { label: 'Koniec' } },
]
const edges: FlowEdge[] = [{ id: 'e1', source: 'a', target: 'b', label: 'dalej' }]

const text = toMermaid(nodes, edges, { direction: 'LR' })
</script>

<template>
  <pre class="text-body-small">{{ text }}</pre>
</template>
```

### Typical: copy the diagram as Mermaid

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MFlow, toMermaid, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'a', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Przyjęcie' } },
  { id: 'b', position: { x: 260, y: 0 }, data: { label: 'Kontrola' } },
])
const edges = ref<FlowEdge[]>([{ id: 'e1', source: 'a', target: 'b' }])
const copied = ref(false)

async function copy() {
  await navigator.clipboard.writeText(toMermaid(nodes.value, edges.value, { direction: 'horizontal' }))
  copied.value = true
}
</script>

<template>
  <MButton variant="tonal" icon="content_copy" @click="copy">{{ copied ? 'Skopiowano' : 'Kopiuj jako Mermaid' }}</MButton>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" fit-view class="h-64" />
</template>
```

### Advanced: renamed ids, groups and a Markdown block

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { toMermaid, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes: FlowNode[] = [
  { id: 'strefa A', type: 'group', position: { x: 0, y: 0 }, data: { label: 'Strefa A' } },
  { id: 'end', position: { x: 24, y: 36 }, parentId: 'strefa A', data: { label: 'Koniec' } },
  { id: 'ok', type: 'circle', position: { x: 300, y: 0 }, data: { label: 'OK', ring: 'primary' } },
]
const edges: FlowEdge[] = [{ id: 'e1', source: 'end', target: 'ok', dashed: true, label: 'po kontroli' }]

// 'strefa A' and 'end' are not valid Mermaid ids: they come out as n1 and n2
const markdown = computed(() => '```mermaid\n' + toMermaid(nodes, edges, { direction: 'LR' }) + '```\n')
</script>

<template>
  <pre class="text-body-small">{{ markdown }}</pre>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { toMermaid } from '@m3ui-vue/m3ui-vue/flow'

const text = toMermaid(
  [{ id: 'a', position: { x: 0, y: 0 } }, { id: 'b', position: { x: 100, y: 0 } }],
  [{ id: 'e', source: 'a', target: 'b' }],
)
</script>

<template>
  <pre>{{ text }}</pre>
</template>
```

## Pitfalls

- Renaming: when `a` is renamed `n1`, the text no longer carries the original ids, so reading it back gives `n1`, `n2`; keep your own mapping if ids matter (source: pkg:src/composables/flowFormats.ts:874-881).
- A `markerStart` of `arrow-closed` or `arrow` both become `<`; the difference is lost (source: pkg:src/composables/flowFormats.ts:908).
- `data.shape` is only honoured when it is one of the shapes the function knows (the ones `parseMermaid` produces); anything else falls back to `[ ]` (source: pkg:src/composables/flowFormats.ts:610-625; pkg:src/composables/flowFormats.ts:894-896).
- Only `data.label` is read for text; `subtitle` and `icon` of the default node are not written (source: pkg:src/composables/flowFormats.ts:509-512).
- Edge ids are not written: reading back renumbers them `e1`, `e2`... (source: pkg:src/composables/flowFormats.ts:844-845).
- Hidden nodes (`hidden: true`) are still written; Mermaid has no way to hide them (inferred from source: pkg:src/composables/flowFormats.ts:884-898).

## Demo

- No demo page of its own; described in the changelog entry of the flow family (source: lib@5999b7c:CHANGELOG.md:398). Site: https://m3ui.dev/components/flow/mflow. Function reference: https://m3ui.dev/llms-full.txt.
