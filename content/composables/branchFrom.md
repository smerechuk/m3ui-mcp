---
name: branchFrom
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [branch, adds, new, version, message, edit, regenerated, reply, sibling, same, parent, role]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/conversationTree.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Adds a new version of message `id` (an edit, or a regenerated reply): a sibling with the same parent and role. Returns the new list and the new node, which is the new active leaf.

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
