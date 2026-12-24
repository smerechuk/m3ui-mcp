---
name: MSnackbarHost
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSnackbarHost }
related: [MButton]
keywords: [snackbar, host, feedback, compose, snackbarhost, usable, anywhere, snackbars, usesnackbarhost, queue, time, fading]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MSnackbarHost.vue"
  - "docs@e5c48b9:src/pages/components/feedback/MSnackbarHost.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

M3's snackbar host (Compose's `SnackbarHost`), usable anywhere: shows the snackbars of a `useSnackbarHost()` queue one at a time, each fading and scaling in and out, and closes them after their duration (held while the pointer is over one or focus is in it). The snackbar is M3's: inverse surface, a text action, an optional close button. It places nothing itself, like Compose's: put it where snackbars go (`class="fixed inset-x-0 bottom-0 z-300"` for a whole page). Without `state` it makes its own queue, reached through a template ref's `showSnackbar()`. `MScaffold` draws its snackbars with this host.

## Examples

### Anywhere

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MSnackbarHost, useSnackbarHost } from '@m3ui-vue/m3ui-vue'

// In a shared module (snackbars.ts) for one queue for the whole app
const snackbars = useSnackbarHost()
const lastResult = ref('')
async function archive() {
  const result = await snackbars.showSnackbar('Conversation archived', { actionLabel: 'Undo' })
  lastResult.value = result
}
</script>

<template>
  <div class="relative flex h-72 w-full max-w-[480px] flex-col gap-3 overflow-hidden rounded-3xl border border-outline-variant p-4">
    <div class="flex flex-wrap gap-2">
      <MButton variant="tonal" icon="archive" @click="archive">Archive</MButton>
      <MButton variant="tonal" icon="check" @click="snackbars.showSnackbar('Saved')">Short</MButton>
      <MButton variant="tonal" icon="notifications" @click="snackbars.showSnackbar('Sync is paused', { withDismissAction: true, duration: 'long' })">With close</MButton>
    </div>
    <p class="text-body-small text-on-surface-variant">Last result: {{ lastResult || '—' }}</p>
    <MSnackbarHost :state="snackbars" class="absolute inset-x-0 bottom-0" />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/feedback/MSnackbarHost.vue and https://m3ui.dev/components/feedback/msnackbarhost
