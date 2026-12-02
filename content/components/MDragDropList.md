---
name: MDragDropList
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDragDropList }
related: [MList, MListItem, MIcon, MTransferList, MKanban]
keywords: [drag and drop, reorder, sortable list, list, handle, touch drag, keyboard reorder, lista przeciągana, zmiana kolejności, sortowanie, uchwyt]
sources:
  - "pkg:src/components/MDragDropList.vue:1-560"
  - "pkg:src/__tests__/MDragDropList.test.ts:30-194"
  - "pkg:src/composables/useLocale.ts:197-201"
  - "pkg:src/composables/useLocale.ts:818-822"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:490"
  - "lib@5999b7c:CHANGELOG.md:798-801"
  - "lib@5999b7c:CHANGELOG.md:817"
  - "lib@5999b7c:CHANGELOG.md:832-834"
  - "docs@b784151:src/pages/components/utility/MDragDropList.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MDragDropList` renders a vertical reorderable list driven by `v-model` (`DragDropItem[]`) and a `#default` row slot (source: pkg:src/components/MDragDropList.vue:3-13). Built on Pointer Events rather than HTML5 drag-and-drop, it supports mouse, touch (long-press on whole rows or immediate drag from `handle`), and keyboard reordering while springing sibling rows smoothly out of the way (source: pkg:src/components/MDragDropList.vue:64-79; pkg:src/components/MDragDropList.vue:176-202).

## Usage

### When to use

- Ordered queues, playlists, pick-stop priorities, or configurable columns where users reorder items by dragging or keyboard (source: pkg:src/components/MDragDropList.vue:3-5).
- Rows containing interactive inputs, switches, or buttons: enable `handle` so dragging only starts from the grip and never interferes with scrolling on touch devices (source: pkg:src/components/MDragDropList.vue:28-31; pkg:src/components/MDragDropList.vue:178-198).
- Card-based reorderable lists where each item provides its own card surface and spacing via `bare` (source: pkg:src/components/MDragDropList.vue:35-40).

### When not to use

- Moving items between two separate lists (available vs selected): use `MTransferList`.
- Multi-column board columns and swimlanes: use `MKanban`.
- Read-only or selectable lists without reordering: use `MList` and `MListItem`.

## Anatomy and variants

- Root element: `role="list"` flex column containing `role="listitem"` rows keyed by `item.id` and an `aria-live="assertive"` announcement region (source: pkg:src/components/MDragDropList.vue:472-483; pkg:src/components/MDragDropList.vue:550).
- Standard row (`bare` = `false`, default): M3 one-line list item (`min-h-14`, `px-4 py-2`, `gap-4`, `text-body-large`) with a state-layer overlay (`8%` hover, `16%` when lifted) and `shadow-elevation-4` + `rounded-lg` + `bg-surface` while lifted (source: pkg:src/components/MDragDropList.vue:73-77; pkg:src/components/MDragDropList.vue:489-520).
- `handle` (default `false`): prepends a `40x40` `drag_indicator` icon button (`data-drag-handle`) in standard mode, or passes a handle-props object in the `#default` slot scope for binding via `v-bind` onto a custom grip element when `bare` is `true` (source: pkg:src/components/MDragDropList.vue:436-453; pkg:src/components/MDragDropList.vue:522-544).
- `bare` (default `false`): strips row padding, min-height, state layer, and built-in handle button so `#default` draws the entire item (such as an `MCard`); uses a scoped `drop-shadow` filter (`.m3-dd-bare-lifted`) on lift so the shadow conforms to custom shapes (source: pkg:src/components/MDragDropList.vue:486-491; pkg:src/components/MDragDropList.vue:554-560).
- `disabled` (default `false`): dims the root (`opacity-[0.38]`) and blocks pointer and keyboard reordering (source: pkg:src/components/MDragDropList.vue:177; pkg:src/components/MDragDropList.vue:374; pkg:src/components/MDragDropList.vue:475).

## Behavior

- Pointer activation: mouse drag starts after moving `>= 4` px; touch drag on a whole row (`handle` = `false`) requires a `350` ms long press (cancelled if moved `> 8` px so vertical page scrolling continues), whereas a `handle` has `touch-action: none` and drags immediately (source: pkg:src/components/MDragDropList.vue:196-235; pkg:src/__tests__/MDragDropList.test.ts:54-73).
- Interactive child exemption: `pointerdown` originating inside `input, textarea, select, button, a, label, [contenteditable]` never starts a drag unless the press originates from a drag handle (source: pkg:src/components/MDragDropList.vue:173-180; pkg:src/__tests__/MDragDropList.test.ts:75-87).
- Spring physics & FLIP: sibling displacement and drop settling run a `requestAnimationFrame()` spring (`dampingRatio: 0.9`, `stiffness: 700`) directly writing `style.transform`; before-update and updated lifecycle hooks also FLIP-animate external or keyboard array updates (source: pkg:src/components/MDragDropList.vue:68-79; pkg:src/components/MDragDropList.vue:139-167; pkg:src/components/MDragDropList.vue:327-353).
- Events: dropping at a new index emits both `update:modelValue` (new reordered array) and `reorder` (`{ from, to, items }`) (source: pkg:src/components/MDragDropList.vue:306-312).
- Keyboard reordering: pressing `Space` or `Enter` on a focused row (or handle) grabs it; `ArrowUp`/`ArrowDown` moves it one slot (emitting `update:modelValue` and `reorder` immediately per step while preserving focus); `Space`/`Enter` drops it; `Escape` stops propagation (so parent dialogs stay open) and restores the original pre-grab order (source: pkg:src/components/MDragDropList.vue:372-419; pkg:src/__tests__/MDragDropList.test.ts:105-131; lib@5999b7c:CHANGELOG.md:490).

## Styling

- Put spacing classes such as `gap-2` on `<MDragDropList>` when using `bare`: the drag calculation measures element vertical offsets and heights between rows so gaps are included automatically in displacement math (source: pkg:src/components/MDragDropList.vue:211-213; lib@5999b7c:CHANGELOG.md:799).
- Use the `#default` slot's `dragging` boolean to apply custom visual emphasis on lifted `bare` cards (source: pkg:src/components/MDragDropList.vue:539-544; pkg:src/__tests__/MDragDropList.test.ts:168-186).

## Accessibility

- Uses `role="list"` and `role="listitem"`, `aria-grabbed` on non-handle rows, and `aria-pressed` / `aria-disabled` on handles (source: pkg:src/components/MDragDropList.vue:438-445; pkg:src/components/MDragDropList.vue:476-504).
- Announces grab, move, drop, and cancel actions in an `aria-live="assertive"` region using five `M3Locale` keys: `reorderHandle`, `reorderGrabbed`, `reorderMoved`, `reorderDropped`, and `reorderCancelled` (with `{pos}` and `{total}` placeholders) (source: pkg:src/components/MDragDropList.vue:360-364; pkg:src/composables/useLocale.ts:197-201; pkg:src/composables/useLocale.ts:818-822).

## SSR / Nuxt

- Safe under SSR: DOM measurements, `window` pointer listeners, and `requestAnimationFrame()` only run on mount or user interaction (source: pkg:src/components/MDragDropList.vue:455-468).
- Auto-imported in Nuxt as `<MDragDropList>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDragDropList } from '@m3ui-vue/m3ui-vue'

const items = ref([
  { id: '1', label: 'First item' },
  { id: '2', label: 'Second item' },
  { id: '3', label: 'Third item' },
])
</script>

<template>
  <MDragDropList v-model="items">
    <template #default="{ item }">
      <span>{{ item.label }}</span>
    </template>
  </MDragDropList>
</template>
```

### Typical: handle mode and reorder callback

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDragDropList, MSwitch } from '@m3ui-vue/m3ui-vue'

type DragItem = InstanceType<typeof MDragDropList>['$props']['modelValue'][number]

interface Rule extends DragItem {
  name: string
  active: boolean
}

const rules = ref<Rule[]>([
  { id: 'fifo', name: 'FIFO picking', active: true },
  { id: 'zone', name: 'Zone batching', active: false },
  { id: 'heavy', name: 'Heavy items first', active: true },
])

function onReorder(payload: { from: number; to: number; items: DragItem[] }) {
  console.log('Moved from', payload.from, 'to', payload.to)
}
</script>

<template>
  <MDragDropList v-model="rules" handle @reorder="onReorder">
    <template #default="{ item }">
      <div class="flex items-center justify-between gap-4">
        <span>{{ item.name }}</span>
        <MSwitch v-model="item.active" />
      </div>
    </template>
  </MDragDropList>
</template>
```

### Advanced: bare cards with custom grip and queue order

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDragDropList, MCard, MIcon } from '@m3ui-vue/m3ui-vue'

type DragItem = InstanceType<typeof MDragDropList>['$props']['modelValue'][number]

interface BasketTask extends DragItem {
  code: string
  zone: string
}

const queue = ref<BasketTask[]>([
  { id: 'b1', code: 'Koszyk #104', zone: 'Strefa A' },
  { id: 'b2', code: 'Koszyk #108', zone: 'Strefa B' },
  { id: 'b3', code: 'Koszyk #112', zone: 'Strefa C' },
])
</script>

<template>
  <MDragDropList v-model="queue" bare handle class="gap-2">
    <template #default="{ item, index, dragging, handleProps }">
      <MCard
        :variant="dragging ? 'elevated' : 'outlined'"
        class="flex items-center gap-3 px-4 py-3"
      >
        <button
          type="button"
          v-bind="handleProps"
          class="flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant hover:bg-on-surface/8"
        >
          <MIcon name="drag_indicator" />
        </button>
        <div class="min-w-0 flex-1">
          <p class="text-title-small">{{ index + 1 }}. {{ item.code }}</p>
          <p class="text-body-small text-on-surface-variant">{{ item.zone }}</p>
        </div>
      </MCard>
    </template>
  </MDragDropList>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const steps = ref([
  { id: 'receive', title: 'Przyjęcie' },
  { id: 'pick', title: 'Kompletacja' },
  { id: 'pack', title: 'Pakowanie' },
])
</script>

<template>
  <MDragDropList v-model="steps" handle>
    <template #default="{ item, index }">
      <span>{{ index + 1 }}. {{ item.title }}</span>
    </template>
  </MDragDropList>
</template>
```

## Pitfalls

- Every item in `modelValue` must have a unique `id` (`string | number`): Vue keys rows and the internal spring map by `item.id`, so duplicate IDs break animations and measurements (source: pkg:src/components/MDragDropList.vue:85-94; pkg:src/components/MDragDropList.vue:481).
- When using `bare` together with `handle`, `MDragDropList` does **not** render its built-in handle button; you must bind the slot's handle attributes object onto your own focusable grip element with `v-bind`, otherwise neither pointer nor keyboard reordering can start (source: pkg:src/components/MDragDropList.vue:436-453; pkg:src/components/MDragDropList.vue:522-544; pkg:src/__tests__/MDragDropList.test.ts:168-192).
- Touch drags without `handle` require a `350` ms long press; do not place scrollable horizontal widgets inside non-handle rows without accounting for `touch-pan-y` (source: pkg:src/components/MDragDropList.vue:198; pkg:src/components/MDragDropList.vue:494).
- Dragging is vertical only and clamped to the list's own box (`tops`/`heights` measured once at activation); there is no auto-scroll, so in a long list inside a scrolling container the user cannot drag a row past the visible edge. Reorder long lists with the keyboard path or keep the list short per scroll area (source: pkg:src/components/MDragDropList.vue:204-221; pkg:src/components/MDragDropList.vue:240-254).
- Row heights and offsets are read when the drag starts: changing `modelValue` (or row heights) while a drag is active breaks the displacement math, so apply external updates after the drop (inferred from source: pkg:src/components/MDragDropList.vue:209-214; pkg:src/components/MDragDropList.vue:328-334).
- Keyboard handling ignores events when `e.target !== e.currentTarget`, so focus must be on the row (when `handle` is `false`) or on the handle element (when `handle` is `true`) (source: pkg:src/components/MDragDropList.vue:374).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/utility/MDragDropList.vue; site: https://m3ui.dev/components/utility/mdragdroplist.
- Used by example apps: `music`, `photo` (https://m3ui.dev/examples).
