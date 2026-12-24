---
name: MParticles
category: advanced
entry: "@m3ui-vue/m3ui-vue/particles"
m3: null
since: "1.14.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MParticles }
related: [MButton, MSegmentedButton, MSwitch]
keywords: [particles, advanced, behind, inside, content, tsparticles, optional, peer, dependencies, engine, slim, import]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MParticles.vue"
  - "docs@e5c48b9:src/pages/components/advanced/MParticles.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Particles behind or inside any content, on tsParticles (optional peer dependencies `@tsparticles/engine` and `@tsparticles/slim`; import from `@m3ui-vue/m3ui-vue/particles`). Presets drawn in the theme's colors that follow dark mode and palette changes; fills its own box (give it a size or put it `absolute inset-0` in a `relative` parent), or the page with `fullScreen`. Reduced motion pauses it on a still frame. Content in the default slot sits above the particles.

## Examples

### Presets

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSegmentedButton, MSwitch } from '@m3ui-vue/m3ui-vue'
import { MParticles } from '@m3ui-vue/m3ui-vue/particles'

const preset = ref<'links' | 'snow' | 'bubbles' | 'stars'>('links')
const presetOptions = [
  { value: 'links', label: 'Links' },
  { value: 'snow', label: 'Snow' },
  { value: 'bubbles', label: 'Bubbles' },
  { value: 'stars', label: 'Stars' },
]
const paused = ref(false)
</script>

<template>
  <div class="flex w-full flex-col gap-4">
    <div class="flex flex-wrap items-center gap-4">
      <MSegmentedButton v-model="preset" :options="presetOptions" />
      <MSwitch v-model="paused" label="Paused" />
    </div>
    <MParticles :preset="preset" :paused="paused" class="h-72 overflow-hidden rounded-xl bg-surface-container" />
  </div>
</template>
```

### Hero background

```vue
<script setup lang="ts">
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MParticles } from '@m3ui-vue/m3ui-vue/particles'
</script>

<template>
  <MParticles preset="snow" color="on-primary" class="overflow-hidden rounded-3xl bg-primary">
    <div class="flex flex-col items-center gap-4 px-6 py-16 text-center text-on-primary">
      <h2 class="text-display-small">Winter sale</h2>
      <p class="text-body-large opacity-90">Up to 40% off, this week only.</p>
      <MButton variant="tonal">Shop now</MButton>
    </div>
  </MParticles>
</template>
```

### Custom options

```vue
<script setup lang="ts">
import { MParticles } from '@m3ui-vue/m3ui-vue/particles'
</script>

<template>
  <MParticles
    preset="links"
    color="tertiary"
    link-color="tertiary"
    :options="{ particles: { number: { value: 30 }, links: { distance: 200 }, shape: { type: 'star' } } }"
    class="h-64 overflow-hidden rounded-xl bg-surface-container-low"
  />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/advanced/MParticles.vue and https://m3ui.dev/components/advanced/mparticles
