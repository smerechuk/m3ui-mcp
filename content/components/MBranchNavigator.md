---
name: MBranchNavigator
category: ai
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MBranchNavigator }
related: [MAiMessage, MConversationTree]
keywords: [branch, navigator, switch, message, several, versions, edited, reply, regenerated, arrows, move, thread]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MBranchNavigator.vue"
  - "docs@e5c48b9:src/pages/components/ai/MBranchNavigator.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The "‹ 2/3 ›" switch under a message that has several versions (it was edited, or its reply regenerated): the arrows move the thread to the previous or next version, followed down to that version's newest reply. Not an M3 component (built from M3 pieces). Put it in MAiMessage's `#actions` (or `#footer`) slot with the message's id; it hides itself while the message has a single version. Works on the same `ConversationNode` list as MConversationTree.

## Examples

### Regenerated replies

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MAiMessage, MBranchNavigator } from '@m3ui-vue/m3ui-vue'
import { branchFrom } from '@m3ui-vue/m3ui-vue'

function regenerate() {
  const r = branchFrom(nodes.value, active.value, { id: crypto.randomUUID(), content: await newReply() })
  nodes.value = r.nodes
  active.value = r.node.id
}
</script>

<template>
  <MAiMessage :content="current.content" avatar-icon="auto_awesome" :actions="['copy', 'regenerate']" @regenerate="regenerate">
    <template #actions>
      <MBranchNavigator v-model:active="active" :nodes="nodes" :node-id="active" />
    </template>
  </MAiMessage>
</template>
```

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

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MBranchNavigator.vue and https://m3ui.dev/components/ai/mbranchnavigator
