---
name: useNotification
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Notification }
ssr: caveats
since: "0.4.0"
related: [useToast, MAlert, MSnackbar]
keywords: [notification, notifications, dark toast, inverse surface, banner message, app notification, status message, loading notification]
sources:
  - "pkg:src/composables/useNotification.ts"
  - "pkg:src/composables/useToast.ts"
  - "pkg:src/components/MNotificationHost.vue"
  - "pkg:src/components/MSnackbar.vue"
  - "pkg:src/__tests__/hostLocale.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:README.md"
  - "lib@ed784d6:CHANGELOG.md"
  - "docs@a6729cf:src/pages/composables/useNotification.vue"
  - "https://m3ui.dev/composables/usenotification.md"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "source-read" }
---

## Summary

A second, plainer queue of transient messages next to `useToast`: same shape (`success`, `error`, `warning`, `info`, `loading`, `update`, `dismiss`), but rendered by an internal host as dark "inverse surface" cards, top-right by default, with a `closable` option (source: pkg:src/composables/useNotification.ts:111-113; pkg:src/composables/useNotification.ts:28; pkg:src/components/MNotificationHost.vue:25-46).

## Usage

- Pick it instead of `useToast` when you want the compact dark card, the top-right corner (desktop admin panels), or no close button on a message. `useToast` is the richer one (variant colours, `color`, number shorthand for duration, error lasts longer).
- Both composables are independent: different lists, different hosts (`#m3-notification-host` and `#m3-toast-host`) and different position refs. Choose one per app to keep the screen coherent (source: pkg:src/composables/useNotification.ts:31-35; pkg:src/composables/useToast.ts:37-39).
- Differences from `useToast` (source: pkg:src/composables/useNotification.ts:45-103):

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
| `show`, `success`, `error`, `warning`, `info` | Create one and return its numeric `id` (source: pkg:src/composables/useNotification.ts:106-109) |
| `loading(msg, opts?)` | `info` + spinner, no timeout, not closable unless `closable: true` (source: pkg:src/composables/useNotification.ts:102-104) |
| `update(id, patch)`, `dismiss(id)` | Change or remove one (source: pkg:src/composables/useNotification.ts:87-100; pkg:src/composables/useNotification.ts:39-43) |

## Lifecycle and SSR

- The host is mounted on the first `show()` in its own Vue app, as `<div id="m3-notification-host">` in `<body>`; the same arrangement as `useToast`: state is module-level. Since 1.11.0 `show()` and the helpers do nothing on the server and return `-1` (an id nothing matches), so a notification called during SSR cannot leak into another request; call it from client code (source: pkg:src/composables/useNotification.ts:30-37; pkg:src/composables/useNotification.ts:58-61; pkg:src/__tests__/ssr.test.ts:202-212).
- The close button label follows the `createM3UI()` locale (source: pkg:src/__tests__/hostLocale.test.ts:19-27; lib@ed784d6:CHANGELOG.md:793).
- Nuxt: auto-imported as `useM3Notification` (source: nuxt:README.md:83).

## Behavior

- Merging: an identical (`message` + `variant`) non-loading, action-less notification raises `count` and restarts the timer instead of stacking (source: pkg:src/composables/useNotification.ts:64-77).
- `duration: 0` keeps it until dismissed; default 3000 ms (source: pkg:src/composables/useNotification.ts:80).
- `update(id, { loading: false, … })` restarts the timer with `patch.duration ?? 3000`. `closable` is stored when the notification is created, and `loading()` stores `false`, so the finished notification has no close button unless the patch sets `closable: true` (source: pkg:src/composables/useNotification.ts:81-82; pkg:src/composables/useNotification.ts:91-99; pkg:src/composables/useNotification.ts:103; pkg:src/components/MNotificationHost.vue:88-89).
- The action button calls `onClick` and then dismisses (source: pkg:src/components/MNotificationHost.vue:80-87).
- There is no countdown bar and no pause on hover (inferred from source: pkg:src/components/MNotificationHost.vue:66-98).

### Styling

- Every variant uses `bg-inverse-surface text-inverse-on-surface`; the success, warning and error icons use the `success-container`, `warning-container` and `error-container` roles (fixed hex colours before 1.11.0), info uses a dimmed `inverse-on-surface`. Shadow `elevation-2`, layer `z-[300]`, width up to `max-w-sm` (source: pkg:src/components/MNotificationHost.vue:14; pkg:src/components/MNotificationHost.vue:25-46; pkg:src/components/MNotificationHost.vue:54; pkg:src/components/MNotificationHost.vue:67).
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
- The 0.4.0 changelog entry mentions a separate notification component; the current package exports none, and the notifications are drawn by an internal host that you cannot place yourself (source: lib@ed784d6:CHANGELOG.md:1359; pkg:src/composables/useNotification.ts:2).
- Same-text duplicates merge into a badge (see Behavior).

## Demo

- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/composables/useNotification.vue ; site: https://m3ui.dev/composables/usenotification.
