---
name: MSuggestionChips
category: ai
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSuggestionChips }
related: []
keywords: [suggestion, chips, row, prompt, suggestions, line, scrolls, sideways, wrapped, onto, many, lines]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MSuggestionChips.vue"
  - "docs@e5c48b9:src/pages/components/ai/MSuggestionChips.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A row of prompt suggestions (M3 suggestion chips): one line that scrolls sideways, or wrapped onto as many lines as it needs. Choosing one emits `select` with its prompt. Not an M3 component as a whole (the chips are).

## Examples

### Scrolling and wrapped

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSuggestionChips } from '@m3ui-vue/m3ui-vue'

const chosen = ref('')
const suggestions = [
  { label: 'Plan a trip', value: 'Plan a three-day trip to Porto', icon: 'flight' },
  { label: 'Write a cover letter', value: 'Help me write a cover letter for a design role', icon: 'edit' },
  { label: 'Explain a concept', value: 'Explain closures in JavaScript simply', icon: 'school' },
  { label: 'Debug my code', value: 'Why does my Vue watcher fire twice?', icon: 'bug_report' },
  { label: 'Brainstorm names', value: 'Brainstorm names for a coffee shop', icon: 'lightbulb' },
  { label: 'Summarize an article', value: 'Summarize this article in five bullet points', icon: 'summarize' },
]
</script>

<template>
  <MSuggestionChips :suggestions="suggestions" @select="(prompt) => (chosen = prompt)" />
  <MSuggestionChips :suggestions="suggestions" layout="wrap" elevated @select="(prompt) => (chosen = prompt)" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MSuggestionChips.vue and https://m3ui.dev/components/ai/msuggestionchips
