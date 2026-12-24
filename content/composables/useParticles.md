---
name: useParticles
kind: composable
entry: "@m3ui-vue/m3ui-vue/particles"
nuxt: { autoImport: true, name: useM3Particles }
ssr: ok
since: "1.14.0"
related: []
keywords: [particles, drawn, target, element, ref, starts, mount, rebuilt, options, getter, reactive, source]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useParticles.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Particles drawn into `target` (an element ref): starts on mount, rebuilt when `options` (a getter, ref or reactive source) or the theme/palette change, destroyed on unmount. `MParticles` is this as a component. ```ts const el = ref<HTMLElement>() const { container } = useParticles(el, () => ({ preset: 'snow', color: 'on-primary' })) ```.

## Examples

### useParticles

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { useParticles } from '@m3ui-vue/m3ui-vue/particles'

// The particles on an element of your own
const box = ref<HTMLElement>()
const { pause, play } = useParticles(box, () => ({ preset: 'bubbles', color: 'tertiary' }))
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <div ref="box" class="relative h-56 overflow-hidden rounded-xl bg-tertiary-container" />
    <div class="flex gap-2">
      <MButton variant="text" @click="pause">Pause</MButton>
      <MButton variant="text" @click="play">Play</MButton>
    </div>
  </div>
</template>
```
