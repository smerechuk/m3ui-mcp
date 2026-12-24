---
name: useFullscreen
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Fullscreen }
ssr: ok
since: "2.2.0"
related: []
keywords: [fullscreen, page, part, isfullscreen, v-model, mfloorplan, grow, layout, enter, exit, toggle]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useFullscreen.ts"
  - "docs@e5c48b9:src/pages/composables/useFullscreen.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Fullscreen for a page or part of it: `isFullscreen` (`v-model:fullscreen="isFullscreen"` on MFloorPlan, or use it to grow your layout), `enter`, `exit` and `toggle`. It asks the browser for fullscreen on `target` (default the whole page, `<html>`, so dialogs and menus teleported to `<body>` still show; the library also moves its overlays into a fullscreen element of yours), with the browser's navigation UI hidden on phones, and follows the user leaving it (Esc, the back gesture). Where the browser has no fullscreen (iPhone) or refuses it (an iframe without allowfullscreen), `isFullscreen` still turns on, for a layout that grows by CSS, and Escape turns it off (unless that Escape closed something else, such as a dialog).

## Examples

### A panel that takes the screen

```vue
<script setup lang="ts">
import { MButton, MCard, MIconButton, MMenu, MMenuItem } from '@m3ui-vue/m3ui-vue'
import { useFullscreen } from '@m3ui-vue/m3ui-vue'

const { isFullscreen, toggle } = useFullscreen()
</script>

<template>
  <MCard
    variant="filled"
    class="flex flex-col gap-4 p-5"
    :class="isFullscreen ? 'fixed inset-0 z-100 rounded-none' : 'w-full max-w-md'"
  >
    <div class="flex items-center gap-2">
      <p class="flex-1 text-title-medium">Floor plan</p>
      <MMenu>
        <template #trigger>
          <MIconButton icon="more_vert" label="More" />
        </template>
        <MMenuItem icon="print">Print</MMenuItem>
        <MMenuItem icon="download">Export</MMenuItem>
      </MMenu>
      <MIconButton
        :icon="isFullscreen ? 'fullscreen_exit' : 'fullscreen'"
        :label="isFullscreen ? 'Exit full screen' : 'Full screen'"
        @click="toggle"
      />
    </div>
    <div class="grid flex-1 place-items-center rounded-2xl bg-surface-container-high p-10 text-on-surface-variant">
      Your content
    </div>
    <MButton v-if="isFullscreen" variant="tonal" class="self-end" @click="toggle">Done</MButton>
  </MCard>
</template>
```

### Zoom, Shapes, Measures and Export

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MSwitch, useFullscreen } from '@m3ui-vue/m3ui-vue'
import { MFloorPlan, MFloorPlanToolbar, type FloorArea, type FloorDecor, type FloorTable, type FloorWall } from '@m3ui-vue/m3ui-vue'

const bigPlan = ref<InstanceType<typeof MFloorPlan>>()
const bigTables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 200, y: 200, shape: 'round', seats: 4 },
  { id: 2, label: '2', x: 380, y: 200, shape: 'round', seats: 4 },
  { id: 3, label: '3', x: 230, y: 470, shape: 'rect', seats: 6 },
  { id: 4, label: '4', x: 300, y: 500, shape: 'square', seats: 4 },
  { id: 5, label: '5', x: 1000, y: 260, shape: 'square', seats: 2 },
])
// An L-shaped dining room and a terrace, in centimeters
const bigAreas = ref<FloorArea[]>([
  { id: 'hall', label: 'Dining', x: 80, y: 80, width: 700, height: 600, color: 'secondary', points: [[80, 80], [780, 80], [780, 340], [480, 340], [480, 680], [80, 680]] },
  { id: 'terrace', label: 'Terrace', x: 860, y: 80, width: 340, height: 360, color: 'tertiary' },
])
const bigWalls = ref<FloorWall[]>([{ id: 'w', points: [[60, 60], [800, 60], [800, 360], [500, 360], [500, 700], [60, 700], [60, 60]] }])
const bigDecor = ref<FloorDecor[]>([{ id: 'd', kind: 'door', x: 280, y: 700 }, { id: 'v', kind: 'window', x: 60, y: 300, rotation: 90, width: 120 }])
const bigTool = ref<'select' | 'wall' | 'area' | 'polygon'>('select')
const bigZoom = ref(1)
// The plan's fullscreen button: the whole page goes fullscreen and this block covers it, its toolbar included
const { isFullscreen: bigFull } = useFullscreen()
// A faint blueprint to trace over (any image URL works)
const blueprint = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><g fill="none" stroke="#3b6ea5" stroke-width="2"><path d="M60 60H800V360H500V700H60Z"/><path d="M840 60H1180V460H840Z" stroke-dasharray="10 6"/><path d="M60 300h-30M60 420h-30" /></g><g fill="#3b6ea5" font-family="sans-serif" font-size="22"><text x="120" y="120">DINING 7.4 × 6.4 m</text><text x="880" y="110">TERRACE</text></g></svg>')}`
const showBlueprint = ref(true)
function download(name: string, blob: Blob) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}
const exportSvg = () => download('floor-plan.svg', new Blob([bigPlan.value!.toSVG()], { type: 'image/svg+xml' }))
const exportPng = async () => download('floor-plan.png', await bigPlan.value!.toPNG(2))
</script>

<template>
  <div class="flex flex-col gap-3 p-4 sm:p-6" :class="bigFull && 'fixed inset-0 z-100 bg-surface'">
    <div class="flex flex-wrap items-center gap-3">
      <MFloorPlanToolbar :plan="bigPlan" :tables="[]" />
      <MSwitch v-model="showBlueprint" label="Blueprint" :icon="false" />
      <span class="text-label-large text-on-surface-variant">Zoom {{ bigZoom.toFixed(1) }}×</span>
      <span class="flex-1" />
      <MButton variant="tonal" size="sm" icon="download" @click="exportSvg">SVG</MButton>
      <MButton variant="tonal" size="sm" icon="image" @click="exportPng">PNG</MButton>
    </div>
    <MFloorPlan
      ref="bigPlan"
      v-model:tables="bigTables"
      v-model:areas="bigAreas"
      v-model:walls="bigWalls"
      v-model:decor="bigDecor"
      v-model:tool="bigTool"
      v-model:zoom="bigZoom"
      v-model:fullscreen="bigFull"
      :fit="bigFull ? 'contain' : 'width'"
      :width="1200"
      :height="800"
      :grid="20"
      editable
      zoomable
      :measure="{ unit: 'm', per: 100 }"
      :background-image="showBlueprint ? blueprint : undefined"
      :background-opacity="0.35"
      label="A room in meters"
      class="border border-outline-variant"
      :class="bigFull && 'min-h-0 flex-1'"
    />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/composables/useFullscreen.vue and https://m3ui.dev/composables/usefullscreen
