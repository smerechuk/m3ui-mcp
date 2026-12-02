---
id: confirm-destructive-action
title: "Confirming a destructive action with a dialog"
titlePl: "Potwierdzenie destrukcyjnej akcji w oknie dialogowym"
devices: [phone, tablet, desktop]
components: [MConfirmDialog, MDialog, MButton, MTextField]
composables: [useToast]
guidelines: [accessibility, interaction-states]
keywords: [confirm, dialog, delete, destructive, danger, are you sure, alert dialog, loading, potwierdzenie, usuń, usuwanie, niebezpieczne, okno dialogowe, czy na pewno, anuluj]
sources:
  - "https://m3.material.io/components/dialogs/overview"
  - "https://m3.material.io/components/dialogs/accessibility"
  - "pkg:src/components/MConfirmDialog.vue:6-8"
  - "pkg:src/components/MConfirmDialog.vue:14-38"
  - "pkg:src/components/MConfirmDialog.vue:46-62"
  - "pkg:src/components/MDialog.vue:36-37"
  - "pkg:src/components/MDialog.vue:86-89"
  - "pkg:src/components/MDialog.vue:106-108"
  - "pkg:src/components/MDialog.vue:141-160"
  - "pkg:src/components/MDialog.vue:185-187"
  - "pkg:src/composables/useToast.ts:53-82"
  - "pkg:src/components/MBottomSheet.vue:1-6"
  - "pkg:src/components/MBottomSheet.vue:213"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## When

Use a confirmation dialog for an action the user cannot take back and may trigger by accident: deleting an order, emptying a basket, ending a shift with unsent scans, resetting a company. M3 says an alert dialog interrupts the task and needs a decision, so keep it for the few actions that justify it (source: https://m3.material.io/components/dialogs/overview).

If the action can be reversed, prefer doing it at once and offering "Cofnij" in a snackbar: see the `snackbar-undo` recipe. A dialog on every delete trains users to press confirm without reading.

## Components

- `MConfirmDialog`: title, message, cancel and confirm buttons, `danger` (error color on the confirm button), `loading` (spinner on confirm, cancel disabled), `closable`. It emits `confirm` and does not close itself: the dialog stays open until you set `v-model` to `false` (source: pkg:src/components/MConfirmDialog.vue:6-8; pkg:src/components/MConfirmDialog.vue:14-38).
- `MDialog`: the shell, for a dialog with more than a message (a typed confirmation, a reason field). It has `role="dialog"`, `aria-modal` and `aria-labelledby` (source: pkg:src/components/MDialog.vue:141-160).
- `MButton`: the actions inside a custom `MDialog` `#actions` slot.
- `useToast`: the result after the dialog closes (Nuxt name `useM3Toast`).

## M3 guideline

Label the confirm button with the verb it performs ("Usuń zamówienie"), not "OK" or "Tak". Put the cancel action first and the destructive one last. Focus must move into the dialog and come back to the trigger afterwards (source: https://m3.material.io/components/dialogs/accessibility). M3UI colors the confirm button with `danger` and closes on Escape for the top-most dialog only (source: pkg:src/components/MDialog.vue:106-108), but it does not manage focus: the dialog sets no focus on open and does not restore it (inferred from source: pkg:src/components/MDialog.vue:141-160). See gaps.md, section "Focus management in modals".

## Code

### Local dialog with a loading state (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{ orderId: string, orderNumber: string }>()
const emit = defineEmits<{ deleted: [] }>()

const toast = useM3Toast()
const open = ref(false)
const deleting = ref(false)

// Closing (Escape, scrim click, Cancel) is ignored while a request is in progress:
// MConfirmDialog has no persistent prop, so we block it in the setter.
const dialogOpen = computed({
  get: () => open.value,
  set: (value: boolean) => {
    if (!value && deleting.value) return
    open.value = value
  }
})

async function remove() {
  deleting.value = true
  try {
    await $fetch(`/api/orders/${props.orderId}`, { method: 'DELETE' })
    open.value = false
    toast.success(`Usunięto zamówienie ${props.orderNumber}`)
    emit('deleted')
  }
  catch {
    // The dialog stays open so the user can try again.
    toast.error('Nie udało się usunąć zamówienia')
  }
  finally {
    deleting.value = false
  }
}
</script>

<template>
  <MButton variant="text" color="error" icon="delete" @click="open = true">Usuń</MButton>

  <MConfirmDialog
    v-model="dialogOpen"
    title="Usunąć zamówienie?"
    :message="`Zamówienie ${orderNumber} zostanie usunięte razem z historią zbierania. Tej operacji nie można cofnąć.`"
    confirm-label="Usuń zamówienie"
    cancel-label="Anuluj"
    danger
    :closable="false"
    :loading="deleting"
    @confirm="remove"
  />
</template>
```

### One dialog for the whole app: `useConfirm` with a promise (Nuxt)

```ts
// app/composables/useConfirm.ts
export interface ConfirmOptions {
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
}

interface Pending extends ConfirmOptions {
  resolve: (confirmed: boolean) => void
}

// State outside useState: holds a function (resolve) which does not serialize to the SSR payload.
// Written only in a click handler, i.e. client-side only.
const pending = shallowRef<Pending | null>(null)

export function useConfirm() {
  function ask(options: ConfirmOptions): Promise<boolean> {
    pending.value?.resolve(false)
    return new Promise((resolve) => {
      pending.value = { ...options, resolve }
    })
  }

  function settle(confirmed: boolean) {
    pending.value?.resolve(confirmed)
    pending.value = null
  }

  return { pending, ask, settle }
}
```

```vue
<!-- nuxt -->
<script setup lang="ts">
// app/components/ConfirmHost.vue: one dialog, placed once in app.vue or the layout.
const { pending, settle } = useConfirm()

const open = computed({
  get: () => !!pending.value,
  set: (value: boolean) => {
    if (!value) settle(false)
  }
})
</script>

<template>
  <MConfirmDialog
    v-model="open"
    :title="pending?.title ?? ''"
    :message="pending?.message ?? ''"
    :confirm-label="pending?.confirmLabel"
    :cancel-label="pending?.cancelLabel"
    :danger="pending?.danger"
    :closable="false"
    @confirm="settle(true)"
  />
</template>
```

```vue
<!-- nuxt -->
<script setup lang="ts">
// Usage: await instead of nested dialog-open state.
const { ask } = useConfirm()
const toast = useM3Toast()

async function emptyBasket(basketId: string) {
  const confirmed = await ask({
    title: 'Opróżnić koszyk?',
    message: 'Wszystkie zebrane pozycje wrócą do puli zamówień.',
    confirmLabel: 'Opróżnij koszyk',
    danger: true
  })
  if (!confirmed) return
  await $fetch(`/api/baskets/${basketId}/empty`, { method: 'POST' })
  toast.success('Koszyk jest pusty')
}
</script>

<template>
  <MButton variant="outlined" color="error" icon="remove_shopping_cart" @click="emptyBasket('b-1')">
    Opróżnij koszyk
  </MButton>
</template>
```

### Typed confirmation for something very destructive (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{ companyName: string }>()
const emit = defineEmits<{ confirm: [] }>()
const open = defineModel<boolean>({ required: true })

const typed = ref('')
const matches = computed(() => typed.value.trim() === props.companyName)
watch(open, (value) => {
  if (value) typed.value = ''
})
</script>

<template>
  <MDialog v-model="open" title="Wyczyścić dane firmy?">
    <p class="mb-4 text-body-medium text-on-surface-variant">
      Aby potwierdzić, wpisz nazwę firmy: <strong class="text-on-surface">{{ companyName }}</strong>.
    </p>
    <MTextField v-model="typed" label="Nazwa firmy" autocomplete="off" />
    <template #actions>
      <MButton variant="text" @click="open = false">Anuluj</MButton>
      <MButton color="error" :disabled="!matches" @click="emit('confirm')">Wyczyść dane</MButton>
    </template>
  </MDialog>
</template>
```

## Phone

`MConfirmDialog` is a centered dialog with `max-w-sm` and 16 px of margin to the screen edge (source: pkg:src/components/MConfirmDialog.vue:46-52; pkg:src/components/MDialog.vue:145-150), so it fits a 360 px phone without changes. The buttons are `sm` (40 px high; see gaps.md, section "Touch targets and control sizes"): acceptable in a dialog with a clear gap between them, but for gloved hands give the actions `size="md"` in a custom `MDialog` instead.

## Wide window

The same component works unchanged: the box stays 384 px wide in the middle of the scrim. A wide window is where keyboard users live, so keep the cancel action first in tab order and let Escape cancel. Do not use `MBottomSheet` for confirmation on a wide window; it is capped at 640 px and meant for touch (source: pkg:src/components/MBottomSheet.vue:1-6).

## Pitfalls

- `confirm` does not close the dialog (source: pkg:src/components/MConfirmDialog.vue:6-8). Forgetting `open = false` after success leaves the dialog open with a spinner for ever.
- `MConfirmDialog` passes only `closable` to `MDialog`, so it has no `persistent`. Escape and a click on the scrim still emit `update:modelValue(false)` while `loading` is true (inferred from source: pkg:src/components/MConfirmDialog.vue:46-52; pkg:src/components/MDialog.vue:86-89). Guard the setter, as the first example does, or the user can dismiss a request that is still running.
- `closable` only hides the header X button (source: pkg:src/components/MDialog.vue:185-187); with `persistent` on a custom `MDialog` the X disappears and Escape and the scrim stop closing, so you must provide a cancel button.
- The dialog is teleported with `z-50`; toasts are `z-300` and sheets `z-200` (inferred from source: pkg:src/components/MDialog.vue:148; pkg:src/components/MBottomSheet.vue:213). A toast therefore shows above the dialog, which is fine for errors but covers the buttons on a short phone.
- A confirmation opened from inside an `MBottomSheet` (for example "Delete" on a row in a sheet) renders behind the sheet: the dialog layer is `z-50` and the sheet layer `z-200`. Close the sheet first, then open the dialog, or confirm inside the sheet (source: pkg:src/components/MDialog.vue:148; pkg:src/components/MBottomSheet.vue:214).
- `MDialog` and `MConfirmDialog` always render a `Teleport to="body"`, and the box is part of the first render when `modelValue` is already `true`. A dialog that is open on load (a "resume?" prompt driven by route state or a stored value) is therefore not in the Nuxt server HTML and can warn on hydration: open it in `onMounted`, or wrap it in `<ClientOnly>`. The examples above start closed and are safe (source: pkg:src/components/MDialog.vue:112-134; pkg:src/components/MDialog.vue:142-148).
- A scan from a hardware scanner is a stream of key presses. If a scan field stays focused behind the dialog, a scan can land in it. Stop listening to the scanner while a confirmation is open.
- Use a module-level `shallowRef` (or `useState` with serializable data only) for the promise state. `useState` with a function inside breaks SSR payload serialization.
- The message is a plain string (`message: string`); line breaks and markup are not rendered. Put anything richer in a custom `MDialog` body.
