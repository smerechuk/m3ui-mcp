---
id: kanban-board
title: "Kanban board: columns of cards moved by drag and drop"
devices: [tablet, desktop, phone]
components: [MKanban, MButton, MDialog, MTextField, MSelect]
composables: []
guidelines: [accessibility, motion]
keywords: [kanban, board, task board, columns, cards, drag and drop, move card, swimlanes, wip limit, trello, workflow stages]
sources:
  - "pkg:src/components/MKanban.vue:1-17"
  - "pkg:src/components/MKanban.vue:23-35"
  - "pkg:src/components/MKanban.vue:46-56"
  - "pkg:src/components/MKanban.vue:245"
  - "pkg:src/components/MKanban.vue:583-640"
  - "pkg:src/components/MKanban.vue:722"
  - "pkg:src/components/MKanban.vue:812"
  - "pkg:src/index.ts:360"
verified:
  by: "R3"
  at: "2026-12-04"
  method: source-read
---

## When

Use a board when work moves through a few fixed stages (to do, in progress, done; or received, picking, packed) and people move items between them by hand. Each column is a stage and each card an item.

Do not use it for a long list that is only sorted or filtered (use a list or `MDataTable`), or for stages that change by themselves: a board invites dragging, so every move must be allowed.

## Components

- `MKanban`: `v-model` with the columns (`KanbanColumn[]`: `id`, `title`, `cards`, optional `color` and `limit`); each card needs an `id` and may carry any other fields (`KanbanCard`). Both types are exported: `import type { KanbanColumn, KanbanCard } from '@m3ui-vue/m3ui-vue'` (source: pkg:src/components/MKanban.vue:23-35; pkg:src/index.ts:360).
- Slots: `#card` (`{ card, column, dragging }`), `#column-header` (`{ column, count }`), `#column-footer` (`{ column }`), e.g. an "Add card" button. Events: `cardMove` (`{ cardId, fromColumn, toColumn, toIndex }`) after a move, `cardClick` (`{ card, columnId }`) on a click or Enter (source: pkg:src/components/MKanban.vue:46-56).
- `limit` on a column shows `count/limit` in its header and turns it error-colored when exceeded; it does not block the move (source: pkg:src/components/MKanban.vue:28-35).
- `MDialog` with `MTextField` and `MSelect` to add a card.

## M3 guideline

Cards on the board follow the elevated card: 12 dp corners, level 1 at rest, level 2 on hover and level 4 while dragged; the other cards make room with a spring and a dashed slot shows where the card will land (source: pkg:src/components/MKanban.vue:1-17). Every drag must have a keyboard and a non-drag alternative: the board itself supports the keyboard, and a "Move to" action on the card (menu or dialog) helps people who cannot drag.

## Code

### Board with an "Add card" dialog and a WIP limit

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MDialog, MKanban, MSelect, MTextField } from '@m3ui-vue/m3ui-vue'
import type { KanbanColumn } from '@m3ui-vue/m3ui-vue'

interface Task { id: string, title: string, note: string }

const columns = ref<KanbanColumn[]>([
  { id: 'todo', title: 'Do zrobienia', color: 'secondary', cards: [
    { id: 't1', title: 'Etykiety do zamówień z poniedziałku', note: '' },
    { id: 't2', title: 'Inwentaryzacja regału B', note: 'Strefa chłodna' },
  ] },
  { id: 'doing', title: 'W toku', color: 'primary', limit: 3, cards: [
    { id: 't3', title: 'Pakowanie zamówienia 1042', note: '4 pozycje' },
  ] },
  { id: 'done', title: 'Gotowe', color: 'success', cards: [] },
])

const open = ref(false)
const title = ref('')
const note = ref('')
const target = ref<string | number>('todo')
const titleError = ref<string | false>(false)
const columnOptions = computed(() => columns.value.map((c) => ({ label: c.title, value: c.id })))

function startAdding(columnId: string | number) {
  title.value = ''
  note.value = ''
  titleError.value = false
  target.value = columnId
  open.value = true
}

function add() {
  if (!title.value.trim()) {
    titleError.value = 'Podaj tytuł'
    return
  }
  const card: Task = { id: crypto.randomUUID(), title: title.value.trim(), note: note.value.trim() }
  columns.value.find((c) => c.id === target.value)?.cards.push(card)
  open.value = false
}

function onMove(move: { cardId: string | number, fromColumn: string | number, toColumn: string | number, toIndex: number }) {
  // Save the new stage on the server here; v-model already holds the new order
  console.info('przeniesiono', move)
}
</script>

<template>
  <MKanban v-model="columns" empty-text="Brak zadań" @card-move="onMove">
    <template #card="{ card }">
      <div class="flex flex-col gap-1">
        <span class="text-title-small text-on-surface">{{ card.title }}</span>
        <span v-if="card.note" class="text-body-small text-on-surface-variant">{{ card.note }}</span>
      </div>
    </template>
    <template #column-footer="{ column }">
      <MButton variant="text" icon="add" @click="startAdding(column.id)">Dodaj zadanie</MButton>
    </template>
  </MKanban>

  <MDialog v-model="open" title="Nowe zadanie" max-width="480px">
    <div class="flex flex-col gap-4">
      <MTextField v-model="title" label="Tytuł" :error="titleError" @update:model-value="titleError = false" />
      <MTextField v-model="note" label="Notatka" multiline auto-grow :rows="2" :max-rows="5" />
      <MSelect v-model="target" :options="columnOptions" label="Kolumna" />
    </div>
    <template #actions>
      <MButton variant="text" @click="open = false">Anuluj</MButton>
      <MButton @click="add">Dodaj</MButton>
    </template>
  </MDialog>
</template>
```

## Phone

Columns are a fixed 288 px (`w-72`) and the board scrolls sideways with snap, so a phone shows one column and a bit of the next (source: pkg:src/components/MKanban.vue:722). A finger starts a drag with a long press (350 ms), so a plain swipe still scrolls the board (source: pkg:src/components/MKanban.vue:245). For more than three stages on a phone, consider a list with a stage filter (`filter-chips` recipe) and a "Move to" action instead.

## Wide window

All columns fit side by side; keep the board inside the page width rather than full-bleed so the card text stays readable. A click or Enter on a card emits `cardClick`: open the details in a side sheet or a list-detail pane (`list-detail-adaptive` recipe).

## Pitfalls

- Keyboard: Space lifts the focused card, arrows move it (left and right change the column, mirrored in right-to-left pages), Space or Enter drops it, Escape puts it back. Without a lifted card, Enter emits `cardClick`. Moves are announced in an `aria-live` region (source: pkg:src/components/MKanban.vue:583-640; pkg:src/components/MKanban.vue:812).
- `KanbanCard` allows any field (`[key: string]: any`), so `card.title` in the `#card` slot is not type-checked: keep your own `Task` type for the data you create, as above (source: pkg:src/components/MKanban.vue:23-26).
- `limit` only colors the header; if a stage must not take more cards, check it in `cardMove` and move the card back by restoring the columns.
- `cardMove` is not emitted when a card is dropped back where it was; save changes there, not in a watcher on the whole board (source: pkg:src/components/MKanban.vue:1-17).
- Buttons, links and inputs inside a card never start a drag. Add `data-kanban-action` to another clickable element (a badge) to give it the same treatment (source: pkg:src/components/MKanban.vue:1-17).
