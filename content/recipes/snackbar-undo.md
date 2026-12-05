---
id: snackbar-undo
title: "Snackbar (toast) with an Undo action"
devices: [phone, tablet, desktop]
components: [MButton, MListItem, MList]
composables: [useToast, useUndo]
guidelines: [accessibility, motion]
keywords: [snackbar, toast, undo, notification, feedback, action, loading toast]
sources:
  - "lib@ed784d6:CHANGELOG.md:105"
  - "pkg:src/composables/useUndo.ts"
  - "https://m3.material.io/components/snackbar/overview"
  - "https://m3.material.io/components/snackbar/guidelines"
  - "pkg:src/composables/useToast.ts:25-41"
  - "pkg:src/composables/useToast.ts:59-92"
  - "pkg:src/composables/useToast.ts:107-124"
  - "pkg:src/components/MSnackbar.vue:23-39"
  - "pkg:src/components/MSnackbar.vue:94-143"
  - "pkg:src/components/MSnackbar.vue:61-78"
  - "pkg:src/components/MSnackbar.vue:130-142"
  - "pkg:src/composables/useToast.ts:30"
  - "pkg:src/composables/useToast.ts:34-41"
  - "pkg:src/composables/useToast.ts:49-57"
  - "pkg:src/composables/useToast.ts:71-84"
  - "pkg:src/composables/useToast.ts:87"
  - "pkg:src/composables/useToast.ts:107-120"
  - "pkg:src/composables/useToast.ts:131-133"
  - "pkg:src/components/MSnackbar.vue:97"
  - "pkg:src/composables/useLocale.ts:1854-1925"
verified:
  by: "update-1.11.0"
  at: "2026-12-04"
  method: source-read
---

## When

Use a snackbar for short feedback that does not block work: "Zapisano", "Usunięto pozycję" with "Cofnij", "Brak połączenia, skan czeka w kolejce". A destructive action that can be reversed should run at once and offer Undo, not ask first (see the `confirm-destructive-action` recipe for the irreversible case).

Do not use it for an error the user must act on (a field error belongs under the field, a blocking problem in an `MAlert` or a dialog), and not for long text: a toast is one line.

## Components

- `useToast()` (Nuxt: `useM3Toast()`): `show`, `success`, `error`, `warning`, `info`, `loading`, `update`, `dismiss`; `toasts` and `position` are shared refs. The renderer, `MSnackbar`, is mounted for you in its own app on the first call: do not place it in a template (source: pkg:src/composables/useToast.ts:34-41; pkg:src/composables/useToast.ts:131-133).
- Options: `duration` (ms, `0` means until dismissed), `action: { label, onClick }`, `icon` (a Material Symbol, or `null` for none), `color`, `loading` (source: pkg:src/composables/useToast.ts:49-57).
- Defaults: 4000 ms, 6000 ms for `error`; a `loading` toast stays until updated or dismissed (source: pkg:src/composables/useToast.ts:87).
- Pressing the action runs `onClick` and then dismisses the toast (source: pkg:src/components/MSnackbar.vue:130-142).
- Since 1.10.0 the library has this pattern built in: `useUndo()` runs an action, shows the "Undo" snackbar, keeps undo and redo history, binds Ctrl/Cmd+Z and has a `commit` step for the server call that must wait until Undo is no longer offered (see the `useUndo` card; with `MScaffold` pass `notify` so its FAB makes room). The `useUndoable` helper below shows how the same thing is built from `useToast` alone, which is enough for a single level of undo (source: pkg:src/composables/useUndo.ts:5-35; lib@ed784d6:CHANGELOG.md:105).

## M3 guideline

A snackbar shows a brief message about a process the app has performed or will perform, offers at most one action and disappears by itself, so it must never carry information that is needed later (source: https://m3.material.io/components/snackbar/overview; https://m3.material.io/components/snackbar/guidelines). Give the user enough time to read and to press the action: the longer the text, the longer the duration. M3UI implements the single action and the timer, and since 1.11.0 a limit on toasts on screen (`max`); it does not announce the message (see Pitfalls).

## Code

### Undo for a removed list item (Nuxt)

```ts
// app/composables/useUndoable.ts
export interface UndoableOptions {
  message: string
  /** Immediately: removes the item from the view (optimistically). */
  apply: () => void
  /** Revert: restores the item to the view. */
  revert: () => void
  /** After the undo window expires: the actual write to the server. */
  commit: () => Promise<void>
}

const UNDO_MS = 6000

export function useUndoable() {
  const toast = useM3Toast()
  const waiting = new Set<() => Promise<void>>()

  function run(options: UndoableOptions) {
    options.apply()
    let done = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const finish = async () => {
      if (done) return
      done = true
      clearTimeout(timer)
      waiting.delete(finish)
      try {
        await options.commit()
      }
      catch {
        options.revert()
        toast.error('Nie udało się zapisać zmiany. Pozycja wróciła na listę.')
      }
    }
    waiting.add(finish)

    toast.info(options.message, {
      duration: UNDO_MS,
      icon: 'delete',
      action: {
        label: 'Cofnij',
        onClick: () => {
          if (done) return
          done = true
          clearTimeout(timer)
          waiting.delete(finish)
          options.revert()
        }
      }
    })
    timer = setTimeout(finish, UNDO_MS)
  }

  // Leaving the screen during the undo window commits what is waiting.
  onScopeDispose(() => {
    for (const finish of [...waiting]) void finish()
  })

  return { run }
}
```

```vue
<!-- nuxt -->
<script setup lang="ts">
interface Item { id: string, name: string, quantity: number }

const items = ref<Item[]>([
  { id: 'a', name: 'Karton 30x20x10', quantity: 12 },
  { id: 'b', name: 'Taśma pakowa 48 mm', quantity: 40 }
])
const { run } = useUndoable()

function remove(item: Item) {
  const index = items.value.findIndex(entry => entry.id === item.id)
  run({
    message: `Usunięto: ${item.name}`,
    apply: () => items.value.splice(index, 1),
    revert: () => items.value.splice(Math.min(index, items.value.length), 0, item),
    commit: async () => { await $fetch(`/api/items/${item.id}`, { method: 'DELETE' }) }
  })
}
</script>

<template>
  <MList :dividers="true">
    <MListItem
      v-for="item in items"
      :key="item.id"
      :title="item.name"
      :trailing-text="`${item.quantity} szt.`"
    >
      <template #trailing>
        <MButton variant="text" color="error" icon="delete" @click="remove(item)">Usuń</MButton>
      </template>
    </MListItem>
  </MList>
</template>
```

### A toast that follows a request: loading, then success or error (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const toast = useM3Toast()
const sending = ref(false)

async function sendParcel() {
  sending.value = true
  const id = toast.loading('Wysyłam paczkę…')
  try {
    await $fetch('/api/parcels/send', { method: 'POST' })
    // update() with loading: false starts the close timer (4000 ms, or the duration prop if set).
    toast.update(id, { loading: false, variant: 'success', message: 'Paczka wysłana', icon: 'check_circle' })
  }
  catch {
    toast.update(id, { loading: false, variant: 'error', message: 'Nie udało się wysłać paczki', icon: 'error', duration: 6000 })
  }
  finally {
    sending.value = false
  }
}
</script>

<template>
  <MButton :loading="sending" icon="local_shipping" @click="sendParcel">Wyślij paczkę</MButton>
</template>
```

### Position, and an announcement for screen readers (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
// App layout: a toast above the phone's bottom navigation does not fit, so we move it to the top.
const { position, toasts } = useM3Toast()
position.value = 'top-center'

// MSnackbar has no aria-live region: mirror the text for screen readers.
const announcement = computed(() => toasts.value.at(-1)?.message ?? '')
</script>

<template>
  <div class="sr-only" role="status" aria-live="polite">{{ announcement }}</div>
</template>
```

### Plain Vue

```vue
<script setup lang="ts">
import { MButton, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()

function archive() {
  toast.success('Zarchiwizowano zamówienie', {
    action: { label: 'Cofnij', onClick: () => toast.info('Przywrócono zamówienie') }
  })
}
</script>

<template>
  <MButton variant="tonal" @click="archive">Archiwizuj</MButton>
</template>
```

## Phone

The container is fixed at `bottom-4` and centered by default (`bottom-center`), each toast between 16 rem and 20 rem wide (`min-w-64 max-w-xs`) (source: pkg:src/components/MSnackbar.vue:23-39; pkg:src/components/MSnackbar.vue:97). On a phone it therefore sits over the bottom navigation bar and the FAB. When a screen has a bottom navigation bar or FAB, move toasts to the top with `position.value = 'top-center'`, or keep them at the bottom only on screens without a bottom bar. Keep the message under about 40 characters, in the imperative or the past tense ("Usunięto 3 pozycje").

## Wide window

On a wide window the default bottom-center position is fine, or use `bottom-left`/`bottom-right` so a toast does not cover the middle of a table. A toast can stay a little longer there (6000 to 8000 ms) because the user is usually watching the screen. Do not put a keyboard-only action in it: the action is a button reachable by Tab, but the toast disappears by itself, so an important choice belongs in a dialog.

## Pitfalls

- The toast has no live region: `MSnackbar` renders no `role="status"` or `aria-live` (inferred from source: pkg:src/components/MSnackbar.vue:94-143). Screen reader users hear nothing. Mirror the text into a visually hidden `aria-live` region as in the third example.
- The timer of a toast and your own commit timer are independent. Keep both equal and cancel your own timer in `onClick`, otherwise Undo restores the item and a later commit still deletes it.
- Identical toasts without an action and without `loading` are merged into one with a counter badge, which restarts the timer (source: pkg:src/composables/useToast.ts:71-84). Toasts with an action are never merged, so ten quick deletions give ten stacked toasts unless you set `max` (since 1.11.0: `useToast().max.value = 3` dismisses the oldest non-loading toast). Better still, collapse them yourself: dismiss the previous id and show "Usunięto 3 pozycje" (source: pkg:src/composables/useToast.ts:31-32; pkg:src/composables/useToast.ts:94-105).
- `update(id, { loading: false })` restarts the timer with `patch.duration ?? 4000`; set `duration` in the patch if the final message needs another time (source: pkg:src/composables/useToast.ts:107-120).
- `toasts` and `position` are module-level refs. In Nuxt SSR, `position.value = 'top-center'` in a layout's `setup` runs on the server too and changes the value for every later request in that process, Since 1.11.0 a `toast.*()` call during server rendering does nothing and returns `-1`. Set the position in a client-only place (`onMounted`, a plugin with `.client`) and call the toast functions from event handlers or client code (source: pkg:src/composables/useToast.ts:25-41; pkg:src/composables/useToast.ts:63-66).
- `position` is one shared ref for all toasts, not per call (source: pkg:src/composables/useToast.ts:30).
- Since 1.11.0 a toast can have a second line: `description` in the options makes the message read as a title; the icon is set or hidden with `icon` (`null` hides it) (source: pkg:src/composables/useToast.ts:9; pkg:src/composables/useToast.ts:49-57).
- Every variant uses theme roles since 1.11.0 (`success-container`, `warning-container`, `error-container`, `secondary-container` for `info`), so all follow a custom palette and dark mode (source: pkg:src/components/MSnackbar.vue:50-87).
- `useToast` creates a second Vue app for `MSnackbar`. The plugin stores the locale for it (source: pkg:src/composables/useLocale.ts:1318-1332); in a test without `createM3UI` the close button label stays in English (inferred from source: pkg:src/composables/useLocale.ts:1318-1332).
