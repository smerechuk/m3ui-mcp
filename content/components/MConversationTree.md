---
name: MConversationTree
category: ai
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MConversationTree }
related: [MAiMessage, MBranchNavigator]
keywords: [conversation, tree, map, branching, dot, per, message, user, assistant, colors, row, turn]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MConversationTree.vue"
  - "docs@e5c48b9:src/pages/components/ai/MConversationTree.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A map of a branching AI conversation: one dot per message (user and assistant in their own colors), one row per turn, and every edit or regenerated reply branching off to the side, with the thread on screen (the path to the active leaf) drawn in primary. Click a dot to jump to that branch (its newest leaf). Not an M3 component (built from M3 pieces). Keyboard: the arrows walk the tree (up / down along a thread, left / right between versions), Enter opens the focused branch. The data is a flat list of `ConversationNode`s; `conversationTree` helpers (`conversationPath`, `switchBranch`, `branchFrom`…) work on the same list.

## Examples

### Branches of a trip plan

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MAiMessage, MBranchNavigator, MConversationTree } from '@m3ui-vue/m3ui-vue'
import { branchFrom, conversationPath } from '@m3ui-vue/m3ui-vue'

const nodes = ref([
  { id: 'u1', parentId: null, role: 'user', content: 'Plan a 3-day trip to Lisbon in spring.' },
  { id: 'a1', parentId: 'u1', role: 'assistant', content: 'Day 1: Alfama…' },
  { id: 'a1b', parentId: 'u1', role: 'assistant', content: 'Here is a relaxed plan…' }, // a regenerated reply
  // …
])
const active = ref('a2')
const thread = computed(() => conversationPath(nodes.value, active.value))

function regenerate(id) {
  const r = branchFrom(nodes.value, id, { id: crypto.randomUUID(), content: newReply })
  nodes.value = r.nodes
  active.value = r.node.id
}
</script>

<template>
  <MAiMessage v-for="m in thread" :key="m.id" :role="m.role" :content="m.content" :actions="[]">
    <template #actions>
      <MBranchNavigator v-model:active="active" :nodes="nodes" :node-id="m.id" />
    </template>
  </MAiMessage>

  <MConversationTree v-model:active="active" :nodes="nodes" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MConversationTree.vue and https://m3ui.dev/components/ai/mconversationtree
