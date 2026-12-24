---
name: MResizable
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MResizable }
related: []
keywords: [resizable, layout, wraps, content, box, people, resize, handles, edges, corners]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MResizable.vue"
  - "docs@e5c48b9:src/pages/components/layout/MResizable.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Wraps content in a box people resize by handles on its edges and corners (any of the 8). Not an M3 component (a plus): the handles are built from M3 pieces, a small pill in on-surface-variant like the bottom sheet's drag handle, a state layer on hover and press, the focus ring. The size is a `v-model` (`{ width, height }`) or `v-model:width` / `v-model:height`, in px; without one it starts at its natural size and keeps what it's resized to. `start`/`end` handles follow the page's direction (`end` is on the left right to left). Handles are 24px wide hit areas centered on the edge, so a thin visible handle is still easy to grab with a finger. Shift while dragging locks the aspect ratio, Escape puts the size back. Edge handles are WAI-ARIA window splitters (`role="separator"` with the width or height as their value): focus one with Tab and use the arrows along its axis (Shift for five times as far), Home and End for the minimum and maximum. Corner handles take all four arrows; ARIA has no role for a value with two axes, so they're named buttons and announce the new size. Bind `v-model:x` / `v-model:y` on an absolutely positioned box to let the `start` and `top` handles move it too (then it writes `left` / `top`); otherwise those handles grow it the other way and report the move in the events.

## Examples

### Resizable card

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MResizable } from '@m3ui-vue/m3ui-vue'

const size = ref({ width: 320, height: 180 })
</script>

<template>
  <MResizable v-model="size" class="rounded-xl bg-surface-container-high">
    <div class="flex h-full flex-col gap-2 overflow-hidden p-4">
      <h4 class="text-title-medium">Notes</h4>
      <p class="text-body-medium text-on-surface-variant">
        Drag the end edge, the bottom edge or the corner.
      </p>
      <p class="mt-auto text-label-medium text-on-surface-variant">
        {{ Math.round(size.width) }} × {{ Math.round(size.height) }}
      </p>
    </div>
  </MResizable>
</template>
```

### Aspect-locked image

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MResizable } from '@m3ui-vue/m3ui-vue'

const size = ref({ width: 288, height: 180 })
</script>

<template>
  <MResizable
    v-model="size"
    aspect-ratio
    :handles="['bottom-end']"
    :min-width="160"
    :max-width="560"
    show-handles="always"
  >
    <img
      src="https://picsum.photos/seed/m3ui-resizable/960/600"
      alt="A landscape"
      class="size-full rounded-xl object-cover"
      draggable="false"
    />
  </MResizable>
</template>
```

### All eight handles

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MResizable } from '@m3ui-vue/m3ui-vue'

const size = ref({ width: 200, height: 120 })
const x = ref(120)
const y = ref(60)
</script>

<template>
  <div class="relative h-80 overflow-hidden rounded-xl bg-surface-container-low">
    <MResizable
      v-model="size"
      v-model:x="x"
      v-model:y="y"
      :handles="['top', 'bottom', 'start', 'end', 'top-start', 'top-end', 'bottom-start', 'bottom-end']"
      :max-width="400"
      :max-height="260"
      show-handles="always"
      class="absolute rounded-lg bg-primary-container text-on-primary-container"
    >
      <div class="grid h-full place-items-center text-label-large">
        {{ Math.round(size.width) }} × {{ Math.round(size.height) }}
      </div>
    </MResizable>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/layout/MResizable.vue and https://m3ui.dev/components/layout/mresizable
