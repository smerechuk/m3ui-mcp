---
name: longPress
kind: function
entry: "@m3ui-vue/m3ui-vue/testing"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.0.0"
related: []
keywords: [long, press, testing, presses, holds, touch, default, duration, past, library, long-press, times]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/testing.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Presses and holds (touch by default) for `duration` ms (default 600, past the library's long-press times), then lifts unless `keepDown`. With fake timers pass `advance`; without, it waits in real time.

## Examples

### Each type

```vue
<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import { MButton, MCard, haptic, setHapticHandler, type HapticType } from '@m3ui-vue/m3ui-vue'

const kinds: HapticType[] = ['longPress', 'keyboardTap', 'reject', 'confirm', 'segmentTick', 'toggleOn', 'toggleOff']
const log = ref<string[]>([])
const logging = ref(false)

// Your own handler logs each call, then vibrates as the default does
function toggleLog() {
  logging.value = !logging.value
  setHapticHandler(logging.value
    ? (type) => {
        log.value = [`haptic('${type}')`, ...log.value].slice(0, 5)
        navigator.vibrate?.(type === 'reject' ? 30 : 10)
      }
    : null)
}
// The handler is global: put the default back when leaving
onUnmounted(() => setHapticHandler(null))
</script>

<template>
  <div class="flex w-full max-w-xl flex-col gap-3">
    <div class="flex flex-wrap gap-2">
      <MButton v-for="kind in kinds" :key="kind" variant="tonal" @click="haptic(kind)">{{ kind }}</MButton>
    </div>
    <MButton variant="text" class="self-start" @click="toggleLog">{{ logging ? 'Stop logging' : 'Log calls' }}</MButton>
    <MCard v-if="logging" variant="filled" class="min-h-20 p-3 font-mono text-body-small">
      <p v-if="!log.length" class="text-on-surface-variant">No calls yet</p>
      <p v-for="(line, i) in log" :key="i" :class="i === 0 ? 'text-on-surface' : 'text-on-surface-variant'">{{ line }}</p>
    </MCard>
  </div>
</template>
```
