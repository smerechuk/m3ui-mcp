---
name: MKanban
category: advanced
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MKanban }
related: [MDragDropList, MCard, MChip, MIcon, MButton]
keywords: [kanban, board, drag and drop, columns, cards, wip limit, workflow, tablica kanban, kolumny, karty, przeciągnij i upuść, limit wip]
sources:
  - "pkg:src/components/MKanban.vue:1-814"
  - "pkg:src/__tests__/MKanban.test.ts:48-150"
  - "pkg:src/composables/useLocale.ts:123"
  - "pkg:src/composables/useLocale.ts:198-208"
  - "pkg:src/composables/useLocale.ts:749"
  - "pkg:src/composables/useLocale.ts:819-829"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:56-60"
  - "lib@5999b7c:CHANGELOG.md:490"
  - "lib@5999b7c:CHANGELOG.md:806-839"
  - "lib@5999b7c:CHANGELOG.md:895"
  - "docs@b784151:src/pages/components/advanced/MKanban.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MKanban` is a pointer-driven, spring-animated Kanban board (`v-model` over `KanbanColumn[]`) supporting mouse drag, touch long-press drag, keyboard card reordering across columns, FLIP layout animations, horizontal auto-scroll near board edges, WIP `limit` indicators, and slots for cards, column headers, and column footers (source: pkg:src/components/MKanban.vue:1-56; pkg:src/__tests__/MKanban.test.ts:48-150). Not an M3 spec component.

## Usage

### When to use

- Managing tasks, orders, or packing/shipping stages across horizontal status columns with drag-and-drop and keyboard reordering (source: pkg:src/components/MKanban.vue:23-56; pkg:src/components/MKanban.vue:713-793).
- Enforcing visual Work-In-Progress (WIP) warnings via `column.limit` and providing custom card actions without triggering card clicks (`data-kanban-action`) (source: pkg:src/components/MKanban.vue:33-35; pkg:src/components/MKanban.vue:222; pkg:src/__tests__/MKanban.test.ts:116-149).

### When not to use

- Reordering items in a single vertical list: use `MDragDropList`.
- Tabular records with sorting, paging, and column filtering: use `MDataTable` or `MTable`.

## Anatomy and variants

- Horizontal scroll container (`overflow-x-auto snap-x snap-proximity`) holding `<section>` columns (`w-72 shrink-0 rounded-lg bg-surface-container`) (source: pkg:src/components/MKanban.vue:713-722).
- Column header: optional color dot (`primary`, `secondary`, `tertiary`, `error`, `success`), truncated `<h3>` title, and pill counter (`count` or `count/limit`), replaced cleanly by `#column-header` (`{ column, count }`) (source: pkg:src/components/MKanban.vue:684-690; pkg:src/components/MKanban.vue:732-749).
- Column body (`role="list"`): dashed insertion placeholder, `role="listitem"` cards (`bg-surface-container-low`, `p-4`, `rounded-md`), or an empty-column dashed box with `inbox` icon and `emptyText ?? locale.noItems` (source: pkg:src/components/MKanban.vue:752-805; lib@5999b7c:CHANGELOG.md:895).
- Optional `#column-footer` (`{ column }`) rendered below the card list when provided (source: pkg:src/components/MKanban.vue:807-809).
- `#card` slot receives `{ card, column, dragging }` where `dragging` is true while the card is lifted by pointer, settling, or grabbed by keyboard (source: pkg:src/components/MKanban.vue:692; pkg:src/components/MKanban.vue:788-790).

## Behavior

- **Pointer & touch drag**: built on Pointer Events rather than HTML5 drag-and-drop. Mouse drags start after 4px of movement; touch starts after a 350ms long press (cancelling if moved >8px earlier so swiping still scrolls) (source: pkg:src/components/MKanban.vue:226-249; pkg:src/components/MKanban.vue:296-309).
- **Lifted flight & FLIP**: the active card switches to `position: fixed; z-index: 60`, tilts `2.5deg` and scales by `1.03` with `shadow-elevation-4`, while sibling cards and dropped cards animate with an animation-frame 2D spring (`damping 0.9`, `stiffness 700`) (source: pkg:src/components/MKanban.vue:74-77; pkg:src/components/MKanban.vue:269-282; pkg:src/components/MKanban.vue:508-557).
- **Auto-scroll**: dragging within `56px` of the left or right edge of the board container scrolls horizontally up to `900 px/s` (source: pkg:src/components/MKanban.vue:397-410).
- **Events**: dropping in a new column or index emits `update:modelValue` (new cloned `KanbanColumn[]`) and `cardMove` (`{ cardId, fromColumn, toColumn, toIndex }`); dropping back in the exact origin emits neither (source: pkg:src/components/MKanban.vue:460-496; pkg:src/__tests__/MKanban.test.ts:77-86).
- **Card click & interactive exclusions**: clicking a card or pressing `Enter` while not grabbed emits `cardClick` (`{ card, columnId }`). Clicks and pointerdowns on `input`, `textarea`, `select`, `button`, `a`, `label`, `[contenteditable]`, or `[data-kanban-action]` inside `#card` never start a drag or emit `cardClick` (source: pkg:src/components/MKanban.vue:222-228; pkg:src/components/MKanban.vue:606-611; pkg:src/components/MKanban.vue:675-680; pkg:src/__tests__/MKanban.test.ts:128-149).
- **WIP limit styling**: counter pill uses `bg-surface-container-highest` normally, `bg-tertiary-container` when `cards.length === limit`, and `bg-error-container` when `cards.length > limit`; limits are visual only and do not block drops (source: pkg:src/components/MKanban.vue:693-694; pkg:src/components/MKanban.vue:738-744; pkg:src/__tests__/MKanban.test.ts:116-125).

## Styling

- Columns use `bg-surface-container` (`w-72`), cards use M3 elevated card surface `bg-surface-container-low` with `shadow-elevation-1` at rest, `shadow-elevation-2` on hover, and `shadow-elevation-4` while lifted, plus an `on-surface` state-layer overlay (source: pkg:src/components/MKanban.vue:722; pkg:src/components/MKanban.vue:771-786).
- Target drop column shows a `bg-primary` tint at `6%` opacity and a `border-primary/50 bg-primary/8` dashed placeholder (source: pkg:src/components/MKanban.vue:725-729; pkg:src/components/MKanban.vue:758-762).
- **Layout contract**: the single root is the board `<div class="flex snap-x snap-proximity items-start gap-3 overflow-x-auto pb-3">`, with no `inheritAttrs: false`, so `class`/`style` land on the scrolling board. Columns are fixed `w-72 shrink-0`; `items-start` makes every column only as tall as its cards (no stretched equal-height columns) and the board has no height or vertical scroll of its own, so a tall board grows the page. For a bounded board give the root a height and wrap card content yourself; the card list is `min-h-24` (source: pkg:src/components/MKanban.vue:714-722; pkg:src/components/MKanban.vue:754).
- Cards are `select-none cursor-grab touch-manipulation`, so text inside a card cannot be selected with the mouse; the board registers a non-passive `touchmove` listener in `onMounted` to block scrolling while a touch drag is active (source: pkg:src/components/MKanban.vue:771-773; pkg:src/components/MKanban.vue:696-699).

## Accessibility

- Each column body has `role="list"` and an aria-label set to `column.title`; each card has `role="listitem"`, `tabindex="0"`, and aria-grabbed reflecting `grabbedId === card.id` (source: pkg:src/components/MKanban.vue:755-770).
- Keyboard reordering: press `Space` to grab a card, `ArrowUp` / `ArrowDown` to move within the column, `ArrowLeft` / `ArrowRight` to move between adjacent columns, `Space` or `Enter` to drop, and `Escape` (with `stopPropagation()`) to cancel and restore the original board state (source: pkg:src/components/MKanban.vue:584-663; pkg:src/__tests__/MKanban.test.ts:88-99; lib@5999b7c:CHANGELOG.md:490).
- Screen-reader announcements render in an `aria-live="assertive" aria-atomic="true"` region using locale keys `reorderGrabbed`, `reorderDropped`, `reorderCancelled`, and `kanbanMoved` (source: pkg:src/components/MKanban.vue:572-663; pkg:src/components/MKanban.vue:812; pkg:src/composables/useLocale.ts:198-208).

## SSR / Nuxt

- Renders without a DOM on the server (`ssr.test.ts`); `window` listeners, `document.body.style.userSelect`, and animation-frame loops are only invoked during pointer/keyboard interactions or mount/unmount lifecycle hooks (source: pkg:src/__tests__/ssr.test.ts:65-77; pkg:src/components/MKanban.vue:160-164; pkg:src/components/MKanban.vue:246-286; pkg:src/components/MKanban.vue:696-709).
- Auto-imported in Nuxt as `<MKanban>` (source: nuxt:dist/module.mjs:56-60).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MKanban } from '@m3ui-vue/m3ui-vue'

type KanbanColumn = InstanceType<typeof MKanban>['$props']['modelValue'][number]

const columns = ref<KanbanColumn[]>([
  { id: 'todo', title: 'To do', cards: [{ id: 't1', title: 'Pick wave #104' }] },
  { id: 'done', title: 'Done', cards: [] },
])
</script>

<template>
  <MKanban v-model="columns" />
</template>
```

### Typical: custom #card slot, WIP limits, and interactive actions

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MKanban, MChip, MIconButton } from '@m3ui-vue/m3ui-vue'

type KanbanColumn = InstanceType<typeof MKanban>['$props']['modelValue'][number]

const columns = ref<KanbanColumn[]>([
  {
    id: 'queue',
    title: 'Queue',
    color: 'secondary',
    cards: [{ id: 'ORD-12', customer: 'Kowalski', items: 4, priority: 'Express' }],
  },
  {
    id: 'packing',
    title: 'Packing',
    color: 'primary',
    limit: 2,
    cards: [
      { id: 'ORD-09', customer: 'Nowak', items: 2, priority: 'Standard' },
      { id: 'ORD-10', customer: 'Zieliński', items: 7, priority: 'Express' },
    ],
  },
  { id: 'ready', title: 'Ready', color: 'success', cards: [] },
])

function archiveCard(id: string | number) {
  for (const col of columns.value) {
    col.cards = col.cards.filter((c) => c.id !== id)
  }
}
</script>

<template>
  <MKanban
    v-model="columns"
    empty-text="No orders in stage"
    @card-click="({ card }) => console.log('Open', card.id)"
  >
    <template #card="{ card }">
      <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between gap-2">
          <span class="text-title-small font-medium">{{ card.id }}</span>
          <MIconButton icon="archive" label="Archive" size="xs" @click="archiveCard(card.id)" />
        </div>
        <p class="text-body-small text-on-surface-variant">{{ card.customer }} · {{ card.items }} pcs</p>
        <div class="flex items-center gap-2">
          <MChip data-kanban-action>{{ card.priority }}</MChip>
        </div>
      </div>
    </template>
  </MKanban>
</template>
```

### Advanced: Packing station board with header/footer slots in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const columns = ref([
  { id: 'new', title: 'Nowe zlecenia', color: 'secondary' as const, cards: [{ id: 'Z-201', zone: 'Strefa A' }] },
  { id: 'pick', title: 'W kompletacji', color: 'primary' as const, limit: 3, cards: [{ id: 'Z-198', zone: 'Strefa B' }] },
  { id: 'ship', title: 'Spakowane', color: 'success' as const, cards: [] as { id: string; zone: string }[] },
])

const lastMove = ref('')

function addCard(columnId: string | number) {
  const col = columns.value.find((c) => c.id === columnId)
  if (!col) return
  col.cards.push({ id: `Z-${Math.floor(200 + Math.random() * 99)}`, zone: 'Strefa A' })
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <MKanban
      v-model="columns"
      empty-text="Brak zleceń"
      @card-move="(e) => (lastMove = `${e.cardId}: ${e.fromColumn} → ${e.toColumn}`)"
    >
      <template #column-header="{ column, count }">
        <div class="flex w-full items-center justify-between">
          <span class="text-title-medium">{{ column.title }}</span>
          <span class="text-label-medium text-on-surface-variant">{{ count }} szt.</span>
        </div>
      </template>

      <template #card="{ card, dragging }">
        <div class="flex flex-col gap-1" :class="dragging ? 'opacity-90' : ''">
          <span class="text-title-small">{{ card.id }}</span>
          <span class="text-body-small text-on-surface-variant">{{ card.zone }}</span>
        </div>
      </template>

      <template #column-footer="{ column }">
        <MButton variant="text" icon="add" class="w-full" @click="addCard(column.id)">
          Dodaj zlecenie
        </MButton>
      </template>
    </MKanban>

    <p v-if="lastMove" class="text-body-small text-on-surface-variant">Ostatni ruch: {{ lastMove }}</p>
  </div>
</template>
```

## Pitfalls

- Default `#card` fallback renders only `card.id`; always provide a `#card` slot when cards carry titles, assignees, or metadata (source: pkg:src/components/MKanban.vue:788-790).
- Card `id` values are used as map keys across all columns, so every `KanbanCard.id` on the board must be globally unique across columns (source: pkg:src/components/MKanban.vue:84-97; pkg:src/components/MKanban.vue:766).
- `column.limit` changes badge color only and does not prevent dragging or moving extra cards into a full column (source: pkg:src/components/MKanban.vue:640-641; pkg:src/components/MKanban.vue:739-746; pkg:src/__tests__/MKanban.test.ts:116-125).
- Non-button custom clickable elements inside `#card` (badges, spans, action divs) will trigger `cardClick` or start a drag unless marked with `data-kanban-action` (source: pkg:src/components/MKanban.vue:219-222; pkg:src/components/MKanban.vue:675-679).
- **The board never mutates `modelValue`**: a drop or keyboard move emits `update:modelValue` with a cloned `KanbanColumn[]`; if the parent does not write it back (plain `:model-value` without `v-model`), cards visually snap back (source: pkg:src/components/MKanban.vue:36-39; pkg:src/components/MKanban.vue:485-495).
- **Keyboard grab is dropped on blur**: tabbing away from a grabbed card drops it (via `onCardBlur`), and `Escape` restores the original board and emits `update:modelValue` + `cardMove` back to the origin (source: pkg:src/components/MKanban.vue:654-675; pkg:src/components/MKanban.vue:665-673).
- **No `<ClientOnly>` needed**: no `window`/`document` access in setup; `onMounted` only attaches the `touchmove` listener and drag listeners are added lazily on `pointerdown` (source: pkg:src/components/MKanban.vue:696-699; pkg:src/components/MKanban.vue:246-248).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/advanced/MKanban.vue and https://m3ui.dev/components/advanced/mkanban
- Used by example app: `desktop` (https://m3ui.dev/examples).
