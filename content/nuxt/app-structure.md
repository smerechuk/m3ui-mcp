---
id: app-structure
title: "App structure in Nuxt: app.vue, layouts, navigation and links"
titlePl: "Struktura aplikacji w Nuxt: app.vue, layouty, nawigacja i linki"
summary: "Where the app frame goes in a Nuxt app (MNavigationSuite or MScaffold in a layout, MPageProgress once in app.vue), how navigation items with `to` become RouterLinks through Nuxt's router, and why the route, not v-model, should drive the selected destination."
keywords: [nuxt, nuxt module, moduł nuxt, m3ui nuxt, app.vue, layout, nuxtlayout, nuxtpage, nuxtlink, routerlink, navigation, navigation suite, scaffold, useroute, links, struktura aplikacji, układ, nawigacja, linki, szkielet aplikacji]
options: [cookies, viewportHints]
sources:
  - "pkg:src/composables/_useItemLink.ts:12-18"
  - "pkg:src/components/MPageProgress.vue:34-44"
  - "nuxt:dist/runtime/plugin.js:15-19"
  - "nuxt:dist/runtime/plugin.js:29-40"
verified:
  by: "nuxt-coverage"
  at: "2026-12-03"
  method: source-read
---

# App structure in Nuxt: app.vue, layouts, navigation and links

## Summary

Put the app frame (`MNavigationSuite` for adaptive bottom-bar/rail navigation, or `MScaffold` for a top bar, bottom bar and FAB) in a Nuxt layout, and keep `app.vue` to `NuxtLayout` + `NuxtPage` plus app-wide pieces such as `MPageProgress`. Navigation items with `to` render as `RouterLink`, which in Nuxt is the app's router, so links work without `NuxtLink` (source: pkg:src/composables/_useItemLink.ts:12-18).

## Details

### Links

- Navigation items (`MNavigationSuite`, `MNavigationRail`, `MShortNavigationBar`) with `to` render a `RouterLink` when the app has vue-router, a plain `<a href>` without it, and a `<button>` without `to` (source: pkg:src/composables/_useItemLink.ts:12-18). Nuxt installs vue-router, so `to` gives real links (middle-click, new tab, `aria-current`).
- `MButton` also accepts `to` (string or route object) for a link styled as a button.
- These are `RouterLink`s, not `NuxtLink`s: Nuxt's link prefetching does not apply to them. Where prefetching matters, wrap your own markup in `<NuxtLink>`.

### The selected destination

Derive the selected item from `useRoute()` and pass it as `:model-value`; let `to` do the navigation. A `v-model` kept in a separate ref drifts from the URL after back/forward navigation or a direct link.

### Adaptive layouts on the server

`MNavigationSuite`, `MListDetail` and `MSupportingPane` choose their layout from the window size. The module gives the server that size from the `m3-viewport` cookie (or client hints, or a device guess) and hands it to the library as `initialState.viewport` (source: nuxt:dist/runtime/plugin.js:15-19; nuxt:dist/runtime/plugin.js:29-40), so keep `cookies` on. See `get_setup({"target":"nuxt","topic":"ssr-and-hydration"})`.

### App-wide pieces

- `MPageProgress` once, in `app.vue` (it wires itself to the router on mount; source: pkg:src/components/MPageProgress.vue:34-44).
- Toasts need no host component: `useM3Toast()` mounts its own (see topic `server-state` for where to call it).

## Examples

### app.vue

```vue
<!-- nuxt -->
<template>
  <MPageProgress />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
```

### layouts/default.vue with adaptive navigation

```vue
<!-- nuxt -->
<script setup lang="ts">
const route = useRoute()

const items = [
  { value: '/orders', label: 'Zamówienia', icon: 'receipt_long', to: '/orders' },
  { value: '/pick', label: 'Zbieranie', icon: 'shopping_basket', to: '/pick' },
  { value: '/settings', label: 'Ustawienia', icon: 'settings', to: '/settings' },
]

// The route decides the selected destination; `to` navigates
const current = computed(() => items.find((i) => route.path.startsWith(i.value))?.value ?? '')
</script>

<template>
  <MNavigationSuite :model-value="current" :items="items" class="h-dvh">
    <slot />
  </MNavigationSuite>
</template>
```

### A page with its own top app bar

```vue
<!-- nuxt -->
<script setup lang="ts">
definePageMeta({ layout: 'default' })
</script>

<template>
  <MScaffold class="h-full">
    <template #topBar="{ scrollTarget }">
      <MTopAppBar title="Zamówienia" scroll-behavior="enter-always" :scroll-target="scrollTarget" />
    </template>
    <div class="p-4">
      <p class="text-body-large">Lista zamówień</p>
    </div>
  </MScaffold>
</template>
```

## Pitfalls

- `MNavigationSuite` and `MScaffold` have no size of their own: give the outer one the screen height (`class="h-dvh"`), and the inner one `h-full`.
- A layout that branches on the window size in its own template (not through the adaptive components) renders compact on the server on a first visit; prefer the adaptive components, which get the cookie or guessed size.
- Two progress drivers (`MPageProgress` with `auto` and a `page:start` plugin) fight over the same shared bar.
