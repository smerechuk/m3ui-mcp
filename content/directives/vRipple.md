---
name: vRipple
directive: v-ripple
entry: "@m3ui-vue/m3ui-vue"
globallyRegistered: true
ssr: ok
related: [vStateLayer, vFocusRing, MButton, MIconButton, MFab, useTheme]
keywords: [ripple, press ripple, touch feedback, press effect, tap feedback, material ripple, custom button, clickable card, efekt fali, ripple na elemencie, dotyk, naciśnięcie, klikalna karta, własny przycisk, v-ripple]
sources:
  - "pkg:src/directives/vRipple.ts:1-86"
  - "pkg:src/styles/theme.css:402-422"
  - "pkg:src/plugin.ts:142"
  - "pkg:src/directives/vStateLayer.ts:1-83"
  - "pkg:src/directives/vFocusRing.ts:1-60"
  - "pkg:src/__tests__/vRipple.test.ts:20-92"
  - "nuxt:dist/runtime/plugin.js:40"
  - "lib@5999b7c:CHANGELOG.md:659-660"
  - "docs@b784151:src/pages/directives/v-ripple.vue"
  - "https://m3.material.io/foundations/interaction/states/overview"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`v-ripple` adds the M3 press ripple (a circle growing from the pointer position) to any element of your own. It is the same mechanism the library's buttons use; their ripple is drawn with this directive (source: lib@5999b7c:CHANGELOG.md:672). It was added in 0.9.3 (source: lib@5999b7c:CHANGELOG.md:659).

## Usage

### When to use

- A custom tappable surface that is not an M3UI button: a card, a list row, a tile, an `<a>` or `<div role="button">`.
- Combine with `v-state-layer` (hover / focus / press tint) and `v-focus-ring` (keyboard focus) to get all three M3 interaction layers (source: pkg:src/directives/vStateLayer.ts:37-43; pkg:src/directives/vFocusRing.ts:35-41).

### When not to use

- On `MButton`, `MIconButton`, `MFab`, `MSplitButton`, `MToggleButton`, `MButtonGroup`: they already ripple. Recolor with their `rippleColor` prop instead (source: lib@5999b7c:CHANGELOG.md:660; pkg:src/__tests__/vRipple.test.ts:83-92).
- On elements that cannot have child elements (`<input>`, `<img>`): the ripple is appended to the host as a child `<span>` (inferred from source: pkg:src/directives/vRipple.ts:38).

### Value

`v-ripple` or `v-ripple="true"` = on; `false` = off; a string = ripple color; `{ disabled?, color?, layer?, centered? }` (source: pkg:src/directives/vRipple.ts:3-23). `layer: () => HTMLElement` draws the ripple inside another element (clipped to its shape, for example the round state layer of a checkbox); `centered` grows it from the centre of the host instead of from the pointer (source: pkg:src/directives/vRipple.ts:9-12; pkg:src/directives/vRipple.ts:27-30). Default color is the element's text color (`currentColor`) (source: pkg:src/directives/vRipple.ts:7; pkg:src/styles/theme.css:415-418).

## Behavior

- Listens to `pointerdown` only; a press with a non-primary button (`button !== 0`) does nothing (source: pkg:src/directives/vRipple.ts:62-63; pkg:src/__tests__/vRipple.test.ts:52-56).
- Each press adds a `.m3-ripple-layer` span (absolute, `inset: 0`, `overflow: hidden`, `border-radius: inherit`) with a `.m3-ripple` circle of diameter `2 * max(width, height)` centred on the pointer; the layer removes itself on `animationend` (source: pkg:src/directives/vRipple.ts:25-40; pkg:src/styles/theme.css:407-421). The host therefore needs no `overflow: hidden`.
- The animation is 450 ms, from `scale(0)` at 15% opacity to 0% opacity (source: pkg:src/styles/theme.css:402-421).
- A host with `position: static` gets `position: relative` on the first press (checked then, not on mount); other positions are left alone (source: pkg:src/directives/vRipple.ts:68-70; pkg:src/__tests__/vRipple.test.ts:35-42).
- A press that starts on a control nested inside the host (`button`, `a[href]`, `input`, `select`, `textarea`, `[role=button|checkbox|switch]`, `[contenteditable]`, `[data-no-ripple]`) does not ripple the host; that control gets its own press. Add `data-no-ripple` to any other child that should not trigger the host ripple (source: pkg:src/directives/vRipple.ts:49; pkg:src/directives/vRipple.ts:64-66).
- App-wide off switch: `createM3UI({ ripple: false })` sets `data-m3-ripple="off"` on `<html>` (on the client only) and every `v-ripple` stops on press (source: pkg:src/plugin.ts:112; pkg:src/plugin.ts:153; pkg:src/directives/vRipple.ts:50-51; pkg:src/directives/vRipple.ts:63).
- Changing the bound value later takes effect on the next press without re-attaching the listener (source: pkg:src/directives/vRipple.ts:77-80; pkg:src/__tests__/vRipple.test.ts:66-80).
- Keyboard activation (Enter / Space) starts no ripple, because only `pointerdown` is handled (inferred from source: pkg:src/directives/vRipple.ts:75).

## Accessibility

- The ripple is pure decoration and adds no ARIA; the host still needs a role, a name and `tabindex="0"` if it is not a native button or link (inferred from source: pkg:src/directives/vRipple.ts:27-40).
- No JS or CSS rule turns the ripple off under `prefers-reduced-motion`: the reduced-motion block of `theme.css` covers only the skeleton (inferred from source: pkg:src/styles/theme.css:482-484). It is a short, non-looping animation; if your design requires it off, bind `v-ripple="!reducedMotion"` using your own media query.

## SSR / Nuxt

- Server render is untouched: the directive acts only in `mounted` (source: pkg:src/directives/vRipple.ts:59-76).
- In Nuxt the module installs `createM3UI()`, which registers `v-ripple` globally, so no import is needed (source: nuxt:dist/runtime/plugin.js:40; pkg:src/plugin.ts:142). In plain Vue register it with the plugin or import `vRipple` in `<script setup>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { vRipple } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div v-ripple class="cursor-pointer rounded-xl bg-surface-container p-4 text-on-surface">
    Dotknij mnie
  </div>
</template>
```

### Typical: tappable card with all three interaction layers

```vue
<script setup lang="ts">
import { vFocusRing, vRipple, vStateLayer } from '@m3ui-vue/m3ui-vue'

defineProps<{ title: string, supporting?: string }>()
const emit = defineEmits<{ open: [] }>()
</script>

<template>
  <div
    v-ripple
    v-state-layer
    v-focus-ring
    role="button"
    tabindex="0"
    class="cursor-pointer rounded-xl bg-surface-container-high p-4 text-on-surface"
    @click="emit('open')"
    @keydown.enter="emit('open')"
    @keydown.space.prevent="emit('open')"
  >
    <p class="text-title-medium">{{ title }}</p>
    <p v-if="supporting" class="text-body-medium text-on-surface-variant">{{ supporting }}</p>
  </div>
</template>
```

### Advanced: colour and disabled state from props

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { vRipple } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ busy?: boolean, tone?: string }>()

// Object value: an inline literal is fine, the directive re-reads it on every update.
const ripple = computed(() => ({ disabled: props.busy, color: props.tone }))
</script>

<template>
  <button
    v-ripple="ripple"
    type="button"
    :aria-disabled="busy || undefined"
    class="rounded-full bg-secondary-container px-6 py-3 text-label-large text-on-secondary-container"
  >
    <slot />
  </button>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <NuxtLink v-ripple to="/zamowienia" class="block rounded-xl bg-surface-container p-4 text-on-surface">
    Zamówienia
  </NuxtLink>
</template>
```

### Scenario: tappable item row (mobile)

Use ripples on tappable rows and buttons only; immediate status confirmations (such as scan or selection feedback) should use an instant colour or icon change rather than a ripple (see the `interaction-states` foundation).

```vue
<script setup lang="ts">
import { vFocusRing, vRipple, vStateLayer } from '@m3ui-vue/m3ui-vue'

defineProps<{ sku: string, name: string, quantity: number }>()
defineEmits<{ select: [] }>()
</script>

<template>
  <div
    v-ripple
    v-state-layer
    v-focus-ring
    role="button"
    tabindex="0"
    class="flex min-h-14 items-center justify-between gap-3 rounded-lg bg-surface-container px-4 text-on-surface"
    @click="$emit('select')"
    @keydown.enter="$emit('select')"
  >
    <span class="min-w-0 truncate text-body-large" :title="name">{{ name }}</span>
    <span class="text-label-large text-on-surface-variant">{{ quantity }} szt.</span>
  </div>
</template>
```

## Pitfalls

- Using it on a component: the directive lands on the component's root element, and Vue ignores it when the component has more than one root (source: docs@b784151:src/pages/directives/v-ripple.vue).
- `aria-disabled="true"` does not stop the ripple (unlike `v-state-layer`); pass `v-ripple="{ disabled }"` yourself (inferred from source: pkg:src/directives/vRipple.ts:63; pkg:src/directives/vStateLayer.ts:5; pkg:src/styles/theme.css:440).
- A card with `v-ripple` that contains a button or link: pressing the inner control produces no card ripple (by design); do not expect the whole card to ripple there (source: pkg:src/directives/vRipple.ts:64-66).
- The ripple span is appended as the host's last child: a `:last-child` selector or `children.length` logic on the host sees it for a moment (inferred from source: pkg:src/directives/vRipple.ts:38-39).
- The host is made `position: relative` inline on first press; a stylesheet that later sets another position will not be overridden (inferred from source: pkg:src/directives/vRipple.ts:69-70).

## Demo

https://m3ui.dev/directives/v-ripple (source: docs@b784151:src/pages/directives/v-ripple.vue)
