---
name: MAiMessage
category: ai
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MAiMessage }
related: [MIconButton]
keywords: [message, chat, m3ui, widget, ui, component]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MAiMessage.vue"
  - "docs@e5c48b9:src/pages/components/ai/MAiMessage.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

One message of an AI chat. Not an M3 component (built from M3 pieces). An `assistant` reply is full-width text with an optional avatar and an actions row (copy, regenerate, thumbs up/down); a `user` message is a bubble at the end side. While `streaming`, a cursor follows the text and the actions wait; append each chunk to `content` as it arrives (`smooth` reveals bursty chunks at an even pace). Fenced ``` code blocks get their own box with a copy button; for full markdown use `MAiMarkdownMessage` from `@m3ui-vue/m3ui-vue/markdown`, or render `content` yourself in the `#content` slot.

## Examples

### Streaming

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { ref } from 'vue'
import { MAiMessage } from '@m3ui-vue/m3ui-vue'

const content = ref('')
const streaming = ref(false)
const smooth = ref(true)

async function ask() {
  content.value = ''
  streaming.value = true
  for await (const chunk of streamFromYourApi()) content.value += chunk
  streaming.value = false
}
</script>

<template>
  <MAiMessage :content="content" :streaming="streaming" :smooth="smooth" avatar-icon="auto_awesome" />
</template>
```

### Actions, names and errors

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MAiMessage, MIconButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MAiMessage role="user" name="You" content="Name three Material 3 color roles." />
  <MAiMessage
    v-model:feedback="feedback"
    name="Lumen"
    avatar="Lumen"
    content="Primary, secondary and tertiary: accents from most to least prominent."
    @regenerate="log.unshift('regenerate')"
    @copy="log.unshift('copied')"
  >
    <template #actions>
      <MIconButton icon="volume_up" label="Read aloud" vibrant @click="log.unshift('read aloud')" />
    </template>
  </MAiMessage>
  <MAiMessage :actions="['copy']" content="Only a copy action here." />
  <MAiMessage error="The connection dropped. Try again." @regenerate="log.unshift('retry')" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MAiMessage.vue and https://m3ui.dev/components/ai/maimessage
