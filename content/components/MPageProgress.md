---
name: MPageProgress
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.6.2"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MPageProgress }
related: [usePageProgress, MProgressBar, MLoadingOverlay, MLoadingIndicator, MSnackbar]
keywords: [page progress, top loading bar, route loading, nprogress, navigation progress, loading bar, pasek ładowania strony, pasek na górze, nawigacja, przejście między stronami, ładowanie strony, postęp strony]
sources:
  - "pkg:src/components/MPageProgress.vue"
  - "pkg:src/composables/usePageProgress.ts"
  - "pkg:src/__tests__/usePageProgress.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/feedback/MPageProgress.vue"
verified: { by: "c13-feedback", at: "2026-11-27", method: "test-read" }
---

## Summary

A thin bar fixed to the top or bottom edge of the viewport that shows page-level loading: it trickles forward when work starts and completes and fades out when it ends. It wires itself to vue-router navigation by default or is driven by hand through `usePageProgress()` (source: pkg:src/components/MPageProgress.vue:2-5).

## Usage

### When to use

- Route transitions and other page-wide loading where there is no local place for a spinner: mount it once in the app layout (source: lib@9a05736:CHANGELOG.md:908-909).
- Non-router work shown at page level (a manual fetch, a long sync): call `usePageProgress()` `start()`, `set(pct)`, `done()` (source: pkg:src/composables/usePageProgress.ts:14-40; lib@9a05736:CHANGELOG.md:910).
- Mixed: leave `auto` on and also call `usePageProgress()` for background jobs; both write the same shared state (source: pkg:src/composables/usePageProgress.ts:42-49; lib@9a05736:CHANGELOG.md:910).

### When not to use

- Progress that belongs to one control or panel: `MProgressBar`, `MCircleProgressBar` or `MLoadingIndicator`.
- Blocking an area while it loads: `MLoadingOverlay`.
- It carries no text and is hidden from assistive technology, so never use it as the only signal for an operation the user must wait for (source: pkg:src/components/MPageProgress.vue:57-58).

## Anatomy and variants

- One fixed full-width strip with a coloured fill whose width is the progress percentage; the fill has rounded right end (source: pkg:src/components/MPageProgress.vue:53-68).
- `position`: `top` (default) or `bottom` of the viewport; `thickness` in px (default 3); `color`: `primary` (default), `secondary`, `tertiary`, `error` (source: pkg:src/components/MPageProgress.vue:9-21).
- Visibility is a 300 ms opacity fade (`isActive`), the width changes with a 200 ms ease-out transition (source: pkg:src/components/MPageProgress.vue:54-55; pkg:src/components/MPageProgress.vue:64).
- Stacking: `fixed`, `z-[9999]`, `pointer-events-none`, so it overlays everything and never takes clicks (source: pkg:src/components/MPageProgress.vue:54).
- It is not an M3 component; it follows the YouTube/NProgress convention (source: lib@9a05736:CHANGELOG.md:908).

## Behavior

- Router wiring (`auto`, default `true`), on mount only: it reads `$router` from `getCurrentInstance().appContext.config.globalProperties`, and when present registers `beforeEach` (start), `afterEach` (done) and `onError` (done). The guards are unregistered on unmount. There is no `vue-router` dependency (source: pkg:src/components/MPageProgress.vue:34-49).
- With `auto="false"` nothing is registered; only `usePageProgress()` moves the bar (source: pkg:src/components/MPageProgress.vue:35).
- The state is module-level: `progress` and `isActive` are shared by every caller and every `MPageProgress` instance. Two mounted components show the same value (source: pkg:src/composables/usePageProgress.ts:3-4; pkg:src/composables/usePageProgress.ts:42-49).
- `start()`: sets 5%, then every 200 ms moves 10% of the remaining distance toward 90%; it never reaches 90% by itself (source: pkg:src/composables/usePageProgress.ts:14-23; pkg:src/__tests__/usePageProgress.test.ts:19-27).
- `set(pct)`: stops the trickle, clamps to 0–100, activates the bar (source: pkg:src/composables/usePageProgress.ts:25-30; pkg:src/__tests__/usePageProgress.test.ts:29-37).
- `done()`: stops timers, jumps to 100%, and 200 ms later deactivates and resets to 0 (source: pkg:src/composables/usePageProgress.ts:32-40; pkg:src/__tests__/usePageProgress.test.ts:39-51).
- `beforeEach` registers only a callback that starts progress; it returns nothing, so navigation is never blocked or redirected (source: pkg:src/components/MPageProgress.vue:41).
- Calling `start()` again restarts from 5% (source: pkg:src/composables/usePageProgress.ts:15-18).

## Styling

- Colour is limited to four roles through classes `bg-primary`, `bg-secondary`, `bg-tertiary`, `bg-error`; unlike `MProgressBar`, a CSS colour is not accepted (source: pkg:src/components/MPageProgress.vue:12; pkg:src/components/MPageProgress.vue:25-30).
- Thickness is applied as inline `height`. The default of 3px is thinner than the 4px of `MProgressBar` (source: pkg:src/components/MPageProgress.vue:20; pkg:src/components/MPageProgress.vue:56).
- Attributes such as `class` go to the outer fixed `div`; do not override `position` or `z-index` unless you also change the layout above it (inferred from source: pkg:src/components/MPageProgress.vue:53-56).
- Mind installed-PWA safe areas: the bar sits at the viewport edge with no inset handling (searched for `safe-area`, none) (inferred from source: pkg:src/components/MPageProgress.vue:53-68).

## Accessibility

- The strip has `role="progressbar"` and `aria-valuemin`, `aria-valuemax`, `aria-valuenow` while active, but also `aria-hidden="true"`: it is decorative for screen readers (source: pkg:src/components/MPageProgress.vue:57-61).
- Announce page changes another way (route announcer, focus management, an `aria-live` region); see `MSnackbar` for transient messages.
- Reduced motion: only opacity and width transitions are used, with no preference handling (searched for `matchMedia` and `reduce`, none) (inferred from source: pkg:src/components/MPageProgress.vue:53-68).

## SSR / Nuxt

- Auto-imported as `<MPageProgress>` and `usePageProgress` is a plain function (the module auto-imports names matching `use[A-Z]` as `useM3*`: `useM3PageProgress`) (source: pkg:dist/api.json; nuxt:dist/module.mjs).
- Router guards are registered in `onMounted`, so only on the client; the first navigation of a freshly loaded page happens before the component mounts and is not tracked (inferred from source: pkg:src/components/MPageProgress.vue:34-44).
- The shared `progress` and `isActive` refs live at module scope. On the server that means one state for all requests, so never call `start()`/`set()` during server rendering; on the client it is one state per tab (inferred from source: pkg:src/composables/usePageProgress.ts:3-4).
- Server HTML is an invisible (`opacity-0`) bar of width 0 (source: pkg:src/components/MPageProgress.vue:55-67). Hence `ssr: caveats`.

## Examples

### Minimal: automatic with vue-router

```vue
<script setup lang="ts">
import { MPageProgress } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MPageProgress />
  <RouterView />
</template>
```

### Typical: edge, colour and thickness

```vue
<script setup lang="ts">
import { MPageProgress } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MPageProgress position="bottom" color="tertiary" :thickness="4" />
</template>
```

### Advanced: driven by hand (no router, real progress)

```vue
<script setup lang="ts">
import { MPageProgress, MButton, usePageProgress } from '@m3ui-vue/m3ui-vue'

const { start, set, done } = usePageProgress()

async function sync(chunks: Array<() => Promise<void>>) {
  start() // trickles toward 90%
  try {
    for (const [index, chunk] of chunks.entries()) {
      await chunk()
      set(((index + 1) / chunks.length) * 100) // real progress
    }
  } finally {
    done()
  }
}
</script>

<template>
  <!-- auto = false: ignore router navigation -->
  <MPageProgress :auto="false" />
  <MButton variant="filled" @click="sync([])">Synchronizuj</MButton>
</template>
```

### Scenario: Nuxt layout bar plus a manual refresh from Base

`MPageProgress` needs no import in Nuxt, and `usePageProgress` is exposed by the module as `useM3PageProgress` (source: pkg:dist/api.json; nuxt:dist/module.mjs).

```vue
<!-- nuxt -->
<script setup lang="ts">
const { start, done } = useM3PageProgress()

async function refresh(load: () => Promise<void>) {
  start()
  try {
    await load()
  } finally {
    done()
  }
}
</script>

<template>
  <MPageProgress />
  <MButton variant="text" @click="refresh(async () => { /* fetch orders */ })">Odśwież</MButton>
</template>
```

## Pitfalls

- Place it once; every instance registers its own router guards, so two instances call `start()` twice per navigation and share state (inferred from source: pkg:src/components/MPageProgress.vue:34-44; pkg:src/composables/usePageProgress.ts:42-49).
- If `done()` is not called after `start()` (an exception path), the trickle timer keeps running forever and the bar stays visible; wrap in `try/finally` (source: pkg:src/composables/usePageProgress.ts:14-23).
- `set(100)` does not hide the bar; only `done()` does (source: pkg:src/composables/usePageProgress.ts:25-40).
- `thickness` is not clamped; very small values disappear on low-density screens (inferred from source: pkg:src/components/MPageProgress.vue:56).
- The bar shows over dialogs and the app bar (`z-[9999]`); hide it with `position="bottom"` if it collides with a top bar in your layout (source: pkg:src/components/MPageProgress.vue:54).
- In Nuxt the app can already render Nuxt's own `<NuxtLoadingIndicator>`; with `auto` on you would get two bars for the same navigation, so keep one (inferred from source: pkg:src/components/MPageProgress.vue:37-43).
- The auto wiring is duck-typed on `$router`; it does not detect other routers (source: pkg:src/components/MPageProgress.vue:37-39).
- `usePageProgress` is covered by unit tests; the component and its router wiring have no test of their own (source: pkg:src/__tests__/usePageProgress.test.ts:1-52).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/feedback/MPageProgress.vue; site: https://m3ui.dev/components/feedback/mpageprogress.
- Example apps that use it: `flick` (https://m3ui.dev/examples).
