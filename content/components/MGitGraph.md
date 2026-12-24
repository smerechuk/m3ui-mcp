---
name: MGitGraph
category: devtools
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MGitGraph }
related: [MChip]
keywords: [git, graph, devtools, commit, history, log, client, lane, branch, merge, lines, drawn]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MGitGraph.vue"
  - "docs@e5c48b9:src/pages/components/devtools/MGitGraph.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A commit history with its graph, like `git log --graph` in a Git client: each commit on its lane, branch and merge lines drawn as curves between lanes in M3 accent colors (one per branch, cycling through `laneColors`), and per row the message with the refs pointing there as chips (HEAD, branches, remote branches, tags), the author, the date (written by `Intl` in the app's language, or relative) and the short hash. Only the rows on screen render, so a history of tens of thousands of commits scrolls smoothly. Columns drop out as the component narrows (hash, then author, then date). The lane layout is the exported `gitGraphLayout()`, usable on its own. Not an M3 component. Commits must come newest first in topological order (every commit before its parents), as `git log --topo-order` prints them. Keyboard: the list takes focus; ↑/↓, Page Up/Down, Home/End move the selection, Enter emits `activate`.

## Examples

### A repository's history

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MGitGraph, MChip } from '@m3ui-vue/m3ui-vue'
import type { GitCommit } from '@m3ui-vue/m3ui-vue'

// From your API, e.g. git log --topo-order --format='%H %P%x09%an%x09%at%x09%D%x09%s'
const history: GitCommit[] = await fetchHistory()
const selected = ref<string | null>(history[0].hash)
const current = computed(() => history.find((c) => c.hash === selected.value))
const graph = ref()
function jump(hash: string) {
  selected.value = hash
  graph.value.scrollToCommit(hash)
}
</script>

<template>
  <div class="flex h-[520px]">
    <MGitGraph ref="graph" v-model="selected" :commits="history" class="min-w-0 flex-1" @activate="(c) => (opened = c.hash)" />
    <aside v-if="current" class="w-72 border-s border-outline-variant p-4">
      <p class="text-title-medium">{{ current.message }}</p>
      <p class="text-body-small">{{ current.author }}</p>
      <MChip v-for="p in current.parents" :key="p" :label="p.slice(0, 7)" icon="commit" @click="jump(p)" />
    </aside>
  </div>
</template>
```

### Conventional commits, relative dates

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MGitGraph } from '@m3ui-vue/m3ui-vue'
const TYPE_COLORS = {
  feat: 'bg-primary-container text-on-primary-container',
  fix: 'bg-error-container text-on-error-container',
  perf: 'bg-tertiary-container text-on-tertiary-container',
}
function split(message: string) {
  const m = /^(\w+): (.*)$/.exec(message)
  return m ? { type: m[1], text: m[2] } : { type: '', text: message }
}
</script>

<template>
  <MGitGraph v-model="selected" :commits="recent" date-format="relative" :row-height="40" class="h-96 w-full max-w-md">
    <template #message="{ commit }">
      <span v-if="split(commit.message).type" class="me-1.5 rounded-sm px-1.5 py-0.5 text-label-small" :class="TYPE_COLORS[split(commit.message).type] ?? 'bg-surface-container-highest'">
        {{ split(commit.message).type }}
      </span>
      {{ split(commit.message).text }}
    </template>
  </MGitGraph>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/devtools/MGitGraph.vue and https://m3ui.dev/components/devtools/mgitgraph
