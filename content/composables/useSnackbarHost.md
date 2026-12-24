---
name: useSnackbarHost
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3SnackbarHost }
ssr: ok
since: "2.0.0"
related: []
keywords: [snackbar, host, creates, queue, compose, remember, snackbarhoststate, msnackbarhost, app, gets, snackbars, mscaffold]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useSnackbarHost.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Creates a snackbar queue (Compose's `remember { SnackbarHostState() }`) for an `MSnackbarHost`, so an app gets M3 snackbars without `MScaffold`. Each `showSnackbar()` waits for the one before it to close, and resolves with how its own closed: `'action'` or `'dismissed'`. The host shows it and runs its timeout. Called in a component's setup, the snackbars still showing or waiting are dismissed when it unmounts; called at module level, it's one queue for the whole app. ```ts const snackbars = useSnackbarHost() const result = await snackbars.showSnackbar('Message archived', { actionLabel: 'Undo' }) if (result === 'action') restore() ```.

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
