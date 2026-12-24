---
name: MModelSelector
category: ai
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MModelSelector }
related: [MPromptInput]
keywords: [model, selector, picker, chat]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MModelSelector.vue"
  - "docs@e5c48b9:src/pages/components/ai/MModelSelector.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A model picker for an AI chat. Not an M3 component (built from M3 pieces). Each model shows its provider's avatar (logo, icon or initial), name, a description, capability chips (vision, tools, reasoning…), its context window and speed / cost hints; models are grouped by provider and a search field filters them by name, provider, description or capability. The `menu` variant is a pill button that opens the list in a dropdown (put it in MPromptInput's `#model` slot); the `list` variant is the list itself, for a settings page or a side panel. Arrow keys move through the list from the search field, Enter picks, Escape closes the menu.

## Examples

### In the composer

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MModelSelector, MPromptInput } from '@m3ui-vue/m3ui-vue'
const model = ref('flash')
const models = [
  { value: 'flash', label: 'Lumen Flash', provider: 'Lumen', providerIcon: 'auto_awesome',
    description: 'Fast answers for everyday questions',
    capabilities: ['vision', 'tools'], context: 128_000, speed: 3, cost: 1 },
  { value: 'reason', label: 'Lumen Reasoning', provider: 'Lumen', providerIcon: 'auto_awesome',
    capabilities: ['reasoning', 'tools'], context: 200_000, speed: 1, cost: 3, badge: 'New' },
  { value: 'fjord', label: 'Fjord Large', provider: 'Fjord', capabilities: ['code', 'tools'], context: 256_000 },
  // …
]
</script>

<template>
  <MPromptInput v-model="text" @send="send">
    <template #model="{ disabled }">
      <MModelSelector v-model="model" :models="models" :disabled="disabled" />
    </template>
  </MPromptInput>
</template>
```

### Menu button

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MModelSelector } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MModelSelector v-model="model" :models="models" button-variant="tonal" @change="(m) => …" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MModelSelector.vue and https://m3ui.dev/components/ai/mmodelselector
