---
name: useConfirm
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Confirm }
ssr: ok
since: "1.11.0"
related: [MConfirmDialog, MDialog, useToast, MButton]
keywords: [confirm, confirmation, are you sure, promise dialog, programmatic dialog, await confirm, delete confirmation, destructive action, confirm helper, usem3confirm]
sources:
  - "pkg:src/composables/useConfirm.ts"
  - "pkg:src/components/MConfirmDialog.vue"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/useConfirm.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:README.md"
  - "lib@cdd6293:CHANGELOG.md"
  - "docs@e5c48b9:src/pages/composables/useConfirm.vue"
  - "https://m3.material.io/components/dialogs/overview"
  - "pkg:src/components/MBottomSheet.vue"
  - "pkg:src/components/MDialog.vue"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "source-read" }
---

## Summary

"Are you sure?" from code: `const { confirm } = useConfirm()`, then `await confirm({ title, message, … })` opens an `MConfirmDialog` and resolves `true` (confirmed) or `false` (Cancel, Escape, the close button or the scrim). Nothing goes in your template: like `useToast`, the dialog mounts its own host the first time it is needed (source: pkg:src/composables/useConfirm.ts:100-116; lib@cdd6293:CHANGELOG.md:685).

## Usage

- Use it for a destructive or irreversible step that needs one sentence of explanation; reversible actions are better done at once with Undo in a toast (https://m3.material.io/components/dialogs/overview).
- Callable in any client code: a component handler, a store action, a router guard (source: docs@e5c48b9:src/pages/composables/useConfirm.vue:43-47).
- In Nuxt it is auto-imported as `useM3Confirm()`; `useConfirm` there needs an explicit import from `@m3ui-vue/m3ui-vue` (source: nuxt:README.md:99).
- When you need a richer dialog (a form, an icon, three outcomes), build it with `MDialog`; this composable only takes the fields below (source: pkg:src/composables/useConfirm.ts:4-20).

## Returns

`useConfirm()` returns `{ confirm }`; `confirm(options: ConfirmOptions): Promise<boolean>` (source: pkg:src/composables/useConfirm.ts:104-116).

| `ConfirmOptions` field | Meaning |
|---|---|
| `title: string` | Dialog title (required) |
| `message: string` | The question or what will happen, plain text (required) |
| `confirmLabel?: string` | Confirm button label; locale `confirm` when omitted |
| `cancelLabel?: string` | Cancel button label; locale `cancel` when omitted |
| `danger?: boolean` | Error colour on the confirm button |
| `onConfirm?: () => unknown` | Work to run with the dialog still open; the button spins until it settles, then the promise resolves `true`. If it throws, the dialog stays open to retry or cancel |

(source: pkg:src/composables/useConfirm.ts:4-20). `ConfirmOptions` is exported as a type (source: pkg:src/index.ts:32-33).

## Lifecycle and SSR

- Module-level state, one host for the whole app: the first `confirm()` appends `<div id="m3-confirm-host">` to `<body>` and mounts a small app of its own that renders `MConfirmDialog` (source: pkg:src/composables/useConfirm.ts:28-37; pkg:src/composables/useConfirm.ts:62-69).
- Because the host is a separate app, it does not see your app's `provide` or plugins; the locale still reaches it, since `createM3UI()` stores it for such hosts (source: pkg:src/composables/useLocale.ts:3578-3586).
- On the server `confirm()` resolves `false` at once and mounts nothing (source: pkg:src/composables/useConfirm.ts:104-105).

## Behavior

- One dialog at a time: a call made while one is open waits in a queue and opens after the previous one has closed and its leave animation (180 ms) has played (source: pkg:src/composables/useConfirm.ts:71-83; pkg:src/__tests__/useConfirm.test.ts:13-28).
- Without `onConfirm`, Confirm closes the dialog and resolves `true` (source: pkg:src/composables/useConfirm.ts:86-90).
- With `onConfirm`, the confirm button shows its spinner and Cancel is disabled; Escape, the scrim and the close button are ignored while it runs. When it resolves, the dialog closes and the promise resolves `true`; when it throws, the dialog stays open, the spinner stops, and the error is swallowed, so report it inside `onConfirm` (for example with a toast) (source: pkg:src/composables/useConfirm.ts:55; pkg:src/composables/useConfirm.ts:86-98; pkg:src/__tests__/useConfirm.test.ts:30-47).
- Focus, Escape and the scrim behave as in `MDialog`: focus lands on Cancel (the first button), Tab stays inside, focus returns to the opener (see `MConfirmDialog`).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MButton, useConfirm } from '@m3ui-vue/m3ui-vue'

const { confirm } = useConfirm()

async function remove() {
  if (await confirm({ title: 'Delete the location?', message: 'This cannot be undone.', confirmLabel: 'Delete', danger: true })) {
    console.log('deleted')
  }
}
</script>

<template>
  <MButton color="error" variant="tonal" @click="remove">Delete</MButton>
</template>
```

### Typical: the request runs inside the dialog

```vue
<script setup lang="ts">
import { MButton, useConfirm, useToast } from '@m3ui-vue/m3ui-vue'

const { confirm } = useConfirm()
const toast = useToast()

async function releaseBasket(id: string) {
  const ok = await confirm({
    title: 'Release the basket?',
    message: 'Picked items go back to the pool.',
    confirmLabel: 'Release',
    cancelLabel: 'Back',
    danger: true,
    onConfirm: async () => {
      const res = await fetch(`/api/baskets/${id}/release`, { method: 'POST' })
      if (!res.ok) {
        toast.error('Could not release the basket')
        throw new Error(String(res.status)) // keeps the dialog open
      }
    },
  })
  if (ok) toast.success('Basket released')
}
</script>

<template>
  <MButton variant="outlined" @click="releaseBasket('K-12')">Release basket</MButton>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const { confirm } = useM3Confirm()

async function leave() {
  if (await confirm({ title: 'Stop packing?', message: 'Unsaved items will be lost.', confirmLabel: 'Stop' })) {
    await navigateTo('/')
  }
}
</script>

<template>
  <MButton variant="text" @click="leave">Leave</MButton>
</template>
```

## Pitfalls

- `message` is plain text: no HTML, and line breaks collapse (see `MConfirmDialog`).
- The dialog is `MDialog` at `z-50`, under open bottom and side sheets (`z-200`); confirm after closing the sheet, not from inside it (source: pkg:src/components/MDialog.vue:252; pkg:src/components/MBottomSheet.vue:363).
- An error thrown from `onConfirm` never reaches the caller: the promise stays pending until the user confirms again or cancels (source: pkg:src/composables/useConfirm.ts:86-98).
- Without a locale the default buttons are English "Cancel" / "Confirm"; pass labels or install a locale preset (source: pkg:src/components/MConfirmDialog.vue:69-72).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/6fd42e958c0616c51b62f3bde66eb9bc8319a5ed/src/pages/composables/useConfirm.vue; site: https://m3ui.dev/composables/useconfirm.
