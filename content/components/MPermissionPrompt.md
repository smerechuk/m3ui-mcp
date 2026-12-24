---
name: MPermissionPrompt
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.16.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MPermissionPrompt }
related: [MButton, MSwitch]
keywords: [permission, prompt, feedback, explains, why, app, needs, before, system, asks, android, request]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MPermissionPrompt.vue"
  - "docs@e5c48b9:src/pages/components/feedback/MPermissionPrompt.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Explains why the app needs a permission before the system asks for it (Android's "request rationale"): an M3 dialog with the permission's icon, what it's for, "Continue" (then the system's own prompt) and "Not now". Once the user has denied it for good, the system no longer asks, so `denied` turns it into the way out: what to change and an "Open settings" button. Not an M3 spec component; built on MDialog. `@m3ui-vue/capacitor`'s `usePermission()` drives it from a Capacitor plugin's `checkPermissions`/`requestPermissions`.

## Examples

### Before asking

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPermissionPrompt, MButton, MSwitch, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
const open = ref(false)
const denied = ref(false)
</script>

<template>
  <div class="flex flex-wrap items-center gap-4">
    <MButton variant="tonal" icon="qr_code_scanner" @click="open = true">Scan a code</MButton>
    <MSwitch v-model="denied" label="denied" />
  </div>
  <MPermissionPrompt
    v-model="open"
    icon="photo_camera"
    title="Use the camera?"
    text="To scan the QR code on the table. Nothing leaves your phone."
    :denied="denied"
    denied-text="Camera access is off for this app. Turn it on in Settings, under Permissions."
    @allow="toast.info('Now the system asks')"
    @settings="toast.info('Opening the settings')"
    @dismiss="toast.info('Not now')"
  />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/feedback/MPermissionPrompt.vue and https://m3ui.dev/components/feedback/mpermissionprompt
