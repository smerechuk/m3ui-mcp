---
name: MInfiniteCanvas
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.3"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MInfiniteCanvas }
related: [MIcon, MList, MListItem]
keywords: [infinite, canvas, utility, pannable, zoomable, surface, edges, content, place, yourself, whiteboards, node]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MInfiniteCanvas.vue"
  - "docs@e5c48b9:src/pages/components/utility/MInfiniteCanvas.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A pannable, zoomable surface with no edges for content you place yourself: whiteboards, node editors, mood boards. Not an M3 component (Material has no canvas); a plus built from M3 pieces (surface and outline-variant tokens, primary selection, the DefaultSpatial spring for programmatic moves). Deliberately physical like the other canvases: nothing mirrors in right-to-left pages. - Items (`items`, world units `x`/`y`/`w`/`h`) are drawn by the `#item` slot at their place; only those near the view are rendered (`cull`), so boards with thousands of items stay fast. - Wheel zooms at the cursor (`wheel="pan"`: it pans, Ctrl/⌘ + wheel zooms), a trackpad or two-finger pinch zooms, one finger pans. Space + drag or the middle button pans with a mouse (`panOnDrag`: a plain drag on empty space). - A drag on empty space draws a selection box (Shift adds, Ctrl/⌘ toggles; on touch, hold a finger still first); a click selects an item. Escape while dragging an item or a box puts it back. - `draggable` items move with the pointer, on the grid with `snapToGrid`; the drop emits `update:items` and `move`. - Keyboard on the canvas: arrows pan (Shift: further), + / - zoom, 0 goes home, Ctrl/⌘ + A selects all, Escape clears the selection, Delete / Backspace emits `delete`. Items are focusable (Tab), Enter / Space selects one. - The background (`dots` / `lines`) is a CSS background following the view, coarser when zoomed out. Needs a height: 480px unless you give it a class or style.

## Examples

### Mood board

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MInfiniteCanvas, type InfiniteCanvasItem } from '@m3ui-vue/m3ui-vue'

interface Card extends InfiniteCanvasItem { src: string }
const u = (id: string) => `https://images.unsplash.com/photo-${id}?w=480&q=70`
const cards = ref<Card[]>([
  { id: 1, x: 0, y: 0, w: 240, h: 192, label: 'Alpine dawn', src: u('1506905925346-21bda4d32df4') },
  { id: 2, x: 264, y: 48, w: 192, h: 240, label: 'Shoreline', src: u('1507525428034-b723cf961d3e') },
  { id: 3, x: 480, y: 0, w: 240, h: 168, label: 'Night peaks', src: u('1519681393784-d120267933ba') },
  { id: 4, x: 24, y: 216, w: 216, h: 168, label: 'Green valley', src: u('1472214103451-9374bd1c798e') },
  { id: 5, x: 480, y: 192, w: 192, h: 192, label: 'Studio cat', src: u('1518791841217-8f162f1e1131') },
])
const selected = ref<(string | number)[]>([])
function remove(ids: (string | number)[]) {
  cards.value = cards.value.filter((c) => !ids.includes(c.id))
  selected.value = []
}
</script>

<template>
  <MInfiniteCanvas
    v-model:items="cards"
    v-model:selected="selected"
    class="h-80 sm:h-[28rem] w-full rounded-xl"
    draggable
    snap-to-grid
    :grid-size="24"
    fit-on-mount
    @delete="remove"
  >
    <template #item="{ item, selected: isSelected, dragging }">
      <figure
        class="size-full overflow-hidden rounded-lg bg-surface-container-high transition-shadow"
        :class="dragging ? 'shadow-elevation-4' : isSelected ? 'shadow-elevation-2 ring-2 ring-primary' : 'shadow-elevation-1'"
      >
        <img :src="item.src" :alt="item.label" class="h-[calc(100%-2.25rem)] w-full object-cover" draggable="false" />
        <figcaption class="truncate px-3 py-2 text-label-large text-on-surface">{{ item.label }}</figcaption>
      </figure>
    </template>
  </MInfiniteCanvas>
</template>
```

### Node editor with connectors and minimap

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MIcon, MInfiniteCanvas, type InfiniteCanvasItem, type InfiniteCanvasMove } from '@m3ui-vue/m3ui-vue'

interface FlowNode extends InfiniteCanvasItem { icon: string; detail: string }
const nodes = ref<FlowNode[]>([
  { id: 'src', x: 0, y: 64, w: 176, h: 80, label: 'Webhook', icon: 'webhook', detail: 'POST /orders' },
  { id: 'map', x: 256, y: 0, w: 176, h: 80, label: 'Transform', icon: 'transform', detail: 'map → order' },
  { id: 'flt', x: 256, y: 144, w: 176, h: 80, label: 'Filter', icon: 'filter_alt', detail: 'total > 100' },
  { id: 'out', x: 512, y: 64, w: 176, h: 80, label: 'Chat', icon: 'chat', detail: '#sales' },
])
const links = [['src', 'map'], ['src', 'flt'], ['map', 'out'], ['flt', 'out']] as const
// The offset of the nodes being dragged, until they're dropped (then v-model:items has their new place)
const live = ref<InfiniteCanvasMove | null>(null)
function pos(id: string) {
  const n = nodes.value.find((n) => n.id === id)!
  const d = live.value?.ids.includes(id) ? live.value : { dx: 0, dy: 0 }
  return { x: n.x + d.dx, y: n.y + d.dy, w: n.w, h: n.h }
}
const paths = computed(() => links.map(([a, b]) => {
  const s = pos(a)
  const t = pos(b)
  const x1 = s.x + s.w, y1 = s.y + s.h / 2, x2 = t.x, y2 = t.y + t.h / 2
  const c = Math.max(40, (x2 - x1) / 2)
  return `M${x1},${y1} C${x1 + c},${y1} ${x2 - c},${y2} ${x2},${y2}`
}))
</script>

<template>
  <MInfiniteCanvas
    v-model:items="nodes"
    class="h-80 sm:h-[28rem] w-full rounded-xl bg-surface-container-lowest"
    draggable
    snap-to-grid
    :grid-size="16"
    minimap
    :minimap-width="140"
    :minimap-height="96"
    fit-on-mount
    @drag="live = $event"
    @move="live = null"
  >
    <svg class="pointer-events-none absolute overflow-visible" width="1" height="1">
      <path v-for="(d, i) in paths" :key="i" :d="d" fill="none" class="stroke-outline" stroke-width="2" />
    </svg>
    <template #item="{ item, selected }">
      <div class="flex size-full flex-col rounded-lg border bg-surface-container shadow-elevation-1" :class="selected ? 'border-primary' : 'border-outline-variant'">
        <div class="flex items-center gap-2 rounded-t-lg bg-secondary-container px-3 py-1.5 text-label-large text-on-secondary-container">
          <MIcon :name="item.icon" :size="18" /> {{ item.label }}
        </div>
        <div class="px-3 py-2 text-body-small text-on-surface-variant">{{ item.detail }}</div>
      </div>
    </template>
  </MInfiniteCanvas>
</template>
```

### Read-only floor overview

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MInfiniteCanvas, MList, MListItem } from '@m3ui-vue/m3ui-vue'

const rooms = [
  { id: 'atrium', x: 0, y: 0, w: 480, h: 240, label: 'Atrium', seats: 60 },
  { id: 'focus', x: 504, y: 0, w: 160, h: 112, label: 'Focus room', seats: 4 },
  { id: 'board', x: 504, y: 128, w: 160, h: 112, label: 'Boardroom', seats: 12 },
  { id: 'lab', x: 0, y: 264, w: 664, h: 160, label: 'Prototype lab', seats: 24 },
]
const floor = ref<{ zoomTo: (id: string) => void }>()
</script>

<template>
  <div class="grid w-full gap-3 md:grid-cols-[14rem_1fr]">
    <MList>
      <MListItem
        v-for="r in rooms"
        :key="r.id"
        clickable
        icon="meeting_room"
        :title="r.label"
        :subtitle="`${r.seats} seats`"
        @click="floor?.zoomTo(r.id)"
      />
    </MList>
    <MInfiniteCanvas
      ref="floor"
      :items="rooms"
      class="h-80 rounded-xl bg-surface-container"
      background="none"
      wheel="pan"
      :selectable="false"
      fit-on-mount
      label="Office floor"
    >
      <template #item="{ item }">
        <div class="flex size-full flex-col justify-end rounded-lg border-2 border-outline-variant bg-surface p-3">
          <span class="text-title-small text-on-surface">{{ item.label }}</span>
          <span class="text-body-small text-on-surface-variant">{{ item.seats }} seats</span>
        </div>
      </template>
    </MInfiniteCanvas>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/utility/MInfiniteCanvas.vue and https://m3ui.dev/components/utility/minfinitecanvas
