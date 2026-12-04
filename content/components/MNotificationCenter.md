---
name: MNotificationCenter
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MNotificationCenter }
related: [useToast, MTimeline]
keywords: [notifications, inbox, unread, mark as read, dismiss, swipe, notification center, bell, alerts]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MNotificationCenter.vue:65-94"
  - "pkg:src/components/MNotificationCenter.vue:22-36"
  - "pkg:src/composables/useLocale.ts:553-562"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MNotificationCenter` is an inbox of notifications grouped by day (Today, Yesterday, then dates), newest first, with relative times in the app's language, unread items marked, an All / Unread filter, and Mark all as read. A click opens an item and marks it read; a sideways swipe, its dismiss button, or Delete dismisses it. The list is the `v-model`; reading and dismissing mutate it. Place it in a menu, a side sheet, or a full page — the component does not float on its own.

## Usage

### When to use

- As the notification inbox behind a bell icon button, opened in an `MMenu` or `MNavigationDrawer`.
- As a full dedicated notifications page.

### When not to use

- For ephemeral in-app toasts: use `useToast()`.
- For a live feed that auto-fetches new items without user action: manage the `v-model` array yourself.

## Behavior
`modelValue` (required): `InboxNotification[]` — the notification list; each item is `{ id, title, time, body?, read?, icon?, avatar?, color? }`, where `time` (a `Date`, an ISO string or a timestamp) orders and groups the list; there is no `createdAt` (source: pkg:src/components/MNotificationCenter.vue:22-36). Reading or dismissing emits `update:modelValue` with the mutated array. `title` overrides the header label. `filter` toggles the All/Unread chip bar. `dismissible` controls whether the dismiss button appears. `maxHeight` sets a CSS max-height so the list scrolls internally. The other texts ("Mark all as read", "All", "Unread", the empty message, "Today", "Yesterday", the row actions) have no props: they come from the app locale, keys `notifTitle`, `notifMarkAllRead`, `notifAll`, `notifUnread`, `notifEmpty`, `notifToday`, `notifYesterday`, `notifDismiss`, `notifMarkRead`, `notifMarkUnread` (Polish values in the `polish-locale` recipe) (source: pkg:src/composables/useLocale.ts:553-562).

Events: `open(item)` fires when an item is clicked or activated by keyboard; `dismiss(item)` fires when it is swiped or deleted.

Slots: `#item { item }` to replace the default row; `#empty` for the empty-state content.

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MNotificationCenter } from '@m3ui-vue/m3ui-vue'
const notifications = ref<{ id: string; title: string; body?: string; time: Date; read?: boolean }[]>([
  { id: '1', title: 'Order shipped', read: false, time: new Date() },
  { id: '2', title: 'Payment received', body: 'Invoice #4821', read: true, time: new Date(Date.now() - 86400000) },
])
</script>

<template>
  <MNotificationCenter v-model="notifications" @open="console.log('opened', $event)" />
</template>
```

### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
const notifications = ref<{ id: string; title: string; body?: string; time: Date; read?: boolean }[]>([
  { id: '1', title: 'New message', body: 'You have a new message', time: new Date() },
])
</script>
<template>
  <MNotificationCenter
    v-model="notifications"
    @dismiss="(item: any) => (notifications = notifications.filter((n: any) => n.id !== item.id))"
  />
</template>
```

### With dismiss-all action

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MNotificationCenter } from '@m3ui-vue/m3ui-vue'

const notifications = ref<{ id: string; title: string; body?: string; time: Date; read?: boolean }[]>([
  { id: '1', title: 'Deploy finished', body: 'Prod deploy succeeded.', read: false, time: new Date() },
  { id: '2', title: 'Comment', body: 'Alice commented.', read: false, time: new Date() },
])
function dismissAll() { notifications.value = [] }
</script>
<template>
  <MNotificationCenter
    v-model="notifications"
    @dismiss="(item: any) => (notifications = notifications.filter((n: any) => n.id !== item.id))"
  />
</template>
```

## Pitfalls
- `MNotificationCenter` does not float; wrap it in `MMenu` (attached to a bell `MIconButton`) or use it as a full-width panel in a drawer.
- For programmatic toasts, use `useToast()` — that composable does not interact with this component.
- The relative time display (`"5 min ago"`, `"Yesterday"`) uses `Intl.RelativeTimeFormat` and refreshes automatically; it respects the app's locale set via `createM3UI({ locale })`.
- **Hydration mismatch.** Day grouping ("Today" / "Yesterday" / weekday) and the per-item relative time are computed during render with `new Date()`, `Date.now()` and `Intl` in the host time zone, so server and browser can group the same notification differently near midnight or in another time zone, and "5 min ago" can differ between the two renders (source: pkg:src/components/MNotificationCenter.vue:65-94).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/feedback/MNotificationCenter.vue and https://m3ui.dev/components/feedback/mnotificationcenter