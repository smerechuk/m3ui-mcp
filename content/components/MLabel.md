---
name: MLabel
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MLabel }
related: [MChip, MIconButton]
keywords: [label, feedback, appends, content, after, compose, experimental, placed, plain, tooltip, above, below]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MLabel.vue"
  - "docs@e5c48b9:src/pages/components/feedback/MLabel.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Appends a label to its content, after Compose's experimental `Label` (Label.kt): the label is placed as a plain tooltip is (above, or below when there's no room) and shows while the content is pressed, dragged or hovered, or always with `persistent`. Unlike a tooltip it has no delay, doesn't show on focus, isn't interactive and doesn't animate (Compose's BasicTooltipBox with enableUserInput and focusable off). Compose's samples put it on a slider thumb, to show the value while it's dragged.

## Examples

### On press, drag or hover

```vue
<script setup lang="ts">
import { MLabel, MIconButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MLabel text="Recording">
    <MIconButton icon="mic" label="Record" variant="tonal" />
  </MLabel>
</template>
```

### Following a dragged thumb

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MLabel } from '@m3ui-vue/m3ui-vue'

// A draggable knob: the label follows it while it's dragged
const value = ref(40)
const track = ref<HTMLElement>()
let dragging = false
function moveTo(e: PointerEvent) {
  const r = track.value!.getBoundingClientRect()
  value.value = Math.round(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)))
}
function onDown(e: PointerEvent) {
  dragging = true
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  moveTo(e)
}
function onMove(e: PointerEvent) {
  if (dragging) moveTo(e)
}
function onUp() {
  dragging = false
}
</script>

<template>
  <div class="w-full max-w-sm px-4 py-8">
    <div ref="track" class="relative h-1 rounded-full bg-secondary-container">
      <MLabel
        :text="String(value)"
        class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 touch-none"
        :style="{ left: value + '%' }"
      >
        <span
          class="block h-11 w-1 cursor-grab rounded-full bg-primary"
          @pointerdown="onDown"
          @pointermove="onMove"
          @pointerup="onUp"
          @pointercancel="onUp"
        />
      </MLabel>
    </div>
  </div>
</template>
```

### Persistent, with custom content

```vue
<script setup lang="ts">
import { MLabel, MChip } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="pt-8">
    <MLabel persistent>
      <MChip>Inbox</MChip>
      <template #label>
        <span class="rounded-full bg-primary px-2 py-0.5 text-label-small text-on-primary">12 new</span>
      </template>
    </MLabel>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/feedback/MLabel.vue and https://m3ui.dev/components/feedback/mlabel
