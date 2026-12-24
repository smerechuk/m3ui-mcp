---
name: MAiMarkdownMessage
category: ai
entry: "@m3ui-vue/m3ui-vue/markdown"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: [markdown-it]
nuxt: { autoImport: true, name: MAiMarkdownMessage }
related: []
keywords: [markdown, message, maimessage, text, rendered, mmarkdown, headings, lists, tables, links, highlighted, code]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MAiMarkdownMessage.vue"
  - "docs@e5c48b9:src/pages/components/ai/MAiMarkdownMessage.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

MAiMessage with its text rendered as markdown (MMarkdown: headings, lists, tables, links, highlighted code blocks with a copy button), re-rendered as each streamed chunk arrives. Lives in `@m3ui-vue/m3ui-vue/markdown` so markdown-it stays out of the main entry. Not an M3 component.

## Examples

### Streamed markdown

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAiMarkdownMessage } from '@m3ui-vue/m3ui-vue/markdown'

const content = ref('')
const streaming = ref(false)
</script>

<template>
  <MAiMarkdownMessage :content="content" :streaming="streaming" avatar-icon="auto_awesome" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MAiMarkdownMessage.vue and https://m3ui.dev/components/ai/maimarkdownmessage
