---
name: vCarouselParallax
directive: v-carousel-parallax
entry: "@m3ui-vue/m3ui-vue"
globallyRegistered: true
ssr: ok
related: []
keywords: [carousel, parallax, uncontained, multi-aspect, effect, compose, modifier, carouselparallaxscrolleffect, put, item, scrolling, row]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/directives/vCarouselParallax.ts"
  - "docs@e5c48b9:src/pages/directives/v-carousel-parallax.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

M3's uncontained multi-aspect carousel effect (Compose's `Modifier.carouselParallaxScrollEffect`): put it on each item of any scrolling row, column or grid (items may differ in size). As an item enters or leaves the scroller's viewport, it is clipped from the edge it crosses and its content slides the other way, a parallax of 1/4 to 1/2 of the overflow by the item's aspect ratio. `v-carousel-parallax="16"` rounds the clip (Compose's `shape`), or `{ radius, scroller, disabled }`. Registered globally by `createM3UI()`; import `vCarouselParallax` without it.

## Examples

### Multi-aspect row

```vue
<script setup lang="ts">
import { vCarouselParallax } from '@m3ui-vue/m3ui-vue'

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=800&h=900&fit=crop`
// Different widths, as Compose's multi-aspect sample
const items = [
  { id: '1506905925346-21bda4d32df4', w: 305 },
  { id: '1507525428034-b723cf961d3e', w: 205 },
  { id: '1519681393784-d120267933ba', w: 275 },
  { id: '1472214103451-9374bd1c798e', w: 350 },
  { id: '1518791841217-8f162f1e1131', w: 100 },
  { id: '1501785888041-af3ef285b470', w: 260 },
  { id: '1470071459604-3b5ec3a7fe05', w: 180 },
]
</script>

<template>
  <div class="flex w-full gap-2 overflow-x-auto px-4 pb-2">
    <img
      v-for="p in items"
      :key="p.id"
      v-carousel-parallax="28"
      :src="photo(p.id)"
      :style="{ width: p.w + 'px' }"
      class="h-[221px] shrink-0 object-cover"
      alt=""
    />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/directives/v-carousel-parallax.vue and https://m3ui.dev/directives/v-carousel-parallax
