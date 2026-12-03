---
id: server-state
title: "Shared state on the server: toasts, notifications, page progress"
titlePl: "Stan współdzielony na serwerze: toasty, powiadomienia, pasek postępu"
summary: "useM3Toast, useM3Notification, useM3PageProgress and the effect composables keep module-level state that every server request shares. Call their actions in the browser only (event handlers, onMounted, client plugins, import.meta.client), never during server rendering, in server middleware or in a fetch hook that also runs on the server."
keywords: [nuxt, nuxt module, moduł nuxt, m3ui nuxt, ssr, shared state, cross-request, toast, notification, page progress, middleware, plugin, import.meta.client, onmounted, usefetch, page:start, stan współdzielony, toast na serwerze, pasek ładowania, wyciek między żądaniami]
options: [composables]
sources:
  - "pkg:src/composables/useToast.ts:23-37"
  - "pkg:src/composables/useToast.ts:53-81"
  - "pkg:src/composables/useNotification.ts:23-37"
  - "pkg:src/composables/usePageProgress.ts:3-23"
  - "pkg:src/components/MPageProgress.vue:34-44"
  - "pkg:src/composables/_ssrState.ts:26-41"
  - "https://nuxt.com/docs/api/advanced/hooks"
verified:
  by: "nuxt-coverage"
  at: "2026-12-03"
  method: source-read
---

# Shared state on the server: toasts, notifications, page progress

## Summary

A few composables keep their state in module-level variables, so on a Node server one list is shared by every request. The theme composables handle this themselves (they report the request's initial state on the server; source: pkg:src/composables/_ssrState.ts:26-41). The message and progress composables do not: calling their actions while the server renders a page pushes into the shared list and starts server timers, and the next request's HTML may render it. Show messages and drive progress from the browser only.

## Details

### Which composables are affected

| Nuxt name | Module-level state | What happens on the server |
|---|---|---|
| `useM3Toast` | `toasts`, `timers`, `nextId` (source: pkg:src/composables/useToast.ts:23-28) | `show()` skips mounting the host (no `document`) but still pushes the toast and starts its `setTimeout` (source: pkg:src/composables/useToast.ts:30-37; pkg:src/composables/useToast.ts:53-81) |
| `useM3Notification` | `notifications`, `timers` (source: pkg:src/composables/useNotification.ts:23-37) | same arrangement as toasts |
| `useM3PageProgress` | `progress`, `isActive`, timers (source: pkg:src/composables/usePageProgress.ts:3-7) | `start()` sets `isActive` and an interval that only `set()` or `done()` clears (source: pkg:src/composables/usePageProgress.ts:15-23) |

Calling `useM3Toast()` itself in `setup` is safe; it only returns the shared helpers. The problem is calling `success()`, `error()`, `start()` and the like while the server renders.

### Where server code runs in Nuxt

On the first request these run on the server as well as in the browser: `<script setup>` top level, `useAsyncData` / `useFetch` handlers and their `onResponse*` hooks, route middleware (`middleware/*.ts`), and universal plugins (`plugins/*.ts` without `.client`). `server/` code (API routes, server middleware) never runs in the browser at all.

### Safe places

- Event handlers (`@click`, `@submit`) and `onMounted`: browser only.
- Client plugins (`plugins/*.client.ts`) and `if (import.meta.client) { … }` blocks.
- Nuxt app hooks registered in a client plugin, for example `page:start` and `page:finish` for a progress bar (source: https://nuxt.com/docs/api/advanced/hooks).
- `MPageProgress` with `auto` (default) is already safe: it registers its router guards in `onMounted` (source: pkg:src/components/MPageProgress.vue:34-44). Place it once in `app.vue` or a layout.

## Examples

### Error toast from a fetch, browser only

```vue
<!-- nuxt -->
<script setup lang="ts">
const toast = useM3Toast()

const { data, refresh } = await useFetch('/api/orders', {
  onResponseError({ response }) {
    // This hook also runs on the server during the first render: only the browser shows toasts
    if (import.meta.client) toast.error(`Nie udało się pobrać zamówień (${response.status})`)
  },
})

async function retry() {
  await refresh()
  toast.success('Odświeżono')
}
</script>

<template>
  <MButton icon="refresh" @click="retry">Odśwież</MButton>
  <pre>{{ data }}</pre>
</template>
```

### Page progress driven by Nuxt hooks

```ts
// plugins/page-progress.client.ts
export default defineNuxtPlugin((nuxtApp) => {
  const progress = useM3PageProgress()
  nuxtApp.hook('page:start', () => progress.start())
  nuxtApp.hook('page:finish', () => progress.done())
})
```

```vue
<!-- nuxt -->
<template>
  <MPageProgress :auto="false" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
```

## Pitfalls

- A toast shown from `<script setup>` top level appears for another user's request, or after a delay on the next page: move it to `onMounted`, a handler, or guard it with `import.meta.client`.
- `useM3PageProgress().start()` in route middleware runs on the server on the first request and leaves a server interval running until `done()`; use a client plugin with `page:start` / `page:finish` or `MPageProgress` with `auto`.
- Do not combine `MPageProgress` `auto` with your own `page:start` plugin: both drive the same shared bar.
- `server/api` handlers cannot show toasts at all; return an error status and show the toast in the client.
