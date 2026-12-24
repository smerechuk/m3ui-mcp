---
name: MGraph
category: math
entry: "@m3ui-vue/m3ui-vue/math"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MGraph }
related: [MSegmentedButton, MSelect]
keywords: [graph, math, graph-theory, sense, nodes, edges, directed, weighted, laid, out, force, springy]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MGraph.vue"
  - "docs@e5c48b9:src/pages/components/math/MGraph.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A graph in the graph-theory sense: nodes and edges, directed or not, weighted or not, laid out by force (springy: neighbors follow a dragged node), on a circle, in layers or as a tree (MFlow's layouts), or where you put them. Nodes drag (and move with the arrow keys once focused); `highlight` marks a path (see `graphShortestPath`); the view pans, pinches and zooms like MFlow's. SVG, no dependencies: from the `/math` entry point. For node editors with ports and HTML nodes, use MFlow. Not an M3 spec component.

## Examples

### Layouts

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import { MGraph, type GraphEdge, type GraphNode } from '@m3ui-vue/m3ui-vue/math'

const layout = ref<'force' | 'circular' | 'layered' | 'tree'>('force')
const layouts = [
  { value: 'force', label: 'Force' },
  { value: 'circular', label: 'Circular' },
  { value: 'layered', label: 'Layered' },
  { value: 'tree', label: 'Tree' },
]
const people: GraphNode[] = ['Ada', 'Ben', 'Cy', 'Dee', 'Eli', 'Fay', 'Gus', 'Hal'].map((id) => ({ id }))
const friends: GraphEdge[] = [
  { source: 'Ada', target: 'Ben' }, { source: 'Ada', target: 'Cy' }, { source: 'Ben', target: 'Dee' },
  { source: 'Cy', target: 'Dee' }, { source: 'Cy', target: 'Eli' }, { source: 'Eli', target: 'Fay' },
  { source: 'Fay', target: 'Gus' }, { source: 'Eli', target: 'Hal' },
]
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <MSegmentedButton v-model="layout" :options="layouts" />
    <MGraph :nodes="people" :edges="friends" :layout="layout" class="w-full" />
  </div>
</template>
```

### Shortest Path

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSelect } from '@m3ui-vue/m3ui-vue'
import { MGraph, graphShortestPath, type GraphEdge, type GraphNode } from '@m3ui-vue/m3ui-vue/math'

const cities = ref<GraphNode[]>(['S', 'A', 'B', 'C', 'D', 'T'].map((id) => ({ id })))
const roads: GraphEdge[] = [
  { source: 'S', target: 'A', weight: 7 }, { source: 'S', target: 'B', weight: 2 },
  { source: 'B', target: 'A', weight: 3 }, { source: 'A', target: 'C', weight: 4 },
  { source: 'B', target: 'D', weight: 8 }, { source: 'C', target: 'T', weight: 1 },
  { source: 'D', target: 'T', weight: 2 }, { source: 'C', target: 'D', weight: 1 },
  { source: 'A', target: 'B', weight: 2 },
]
const from = ref('S')
const to = ref('T')
const options = ['S', 'A', 'B', 'C', 'D', 'T'].map((v) => ({ value: v, label: v }))
const route = computed(() => graphShortestPath(cities.value, roads, from.value, to.value, { directed: true }))
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <div class="flex flex-wrap items-center gap-3">
      <MSelect v-model="from" :options="options" label="From" class="w-28" />
      <MSelect v-model="to" :options="options" label="To" class="w-28" />
      <p class="text-body-large">{{ route ? `${route.path.join(' → ')} · cost ${route.distance}` : 'No route' }}</p>
    </div>
    <MGraph v-model:nodes="cities" :edges="roads" directed :highlight="route?.path" class="w-full" />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MGraph.vue and https://m3ui.dev/components/math/mgraph
