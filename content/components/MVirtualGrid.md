---
name: MVirtualGrid
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MVirtualGrid }
related: [MButton, MCard, MIcon, MLoadingIndicator, MSearchField]
keywords: [virtual, grid, data, display, very, large, collections, photo, galleries, icon, pickers, product]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MVirtualGrid.vue"
  - "docs@e5c48b9:src/pages/components/data-display/MVirtualGrid.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A grid for very large collections (photo galleries, icon pickers, product grids, file managers) that only renders the rows of cells on screen, plus a few around them. Not an M3 component (a plus): it's built from M3 pieces (focus ring, color roles, shape scale) on the same row engine as `MVirtualList`. Columns are a fixed `columns` count or, with `minItemWidth`, as many as fit the grid's own width. Rows are a fixed `itemHeight`, follow the column width through `aspectRatio`, or (with neither) are measured: each row is as tall as its tallest cell, `estimatedItemHeight` standing in until it's rendered. It scrolls itself, so give it a height. `end-reached` fires near the end for infinite loading (show `loading` meanwhile). It's an ARIA grid with one tab stop: arrows move by cell (left/right run on into the next/previous row) and by row, PageUp/PageDown by a screenful, Home/End to the row's ends, Ctrl+Home/End to the first/last item; the focused cell is scrolled into view (and rendered) first. With `selectable`, `v-model` holds the selected keys: click or Space toggles a cell, Shift+click or Shift+moving extends from the last one toggled. Clicks on controls inside a cell (buttons, links, inputs, `[data-grid-action]`) don't select.

## Examples

### Icon picker with search

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MVirtualGrid, MCard, MIcon, MSearchField } from '@m3ui-vue/m3ui-vue'

const ICONS = ['home', 'search', 'settings', 'favorite', 'star', 'delete', /* … */]
const query = ref('')
const icons = computed(() => {
  const q = query.value.trim().toLowerCase().replace(/\s+/g, '_')
  return ICONS.filter((name) => name.includes(q)).map((name) => ({ id: name }))
})
</script>

<template>
  <MCard variant="outlined" class="w-full max-w-xl overflow-hidden p-3">
    <MSearchField v-model="query" placeholder="Search icons" class="mb-3" />
    <MVirtualGrid :items="icons" :min-item-width="96" :item-height="88" :gap="4" label="Icons" class="h-72">
      <template #default="{ item }">
        <div class="flex size-full flex-col items-center justify-center gap-2 rounded-md hover:bg-on-surface/8">
          <MIcon :name="item.id" :size="28" />
          <span class="max-w-full truncate px-1 text-label-small text-on-surface-variant">{{ item.id }}</span>
        </div>
      </template>
      <template #empty>No icon matches “{{ query }}”</template>
    </MVirtualGrid>
  </MCard>
</template>
```

### Product cards with infinite loading

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MVirtualGrid, MCard, MLoadingIndicator } from '@m3ui-vue/m3ui-vue'

const ADJ = ['Classic', 'Organic', 'Handmade', 'Vintage', 'Compact', 'Deluxe', 'Everyday', 'Pocket']
const NOUN = ['tote bag', 'coffee mug', 'desk lamp', 'notebook', 'backpack', 'water bottle', 'scarf', 'plant pot']
const makeProducts = (from: number, n: number) =>
  Array.from({ length: n }, (_, k) => {
    const i = from + k
    return {
      id: i,
      name: ADJ[i % ADJ.length] + ' ' + NOUN[(i * 3) % NOUN.length],
      price: 9 + ((i * 7) % 90),
      hue: (i * 53) % 360,
      blurb: i % 3 === 0 ? 'Long description that takes a few more lines, so this row is measured taller than the rest.' : '',
    }
  })
const products = ref(makeProducts(0, 24))
const loading = ref(false)
function loadMore() {
  if (loading.value || products.value.length >= 240) return
  loading.value = true
  setTimeout(() => {
    products.value = [...products.value, ...makeProducts(products.value.length, 24)]
    loading.value = false
  }, 900)
}
</script>

<template>
  <MVirtualGrid
    :items="products"
    :min-item-width="200"
    :gap="12"
    :estimated-item-height="260"
    :loading="loading"
    label="Products"
    class="h-[28rem] w-full"
    @end-reached="loadMore"
  >
    <template #default="{ item }">
      <MCard variant="filled" class="h-full overflow-hidden">
        <div class="aspect-[4/3]" :style="{ background: 'hsl(' + item.hue + ' 45% 70%)' }" />
        <div class="p-3">
          <div class="text-title-small">{{ item.name }}</div>
          <div class="text-label-large text-primary">${{ item.price }}</div>
          <p v-if="item.blurb" class="mt-1 text-body-small text-on-surface-variant">{{ item.blurb }}</p>
        </div>
      </MCard>
    </template>
    <template #loading>
      <div class="flex justify-center py-4"><MLoadingIndicator /></div>
    </template>
  </MVirtualGrid>
</template>
```

### Keyboard and selection

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MVirtualGrid, MButton } from '@m3ui-vue/m3ui-vue'

const files = Array.from({ length: 500 }, (_, i) => ({ id: 'f' + i, name: 'IMG_' + String(1000 + i) + '.jpg', hue: (i * 29) % 360 }))
const picked = ref<(string | number)[]>([])
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <div class="flex items-center gap-2">
      <span class="text-body-medium text-on-surface-variant">{{ picked.length }} selected</span>
      <MButton v-if="picked.length" variant="text" size="sm" @click="picked = []">Clear</MButton>
    </div>
    <MVirtualGrid
      v-model="picked"
      :items="files"
      :columns="5"
      :aspect-ratio="4 / 3"
      selectable
      label="Files"
      class="h-80"
    >
      <template #default="{ item, selected }">
        <div
          class="flex size-full flex-col overflow-hidden rounded-md border transition-colors"
          :class="selected ? 'border-primary bg-primary-container text-on-primary-container' : 'border-outline-variant'"
        >
          <div class="min-h-0 flex-1" :style="{ background: 'hsl(' + item.hue + ' 40% 75%)' }" />
          <div class="truncate px-2 py-1 text-label-small">{{ item.name }}</div>
        </div>
      </template>
    </MVirtualGrid>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/data-display/MVirtualGrid.vue and https://m3ui.dev/components/data-display/mvirtualgrid
