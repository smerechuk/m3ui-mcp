---
name: useNotification
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Notification }
ssr: caveats
since: "0.4.0"
related: [useToast, MAlert, MSnackbar]
keywords: [notification, notifications, dark toast, inverse surface, banner message, app notification, status message, loading notification, powiadomienie, powiadomienia, komunikat aplikacji, ciemny komunikat, stan ładowania, zamykane powiadomienie]
sources:
  - "pkg:src/composables/useNotification.ts"
  - "pkg:src/composables/useToast.ts"
  - "pkg:src/components/MNotificationHost.vue"
  - "pkg:src/components/MSnackbar.vue"
  - "pkg:src/__tests__/hostLocale.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:README.md"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/composables/useNotification.vue"
  - "https://m3ui.dev/composables/usenotification.md"
verified: { by: "v02-motion-feedback-effects", at: "2026-11-27", method: "test-read" }
---

## Summary

A second, plainer queue of transient messages next to `useToast`: same shape (`success`, `error`, `warning`, `info`, `loading`, `update`, `dismiss`), but rendered by an internal host as dark "inverse surface" cards, top-right by default, with a `closable` option (source: pkg:src/composables/useNotification.ts:108-110; pkg:src/composables/useNotification.ts:28; pkg:src/components/MNotificationHost.vue:25-46).

## Usage

- Pick it instead of `useToast` when you want the compact dark card, the top-right corner (desktop admin panels), or no close button on a message. `useToast` is the richer one (variant colours, `color`, number shorthand for duration, error lasts longer).
- Both composables are independent: different lists, different hosts (`#m3-notification-host` and `#m3-toast-host`) and different position refs. Choose one per app to keep the screen coherent (source: pkg:src/composables/useNotification.ts:31-35; pkg:src/composables/useToast.ts:33-35).
- Differences from `useToast` (source: pkg:src/composables/useNotification.ts:45-100):

| | `useToast` | `useNotification` |
|---|---|---|
| Default position | `bottom-center` | `top-right` |
| Default duration | 4000 ms (error 6000) | 3000 ms for every variant |
| Third argument of `show` | `number` or options | options only |
| `color` option | yes | no |
| `closable` option | no (close always shown) | yes, default `true`; `loading()` sets `false` |
| Card style | variant colours | `inverse-surface` for all variants, only the icon is coloured |

## Returns

| Field | Meaning |
|---|---|
| `notifications` | `Ref<Notification[]>`, the live list; module-level, shared by all callers (source: pkg:src/composables/useNotification.ts:27) |
| `position` | `Ref<NotificationPosition>`, default `'top-right'` (source: pkg:src/composables/useNotification.ts:28) |
| `show`, `success`, `error`, `warning`, `info` | Create one and return its numeric `id` (source: pkg:src/composables/useNotification.ts:103-106) |
| `loading(msg, opts?)` | `info` + spinner, no timeout, not closable unless `closable: true` (source: pkg:src/composables/useNotification.ts:99-101) |
| `update(id, patch)`, `dismiss(id)` | Change or remove one (source: pkg:src/composables/useNotification.ts:84-97; pkg:src/composables/useNotification.ts:39-43) |

## Lifecycle and SSR

- The host is mounted on the first `show()` in its own Vue app, as `<div id="m3-notification-host">` in `<body>`; the same arrangement and the same SSR caveats as `useToast`: state is module-level, `show()` on the server still fills the list and starts a timer, so call it only from client code (source: pkg:src/composables/useNotification.ts:30-37; pkg:src/composables/useNotification.ts:58; pkg:src/__tests__/ssr.test.ts:178-189) (inferred from source: pkg:src/composables/useNotification.ts:76-80).
- The close button label follows the `createM3UI()` locale (source: pkg:src/__tests__/hostLocale.test.ts:19-27; lib@9a05736:CHANGELOG.md:581).
- Nuxt: auto-imported as `useM3Notification` (source: nuxt:README.md:81).

## Behavior

- Merging: an identical (`message` + `variant`) non-loading, action-less notification raises `count` and restarts the timer instead of stacking (source: pkg:src/composables/useNotification.ts:61-74).
- `duration: 0` keeps it until dismissed; default 3000 ms (source: pkg:src/composables/useNotification.ts:77).
- `update(id, { loading: false, … })` restarts the timer with `patch.duration ?? 3000`. `closable` is stored when the notification is created, and `loading()` stores `false`, so the finished notification has no close button unless the patch sets `closable: true` (source: pkg:src/composables/useNotification.ts:78-79; pkg:src/composables/useNotification.ts:88-96; pkg:src/composables/useNotification.ts:100; pkg:src/components/MNotificationHost.vue:88-89).
- The action button calls `onClick` and then dismisses (source: pkg:src/components/MNotificationHost.vue:80-87).
- There is no countdown bar and no pause on hover (inferred from source: pkg:src/components/MNotificationHost.vue:66-98).

### Styling

- Every variant uses `bg-inverse-surface text-inverse-on-surface`; the success, warning and error icons have fixed colours (`#4ade80`, `#fcd34d`, `#f87171`), info uses a dimmed `inverse-on-surface`. Shadow `elevation-2`, layer `z-[300]`, width up to `max-w-sm` (source: pkg:src/components/MNotificationHost.vue:14; pkg:src/components/MNotificationHost.vue:25-46; pkg:src/components/MNotificationHost.vue:54; pkg:src/components/MNotificationHost.vue:67).
- No per-notification colour option; the card follows light/dark through the inverse tokens.

### Accessibility

- Close button `aria-label` from locale key `close` (source: pkg:src/components/MNotificationHost.vue:92).
- No `role` or `aria-live` on the host, so announcements to screen readers are not provided by the library (inferred from source: pkg:src/components/MNotificationHost.vue:51-102).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MButton, useNotification } from '@m3ui-vue/m3ui-vue'

const notify = useNotification()
</script>

<template>
  <MButton @click="notify.success('Eksport zakończony')">Eksportuj</MButton>
</template>
```

### Typical: choose the corner once

```vue
<script setup lang="ts">
import { MButton, useNotification } from '@m3ui-vue/m3ui-vue'

const notify = useNotification()
// shared by the whole app; set it once, e.g. in the root layout
notify.position.value = 'bottom-right'

function warn() {
  notify.warning('Zapas poniżej minimum', { duration: 6000 })
}
</script>

<template>
  <MButton variant="tonal" @click="warn">Sprawdź zapas</MButton>
</template>
```

### Advanced: loading, then a closable result

`loading()` is not closable, and `update` keeps that unless told otherwise, so the result patch sets `closable` itself.

```vue
<script setup lang="ts">
import { MButton, useNotification } from '@m3ui-vue/m3ui-vue'

const notify = useNotification()

async function sync() {
  const id = notify.loading('Synchronizuję…')
  try {
    await fetch('/api/sync', { method: 'POST' })
    notify.update(id, { loading: false, variant: 'success', message: 'Zsynchronizowano', closable: true, duration: 4000 })
  } catch {
    notify.update(id, {
      loading: false,
      variant: 'error',
      message: 'Synchronizacja nie powiodła się',
      closable: true,
      duration: 0,
      action: { label: 'Ponów', onClick: sync },
    })
  }
}
</script>

<template>
  <MButton @click="sync">Synchronizuj</MButton>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const notify = useM3Notification()
</script>

<template>
  <MButton @click="notify.info('Dane odświeżone')">Odśwież</MButton>
</template>
```

### Scenario: manager panel

In the manager's `/admin` view on a wide screen the corner is free of scanner controls, so notifications fit top-right (the default). The warehouse phone UI should use `useToast` at the top centre instead.

```vue
<script setup lang="ts">
import { useNotification } from '@m3ui-vue/m3ui-vue'

const notify = useNotification()

function onSynced(count: number) {
  notify.success(`Pobrano zamówień: ${count}`)
}

defineExpose({ onSynced })
</script>

<template>
  <slot />
</template>
```

## Pitfalls

- The `closable: false` default of `loading()` survives `update(…, { loading: false })` (see Behavior).
- Not announced to assistive technology (see Accessibility).
- The 0.4.0 changelog entry mentions a separate notification component; the current package exports none, and the notifications are drawn by an internal host that you cannot place yourself (source: lib@9a05736:CHANGELOG.md:1147; pkg:src/composables/useNotification.ts:2).
- Same-text duplicates merge into a badge (see Behavior).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/composables/useNotification.vue ; site: https://m3ui.dev/composables/usenotification.
