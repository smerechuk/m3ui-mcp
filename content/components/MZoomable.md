---
name: MZoomable
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MZoomable }
related: [MSegmentedButton]
keywords: [zoomable, utility, view, zooms, pans, whatever, put, image, map-like, canvas, diagram, svg]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MZoomable.vue"
  - "docs@e5c48b9:src/pages/components/utility/MZoomable.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A view that zooms and pans whatever you put in it: an image, a map-like canvas, a diagram, an SVG. Not an M3 component (Material has no zoom container); a plus built from M3 pieces (tonal icon buttons, focus ring, the DefaultSpatial spring for programmatic moves). - Ctrl/⌘ + wheel or a trackpad pinch zooms at the cursor; a plain wheel pans (`wheel`), Shift + wheel sideways. - Drag to pan (`panButton`, `panModifier`), with a fling on release (`inertia`); one finger pans on touch and two pinch around their midpoint. - Double click / double tap zooms in at the point (at the maximum, back home). - Keyboard when focused: + and - zoom, 0 resets, arrows pan (Shift: further). Zoom changes are announced. - `bounds` keeps the content in view; `fitContent` starts fitted (and refits on resize until the view is moved). The state is `v-model:viewport` (`{ x, y, zoom }`, the same shape as MFlow's and MDrawCanvas's viewport: one object, since a zoom at a point changes the pan too) plus `v-model:zoom` for a zoom slider or readout (setting it zooms at the center). The view clips its content and needs a height: 320px unless you give it a class or style. Content keeps its own size (the wrapper is absolutely positioned at the top-left; `w-full` resolves against the view); pass `contentWidth`/`contentHeight` when its layout box isn't its real extent.

## Examples

### Photo viewer

```vue
<script setup lang="ts">
import { MZoomable } from '@m3ui-vue/m3ui-vue'

const photo = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&q=80'
</script>

<template>
  <MZoomable class="h-80 w-full rounded-xl bg-surface-container" fit-content bounds="contain" controls :min-zoom="0.1">
    <img :src="photo" alt="Mountain lake at dawn" class="block max-w-none" />
  </MZoomable>
</template>
```

### Map-like canvas

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MZoomable, type ZoomableViewport } from '@m3ui-vue/m3ui-vue'

const blocks = Array.from({ length: 48 }, (_, i) => ({ x: 40 + (i % 8) * 140, y: 40 + Math.floor(i / 8) * 125, park: i === 10 || i === 29 }))
const pins = [
  { x: 330, y: 180, label: 'Café' },
  { x: 760, y: 420, label: 'Museum' },
  { x: 1010, y: 660, label: 'Station' },
]
const view = ref<ZoomableViewport>({ x: 0, y: 0, zoom: 1 })
</script>

<template>
  <MZoomable v-model:viewport="view" v-slot="{ zoom }" class="h-96 w-full rounded-xl bg-surface-container-low" bounds="visible" controls label="City map">
    <svg width="1200" height="800" class="block">
      <rect width="1200" height="800" class="fill-surface-container" />
      <path d="M0 560 C 300 480, 520 700, 800 600 S 1100 520, 1200 560" class="fill-none stroke-primary-container" stroke-width="36" />
      <rect v-for="(b, i) in blocks" :key="i" :x="b.x" :y="b.y" width="110" height="95" rx="8"
        :class="b.park ? 'fill-tertiary-container' : 'fill-surface-container-highest'" />
      <g v-for="p in pins" :key="p.label" :transform="`translate(${p.x} ${p.y}) scale(${1 / zoom})`">
        <circle r="10" class="fill-primary stroke-on-primary" stroke-width="3" />
        <text y="-16" text-anchor="middle" class="fill-on-surface text-label-large">{{ p.label }}</text>
      </g>
    </svg>
  </MZoomable>
  <p>x {{ view.x.toFixed(0) }} · y {{ view.y.toFixed(0) }} · zoom {{ view.zoom.toFixed(2) }}</p>
</template>
```

### Bounds

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSegmentedButton, MZoomable, type ZoomableBounds } from '@m3ui-vue/m3ui-vue'

const bounds = ref<ZoomableBounds>('contain')
const boundsOptions = [
  { value: 'contain', label: 'contain' },
  { value: 'visible', label: 'visible' },
  { value: 'none', label: 'none' },
]
</script>

<template>
  <MSegmentedButton v-model="bounds" :options="boundsOptions" />
  <MZoomable class="h-72 w-full rounded-xl bg-surface-container" :bounds="bounds" :min-zoom="0.3" controls>
    <div class="grid h-[480px] w-[640px] grid-cols-4 gap-2 p-2">
      <div v-for="n in 16" :key="n" class="grid place-items-center rounded-lg bg-secondary-container text-title-large text-on-secondary-container">{{ n }}</div>
    </div>
  </MZoomable>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/utility/MZoomable.vue and https://m3ui.dev/components/utility/mzoomable
