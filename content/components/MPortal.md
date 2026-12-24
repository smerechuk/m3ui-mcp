---
name: MPortal
category: utility
entry: "@m3ui-vue/m3ui-vue/kit"
m3: null
since: "1.14.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MPortal }
related: []
keywords: [portal, teleport, overlay, scheme, plugin, kit]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/_MPortal.vue"
verified: { by: "local", at: "2026-12-24", method: "source-read" }
---

## Summary

Teleports its content (to `<body>` by default) like `<Teleport>`, keeping the colors of the `MScheme` it was rendered in, and moving it into the element in full screen when there is one. For authors of plugins and custom overlays (source: pkg:src/components/_MPortal.vue:1-10).

## Examples

### Overlay that keeps its scheme

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MPortal } from '@m3ui-vue/m3ui-vue/kit'

const open = ref(false)
</script>

<template>
  <MButton @click="open = true">Open</MButton>
  <MPortal v-if="open">
    <div class="fixed inset-x-4 bottom-4 rounded-xl bg-surface-container-high p-4 text-on-surface" @click="open = false">Saved</div>
  </MPortal>
</template>
```

### Only while a condition holds

```vue
<script setup lang="ts">
import { MPortal } from '@m3ui-vue/m3ui-vue/kit'

defineProps<{ inline: boolean }>()
</script>

<template>
  <MPortal :disabled="inline"><p class="text-body-medium">Moved to the body unless inline</p></MPortal>
</template>
```

### Into another element

```vue
<script setup lang="ts">
import { MPortal } from '@m3ui-vue/m3ui-vue/kit'
</script>

<template>
  <div id="panel" />
  <MPortal to="#panel" defer><p class="text-body-medium">Shown in the panel</p></MPortal>
</template>
```

## Demo

- No docs page of its own.
