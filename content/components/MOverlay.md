---
name: MOverlay
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MOverlay }
related: [MDialog, MLoadingOverlay, MCenter, MFixed, MLightbox, MSideSheet, MBottomSheet]
keywords: [overlay, scrim, backdrop, modal, fullscreen, teleport, escape, scroll lock, nakładka, zasłona, pełny ekran, tło modalne]
sources:
  - "pkg:src/components/MOverlay.vue"
  - "pkg:src/__tests__/MOverlay.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:src/composables/_useEscapeStack.ts"
  - "pkg:src/composables/_useScrollLock.ts"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/layout/MOverlay.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MOverlay` is a low-level full-screen overlay that teleports to `<body>`, renders an optional M3 scrim (`bg-scrim/32`), fades in and out via `<Transition appear>`, and exposes opt-in Escape stack handling (`closeOnEscape`) and counted page scroll locking (`lockScroll`) (source: pkg:src/components/MOverlay.vue:2-76).

## Usage

### When to use

- Building a custom full-screen viewer (photo, barcode zoom, story, or fullscreen preview) where `MDialog` chrome is unwanted (source: pkg:src/components/MOverlay.vue:3-5; docs@a6d865f:src/pages/components/layout/MOverlay.vue:69-86).
- Coordinating stacked modal layers that need shared Escape ordering (`closeOnEscape`) and safe nested body scroll locking (`lockScroll`) (source: pkg:src/components/MOverlay.vue:26-31; pkg:src/__tests__/MOverlay.test.ts:34-48).

### When not to use

- Standard modal dialogs with title, body, and actions: use `MDialog` or `MConfirmDialog`.
- Blocking loading spinners: use `MLoadingOverlay` or `MSpinner`.
- Image gallery zoom/pan: use `MLightbox`.

## Anatomy and variants

- Teleported `<div class="fixed inset-0">` rendered when `modelValue` is truthy and layered with `zIndex` (default `50`) (source: pkg:src/components/MOverlay.vue:35; pkg:src/components/MOverlay.vue:62-64).
- Optional scrim `<div v-if="scrim" class="absolute inset-0 bg-scrim/32" @click="close" />` behind the content layer (`scrim` defaults to `true`) (source: pkg:src/components/MOverlay.vue:35; pkg:src/components/MOverlay.vue:65-69; lib@63e26b0:CHANGELOG.md:984).
- Content layer `<div class="relative h-full w-full" v-bind="$attrs">` holding the default slot; attribute fallthrough on the root is disabled (`inheritAttrs: false`), so consumer `class`, `style`, `role`, `aria-*`, and event listeners attach to this content layer rather than the teleported outer wrapper (source: pkg:src/components/MOverlay.vue:15; pkg:src/components/MOverlay.vue:70-72; lib@63e26b0:CHANGELOG.md:497).
- When `transition` is omitted, uses a built-in fade (`transition-opacity duration-200` enter, `duration-150` leave, `opacity-0`); when `transition` is set, passes `{ name: transition }` to `<Transition appear>` (source: pkg:src/components/MOverlay.vue:53-58; pkg:src/components/MOverlay.vue:63).

## Behavior

- `modelValue` defaults to `true` (so `<MOverlay>` without `v-model` starts open). Clicking the scrim or pressing Escape when `closeOnEscape` is `true` emits `update:modelValue` with `false`; the parent updates the bound state (source: pkg:src/components/MOverlay.vue:35; pkg:src/components/MOverlay.vue:46-50).
- `closeOnEscape` defaults to `false`; when enabled while `modelValue` is `true`, it pushes onto the shared internal Escape stack so a topmost `MDialog` or `MMenu` receives Escape first and `MOverlay` stays open underneath (source: pkg:src/components/MOverlay.vue:35; pkg:src/components/MOverlay.vue:50; pkg:src/composables/_useEscapeStack.ts:20-35; pkg:src/__tests__/MOverlay.test.ts:21-41).
- `lockScroll` defaults to `false`; when enabled while `modelValue` is `true`, it acquires the shared counted body scroll lock (`document.body.style.overflow = 'hidden'`) and releases it when `modelValue` becomes `false` or on unmount (source: pkg:src/components/MOverlay.vue:35; pkg:src/components/MOverlay.vue:51; pkg:src/composables/_useScrollLock.ts:15-40; pkg:src/__tests__/MOverlay.test.ts:43-48).
- Because the content layer is `relative h-full w-full` placed after the scrim in DOM order without `pointer-events-none`, it sits over the scrim and intercepts pointer clicks across the full viewport unless you allow clicks through (source: pkg:src/components/MOverlay.vue:65-72).

## Styling

- Pass background, flex/grid layout, and padding classes directly on `MOverlay` — they land on the `relative h-full w-full` content layer (for example `class="flex flex-col bg-black text-white"` when `scrim` is `false`) (source: pkg:src/components/MOverlay.vue:4-5; pkg:src/components/MOverlay.vue:70).
- Because `<Teleport to="body">` renders outside the parent component's DOM tree, CSS classes for a custom `transition` name must be unscoped (`<style>`) or wrapped in `:global()` (inferred from source: pkg:src/components/MOverlay.vue:62-63; lib@63e26b0:CHANGELOG.md:455).

## Accessibility

- `MOverlay` sets no `role`, `aria-modal`, or `aria-label` by default; pass `role="dialog"`, `aria-modal="true"`, and `aria-label` (or `aria-labelledby`) on `MOverlay` so they bind onto the content layer (source: pkg:src/components/MOverlay.vue:4-5; pkg:src/components/MOverlay.vue:70).
- There is no focus trap and no automatic focus restoration on close (searched `focus` in the component source; none present) (inferred from source: pkg:src/components/MOverlay.vue:1-76).

## SSR / Nuxt

- The internal Escape-stack and scroll-lock helpers both guard `typeof document === 'undefined'`, and `MOverlay` is verified open in the library's Node SSR test suite (`renders MOverlay open`) (source: pkg:src/composables/_useEscapeStack.ts:23; pkg:src/composables/_useScrollLock.ts:33; pkg:src/__tests__/ssr.test.ts:56; pkg:src/__tests__/ssr.test.ts:79-82).
- The root is `<Teleport to="body">` with no client guard and `modelValue` defaults to `true`, so a bare `<MOverlay>` is part of the first server render: Vue puts Teleport output in its teleport buffer, and Nuxt only prints only its dedicated teleports container into the page, so the overlay is absent from the server HTML and is created in `<body>` after hydration (inferred from source and Vue SSR behaviour, not run here). For an overlay that must not flash or log a Teleport mismatch, render it after mount: `v-model` bound to a ref that is set to `true` in `onMounted` (source: pkg:src/components/MOverlay.vue:35; pkg:src/components/MOverlay.vue:62-64).
- Because `modelValue` defaults to `true`, bind `v-model` to a ref initialized to `false` when the overlay should stay closed during initial SSR (source: pkg:src/components/MOverlay.vue:35).
- Auto-imported in Nuxt as `<MOverlay>` (source: pkg:dist/api.json).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MCenter, MOverlay } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
</script>

<template>
  <MButton @click="open = true">Pokaż nakładkę</MButton>
  <MOverlay v-model="open" close-on-escape>
    <MCenter class="h-full">
      <MButton variant="filled" @click="open = false">Zamknij</MButton>
    </MCenter>
  </MOverlay>
</template>
```

### Typical: modal card with pointer-through backdrop click

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MCard, MCenter, MOverlay, MText } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
</script>

<template>
  <MButton variant="tonal" @click="open = true">Podgląd etykiety</MButton>
  <MOverlay v-model="open" close-on-escape lock-scroll class="pointer-events-none">
    <MCenter class="h-full p-4">
      <MCard class="pointer-events-auto max-w-sm p-6" role="dialog" aria-modal="true" aria-label="Etykieta">
        <MText variant="title-medium">Etykieta kurierska</MText>
        <MText variant="body-medium" color="on-surface-variant" class="mt-2">
          Naciśnij Esc lub kliknij poza kartą, aby zamknąć.
        </MText>
        <MButton class="mt-4" @click="open = false">Zamknij</MButton>
      </MCard>
    </MCenter>
  </MOverlay>
</template>
```

### Advanced: Full-screen barcode preview with nested confirmation dialog

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = ref(false)
const confirmReset = ref(false)
const code = ref('5901234567890')
</script>

<template>
  <MButton icon="qr_code_2" @click="open = true">Pokaż kod na pełnym ekranie</MButton>

  <MOverlay
    v-model="open"
    :scrim="false"
    close-on-escape
    lock-scroll
    class="flex flex-col bg-inverse-surface text-inverse-on-surface"
    role="dialog"
    aria-modal="true"
    aria-label="Podgląd kodu kreskowego"
  >
    <header class="flex items-center justify-between p-4">
      <MText variant="title-medium">{{ code }}</MText>
      <div class="flex gap-2">
        <MIconButton icon="refresh" label="Nowy kod" @click="confirmReset = true" />
        <MIconButton icon="close" label="Zamknij" @click="open = false" />
      </div>
    </header>
    <MCenter class="flex-1 p-6">
      <MBox surface="default" padding="xl" rounded="xl">
        <span class="font-mono text-headline-medium text-on-surface">{{ code }}</span>
      </MBox>
    </MCenter>
  </MOverlay>

  <MDialog v-model="confirmReset" title="Wygenerować nowy kod?">
    Poprzednia etykieta przestanie być aktywna.
    <template #actions>
      <MButton variant="text" @click="confirmReset = false">Anuluj</MButton>
      <MButton @click="confirmReset = false">Potwierdź</MButton>
    </template>
  </MDialog>
</template>
```

## Pitfalls

- `modelValue` defaults to `true`, so omitting `v-model` renders the overlay immediately open (source: pkg:src/components/MOverlay.vue:35).
- Because the content layer (`class="relative h-full w-full"`) covers the scrim sibling without `pointer-events-none`, clicks on empty space around a centered child card hit the content layer instead of the scrim's `@click="close"` handler. Pass `class="pointer-events-none"` on `MOverlay` and `pointer-events-auto` on the interactive panel if scrim-click dismissal is expected (inferred from source: pkg:src/components/MOverlay.vue:65-72).
- `closeOnEscape` and `lockScroll` both default to `false`, unlike `MDialog`; enable them explicitly for modal overlays (source: pkg:src/components/MOverlay.vue:35).
- Custom `transition` CSS rules placed inside `<style scoped>` will not apply because `<Teleport to="body">` moves the element out of the component's scope (inferred from source: pkg:src/components/MOverlay.vue:62-63; lib@63e26b0:CHANGELOG.md:455).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/layout/MOverlay.vue; site: https://m3ui.dev/components/layout/moverlay.
- Used by example apps: `feed`, `music`, `recipes`, `travel` (https://m3ui.dev/examples).
