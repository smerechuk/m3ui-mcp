---
name: MLoadingOverlay
category: overlays
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MLoadingOverlay }
related: [MSpinner, MLoadingIndicator, MProgressBar, MSkeleton, MPageProgress, MDialog]
keywords: [loading overlay, busy, spinner overlay, blocking loader, fullscreen loader, loading screen, saving, wait, blur, nakładka ładowania, ładowanie, zajęty, czekaj, zapisywanie, blokada ekranu, kręciołek, pełny ekran]
sources:
  - "pkg:src/components/MLoadingOverlay.vue"
  - "pkg:src/components/MSpinner.vue"
  - "pkg:src/components/MDialog.vue"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/overlays/MLoadingOverlay.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A spinner with optional text that either covers a block of content (the `#content` slot is layered under it) or the whole viewport (`fullscreen`), on a translucent blurred or opaque surface (source: pkg:src/components/MLoadingOverlay.vue:2-8).

## Usage

### When to use

- A short blocking wait where the user must not interact: saving, a first synchronisation, switching company.
- A panel or card that is reloading: wrap its content in the `#content` slot and set `visible`.

### When not to use

- Progress the user can follow: `MProgressBar`, `MCircleProgressBar` or `MPageProgress`.
- A list or card that has a known shape while loading: `MSkeleton` (less jarring, does not block).
- A small inline wait in a button: the `loading` prop of `MButton`.
- A plain spinner without blocking: `MSpinner` or `MLoadingIndicator`.
- It is not an M3 component; the loading guidance of M3 Expressive points at the loading indicator (`MLoadingIndicator`) instead (https://m3.material.io/components/progress-indicators/overview).

## Anatomy and variants

- Two modes selected by `fullscreen` (default false). Inline: a `relative` wrapper holding the `#content` slot and an `absolute inset-0 z-10` layer with the spinner. Fullscreen: Teleported to `<body>`, `fixed inset-0 z-300` (source: pkg:src/components/MLoadingOverlay.vue:28-69).
- Content of the layer: `MSpinner` (`size` from `spinnerSize`, default 40, coloured `text-primary`), the `text` below it (`text-body-large` fullscreen, `text-body-medium` inline), then the default slot (for a cancel button or a hint) (source: pkg:src/components/MLoadingOverlay.vue:42-44; pkg:src/components/MLoadingOverlay.vue:63-65).
- Background: `bg-surface/80 backdrop-blur-sm` by default, `bg-surface` with `opaque` (source: pkg:src/components/MLoadingOverlay.vue:40; pkg:src/components/MLoadingOverlay.vue:61).
- Inline corners follow the wrapper through `rounded-[inherit]` (source: pkg:src/components/MLoadingOverlay.vue:60).
- Fade in 200ms and out 150ms through a Vue `Transition` (source: pkg:src/components/MLoadingOverlay.vue:29-35).

## Behavior

- `visible` is required and controls the overlay. There is no model and no events (source: pkg:src/components/MLoadingOverlay.vue:13-16).
- The component does not disable the covered content: the overlay layer catches pointer events, but keyboard focus can still reach controls under it (inferred from source: pkg:src/components/MLoadingOverlay.vue:58-62).
- Attributes (`class`, `style`, `id`, `data-*`, `aria-*`) go to the root: in fullscreen mode to the overlay layer itself; in inline mode to the wrapper (`inheritAttrs: false` with attribute fallthrough bound by hand) (source: pkg:src/components/MLoadingOverlay.vue:11; pkg:src/components/MLoadingOverlay.vue:38; pkg:src/components/MLoadingOverlay.vue:49; lib@63e26b0:CHANGELOG.md:751).
- In fullscreen mode there is no Escape handling, scroll lock or focus trap (inferred from source: pkg:src/components/MLoadingOverlay.vue:27-47).

## Styling

- Roles: `surface` at 80% opacity with `backdrop-blur-sm`, spinner `text-primary`, text `text-on-surface-variant` (source: pkg:src/components/MLoadingOverlay.vue:40-43).
- Fullscreen sits at `z-300`, above `MDialog` (`z-50`) and the sheets (`z-200`); the inline layer is only `z-10`, and its `relative` wrapper has no z-index of its own, so it does not form a separate stacking context: a sticky or positioned element of yours above `z-10` can paint over the inline overlay (source: pkg:src/components/MLoadingOverlay.vue:39; pkg:src/components/MLoadingOverlay.vue:49; pkg:src/components/MLoadingOverlay.vue:60; pkg:src/components/MDialog.vue:148).
- Change the size with `spinnerSize`; the inline wrapper takes your `class` (for height and radius) (source: pkg:src/components/MLoadingOverlay.vue:22-24; pkg:src/components/MLoadingOverlay.vue:49).

## Accessibility

- The spinner has `role="status"` and an `aria-label` that defaults to the `loading` locale string (here no `label` is passed, so the default is used) (source: pkg:src/components/MSpinner.vue:70-73; pkg:src/components/MLoadingOverlay.vue:42).
- The `text` is a plain `<p>` and is not tied to the status; the covering layer has no `aria-busy`, and the covered region is not marked inert (searched `aria-` in the file). Mark the covered region yourself with `aria-busy` when it matters (inferred from source: pkg:src/components/MLoadingOverlay.vue:36-66).
- The fade is a CSS transition, which the OS reduced-motion setting does not disable here (searched for a reduced-motion check; none) (inferred from source: pkg:src/components/MLoadingOverlay.vue:29-35).

## SSR / Nuxt

- Auto-imported as `<MLoadingOverlay>`. Inline mode renders on the server. Fullscreen mode is Teleported to `<body>`: with `visible` true on first render the server emits it through the teleport buffer, so for an initial full-page load prefer rendering the overlay inline or showing it after mount (inferred from source: pkg:src/components/MLoadingOverlay.vue:28-30).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MLoadingOverlay, MButton } from '@m3ui-vue/m3ui-vue'

const busy = ref(false)
</script>

<template>
  <MButton @click="busy = !busy">Przełącz</MButton>
  <MLoadingOverlay :visible="busy" fullscreen text="Ładowanie…" />
</template>
```

### Typical: covering a card

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MLoadingOverlay } from '@m3ui-vue/m3ui-vue'

const loading = ref(true)
setTimeout(() => (loading.value = false), 1500)
</script>

<template>
  <MLoadingOverlay :visible="loading" text="Pobieranie zamówień" class="h-64 rounded-xl bg-surface-container">
    <template #content>
      <div class="p-6 text-body-large text-on-surface">Lista zamówień</div>
    </template>
  </MLoadingOverlay>
</template>
```

### Advanced: opaque, with a cancel action and busy semantics

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MLoadingOverlay, MButton } from '@m3ui-vue/m3ui-vue'

const syncing = ref(false)
let controller: AbortController | null = null

async function sync() {
  controller = new AbortController()
  syncing.value = true
  try {
    await fetch('/api/sync', { method: 'POST', signal: controller.signal })
  } finally {
    syncing.value = false
  }
}
</script>

<template>
  <MButton @click="sync">Synchronizuj</MButton>
  <MLoadingOverlay :visible="syncing" fullscreen opaque :spinner-size="56" text="Synchronizacja z Base" aria-live="polite">
    <MButton variant="text" @click="controller?.abort()">Anuluj</MButton>
  </MLoadingOverlay>
</template>
```

### Scenario: first synchronisation of the picker's device

```vue
<script setup lang="ts">
import { MLoadingOverlay } from '@m3ui-vue/m3ui-vue'

defineProps<{ syncing: boolean; progressText: string }>()
</script>

<template>
  <MLoadingOverlay :visible="syncing" fullscreen opaque :text="progressText" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const { status } = await useFetch('/api/orders')
</script>

<template>
  <MLoadingOverlay :visible="status === 'pending'" text="Ładowanie…" class="min-h-48">
    <template #content><OrdersList /></template>
  </MLoadingOverlay>
</template>
```

## Pitfalls

- `#content` is used only when `fullscreen` is false; in fullscreen mode the slot is ignored, and the default slot content is shown in the overlay in both modes (source: pkg:src/components/MLoadingOverlay.vue:7-8; pkg:src/components/MLoadingOverlay.vue:44; pkg:src/components/MLoadingOverlay.vue:50).
- In inline mode the wrapper is `relative` with no height of its own: give it a size by `class` when the content is empty or small, or the spinner has no room (inferred from source: pkg:src/components/MLoadingOverlay.vue:49-60).
- A visible full-screen overlay does not stop keyboard use of the page below; do not rely on it to prevent double submits, disable the action too (inferred from source: pkg:src/components/MLoadingOverlay.vue:36-47).
- The overlay is not an M3 component and has no progress value: for long operations with known progress use `MProgressBar` (source: pkg:src/components/MLoadingOverlay.vue:42).
- There is no scroll lock in `fullscreen` mode: the overlay is `fixed inset-0` but not a scroll container, so wheel and touch scrolling chain to the page underneath. Pair it with your own lock if the page must not move (source: pkg:src/components/MLoadingOverlay.vue:36-40).
- Both overlay layers have no `role` or `aria-live`; only the inner spinner announces itself (`role="status"`). `text` is a separate `<p>` that is not read as part of that status (source: pkg:src/components/MLoadingOverlay.vue:42-43; pkg:src/components/MLoadingOverlay.vue:63-64; pkg:src/components/MSpinner.vue:72-73).
- In inline mode the translucent layer needs a container with a shape to look right: `rounded-[inherit]` copies the radius of the wrapper, so put `rounded-*` on `<MLoadingOverlay class="...">`, not on the slotted child (source: pkg:src/components/MLoadingOverlay.vue:49; pkg:src/components/MLoadingOverlay.vue:60).
- In `fullscreen` mode attributes land on the overlay layer, not on a wrapper; there is no root element in the page flow (source: pkg:src/components/MLoadingOverlay.vue:36-39).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/overlays/MLoadingOverlay.vue; site: https://m3ui.dev/components/overlays/mloadingoverlay.
- No example app uses it (checked `src/examples`).
