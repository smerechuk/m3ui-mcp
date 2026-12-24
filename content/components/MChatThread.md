---
name: MChatThread
category: ai
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MChatThread }
related: [MAiMarkdownMessage, MAiMessage, MApprovalRequest, MBranchNavigator, MModelSelector, MPromptInput]
keywords: [chat, thread, scrolling, column]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MChatThread.vue"
  - "docs@e5c48b9:src/pages/components/ai/MChatThread.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The scrolling column of a chat. Not an M3 component. It keeps to the bottom while new messages and streamed text come in, stops following as soon as the user scrolls up to read, and shows a "jump to latest" FAB that takes them back down (and follows again). Give it a height (`flex-1` in a column, `h-[600px]`…); the messages go in the default slot. Call `scrollToBottom()` from a template ref after the user sends, so their own message is always in view.

## Examples

### Following and jumping back

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { ref } from 'vue'
import { MAiMessage, MChatThread } from '@m3ui-vue/m3ui-vue'

const thread = ref<InstanceType<typeof MChatThread>>()
function ask() {
  messages.value.push({ id: id++, role: 'user', content: 'Tell me more' })
  thread.value?.scrollToBottom(true)
  // …stream the reply into a new assistant message
}
</script>

<template>
  <MChatThread
    ref="thread"
    :busy="streaming"
    class="h-96 rounded-2xl bg-surface-container-low"
    content-class="flex flex-col gap-4 p-4"
    @update:at-bottom="(v) => (atBottom = v)"
  >
    <MAiMessage v-for="m in messages" :key="m.id" :role="m.role" :content="m.content" :streaming="m.streaming" :actions="[]" />
  </MChatThread>
</template>
```

### A whole assistant

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { nextTick, ref } from 'vue'
import {
  MAiMessage, MApprovalRequest, MBranchNavigator, MChatThread, MModelSelector, MPromptInput,
  MSourceList, MSuggestionChips, MThinking, MTokenMeter, MToolCallCard,
} from '@m3ui-vue/m3ui-vue'
import { MAiMarkdownMessage } from '@m3ui-vue/m3ui-vue/markdown'

const messages = ref([])
const streaming = ref(false)
const thread = ref()
let controller

async function send(text, attachments) {
  messages.value.push({ id: crypto.randomUUID(), role: 'user', content: text, attachments })
  messages.value.push({ id: crypto.randomUUID(), role: 'assistant', content: '', streaming: true })
  const reply = messages.value.at(-1) // the reactive proxy, so each chunk renders
  nextTick(() => thread.value.scrollToBottom(true))
  streaming.value = true
  controller = new AbortController()
  try {
    // Any streaming API works: fetch + ReadableStream, SSE, a WebSocket…
    const res = await fetch('/api/chat', { method: 'POST', body: JSON.stringify({ text }), signal: controller.signal })
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      reply.content += value
    }
  } finally {
    reply.streaming = false
    streaming.value = false
  }
}
function stop() {
  controller?.abort()
}
</script>

<template>
  <MChatThread ref="thread" :busy="streaming" class="flex-1" content-class="mx-auto flex max-w-3xl flex-col gap-6 p-4">
    <template v-for="m in messages" :key="m.id">
      <MAiMessage v-if="m.role === 'user'" role="user" :content="m.content" />
      <MAiMarkdownMessage
        v-else
        v-model:feedback="m.feedback"
        :content="m.content"
        :streaming="m.streaming"
        smooth
        avatar-icon="auto_awesome"
        @regenerate="regenerate(m)"
      >
        <MThinking v-if="m.thinking" :status="m.thinking.status" :content="m.thinking.content" />
        <MApprovalRequest v-if="m.approval" v-model:status="m.approval.status" v-bind="m.approval" @approve="(args) => resume(m, args)" @deny="cancel(m)" />
        <MToolCallCard v-for="t in m.tools" :name="t.name" :status="t.status" :args="t.args" :result="t.result" />
        <template #footer>
          <MSourceList v-if="m.sources" :sources="m.sources" variant="cards" />
        </template>
        <template #actions>
          <MBranchNavigator v-if="m.versions" :nodes="versionNodes(m)" :node-id="m.version" :active="m.version" @update:active="(id) => showVersion(m, id)" />
        </template>
      </MAiMarkdownMessage>
    </template>
  </MChatThread>

  <MSuggestionChips v-if="!streaming" :suggestions="suggestions" @select="(prompt) => send(prompt, [])" />
  <MPromptInput
    v-model="text"
    v-model:attachments="attachments"
    :commands="commands"
    :streaming="streaming"
    :max-length="2000"
    attachable
    accept="image/*,.pdf,.txt,.md"
    @send="send"
    @stop="stop"
  >
    <template #model="{ disabled }">
      <MModelSelector v-model="model" :models="models" :disabled="disabled" />
    </template>
    <template #actions>
      <MTokenMeter :limit="contextLimit" :segments="tokens" variant="ring" label="Context window" />
    </template>
  </MPromptInput>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MChatThread.vue and https://m3ui.dev/components/ai/mchatthread
