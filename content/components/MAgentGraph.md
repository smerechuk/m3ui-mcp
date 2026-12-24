---
name: MAgentGraph
category: ai
entry: "@m3ui-vue/m3ui-vue/flow"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MAgentGraph }
related: []
keywords: [agent, graph, multi-agent, workflow, run, drawn, mflow, agents, tools, models, nodes, live]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MAgentGraph.vue"
  - "docs@e5c48b9:src/pages/components/ai/MAgentGraph.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A multi-agent or workflow run drawn as a graph on MFlow: agents, tools and models as nodes with their live status (idle, running with a pulse and a spinner, done, failed), edges that animate while a message is in flight on them, laid out automatically (layered) and fitted to view as the run grows. Click a node for its details panel (its `detail` as text or a JSON tree). Not an M3 component (built from M3 pieces). From `@m3ui-vue/m3ui-vue/flow`. Pan, zoom and the controls work as in MFlow; the graph itself is read-only.

## Examples

### A research run

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MAgentGraph } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref([
  { id: 'planner', label: 'Planner', kind: 'agent', status: 'done', duration: '1.4 s', detail: { steps: […] } },
  { id: 'web', label: 'web_search', kind: 'tool', status: 'running' },
  // …
])
const links = ref([
  { source: 'planner', target: 'r1', label: 'home rates' },
  { source: 'r1', target: 'web', active: true }, // a message in flight
  // …
])
// As the agents report: update a node's status, flip a link's active
</script>

<template>
  <MAgentGraph v-model:selected="selected" :nodes="nodes" :links="links" class="h-[460px]" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MAgentGraph.vue and https://m3ui.dev/components/ai/magentgraph
