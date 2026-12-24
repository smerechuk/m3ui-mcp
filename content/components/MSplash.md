---
name: MSplash
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.16.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSplash }
related: [MButton]
keywords: [splash, feedback, launch, screen, whole, app, starts, logo, material, symbol, centered, surface]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MSplash.vue"
  - "docs@e5c48b9:src/pages/components/feedback/MSplash.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A launch screen over the whole app while it starts: the app's logo (or a Material Symbol) centered on the surface color, a loading indicator if it takes a while, and an exit where the logo grows a little as everything fades, as Android's splash screen leaves. Not an M3 spec component (M3 leaves the launch screen to the platform). In a native shell it continues the system's own splash: show it from the start, and hide the native one once it's on screen (`@shown`; `@m3ui-vue/capacitor/splash` has `hideNativeSplash()`), so nothing blinks in between. While it's on screen (until its exit ends) `<html>` carries `data-m3-splash`.

## Examples

### At startup

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { ref } from 'vue'
import { MSplash, MButton } from '@m3ui-vue/m3ui-vue'

// Boots a fake app: the splash covers the page for a while, as it would at startup
const booting = ref(false)
const slow = ref(false)
function boot(ms: number) {
  slow.value = ms > 1500
  booting.value = true
  setTimeout(() => (booting.value = false), ms)
}
</script>

<template>
  <div class="flex flex-wrap gap-3">
    <MButton variant="tonal" @click="boot(1200)">Fast start</MButton>
    <MButton variant="tonal" @click="boot(3000)">Slow start</MButton>
  </div>
  <MSplash v-model="booting" icon="bolt" title="Chime" :min-duration="600">
    <template #footer>{{ slow ? 'Loading your library…' : 'v2.4' }}</template>
  </MSplash>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/feedback/MSplash.vue and https://m3ui.dev/components/feedback/msplash
