---
name: useUndo
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Undo }
ssr: caveats
since: "1.10.0"
related: [useToast, MScaffold, MSnackbar, useNotification]
keywords: [undo, redo, history, snackbar, commit, ctrl z, keyboard shortcut, archived, cofnij, ponow, historia, skrot klawiszowy, usunieto]
sources:
  - "pkg:src/composables/useUndo.ts"
  - "pkg:src/composables/useToast.ts"
  - "nuxt:dist/module.mjs"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/composables/useUndo.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`useUndo()` gives undo and redo for your app's actions with M3's "Undo" snackbar after each one: `run()` does an action and remembers how to revert it, `undo()` and `redo()` walk the history, also from the keyboard (source: pkg:src/composables/useUndo.ts:39-44; lib@63e26b0:CHANGELOG.md:36).

## Usage

- Call it in a component's `setup`. Each `UndoableAction` has `do`, `undo`, and optionally `label` (shown in the snackbar, no label means no snackbar) and `commit` (source: pkg:src/composables/useUndo.ts:5-18).
- `commit` makes an action final only when "Undo" is no longer offered, for example the server call after `do` only hid the item. It is not called if the action was undone (source: pkg:src/composables/useUndo.ts:13-17; pkg:src/composables/useUndo.ts:55-59).
- Options: `limit` (default 50), `keyboard`, `duration` (default 6000 ms), `notify` (source: pkg:src/composables/useUndo.ts:20-35).

## Returns

| Field | Meaning |
|---|---|
| `run(action)` | Does the action, adds it to history, clears the redo list (source: pkg:src/composables/useUndo.ts:73-97) |
| `undo()` / `redo()` | Revert the last action / do the last undone one again (source: pkg:src/composables/useUndo.ts:99-123) |
| `clear()` | Forgets the history, committing what is waiting (source: pkg:src/composables/useUndo.ts:125-131) |
| `canUndo` / `canRedo` | `ComputedRef<boolean>` for enabling buttons (source: pkg:src/composables/useUndo.ts:166-168) |

## Lifecycle and SSR

- The history lives in refs created per call, not module-level. The keyboard listener is only added when `window` exists, so `useUndo()` can be called during SSR setup; do not call `run()` on the server (source: pkg:src/composables/useUndo.ts:49-50; pkg:src/composables/useUndo.ts:144).
- Nuxt: the module auto-imports every `use*` value export of the library as `use<Prefix><Rest>` (default prefix `M3`), so this is `useM3Undo`; with `composables: false` nothing is imported (source: nuxt:dist/module.mjs:63-70).
- The default `notify` goes through `useToast()`, whose list of toasts, id counter and timers are module-level (shared by every request on the server). Never call `run()` with a `label` during SSR (source: pkg:src/composables/useToast.ts:23-28; pkg:src/composables/useToast.ts:77-81).
- Every `useUndo()` call with the default `keyboard: true` adds its own `keydown` listener on `window`, so two instances (for example one per list) both react to one Ctrl+Z (source: pkg:src/composables/useUndo.ts:142-152).
- With `keyboard` set to an element ref and no component instance (`getCurrentInstance()` is null), the listener is attached at once, when the ref is still empty, so nothing is listened to. Call it inside `setup` (source: pkg:src/composables/useUndo.ts:145-151).

## Behavior

- By default the snackbar comes from `useToast()`, with the locale's "Undo" label and no icon. Pass `notify` to use another host, such as `MScaffold`'s `showSnackbar()`; it must resolve `true` if the user pressed Undo (source: pkg:src/composables/useUndo.ts:28-34; pkg:src/composables/useUndo.ts:61-71; pkg:src/composables/useUndo.ts:91).
- A new `run()` first commits the previous pending action and dismisses its toast (source: pkg:src/composables/useUndo.ts:75-81).
- Redo commits straight away, as there is no snackbar to wait for (source: pkg:src/composables/useUndo.ts:120-122).
- Keyboard: Ctrl/Cmd+Z undoes, Ctrl/Cmd+Shift+Z or Ctrl+Y redoes, ignored inside `input`, `textarea`, `select` and contenteditable elements, which keep their own undo. `keyboard: true` (default) listens on the window, an element or ref listens only inside it, `false` disables (source: pkg:src/composables/useUndo.ts:23-27; pkg:src/composables/useUndo.ts:134-152).
- On scope disposal the listener is removed and a pending action is committed (source: pkg:src/composables/useUndo.ts:153-159).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, useUndo } from '@m3ui-vue/m3ui-vue'

const items = ref(['Paleta 1', 'Paleta 2', 'Paleta 3'])
const { run, undo, redo, canUndo, canRedo } = useUndo()

function remove(index: number) {
  const item = items.value[index]!
  run({
    label: `Usunieto ${item}`,
    do: () => { items.value.splice(index, 1) },
    undo: () => { items.value.splice(index, 0, item) },
  })
}
</script>

<template>
  <ul>
    <li v-for="(item, i) in items" :key="item">
      {{ item }} <MButton variant="text" @click="remove(i)">Usun</MButton>
    </li>
  </ul>
  <MButton :disabled="!canUndo" @click="undo()">Cofnij</MButton>
  <MButton :disabled="!canRedo" @click="redo()">Ponow</MButton>
</template>
```

### Typical: `commit` after the snackbar is gone

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, useUndo } from '@m3ui-vue/m3ui-vue'

interface Task { id: number; text: string }
const tasks = ref<Task[]>([{ id: 1, text: 'Przyjac dostawe' }, { id: 2, text: 'Policzyc zapas' }])
const { run } = useUndo({ duration: 8000 })

function remove(task: Task) {
  const index = tasks.value.indexOf(task)
  run({
    label: `Usunieto "${task.text}"`,
    do: () => { tasks.value.splice(tasks.value.indexOf(task), 1) },
    undo: () => { tasks.value.splice(index, 0, task) },
    // Runs only once Undo is no longer offered, never after an undo
    commit: async () => { await fetch(`/api/tasks/${task.id}`, { method: 'DELETE' }) },
  })
}
</script>

<template>
  <div v-for="t in tasks" :key="t.id">
    {{ t.text }} <MButton variant="text" @click="remove(t)">Usun</MButton>
  </div>
</template>
```

### Advanced: show the snackbar with `MScaffold` and limit the keyboard to a panel

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MScaffold, MListItem, useUndo } from '@m3ui-vue/m3ui-vue'

const scaffold = ref<InstanceType<typeof MScaffold>>()
const panel = ref<HTMLElement | null>(null)
const rows = ref(['Zwrot 7', 'Zwrot 8'])

const { run } = useUndo({
  keyboard: panel,
  notify: async (label, undoLabel, duration) => {
    const result = await scaffold.value!.showSnackbar(label, { actionLabel: undoLabel, duration })
    return result === 'action'
  },
})

function archive(index: number) {
  const row = rows.value[index]!
  run({
    label: `Zarchiwizowano ${row}`,
    do: () => { rows.value.splice(index, 1) },
    undo: () => { rows.value.splice(index, 0, row) },
  })
}
</script>

<template>
  <MScaffold ref="scaffold" class="h-dvh">
    <div ref="panel" tabindex="0">
      <MListItem v-for="(row, i) in rows" :key="row" :title="row" clickable @click="archive(i)" />
    </div>
  </MScaffold>
</template>
```

## Pitfalls

- `run()` awaits the snackbar: the promise resolves only after Undo was pressed or the toast timed out, so do not `await run()` in code that should continue at once (source: pkg:src/composables/useUndo.ts:91-96).
- With the default `notify`, a `setTimeout` resolves the call after `duration + 50` ms. A custom `notify` must resolve on its own (source: pkg:src/composables/useUndo.ts:69).
- `undo()` (also Ctrl+Z) reverts the last entry even when its `commit` has already run (the snackbar was gone), so an `undo` after the server call must itself compensate; `commit` is not called again for it, but redo does call `commit` again (source: pkg:src/composables/useUndo.ts:99-111; pkg:src/composables/useUndo.ts:120-122).
- The history is capped by `limit` (50); older actions drop off and their `commit` is not forced by that (source: pkg:src/composables/useUndo.ts:84).
- Redo calls `do` again; make `do` safe to repeat (source: pkg:src/composables/useUndo.ts:7; pkg:src/composables/useUndo.ts:118).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/composables/useUndo.vue; site: https://m3ui.dev/composables/useundo (source: docs@a6d865f:src/pages/composables/useUndo.vue:20-60).
