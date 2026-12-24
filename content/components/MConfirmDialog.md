---
name: MConfirmDialog
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Dialogs"
  url: "https://m3.material.io/components/dialogs/overview"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MConfirmDialog }
related: [MDialog, MButton, MSnackbar, useToast]
keywords: [confirm dialog, confirmation, are you sure, destructive action, delete confirmation, danger, alert dialog]
sources:
  - "pkg:src/components/MConfirmDialog.vue"
  - "pkg:src/components/MDialog.vue"
  - "pkg:src/__tests__/MConfirmDialog.test.ts"
  - "pkg:dist/api.json"
  - "lib@cdd6293:CHANGELOG.md"
  - "docs@e5c48b9:src/pages/components/feedback/MConfirmDialog.vue"
  - "https://m3.material.io/components/dialogs/overview"
  - "https://nuxt.com/docs/4.x/api/components/teleports"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A ready "are you sure?" dialog on top of `MDialog`: title, one message string, a text Cancel button and a filled Confirm button, with a `danger` colour and a `loading` state (source: pkg:src/components/MConfirmDialog.vue:54-75).

## Usage

### When to use

- A destructive or irreversible step (delete a location, release a basket, cancel a packing session) where one sentence of text is enough.
- An async confirm: bind `loading` while the request runs, close it yourself when done (source: pkg:src/components/MConfirmDialog.vue:3-8).

### When not to use

- A choice with more than two outcomes, a form, an icon or rich text in the message: build it with `MDialog` (this component has no slots) (source: pkg:dist/api.json).
- Reversible actions: do them and offer Undo in an `MSnackbar` (`useToast`), which is less intrusive than asking first. M3 advises dialogs only for decisions that cannot wait (https://m3.material.io/components/dialogs/overview).

## Anatomy and variants

- Wraps `MDialog` with its `maxWidth` fixed to the class `max-w-sm` (384px), the header X button controlled by `closable`, the message as `text-body-medium text-on-surface-variant`, and an actions row (source: pkg:src/components/MConfirmDialog.vue:55-74).
- Cancel: `MButton variant="text"`, label `cancelLabel` or locale `cancel`; disabled while `loading` (source: pkg:src/components/MConfirmDialog.vue:68-70).
- Confirm: `MButton` coloured `error` when `danger`, else `primary`; label `confirmLabel` or locale `confirm`; shows the button spinner while `loading` (source: pkg:src/components/MConfirmDialog.vue:71-73).
- There is no icon, no `persistent`, no `maxWidth` and no way to pass other `MDialog` props through (the only passthrough is `closable`) (source: pkg:src/components/MConfirmDialog.vue:16-41; pkg:src/components/MConfirmDialog.vue:55-62).

## Behavior

- `v-model` open state; Cancel emits `update:modelValue` with `false` (source: pkg:src/components/MConfirmDialog.vue:68; pkg:src/__tests__/MConfirmDialog.test.ts:45-50).
- Confirm emits only `confirm`; the dialog stays open until you set the model to `false` (the event description says so) (source: pkg:src/components/MConfirmDialog.vue:71; pkg:src/__tests__/MConfirmDialog.test.ts:37-43).
- `loading` disables only Cancel. The X button, the scrim and Escape still emit `update:modelValue(false)` because `persistent` is not passed to `MDialog`; guard against closing during the request in your handler (inferred from source: pkg:src/components/MConfirmDialog.vue:55-62; pkg:src/components/MDialog.vue:148-151).
- Everything else (Escape stack, scroll lock, scrim click, animation) is `MDialog` behavior (see that card).

## Styling

- Appearance is fixed by `MDialog`'s surface. Attributes such as `class` fall through from `MConfirmDialog` to its root, the `MDialog`, and from there to the dialog surface (inferred from source: pkg:src/components/MConfirmDialog.vue:54-55; pkg:src/components/MDialog.vue:125-126).
- Tone: use `danger` for the error-coloured confirm button; there is no warning or success tone (source: pkg:src/components/MConfirmDialog.vue:71).

## Accessibility

- Inherits `role="dialog"`, `aria-modal` and the title label from `MDialog`; the message is plain text inside the body (source: pkg:src/components/MDialog.vue:263-266).
- Default labels come from `M3Locale` keys `cancel` and `confirm` (English "Cancel" / "Confirm"); pass explicit verb labels via `confirmLabel` and `cancelLabel` (e.g., "Delete", "Keep") or configure `M3Locale` so the button says what it does (source: pkg:src/components/MConfirmDialog.vue:69-72; pkg:src/__tests__/MConfirmDialog.test.ts:22-35).
- Focus comes from `MDialog`: on open it lands on the first button, Cancel (the X is skipped), Tab stays inside, and closing returns focus to the opener. Confirm is the last button, so Enter on open cancels instead of confirming, which is the safe default for destructive actions (source: pkg:src/components/MConfirmDialog.vue:67-73; pkg:src/components/MDialog.vue:195-205).
- Buttons are `MButton`, so touch targets follow that component (see its card).

## SSR / Nuxt

- Same as `MDialog`: the root is `<Teleport to="body">`, and the library guards its client-only measuring so an open dialog does not throw on the server (source: pkg:src/components/MDialog.vue:207-212; pkg:src/components/MDialog.vue:246; lib@cdd6293:CHANGELOG.md:1265).
- In Nuxt, "does not throw" is not "hydrates cleanly": Nuxt supports SSR only for teleports whose target is its own teleport element (the Nuxt `<Teleport>` docs say so), and the library's teleport target is `body`, which the Nuxt module does not map (it has no teleport handling). A dialog that is already open at first render (`modelValue` true on load, for example from a query parameter) therefore has no server HTML and the client reports a Teleport hydration mismatch. Open it after mount (set the flag in `onMounted`, or in a click handler) or wrap it in `<ClientOnly>` (source: pkg:src/components/MDialog.vue:246-251; https://nuxt.com/docs/4.x/api/components/teleports).
- Auto-imported as `<MConfirmDialog>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MConfirmDialog, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
</script>

<template>
  <MButton variant="outlined" @click="open = true">Delete</MButton>
  <MConfirmDialog
    v-model="open"
    title="Delete the item?"
    message="This cannot be undone."
    confirm-label="Delete"
    cancel-label="Cancel"
    @confirm="open = false"
  />
</template>
```

### Typical: danger confirm with a pending request

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MConfirmDialog, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const loading = ref(false)

async function remove() {
  loading.value = true
  try {
    await new Promise((resolve) => setTimeout(resolve, 700)) // your request
    open.value = false
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <MButton color="error" @click="open = true">Delete location</MButton>
  <MConfirmDialog
    v-model="open"
    title="Delete location A-12-03?"
    message="Products assigned to this location will be left without a place."
    confirm-label="Delete"
    cancel-label="Keep"
    danger
    :loading="loading"
    @confirm="remove"
  />
</template>
```

### Advanced: promise-based `confirm()` helper

One dialog instance in the layout and a composable that resolves a Promise with the user's choice, built on `MConfirmDialog`.

```vue
<script setup lang="ts">
import { reactive } from 'vue'
import { MConfirmDialog } from '@m3ui-vue/m3ui-vue'

const state = reactive({
  open: false,
  title: '',
  message: '',
  confirmLabel: 'OK',
  danger: false,
})
let resolver: ((ok: boolean) => void) | undefined

function ask(options: { title: string; message: string; confirmLabel?: string; danger?: boolean }) {
  Object.assign(state, { confirmLabel: 'OK', danger: false, ...options, open: true })
  return new Promise<boolean>((resolve) => {
    resolver = resolve
  })
}

function settle(ok: boolean) {
  state.open = false
  resolver?.(ok)
  resolver = undefined
}

defineExpose({ ask })
</script>

<template>
  <MConfirmDialog
    v-model="state.open"
    :title="state.title"
    :message="state.message"
    :confirm-label="state.confirmLabel"
    :danger="state.danger"
    @confirm="settle(true)"
    @update:model-value="(value) => { if (!value) settle(false) }"
  />
</template>
```

### Scenario: release a basket (phone)

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = defineModel<boolean>({ required: true })
const emit = defineEmits<{ release: [] }>()
</script>

<template>
  <MConfirmDialog
    v-model="open"
    title="Release the basket?"
    message="Picked items go back to the pool and someone else can pick them."
    confirm-label="Release"
    cancel-label="Back"
    danger
    :closable="false"
    @confirm="emit('release')"
  />
</template>
```

## Pitfalls

- `confirm` never closes the dialog; forgetting `open = false` leaves it up (source: pkg:src/components/MConfirmDialog.vue:6-8; pkg:src/components/MConfirmDialog.vue:71).
- `message` is a string rendered as text; HTML is not interpreted, and line breaks collapse (source: pkg:src/components/MConfirmDialog.vue:66).
- The Escape key, scrim click and X still close a `loading` dialog (see Behavior); ignore `update:modelValue(false)` while loading if the request must finish (inferred from source).
- `title` and `message` are required props; an empty string still renders the title row (source: pkg:dist/api.json).
- Without a locale, the default buttons are English "Cancel" / "Confirm" (source: pkg:src/__tests__/MConfirmDialog.test.ts:22-26).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/feedback/MConfirmDialog.vue; site: https://m3ui.dev/components/feedback/mconfirmdialog.
- Example apps that use it: `photo`, `travel` (https://m3ui.dev/examples).
