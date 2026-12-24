---
name: graphShortestPath
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [graph, shortest, path, math, between, two, nodes, dijkstra, weights, default, negative, ones]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/graph.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The shortest path between two nodes (Dijkstra; weights default to 1, negative ones count as 0), as node ids from `from` to `to`, with its total; null when `to` can't be reached. Edges go both ways unless directed.

## Examples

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
