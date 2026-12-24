---
name: MSelectionBox
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSelectionBox }
related: [MButton, MIcon]
keywords: [selection, box, utility, marquee, rubber, band, content, drag, out, rectangle, empty, space]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MSelectionBox.vue"
  - "docs@e5c48b9:src/pages/components/utility/MSelectionBox.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Marquee ("rubber band") selection over any content: drag out a rectangle on empty space and every item it touches (`mode="intersect"`) or fully contains (`mode="contain"`) is selected, live while dragging. Items are the elements inside carrying `data-selection-key="<key>"` (or matching `itemSelector`). Not an M3 component (a plus): the rectangle uses M3 tokens (primary outline, primary at 8%, extra-small corners). Pointer: mouse/pen press on empty space and move past `threshold` px; a plain click there clears the selection. Shift adds to the selection, Ctrl/Cmd toggles, no modifier replaces it. Escape while dragging cancels and restores the selection the drag started from. Dragging near the edge of the scroll container (the box itself, if it scrolls, or its nearest scrolling ancestor) auto-scrolls. Touch: a swipe scrolls as usual; hold a finger still on empty space (~450ms, with a haptic tick) to start the rectangle. Clicking an item selects it (`clickToSelect`): Ctrl/Cmd toggles it, Shift selects the range from the last clicked item. Keyboard: the box is focusable; Ctrl/Cmd+A selects every item, Escape clears the selection. Changes are announced through a polite live region ("3 selected"). It's a `role="group"`, not a listbox: items keep their own roles and keyboard behavior, so it doesn't claim per-item arrow-key navigation it doesn't have.

## Examples

### File Grid

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSelectionBox, MIcon } from '@m3ui-vue/m3ui-vue'

const files = [
  { id: 'f1', name: 'Budget.xlsx', icon: 'table_chart' },
  { id: 'f2', name: 'Roadmap.pdf', icon: 'picture_as_pdf' },
  // …
]
const selected = ref<string[]>([])
</script>

<template>
  <MSelectionBox v-model="selected" label="Files" class="rounded-xl bg-surface-container-low p-4">
    <template #default="{ isSelected }">
      <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div
          v-for="f in files"
          :key="f.id"
          :data-selection-key="f.id"
          class="flex cursor-default flex-col items-center gap-2 rounded-md p-3 transition-colors"
          :class="isSelected(f.id) ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container-highest text-on-surface'"
        >
          <MIcon :name="f.icon" :size="36" />
          <span class="text-label-large">{{ f.name }}</span>
        </div>
      </div>
    </template>
  </MSelectionBox>
  <p class="mt-3 text-body-medium text-on-surface-variant">{{ selected.length }} selected</p>
</template>
```

### Contain Mode

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSelectionBox } from '@m3ui-vue/m3ui-vue'

const dots = Array.from({ length: 48 }, (_, i) => `d${i}`)
const selected = ref<string[]>([])
</script>

<template>
  <MSelectionBox v-model="selected" mode="contain" class="rounded-xl bg-surface-container-low p-6">
    <template #default="{ isSelected }">
      <div class="grid grid-cols-8 gap-3">
        <div
          v-for="d in dots"
          :key="d"
          :data-selection-key="d"
          class="size-6 rounded-full transition-colors"
          :class="isSelected(d) ? 'bg-primary' : 'bg-outline-variant'"
        />
      </div>
    </template>
  </MSelectionBox>
</template>
```

### Inside a Scrolling Area

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSelectionBox, MButton, MIcon } from '@m3ui-vue/m3ui-vue'

const rows = Array.from({ length: 40 }, (_, i) => ({ id: `r${i + 1}`, title: `Message ${i + 1}` }))
const selected = ref<string[]>([])
</script>

<template>
  <div class="flex items-center gap-2">
    <MButton variant="text" :disabled="!selected.length" @click="selected = []">Clear</MButton>
    <span class="text-body-medium text-on-surface-variant">{{ selected.length }} selected</span>
  </div>
  <MSelectionBox
    v-model="selected"
    label="Messages"
    class="h-72 overflow-y-auto rounded-xl border border-outline-variant py-2 pe-12 ps-2"
  >
    <template #default="{ isSelected }">
      <div
        v-for="r in rows"
        :key="r.id"
        :data-selection-key="r.id"
        class="mb-1 flex items-center gap-3 rounded-md px-3 py-2 transition-colors"
        :class="isSelected(r.id) ? 'bg-secondary-container text-on-secondary-container' : 'hover:bg-on-surface/8'"
      >
        <MIcon :name="isSelected(r.id) ? 'check_circle' : 'mail'" :size="20" />
        <span class="text-body-large">{{ r.title }}</span>
      </div>
    </template>
  </MSelectionBox>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/utility/MSelectionBox.vue and https://m3ui.dev/components/utility/mselectionbox
