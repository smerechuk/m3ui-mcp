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
  - "lib@cdd6293:CHANGELOG.md"
  - "docs@e5c48b9:src/pages/composables/useNotification.vue"
  - "https://m3ui.dev/composables/usenotification.md"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "source-read" }
---

## Summary

A second, plainer queue of transient messages next to `useToast`: same shape (`success`, `error`, `warning`, `info`, `loading`, `update`, `dismiss`), but rendered by an internal host as dark "inverse surface" cards, top-right by default, with a `closable` option (source: pkg:src/composables/useNotification.ts:119-121; pkg:src/composables/useNotification.ts:31; pkg:src/components/MNotificationHost.vue:31-52).

## Usage

- Pick it instead of `useToast` when you want the compact dark card, the top-right corner (desktop admin panels), or no close button on a message. `useToast` is the richer one (variant colours, `color`, number shorthand for duration, error lasts longer).
- Both composables are independent: different lists, different hosts (`#m3-notification-host` and `#m3-toast-host`) and different position refs. Choose one per app to keep the screen coherent (source: pkg:src/composables/useNotification.ts:34-38; pkg:src/composables/useToast.ts:40-42).
- Differences from `useToast` (source: pkg:src/composables/useNotification.ts:47-101):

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
| `notifications` | `Ref<Notification[]>`, the live list; module-level, shared by all callers (source: pkg:src/composables/useNotification.ts:30) |
| `position` | `Ref<NotificationPosition>`, default `'top-right'` (source: pkg:src/composables/useNotification.ts:31) |
| `show`, `success`, `error`, `warning`, `info` | Create one and return its numeric `id` (source: pkg:src/composables/useNotification.ts:104-107) |
| `loading(msg, opts?)` | `info` + spinner, no timeout, not closable unless `closable: true` (source: pkg:src/composables/useNotification.ts:100-102) |
| `update(id, patch)`, `dismiss(id)` | Change or remove one (source: pkg:src/composables/useNotification.ts:86-98; pkg:src/composables/useNotification.ts:42-45) |

## Lifecycle and SSR

- The host is mounted on the first `show()` in its own Vue app, as `<div id="m3-notification-host">` in `<body>`; the same arrangement as `useToast`: state is module-level. Since 1.11.0 `show()` and the helpers do nothing on the server and return `-1` (an id nothing matches), so a notification called during SSR cannot leak into another request; call it from client code (source: pkg:src/composables/useNotification.ts:33-40; pkg:src/composables/useNotification.ts:60-63; pkg:src/__tests__/ssr.test.ts:288-298).
- The close button label follows the `createM3UI()` locale (source: pkg:src/__tests__/hostLocale.test.ts:19-27; lib@cdd6293:CHANGELOG.md:1436).
- Nuxt: auto-imported as `useM3Notification` (source: nuxt:README.md:101).

## Behavior

- Merging: an identical (`message` + `variant`) non-loading, action-less notification raises `count` and restarts the timer instead of stacking (source: pkg:src/composables/useNotification.ts:66-76).
- `duration: 0` keeps it until dismissed; default 3000 ms (source: pkg:src/composables/useNotification.ts:79).
- `update(id, { loading: false, … })` restarts the timer with `patch.duration ?? 3000`. `closable` is stored when the notification is created, and `loading()` stores `false`, so the finished notification has no close button unless the patch sets `closable: true` (source: pkg:src/composables/useNotification.ts:80-81; pkg:src/composables/useNotification.ts:90-97; pkg:src/composables/useNotification.ts:101; pkg:src/components/MNotificationHost.vue:106-107).
- The action button calls `onClick` and then dismisses (source: pkg:src/components/MNotificationHost.vue:98-105).
- There is no countdown bar and no pause on hover (inferred from source: pkg:src/components/MNotificationHost.vue:84-116).

### Styling

- Every variant uses `bg-inverse-surface text-inverse-on-surface`; the success, warning and error icons use the `success-container`, `warning-container` and `error-container` roles (fixed hex colours before 1.11.0), info uses a dimmed `inverse-on-surface`. Shadow `elevation-2`, layer `z-[300]`, width up to `max-w-sm` (source: pkg:src/components/MNotificationHost.vue:20; pkg:src/components/MNotificationHost.vue:31-52; pkg:src/components/MNotificationHost.vue:72; pkg:src/components/MNotificationHost.vue:85).
- No per-notification colour option; the card follows light/dark through the inverse tokens.

### Accessibility

- Close button `aria-label` from locale key `close` (source: pkg:src/components/MNotificationHost.vue:110).
- No `role` or `aria-live` on the host, so announcements to screen readers are not provided by the library (inferred from source: pkg:src/components/MNotificationHost.vue:57-120).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MButton, useNotification } from '@m3ui-vue/m3ui-vue'

const notify = useNotification()
</script>

<template>
  <MButton @click="notify.success('Export finished')">Export</MButton>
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
  notify.warning('Stock below minimum', { duration: 6000 })
}
</script>

<template>
  <MButton variant="tonal" @click="warn">Check stock</MButton>
</template>
```

### Advanced: loading, then a closable result

`loading()` is not closable, and `update` keeps that unless told otherwise, so the result patch sets `closable` itself.

```vue
<script setup lang="ts">
import { MButton, useNotification } from '@m3ui-vue/m3ui-vue'

const notify = useNotification()

async function sync() {
  const id = notify.loading('Syncing…')
  try {
    await fetch('/api/sync', { method: 'POST' })
    notify.update(id, { loading: false, variant: 'success', message: 'Synced', closable: true, duration: 4000 })
  } catch {
    notify.update(id, {
      loading: false,
      variant: 'error',
      message: 'Sync failed',
      closable: true,
      duration: 0,
      action: { label: 'Retry', onClick: sync },
    })
  }
}
</script>

<template>
  <MButton @click="sync">Sync</MButton>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const notify = useM3Notification()
</script>

<template>
  <MButton @click="notify.info('Data refreshed')">Refresh</MButton>
</template>
```

### Scenario: manager panel

In the manager's `/admin` view on a wide screen the corner is free of scanner controls, so notifications fit top-right (the default). The warehouse phone UI should use `useToast` at the top centre instead.

```vue
<script setup lang="ts">
import { useNotification } from '@m3ui-vue/m3ui-vue'

const notify = useNotification()

function onSynced(count: number) {
  notify.success(`Orders fetched: ${count}`)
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
- The 0.4.0 changelog entry mentions a separate notification component; the current package exports none, and the notifications are drawn by an internal host that you cannot place yourself (source: lib@cdd6293:CHANGELOG.md:2002; pkg:src/composables/useNotification.ts:3).
- Same-text duplicates merge into a badge (see Behavior).

## Demo

- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/composables/useNotification.vue ; site: https://m3ui.dev/composables/usenotification.
