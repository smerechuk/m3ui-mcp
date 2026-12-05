---
name: MDialog
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Dialogs"
  url: "https://m3.material.io/components/dialogs/overview"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDialog }
related: [MConfirmDialog, MBottomSheet, MSideSheet, MOverlay, MButton, MIconButton, MDatePickerModal]
keywords: [dialog, modal, popup, alert dialog, full-screen dialog, scrim, overlay, confirm, form dialog]
sources:
  - "pkg:src/components/MDialog.vue"
  - "pkg:src/__tests__/MDialog.test.ts"
  - "pkg:src/composables/_useEscapeStack.ts"
  - "pkg:src/composables/_useScrollLock.ts"
  - "pkg:src/composables/_useFocusTrap.ts"
  - "pkg:dist/api.json"
  - "lib@ed784d6:CHANGELOG.md"
  - "docs@a6729cf:src/pages/components/feedback/MDialog.vue"
  - "https://m3.material.io/components/dialogs/overview"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

The generic M3 modal: a Teleported scrim plus a centred card (or a full-screen sheet) with title, body, optional icon and an actions row. It handles Escape, page scroll lock, keyboard focus (moves in on open, stays inside, goes back on close) and the enter/leave animation (source: pkg:src/components/MDialog.vue:3-21; pkg:src/components/MDialog.vue:116-126).

## Usage

### When to use

- A task that must be finished or cancelled before the user continues: a short form, a choice with consequences, a picker. M3 reserves dialogs for interruptions that need a decision (https://m3.material.io/components/dialogs/overview).
- Phone, content that needs the whole screen (an edit form with its own top bar): `fullscreen` (source: pkg:src/components/MDialog.vue:248-276).
- A fully custom dialog look: `bare`, as the library's own date and time pickers do (source: pkg:src/components/MDialog.vue:56-62; lib@ed784d6:CHANGELOG.md:641).

### When not to use

- Yes/no confirmation: `MConfirmDialog` (already has the buttons, danger colour and loading state).
- Non-blocking content that the user may ignore: `MBottomSheet` (phone), `MSideSheet` (wide window), `MSnackbar` for transient news, `MAlert` for an inline message.
- Heavy workflows with navigation inside: a route, not a dialog.

## Anatomy and variants

- Basic card: optional `#icon` (24px expected, `text-secondary`), title row (`h2`, `text-headline-small`), scrolling body, divider, `#actions` row with `flex-wrap justify-end gap-2`; padding 24px all round (source: pkg:src/components/MDialog.vue:194-241).
- `#icon` present: the title is centred (`text-center`); without it, left-aligned (source: pkg:src/components/MDialog.vue:212-224).
- Width: default `max-w-[560px]` (the M3 `AlertDialogDefaults.DialogMaxWidth`), min 280px; `maxWidth` and `maxHeight` take a Tailwind class or a CSS value (`420px`, `min(90vw, 40rem)`); the height default `max-h-[90vh]` is a library choice, not a spec value (source: pkg:src/components/MDialog.vue:65-67; pkg:src/components/MDialog.vue:80-87; pkg:src/components/MDialog.vue:170; pkg:src/__tests__/MDialog.test.ts:59-75).
- `fullscreen`: covers the viewport, slides up from the bottom (0.25s `cubic-bezier(0.2, 0, 0, 1)`), top row of 56px with close button, title and `#actions` at the right, body below (source: pkg:src/components/MDialog.vue:248-276; pkg:src/components/MDialog.vue:298-309).
- `bare`: only box, scrim, Escape, scroll lock and animation; the default slot is the whole dialog, clipped to the corners. `title` then only provides `aria-label` (source: pkg:src/components/MDialog.vue:178-182; pkg:src/__tests__/MDialog.test.ts:77-91).
- Surface: `surface-container-high`, radius `xl`, elevation 3; the fullscreen surface is `surface` (source: pkg:src/components/MDialog.vue:315-322).

## Behavior

- `v-model` is a boolean. The component never changes it itself: it emits `update:modelValue` with `false` and the parent applies it (source: pkg:src/components/MDialog.vue:89-94; pkg:src/__tests__/MDialog.test.ts:28-36).
- Closing triggers: scrim click (on the scrim itself, not on the card), Escape, the header X button. `persistent` blocks all three and hides the X button (in fullscreen too) (source: pkg:src/components/MDialog.vue:91-94; pkg:src/components/MDialog.vue:165; pkg:src/components/MDialog.vue:202; pkg:src/components/MDialog.vue:264; pkg:src/__tests__/MDialog.test.ts:38-45).
- Escape goes to the topmost open dialog only; a persistent dialog on top swallows it and the ones below stay open. Menus inside take Escape first through the same stack (source: pkg:src/composables/_useEscapeStack.ts:3-17; lib@ed784d6:CHANGELOG.md:649; lib@ed784d6:CHANGELOG.md:567).
- Page scroll is locked (`body` overflow hidden) while open, with a counter so stacked modals release it only when the last one closes (source: pkg:src/composables/_useScrollLock.ts:3-24; pkg:src/components/MDialog.vue:111).
- A dialog mounted already open still locks scroll, listens for Escape and animates in (`appear`) (source: pkg:src/__tests__/MDialog.test.ts:100-105; pkg:src/components/MDialog.vue:161).
- The divider above the actions appears only while the body has more to scroll to, tracked with a `ResizeObserver` on both the scroll box and its inner wrapper (source: pkg:src/components/MDialog.vue:97-150; pkg:src/components/MDialog.vue:237).
- Consumer `class`, `style` and attributes are applied to the dialog surface (the root is a Teleport, `inheritAttrs: false`) (source: pkg:src/components/MDialog.vue:75-76; pkg:src/__tests__/MDialog.test.ts:121-132).
- Closed dialogs render nothing (`v-if`), so the body slot is not mounted and its state is lost on close (source: pkg:src/components/MDialog.vue:163; pkg:src/__tests__/MDialog.test.ts:10-16).
- Focus follows the ARIA dialog pattern. On open it moves to an element with `autofocus` or `data-autofocus`, else the first focusable control that is not the X button, else the X button, else the surface. Tab and Shift+Tab cycle inside; only the top-most modal traps, so a select's modal or a confirm opened from the dialog takes over and hands back. Closing returns focus to the element that had it before opening, unless the click that closed it landed on another control (source: pkg:src/components/MDialog.vue:6-8; pkg:src/components/MDialog.vue:116-126; pkg:src/composables/_useFocusTrap.ts:3-12; pkg:src/composables/_useFocusTrap.ts:84-135).

## Styling

- The look sits in the `base` layer (`.m3-dialog-surface`, `.m3-dialog-fs-surface`), so a utility class passed to `MDialog` wins over it: `class="bg-tertiary-container"` replaces the background (source: pkg:src/components/MDialog.vue:312-323; pkg:src/__tests__/MDialog.test.ts:121-132).
- The scrim is `bg-scrim/32` (source: pkg:src/components/MDialog.vue:164). z-index 50, the app-level overlay scale; `MWindow` uses a lower range (source: pkg:src/components/MDialog.vue:164; lib@ed784d6:CHANGELOG.md:1114).
- Set size with `maxWidth` / `maxHeight`, not with `w-*` classes on the surface (the surface is `w-full` with a `min-w-[280px]`) (source: pkg:src/components/MDialog.vue:170).
- Body text is `text-body-medium text-on-surface-variant`; put your own heading or emphasis inside the slot with explicit classes (source: pkg:src/components/MDialog.vue:228).

## Accessibility

- Surface has `role="dialog"` and `aria-modal="true"`; `aria-labelledby` points at the title `h2` (with `title` or `#title`); `bare` uses `aria-label` from `title` (source: pkg:src/components/MDialog.vue:173-176; pkg:src/__tests__/MDialog.test.ts:93-98; pkg:src/__tests__/MDialog.test.ts:88-90).
- The X button is an `MIconButton` labelled by `closeLabel`, else locale key `close` (source: pkg:src/components/MDialog.vue:203; pkg:src/components/MDialog.vue:264).
- Keyboard focus is managed (see Behavior). To start on a particular field, put `autofocus` (or `data-autofocus`) on it. On close focus goes back to the button that opened the dialog; on a scanner screen refocus the scan field yourself if the next scan must land there (source: pkg:src/components/MDialog.vue:116-126; pkg:src/composables/_useFocusTrap.ts:114-135).
- Always give a title (prop or slot) unless `bare` with a `title` for assistive technology, otherwise the dialog has no accessible name (source: pkg:src/components/MDialog.vue:175-176).

## SSR / Nuxt

- Teleports to `body`; the open watcher runs immediately and skips `ResizeObserver` when `window` is undefined, so a dialog open on the server does not crash (source: pkg:src/components/MDialog.vue:128-133; lib@ed784d6:CHANGELOG.md:622).
- The `<Teleport to="body">` has no client-only guard and no `isHydrating` handling (unlike `MLightbox`). A dialog whose `modelValue` is already `true` during SSR is teleported on the server, where Nuxt does not put `body` content into the page HTML (it only renders the teleports container with id "teleports"), so the first client render adds the dialog: mount it closed and set `modelValue` to `true` after `onMounted`, or wrap it in `<ClientOnly>` (inferred from source: pkg:src/components/MDialog.vue:128-133; pkg:src/components/MDialog.vue:158-163).
- The dialog id is `useId()`-based (`m3-dialog-<id>`), stable across hydration in Vue 3.5 and later (source: pkg:src/components/MDialog.vue:115).
- Scroll lock and Escape registration check `document` before use (source: pkg:src/composables/_useScrollLock.ts:33; pkg:src/composables/_useEscapeStack.ts:23).
- Auto-imported as `<MDialog>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDialog, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
</script>

<template>
  <MButton @click="open = true">Szczegóły</MButton>
  <MDialog v-model="open" title="Szczegóły zamówienia">
    Zamówienie czeka na pakowanie.
    <template #actions>
      <MButton variant="text" @click="open = false">Zamknij</MButton>
    </template>
  </MDialog>
</template>
```

### Typical: form dialog with icon and a submit that stays open on error

`closable` is off because the actions row has the cancel button; the dialog closes only after the save succeeded.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDialog, MButton, MTextField, MIcon } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const name = ref('')
const saving = ref(false)

async function save() {
  saving.value = true
  try {
    await new Promise((resolve) => setTimeout(resolve, 600)) // your request
    open.value = false
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <MButton @click="open = true">Nowa lokalizacja</MButton>
  <MDialog v-model="open" title="Nowa lokalizacja" :closable="false" :persistent="saving" max-width="max-w-md">
    <template #icon><MIcon name="location_on" /></template>
    <MTextField v-model="name" label="Kod lokalizacji" />
    <template #actions>
      <MButton variant="text" :disabled="saving" @click="open = false">Anuluj</MButton>
      <MButton :loading="saving" :disabled="!name" @click="save">Zapisz</MButton>
    </template>
  </MDialog>
</template>
```

### Advanced: full screen on phone, card on wide window

`fullscreen` is a plain prop, so switch it from a media query (VueUse in Nuxt; any breakpoint source works).

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { MDialog, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const isPhone = useMediaQuery('(max-width: 599px)')
</script>

<template>
  <MButton @click="open = true">Edytuj pozycję</MButton>
  <MDialog v-model="open" title="Edycja pozycji" :fullscreen="isPhone" max-width="560px" max-height="80dvh">
    <p>Formularz edycji…</p>
    <template #actions>
      <MButton @click="open = false">Gotowe</MButton>
    </template>
  </MDialog>
</template>
```

### Bare: your own layout inside the dialog shell

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDialog } from '@m3ui-vue/m3ui-vue'

const open = ref(true)
</script>

<template>
  <MDialog v-model="open" bare title="Podgląd etykiety" max-width="360px">
    <img alt="" src="/label-preview.png" class="block w-full" />
  </MDialog>
</template>
```

### Scenario: warehouse worker blocking dialog (no accidental dismissal)

A scan error that must be acknowledged: `persistent` so a stray tap on the scrim does not hide it.

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = defineModel<boolean>({ required: true })
defineProps<{ code: string }>()
</script>

<template>
  <MDialog v-model="open" title="Nieznany kod" persistent>
    <template #icon><MIcon name="error" /></template>
    Kod {{ code }} nie pasuje do żadnego produktu w tym koszyku.
    <template #actions>
      <MButton @click="open = false">Rozumiem</MButton>
    </template>
  </MDialog>
</template>
```

## Pitfalls

- Setting `v-model` to `false` yourself is the only way it closes; an `@update:model-value` handler that ignores the value leaves it stuck open (source: pkg:src/components/MDialog.vue:89-94).
- `persistent` hides the X button and ignores Escape and scrim clicks, so you must provide a closing action in `#actions` or the user is trapped (source: pkg:src/components/MDialog.vue:202; pkg:src/__tests__/MDialog.test.ts:38-45).
- Content is unmounted on close; keep form state in the parent if it must survive (source: pkg:src/components/MDialog.vue:163).
- A `maxWidth` like `420` without a unit is treated as a CSS value by the regex (`^-?[\d.]+[a-z%]*$`) and written as `max-width: 420`, which browsers ignore; write `420px` (inferred from source: pkg:src/components/MDialog.vue:82-87).
- A Tailwind class given to `maxWidth` must exist in the compiled CSS; arbitrary classes only work when Tailwind sees them in your sources (inferred from source: pkg:src/components/MDialog.vue:83).
- Focus handling arrived in 1.11.0; older code that focused a field with `nextTick` keeps working, because a field that already has focus when the dialog opens is left alone (source: pkg:src/composables/_useFocusTrap.ts:84-90; lib@ed784d6:CHANGELOG.md:69).
- `closable` is a library addition to the M3 spec (an AlertDialog has no X button); turn it off for confirm-style dialogs (source: pkg:src/components/MDialog.vue:47-55).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/feedback/MDialog.vue; site: https://m3.material.io/components/dialogs/overview for the spec and https://m3ui.dev/components/feedback/mdialog for the demo.
- Example apps that use it: `circuits`, `feed`, `files`, `flick`, `forge`, `mail`, `music`, `photo`, `shifts`, `travel` (https://m3ui.dev/examples).
