---
name: useToast
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Toast }
ssr: caveats
since: "0.1.0"
related: [useNotification, MAlert, MProgressBar, useConfetti, MSnackbar]
keywords: [toast, snackbar, message, feedback, undo, transient, notification, loading toast, success message, error message]
sources:
  - "pkg:src/composables/useToast.ts"
  - "pkg:src/composables/useNotification.ts"
  - "pkg:src/components/MSnackbar.vue"
  - "pkg:src/__tests__/hostLocale.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:README.md"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/composables/useToast.vue"
  - "docs@a6d865f:scripts/generate-llms.mjs"
  - "https://m3.material.io/components/snackbar/overview"
  - "https://m3ui.dev/composables/usetoast.md"
verified: { by: "v02-motion-feedback-effects", at: "2026-11-27", method: "test-read" }
---

## Summary

Transient messages ("snackbars") from code, with no component to place: `useToast()` returns a shared list and helpers (`success`, `error`, `warning`, `info`, `loading`, `update`, `dismiss`), and the library draws them as `MSnackbar` in a host it mounts itself (source: pkg:src/composables/useToast.ts:108-110; pkg:src/composables/useToast.ts:30-37). You place no host component, in Vue and in Nuxt (`useM3Toast()` there) alike: the first toast mounts it.

## Usage

- Use it for short feedback after an action ("saved", "scan not recognised") and for an undo or retry action next to the message. For a message that belongs inside the page and stays, use `MAlert`; for a progress that the user waits on, a `loading` toast (below) or `MProgressBar`.
- Each helper returns the toast's numeric `id`; keep it to `update(id, …)` or `dismiss(id)` later (source: pkg:src/composables/useToast.ts:53-82).
- `show(message, variant, options)` is the general form; the third argument may be just a number of milliseconds (source: pkg:src/composables/useToast.ts:56-59).
- The M3 counterpart is the snackbar (https://m3.material.io/components/snackbar/overview). M3UI's toast always shows a close button and a countdown bar, and supports four variants and a count badge, which go beyond the plain M3 snackbar (inferred from source: pkg:src/components/MSnackbar.vue:98-159).

## Returns

| Field | Meaning |
|---|---|
| `toasts` | `Ref<Toast[]>`, the live list the host renders. Module-level: the same array for every caller (source: pkg:src/composables/useToast.ts:27) |
| `position` | `Ref<ToastPosition>`: `'top-left'`, `'top-center'`, `'top-right'`, `'bottom-left'`, `'bottom-center'` (default), `'bottom-right'`; assign to move all toasts (source: pkg:src/composables/useToast.ts:5-7; pkg:src/composables/useToast.ts:28; pkg:src/components/MSnackbar.vue:23-38) |
| `show`, `success`, `error`, `warning`, `info` | `(message, options?)` create a toast and return its `id`. `options` is a number (the duration) or `ToastOptions`: `{ duration?: number, loading?: boolean, action?: { label: string, onClick: () => void }, icon?: string \| null, color?: string }` (source: pkg:src/composables/useToast.ts:9; pkg:src/composables/useToast.ts:45-51; pkg:src/composables/useToast.ts:103-106) |
| `loading(msg, opts?)` | An `info` toast with a spinner that never times out until you `update` or `dismiss` it (source: pkg:src/composables/useToast.ts:99-101; pkg:src/composables/useToast.ts:78) |
| `update(id, patch)` | Merges `patch` into the toast; unknown `id` is ignored (source: pkg:src/composables/useToast.ts:84-97) |
| `dismiss(id)` | Removes the toast and cancels its timer (source: pkg:src/composables/useToast.ts:39-43) |

## Lifecycle and SSR

- The host is created lazily on the first `show()`, not on `useToast()`: a `<div id="m3-toast-host">` appended to `<body>` with its own small Vue app that renders `MSnackbar`. You never place the component (source: pkg:src/composables/useToast.ts:30-37; pkg:src/composables/useToast.ts:58). The `MSnackbar` doc comment says "the first time `useToast()` is called"; the code does it in `show()` (conflict: code wins).
- Because the host is a separate app, it does not see your app's `provide`. The library works around this for the locale: the close button label follows the locale given to `createM3UI()` (source: pkg:src/__tests__/hostLocale.test.ts:19-27; lib@63e26b0:CHANGELOG.md:724). Nothing else from your app context (other providers, i18n plugins) reaches the toast (inferred from source: pkg:src/composables/useToast.ts:36).
- On the server `useToast()` works in `setup` (tested), and `ensureMounted` does nothing without `document`, but `show()` still pushes into the module-level list and starts a `setTimeout`. That state is shared by all requests, so call `show` only from client code (event handlers, `onMounted`) (source: pkg:src/__tests__/ssr.test.ts:184-195) (inferred from source: pkg:src/composables/useToast.ts:31; pkg:src/composables/useToast.ts:77-80).
- Nuxt: auto-imported as `useM3Toast` (module prefix `M3`) (source: nuxt:README.md:80).

## Behavior

- Default duration is 4000 ms, 6000 ms for `error`; `duration: 0` keeps it until dismissed; a loading toast has duration 0 (source: pkg:src/composables/useToast.ts:78-80).
- Identical toasts merge: a new non-loading, action-less toast with the same `message` and `variant` as an existing one does not stack; it raises `count` (a badge shows from 2) and restarts that toast's timer. A toast with an `action` or `loading` never merges (source: pkg:src/composables/useToast.ts:62-75; pkg:src/components/MSnackbar.vue:99-108).
- `update(id, { loading: false, … })` is the way to finish a loading toast: it restarts the timer with `patch.duration ?? 4000` (so an error that finishes this way gets 4000, not 6000; pass `duration`). `update` without a `loading` key changes fields only and does not touch the timer (source: pkg:src/composables/useToast.ts:84-97).
- The action button calls `onClick`, then dismisses that toast (source: pkg:src/components/MSnackbar.vue:128-140).
- `icon: null` hides the icon, a string is a Material Symbols name, unset uses `info`, `check_circle`, `warning` or `error` by variant; `color` replaces the variant colours with a solid background and white text (source: pkg:src/components/MSnackbar.vue:112-122; lib@63e26b0:CHANGELOG.md:1224).
- Stacked toasts are not capped, and a toast does not pause while hovered or focused (inferred from source: pkg:src/composables/useToast.ts:77-80; pkg:src/components/MSnackbar.vue:95-163).

### Styling

- `info` and `error` use theme roles (`secondary-container`, `error-container`), so they follow light/dark and an `MScheme`'s palette. `success` and `warning` use fixed green and yellow colours inside the component, not tokens (source: pkg:src/components/MSnackbar.vue:50-88). Use `color` only when a brand colour is required; it bypasses contrast handling (inferred from source: pkg:src/components/MSnackbar.vue:112-113).
- Layer `z-[300]`, width up to `max-w-xs` (20rem), `pointer-events-none` on the container and enabled on each toast; the enter and leave motion is CSS in the component (source: pkg:src/components/MSnackbar.vue:24; pkg:src/components/MSnackbar.vue:98; pkg:src/components/MSnackbar.vue:111).
- There is no prop or option to restyle it per toast beyond `color` and `icon`.

### Accessibility

- The close button has `aria-label` from the locale key `close` (source: pkg:src/components/MSnackbar.vue:146).
- The template has no `role="status"`, `role="alert"` or `aria-live`, so a screen reader may not announce a toast when it appears. If a message is the only confirmation of an action, also show it in an element your page marks as live (inferred from source: pkg:src/components/MSnackbar.vue:95-163).
- The countdown bar is decorative; the auto-dismiss time cannot be paused, so do not put information the user must read slowly into a timed toast (inferred from source: pkg:src/components/MSnackbar.vue:154-159).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MButton, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
</script>

<template>
  <MButton @click="toast.success('Zapisano zmiany')">Zapisz</MButton>
</template>
```

### Typical: error with a retry action

```vue
<script setup lang="ts">
import { MButton, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()

async function save() {
  try {
    await fetch('/api/save', { method: 'POST' })
    toast.success('Zapisano')
  } catch {
    // an action prevents merging with an identical toast and the click dismisses it
    toast.error('Nie udało się zapisać', {
      duration: 0,
      action: { label: 'Ponów', onClick: save },
    })
  }
}
</script>

<template>
  <MButton @click="save">Zapisz</MButton>
</template>
```

### Advanced: loading toast that becomes the result, with undo

`loading` returns an id; `update` with `loading: false` turns it into the outcome and restarts the timer. The position is shared state, set once for the whole app.

```vue
<script setup lang="ts">
import { MButton, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
toast.position.value = 'top-center'

async function archive(id: string) {
  const t = toast.loading('Archiwizuję…')
  try {
    await fetch(`/api/items/${id}/archive`, { method: 'POST' })
    toast.update(t, {
      loading: false,
      variant: 'success',
      message: 'Zarchiwizowano',
      duration: 8000,
      action: { label: 'Cofnij', onClick: () => fetch(`/api/items/${id}/restore`, { method: 'POST' }) },
    })
  } catch {
    toast.update(t, { loading: false, variant: 'error', message: 'Nie udało się zarchiwizować', duration: 6000 })
  }
}
</script>

<template>
  <MButton variant="outlined" @click="archive('a1')">Archiwizuj</MButton>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const toast = useM3Toast()
</script>

<template>
  <MButton @click="toast.info('Skopiowano numer')">Kopiuj</MButton>
</template>
```

### Scenario: scan feedback on the warehouse phone

One short message per scan; an unknown code stays until the picker acts. Texts in Polish; no sample data beyond the scanned code the caller passes in.

```vue
<script setup lang="ts">
import { useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
toast.position.value = 'top-center' // keep the bottom edge free for the primary action

function onScanned(code: string, found: boolean, rescan: () => void) {
  if (found) {
    toast.success(`Zeskanowano ${code}`, { duration: 1500 })
    return
  }
  toast.error(`Nie znaleziono kodu ${code}`, {
    duration: 0,
    action: { label: 'Skanuj ponownie', onClick: rescan },
  })
}

defineExpose({ onScanned })
</script>

<template>
  <slot />
</template>
```

## Pitfalls

- Toasts are not announced to assistive technology by the library (see Accessibility); do not rely on them alone for critical errors.
- Repeating the same message quickly shows a count badge instead of a new toast; add detail to the message (the code, the item) when each occurrence matters (source: pkg:src/composables/useToast.ts:62-75).
- A message with an `action` never merges, so a loop that fires an action toast stacks without limit (inferred from source: pkg:src/composables/useToast.ts:63).
- `update(id, { loading: false })` without `duration` uses 4000 ms whatever the variant; `loading` toasts still show the close button (source: pkg:src/composables/useToast.ts:91; pkg:src/components/MSnackbar.vue:142-151).
- The host app has no access to your providers; do not expect custom i18n or injected services inside a toast (inferred from source: pkg:src/composables/useToast.ts:36).
- `useToast` and `useNotification` are separate lists with separate hosts; both can be on screen at once at different default positions (source: pkg:src/composables/useToast.ts:28; pkg:src/composables/useNotification.ts:28).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/composables/useToast.vue ; site: https://m3ui.dev/composables/usetoast. The page also hosts `MSnackbar` (source: docs@a6d865f:scripts/generate-llms.mjs:246).
