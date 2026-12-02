---
name: sortByLayer
kind: function
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [toDrawSvg, itemSvg, hitItem, MDrawLayers, MDrawCanvas, useDrawing]
keywords: [layer order, z order, stacking, sort items, drawing order, layers, bottom first, render order, kolejność warstw, układ warstw, sortowanie elementów, kolejność rysowania, warstwy, od spodu]
sources:
  - "pkg:src/composables/drawGeometry.ts:44-49"
  - "pkg:src/composables/drawGeometry.ts:360-379"
  - "pkg:src/components/MDrawCanvas.vue:124-133"
  - "pkg:src/components/MDrawCanvas.vue:465-473"
  - "lib@5999b7c:CHANGELOG.md:410"
  - "lib@5999b7c:CHANGELOG.md:412"
  - "docs@b784151:src/pages/components/draw/MDrawCanvas.vue"
  - "nuxt:dist/module.mjs:63-70"
verified: { by: "v07-draw", at: "2026-11-28", method: "source-read" }
---

## Summary

Puts drawing items in painting order: by their layer (bottom layer first), and in the order they came within a layer (source: pkg:src/composables/drawGeometry.ts:374-379).

## Usage

- Signature: `sortByLayer(items, layers?: string[]): DrawItem[]`, where `layers` is the list of layer ids **bottom first**, the order of `DrawContext.layers` / `v-model:layers` (source: pkg:src/composables/drawGeometry.ts:371; pkg:src/components/MDrawCanvas.vue:133).
- Use it before you paint items yourself, to find the topmost item under a pointer (iterate from the end) and for custom exports. `toDrawSvg` calls it with its `layers` option (source: pkg:src/composables/drawGeometry.ts:382; pkg:src/components/MDrawCanvas.vue:465-473).
- Hiding is separate: filter by `layer.visible` yourself, or pass `hiddenLayers` to `toDrawSvg` (source: pkg:src/components/MDrawCanvas.vue:133; pkg:src/composables/drawGeometry.ts:368).

## Returns

Without a `layers` list (or an empty one) the **same array** you passed, not a copy; otherwise a new sorted array (source: pkg:src/composables/drawGeometry.ts:376; pkg:src/composables/drawGeometry.ts:378).

## Lifecycle and SSR

Pure, no Vue, no DOM; safe on the server. Not auto-imported in Nuxt: import from `@m3ui-vue/m3ui-vue/draw` (source: pkg:src/composables/drawGeometry.ts:1-3; nuxt:dist/module.mjs:63-70).

## Behavior

- Rank is the index of `item.layer` in `layers`; an item with no `layer` has rank 0 (the first, bottom layer) (source: pkg:src/composables/drawGeometry.ts:377).
- An item whose layer id is not in the list also gets rank 0 (`Math.max(0, indexOf)` turns -1 into 0) (source: pkg:src/composables/drawGeometry.ts:377).
- The sort is stable by the original index, so items on one layer keep the order they were drawn in (source: pkg:src/composables/drawGeometry.ts:378).
- With no layers declared the drawing has one implicit layer and the order is simply the array order (source: pkg:src/composables/drawGeometry.ts:376; pkg:src/components/MDrawCanvas.vue:103).
- Items are not copied; the output holds the same object references (source: pkg:src/composables/drawGeometry.ts:378).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { sortByLayer, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const base = { type: 'text', at: [0, 0] as [number, number], size: 12, color: '#000000' } as const
const items: DrawItem[] = [
  { ...base, id: 'a', text: 'górna', layer: 'top' },
  { ...base, id: 'b', text: 'dolna', layer: 'bottom' },
]
const ordered = sortByLayer(items, ['bottom', 'top']) // b, a
</script>

<template>
  <p>{{ ordered.map((i) => i.id).join(', ') }}</p>
</template>
```

### Typical: paint items in layer order and hide some layers

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { itemSvg, sortByLayer, type DrawItem, type DrawLayer } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{ items: DrawItem[]; layers: DrawLayer[] }>()

const markup = computed(() => {
  const ids = props.layers.map((l) => l.id)
  const hidden = new Set(props.layers.filter((l) => l.visible === false).map((l) => l.id))
  return sortByLayer(props.items, ids)
    .filter((i) => !hidden.has(i.layer ?? ids[0] ?? ''))
    .map((i) => itemSvg(i))
    .join('')
})
</script>

<template>
  <svg viewBox="0 0 400 300" class="w-full" v-html="markup" />
</template>
```

### Advanced: the topmost item under a point

```vue
<script setup lang="ts">
import { hitItem, sortByLayer, type DrawItem, type DrawLayer } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{ items: DrawItem[]; layers: DrawLayer[] }>()
const emit = defineEmits<{ pick: [id: string | null] }>()

function topAt(x: number, y: number): DrawItem | null {
  const ordered = sortByLayer(props.items, props.layers.map((l) => l.id))
  for (let i = ordered.length - 1; i >= 0; i--) {
    const item = ordered[i]!
    const layer = props.layers.find((l) => l.id === (item.layer ?? props.layers[0]?.id))
    if (layer?.visible === false || layer?.locked) continue
    if (hitItem(item, x, y, 6)) return item
  }
  return null
}
</script>

<template>
  <svg class="h-64 w-full" @pointerdown="(e) => emit('pick', topAt(e.offsetX, e.offsetY)?.id ?? null)">
    <slot />
  </svg>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { sortByLayer, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{ items: DrawItem[] }>()
const ordered = computed(() => sortByLayer(props.items, ['tlo', 'uwagi']))
</script>

<template>
  <span>{{ ordered.length }}</span>
</template>
```

## Pitfalls

- Pass layer ids bottom first. `MDrawLayers` shows layers top first, but `DrawContext.layers` and the model are bottom first (source: pkg:src/composables/drawGeometry.ts:371; pkg:src/components/MDrawCanvas.vue:103).
- Without `layers` it returns the very same array; do not mutate the result if you meant to keep the input untouched (source: pkg:src/composables/drawGeometry.ts:376).
- It does not hide anything: items on hidden layers are still in the result.
- Unknown layer ids fall to the bottom, so a typo in `item.layer` puts the item behind everything (source: pkg:src/composables/drawGeometry.ts:377).

## Demo

- No page of its own; see https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/draw/MDrawCanvas.vue ; site: https://m3ui.dev/components/draw/mdrawcanvas. Layers belong to the 1.3.0 canvas (source: lib@5999b7c:CHANGELOG.md:410).
