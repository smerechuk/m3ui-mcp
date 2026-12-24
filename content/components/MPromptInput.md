---
name: MPromptInput
category: ai
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MPromptInput }
related: []
keywords: [prompt, input, composer, chat]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MPromptInput.vue"
  - "docs@e5c48b9:src/pages/components/ai/MPromptInput.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The composer of an AI chat. Not an M3 component (built from M3 pieces). A textarea that grows with the text (Enter sends, Shift+Enter breaks the line, or Ctrl/⌘+Enter sends with `submitOn="mod-enter"`), a send button that turns into a stop button while the reply `streaming`, optional attachments (file picker, drag and drop, pasted images; shown as removable tiles with previews), an optional model picker, a character limit, and slash commands / mentions: typing a `commands` trigger (`/`, `@`) opens a list the arrow keys move through, and choosing one inserts it.

## Examples

### Attachments, models and a limit

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPromptInput, type PromptAttachment, type PromptModel } from '@m3ui-vue/m3ui-vue'

const text = ref('')
const files = ref<PromptAttachment[]>([])
const model = ref('pro')
const models: PromptModel[] = [
  { value: 'flash', label: 'Flash', description: 'Fast answers', icon: 'bolt' },
  { value: 'pro', label: 'Pro', description: 'Deeper answers', icon: 'auto_awesome' },
  { value: 'reason', label: 'Reasoning', description: 'Thinks before answering', icon: 'psychology' },
]
function send(text: string, attachments: PromptAttachment[]) {
  // upload attachments[i].file, then call your model
}
function onReject(files: File[], reason: 'type' | 'size' | 'count') {}
</script>

<template>
  <MPromptInput
    v-model="text"
    v-model:attachments="files"
    v-model:model="model"
    :models="models"
    :max-length="280"
    attachable
    accept="image/*,.pdf,.txt,.md"
    :max-files="3"
    @send="send"
    @reject="onReject"
  />
</template>
```

### Slash commands and mentions

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPromptInput, type PromptCommand } from '@m3ui-vue/m3ui-vue'

const text = ref('')
const log = ref<string[]>([])
const commands: PromptCommand[] = [
  { trigger: '/', value: 'summarize', description: 'Summarize a text or a page', icon: 'summarize' },
  { trigger: '/', value: 'translate', description: 'Translate into another language', icon: 'translate' },
  { trigger: '/', value: 'image', description: 'Generate an image', icon: 'image' },
  { trigger: '@', value: 'ana', label: 'Ana Souza', description: 'Design', icon: 'person' },
  { trigger: '@', value: 'li', label: 'Li Wei', description: 'Engineering', icon: 'person' },
  { trigger: '@', value: 'docs', label: '@docs', description: 'Search the documentation', icon: 'menu_book' },
]
</script>

<template>
  <MPromptInput
    v-model="text"
    :commands="commands"
    placeholder="Type / or @"
    @command="(c) => log.unshift('command: ' + c.trigger + c.value)"
    @send="(t) => log.unshift('send: ' + t)"
  />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MPromptInput.vue and https://m3ui.dev/components/ai/mpromptinput
