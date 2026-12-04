---
id: swipe-to-delete-list
title: "Task list: swipe a row to delete, undo in a snackbar, pull to refresh"
devices: [phone, tablet]
components: [MSwipeToDismiss, MList, MListItem, MCheckbox, MIcon, MPullToRefresh, MFab]
composables: [useToast]
guidelines: [accessibility, interaction-states]
keywords: [swipe to delete, swipe to dismiss, swipe to archive, delete row, undo delete, task list, todo list, checklist, pull to refresh, mobile list, gesture]
sources:
  - "pkg:src/components/MSwipeToDismiss.vue:5-6"
  - "pkg:src/components/MSwipeToDismiss.vue:96"
  - "pkg:src/components/MSwipeToDismiss.vue:240-245"
  - "pkg:src/components/MListItem.vue:120"
  - "pkg:src/components/MListItem.vue:302-306"
  - "pkg:src/components/MPullToRefresh.vue:291-311"
  - "pkg:src/composables/useToast.ts:45-51"
  - "pkg:src/components/MSnackbar.vue:128-140"
  - "pkg:src/composables/_useSegmentRuns.ts:1-26"
verified:
  by: "R3"
  at: "2026-12-04"
  method: source-read
---

## When

Use it on a phone list where removing an item is frequent and easy to undo (tasks, notifications, messages): the user swipes a row sideways, it disappears at once, and a snackbar offers "Cofnij" for a few seconds. Pull down at the top to reload.

Do not make a swipe the only way to delete: it is invisible and hard for some users. Keep a second way (a menu on the row or a selection mode), and use a confirmation dialog instead (`confirm-destructive-action` recipe) when the deletion cannot be undone.

## Components

- `MSwipeToDismiss` wraps one row: `v-model` (`'settled'`, `'start-to-end'`, `'end-to-start'`), `startToEnd` / `endToStart` to allow each direction, `threshold`, the `#background` slot (`{ direction, target, progress }`) for the layer revealed under the row, and `@dismiss` with the direction. It does not remove the item: you do that in `@dismiss` (source: pkg:src/components/MSwipeToDismiss.vue:5-6; pkg:src/components/MSwipeToDismiss.vue:96).
- `useToast().info(message, { duration, icon, action: { label, onClick } })` for the undo snackbar; the action button calls `onClick` and closes the snackbar (source: pkg:src/composables/useToast.ts:45-51; pkg:src/components/MSnackbar.vue:128-140).
- `MPullToRefresh` around the scrolling list: `refreshing` and `@refresh`. It needs a fixed height, because its own box is the scroller (source: pkg:src/components/MPullToRefresh.vue:291-311).
- `MListItem` with an `MCheckbox` in `#leading` for "done", `MFab` for "Dodaj".

## M3 guideline

A swipe is a shortcut: the revealed background shows what will happen (color and icon of the action), the action happens at once and can be undone from the snackbar. Destructive actions use the error colors (`bg-error-container`, `text-on-error-container`).

## Code

### Tasks with swipe to delete and undo

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MCheckbox, MFab, MIcon, MList, MListItem, MPullToRefresh, MSwipeToDismiss, useToast } from '@m3ui-vue/m3ui-vue'
import type { SwipeToDismissValue } from '@m3ui-vue/m3ui-vue'

interface Task { id: number, title: string, note: string, done: boolean }

const tasks = ref<Task[]>([
  { id: 1, title: 'Spakować zamówienie 1042', note: 'Regał A3, 4 pozycje', done: false },
  { id: 2, title: 'Przyjąć dostawę kartonów', note: 'Rampa 2, do 12:00', done: false },
  { id: 3, title: 'Wydrukować etykiety', note: 'InPost i DPD', done: true },
])
// The swipe state of each row, by task id (the row's v-model)
const swipe = ref<Record<number, SwipeToDismissValue>>({})
const refreshing = ref(false)
const left = computed(() => tasks.value.filter((t) => !t.done).length)
const toast = useToast()

function remove(task: Task) {
  const index = tasks.value.indexOf(task)
  if (index < 0) return
  tasks.value.splice(index, 1)
  swipe.value[task.id] = 'settled' // so the row comes back settled after undo
  toast.info(`Usunięto: ${task.title}`, {
    duration: 6000,
    icon: 'delete',
    action: { label: 'Cofnij', onClick: () => tasks.value.splice(Math.min(index, tasks.value.length), 0, task) },
  })
}

async function refresh() {
  refreshing.value = true
  try {
    await new Promise((resolve) => setTimeout(resolve, 1000)) // your reload
  } finally {
    refreshing.value = false
  }
}

function add() {
  tasks.value.unshift({ id: Date.now(), title: 'Nowe zadanie', note: '', done: false })
}
</script>

<template>
  <div class="flex h-dvh flex-col bg-surface">
    <header class="px-4 pb-2 pt-6">
      <h1 class="text-headline-small text-on-surface">Zadania</h1>
      <p class="text-body-medium text-on-surface-variant">Do zrobienia: {{ left }} z {{ tasks.length }}</p>
    </header>

    <MPullToRefresh class="min-h-0 flex-1" :refreshing="refreshing" @refresh="refresh">
      <MList dividers class="pb-24">
        <MSwipeToDismiss
          v-for="task in tasks"
          :key="task.id"
          v-model="swipe[task.id]"
          :start-to-end="false"
          @dismiss="remove(task)"
        >
          <template #background>
            <div class="flex h-full items-center justify-end bg-error-container px-6 text-on-error-container">
              <MIcon name="delete" />
            </div>
          </template>

          <MListItem class="bg-surface" :title="task.title" :subtitle="task.note || undefined">
            <template #leading>
              <MCheckbox v-model="task.done" :aria-label="`Zrobione: ${task.title}`" />
            </template>
          </MListItem>
        </MSwipeToDismiss>
      </MList>
    </MPullToRefresh>

    <MFab class="fixed bottom-4 right-4" icon="add" label="Dodaj" @click="add" />
  </div>
</template>
```

## Phone

Allow one direction only (here right to left, `:start-to-end="false"`): two directions with two different actions are easy to confuse. The list scrolls inside `MPullToRefresh`, which takes the free height (`min-h-0 flex-1` in an `h-dvh` column); leave room under the last row for the FAB (`pb-24`).

## Wide window

On a desktop people use a mouse; dragging a row works but nobody expects it. Show a delete icon button at the end of each row (or in a row menu) and keep the swipe for touch.

## Pitfalls

- The row's content must have its own opaque background (`bg-surface` on `MListItem`), or the red `#background` shows through at rest (source: pkg:src/components/MSwipeToDismiss.vue:240-245).
- `MSwipeToDismiss` keeps the row dismissed until its `v-model` returns to `'settled'`; set it back when you remove the item, or an undone row comes back swiped away.
- `leading="checkbox"` on `MListItem` shows the selection of an `MList` with `multi-select`, not a value of yours: for a "done" checkbox put `MCheckbox` in `#leading` as above (source: pkg:src/components/MListItem.vue:120).
- Inside `MList` the wrapper adds a `<div>` between `<ul>` and each row's `<li>`; the explicit `role="list"` / `role="listitem"` keep it a list for screen readers, but `segmented` does not work there (its runs count only direct list items): use `dividers` (source: pkg:src/components/MListItem.vue:302-306; pkg:src/composables/_useSegmentRuns.ts:1-26).
- Undo only works while the item is still in memory: delete on the server after the snackbar closes, or send the delete at once and restore it on undo.
- A mostly horizontal swipe that also moves a little down can start a pull-to-refresh at the top of the list; test both gestures on a real phone.
