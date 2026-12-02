---
name: MFullscreen
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFullscreen }
related: [MOverlay, MFixed, MAbsolute, MLoadingOverlay, MLoadingIndicator, MDialog]
keywords: [fullscreen, full screen, splash screen, loading screen, cover viewport, backdrop, fixed overlay, pełny ekran, ekran startowy, ekran ładowania, nakładka na cały ekran, tło modalne, zakrycie strony, z-index]
sources:
  - "pkg:src/components/MFullscreen.vue:1-31"
  - "docs@b784151:src/pages/components/layout/MFullscreen.vue"
verified: { by: "B3", at: "2026-11-27", method: "source-read" }
---

## Summary

A box that fills the whole viewport, or its nearest positioned parent with `fixed=false`: `position: fixed` or `absolute`, `inset: 0` and a `z-index` (source: pkg:src/components/MFullscreen.vue:2-4; pkg:src/components/MFullscreen.vue:20-24).

## Usage

### When to use

- A splash or loading screen that covers the app while it starts.
- A full-page state (an error screen, a blocking "update required" message) over the current page.
- With `fixed=false`: a cover for a positioned card or panel, for example while it loads.

### When not to use

- A loading state with a spinner and scrim ready-made: `MLoadingOverlay`.
- A modal with focus handling, Escape and a scrim: `MDialog` (with `fullscreen`) or `MWindow`. `MFullscreen` traps nothing.
- Positioning part of a layout: `MAbsolute`, `MFixed`, `MOverlay`.
- The app's frame: `MAppLayout`.

## Anatomy and variants

- A single `div` with the inline style `position`, `inset: 0` and `z-index`; it has no background, no flex layout and no classes (source: pkg:src/components/MFullscreen.vue:20-30).
- `fixed` (default `true`): `position: fixed`, relative to the viewport. With `false`: `position: absolute`, relative to the nearest positioned ancestor (`relative`, `absolute`, `fixed` or `sticky`); without one it falls back to the initial containing block (source: pkg:src/components/MFullscreen.vue:11-17; pkg:src/components/MFullscreen.vue:21).
- `zIndex` (default `50`) (source: pkg:src/components/MFullscreen.vue:14-17).

## Behavior

- It only positions; there is no state, event, focus handling, scroll lock or transition (source: pkg:src/components/MFullscreen.vue:8-31).
- It is transparent: give the content a background (`bg-surface`) or a scrim, or the page stays visible and clickable through the empty parts of your content. The box itself still blocks clicks over its whole area, since it is a real element (source: pkg:src/components/MFullscreen.vue:27-29).
- The page below remains scrollable and focusable by keyboard: pressing Tab can move focus under the cover (inferred from source: pkg:src/components/MFullscreen.vue:27-30).
- A `transform`, `filter` or `contain` on an ancestor turns it into the containing block for `fixed`, so a fixed child no longer covers the viewport (inferred from source: pkg:src/components/MFullscreen.vue:21).
- Stacking: the default `z-index` is 50 and it creates its own stacking context; set `zIndex` explicitly when it must sit above or below your sticky headers and other overlays (source: pkg:src/components/MFullscreen.vue:17; pkg:src/components/MFullscreen.vue:20-24).

## Styling

- Put `class` on it (attributes fall through to the root `div`): `bg-surface`, `flex items-center justify-center`, `bg-scrim/50` for a scrim, `overflow-auto` for long content (inferred from source: pkg:src/components/MFullscreen.vue:27-29).
- Do not set `position`, `inset` or `z-index` in classes; the inline style wins and the props already cover them (source: pkg:src/components/MFullscreen.vue:20-24).
- The safe area on devices with notches is not applied; add `pt-[env(safe-area-inset-top)]` and the like to the content.

## Accessibility

- No role, label, focus management or `aria-modal`. For a blocking screen add `role="dialog"`, `aria-modal="true"` and a label, and set the content behind to `inert` yourself; or use `MDialog` (inferred from source: pkg:src/components/MFullscreen.vue:27-30).
- A loading cover should announce itself: `role="status"` with `aria-live="polite"` and text such as "Ładowanie".
- Do not cover the page forever without a way out; keep a visible action.

## SSR / Nuxt

- Auto-imported as `<MFullscreen>`. Pure markup, the same on server and client (source: pkg:src/components/MFullscreen.vue:27-30).
- Rendered inline where it is written; with `fixed` it still covers the viewport, but it is inside its parent in the DOM and subject to the transform rule above. Teleport it to `body` when ancestors have transforms (inferred from source: pkg:src/components/MFullscreen.vue:21).

## Examples

### Minimal: a loading screen

```vue
<script setup lang="ts">
import { MFullscreen, MLoadingIndicator } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MFullscreen class="flex items-center justify-center bg-surface">
    <MLoadingIndicator />
  </MFullscreen>
</template>
```

### Typical: a conditional splash with a label

```vue
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { MFullscreen, MLoadingIndicator } from '@m3ui-vue/m3ui-vue'

const ready = ref(false)
onMounted(() => {
  // replace with the real start-up work
  setTimeout(() => (ready.value = true), 600)
})
</script>

<template>
  <MFullscreen v-if="!ready" :z-index="100" class="flex flex-col items-center justify-center gap-4 bg-surface">
    <div role="status" aria-live="polite" class="flex flex-col items-center gap-4">
      <MLoadingIndicator />
      <p class="text-body-medium text-on-surface-variant">Ładowanie</p>
    </div>
  </MFullscreen>
</template>
```

### Advanced: cover only a card with `fixed=false`

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCard, MFullscreen, MButton, MLoadingIndicator } from '@m3ui-vue/m3ui-vue'

const busy = ref(false)
function save() {
  busy.value = true
  setTimeout(() => (busy.value = false), 800)
}
</script>

<template>
  <!-- relative: gives the absolute cover its containing block -->
  <MCard variant="outlined" class="relative h-48 overflow-hidden p-4">
    <MButton @click="save">Zapisz</MButton>
    <MFullscreen v-if="busy" :fixed="false" :z-index="10" class="flex items-center justify-center bg-surface/80">
      <MLoadingIndicator />
    </MFullscreen>
  </MCard>
</template>
```

### Scenario: blocking screen when the app is out of date

```vue
<!-- nuxt -->
<script setup lang="ts">
const outdated = ref(false)
</script>

<template>
  <MFullscreen
    v-if="outdated"
    role="alertdialog"
    aria-modal="true"
    aria-label="Dostępna nowa wersja"
    class="flex flex-col items-center justify-center gap-4 bg-surface p-6"
  >
    <p class="text-title-large">Dostępna nowa wersja aplikacji</p>
    <MButton @click="reloadNuxtApp()">Odśwież</MButton>
  </MFullscreen>
</template>
```

`outdated` is illustrative; wire it to the real update detection of the app.

## Pitfalls

- It is a bare, transparent box: without a background class the page shows through (source: pkg:src/components/MFullscreen.vue:27-29).
- `fixed=false` needs a positioned ancestor (`relative`), or it covers the nearest positioned ancestor further up, or the page (source: pkg:src/components/MFullscreen.vue:21).
- Not a modal: no focus trap, no Escape, no scroll lock, no `inert` on the page behind. Use `MDialog` or `MWindow` when users must interact with the content (inferred from source: pkg:src/components/MFullscreen.vue:27-30).
- Ancestor `transform` or `filter` breaks `position: fixed` (see Behavior).
- `z-index` 50 may be below your own sticky header with a higher value; set `zIndex` deliberately (source: pkg:src/components/MFullscreen.vue:17).
- No safe-area insets for notched phones.

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/layout/MFullscreen.vue; site: https://m3ui.dev/components/layout/mfullscreen.
- No example app uses it.
