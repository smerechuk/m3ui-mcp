---
name: MToolCallCard
category: ai
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MToolCallCard }
related: [MAiMarkdownMessage, MAiMessage, MApprovalRequest, MBranchNavigator, MChatThread, MModelSelector]
keywords: [tool, call, card, agent, made, name, status, spinner, running, check, done, error]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MToolCallCard.vue"
  - "docs@e5c48b9:src/pages/components/ai/MToolCallCard.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A tool call an AI agent made: its name, status (a spinner while running, a check when done, an error icon when it failed) and duration on a collapsible card that opens to the arguments and the result. Objects and arrays show in an MJsonViewer, strings as preformatted text. Not an M3 component (built from M3 pieces). The duration is measured while `status` is `running` unless you pass `duration`.

## Examples

### Running, done, failed

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MToolCallCard } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MToolCallCard
    name="search_docs"
    :status="status"
    :args="{ query: 'color roles', limit: 3 }"
    :result="result"
    :error="status === 'error' ? 'The search service timed out after 10 s' : undefined"
  />
  <MToolCallCard name="read_file" title="Read README.md" :duration="240" :args="{ path: 'README.md' }" result="# m3ui-vue
  Material Design 3 for Vue…" />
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

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MToolCallCard.vue and https://m3ui.dev/components/ai/mtoolcallcard
