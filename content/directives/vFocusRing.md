---
name: vFocusRing
directive: v-focus-ring
entry: "@m3ui-vue/m3ui-vue"
globallyRegistered: true
ssr: ok
related: [vRipple, vStateLayer, MButton, MCard]
keywords: [focus ring, focus indicator, focus visible, keyboard focus, outline, accessibility, a11y, tabindex, pierścień fokusu, wskaźnik fokusu, fokus klawiatury, dostępność, obrys, v-focus-ring]
sources:
  - "pkg:src/directives/vFocusRing.ts:1-60"
  - "pkg:src/styles/theme.css:442-448"
  - "pkg:src/plugin.ts:146"
  - "pkg:src/__tests__/vFocusRing.test.ts:13-36"
  - "nuxt:dist/runtime/plugin.js:40"
  - "lib@5999b7c:CHANGELOG.md:464"
  - "lib@5999b7c:CHANGELOG.md:476"
  - "docs@b784151:src/pages/directives/v-focus-ring.vue"
  - "https://m3.material.io/foundations/designing/focus-indicators"
verified: { by: "d01-directives", at: "2026-11-27", method: "test-read" }
---

## Summary

`v-focus-ring` gives any element the M3 focus indicator: a 3 px ring in the `secondary` colour, 2 px outside the element, shown on keyboard focus only (`:focus-visible`), never on a click or tap (source: pkg:src/styles/theme.css:442-448; pkg:src/directives/vFocusRing.ts:35-41). Added in 1.2.0 (source: lib@5999b7c:CHANGELOG.md:464).

## Usage

### When to use

- Custom interactive elements (`div role="button"`, cards, rows, a clickable image) that should show a keyboard focus indicator.
- Elements where you removed the browser outline with `outline-none`: the ring wins over it (source: pkg:src/directives/vFocusRing.ts:38; pkg:src/styles/theme.css:442-443).

### When not to use

- Native M3UI controls and inputs: they ship their own focus styling.
- Elements that cannot receive focus and have no `tabindex`: nothing would ever show the ring (source: docs@b784151:src/pages/directives/v-focus-ring.vue).

### Value

`v-focus-ring` / `true` = on; `false` = off; a CSS colour or token string; `{ disabled?, color?, inset?, within? }` (source: pkg:src/directives/vFocusRing.ts:3-23):

- `color`: any CSS colour or token; default `var(--color-secondary)`.
- `inset`: draws the ring inside the edge (offset `-3px`) for elements clipped by a parent.
- `within`: also shows while a descendant has keyboard focus (a card holding a link or a field); uses `:has()`.

## Behavior

- The directive only maintains a marker and two CSS variables; the ring itself is an `outline` rule in `theme.css`, so it follows the element's rounded corners and takes no layout space (source: pkg:src/directives/vFocusRing.ts:25-33; pkg:src/styles/theme.css:442-448).
- `data-m3-focus-ring` is `''` (own focus), `'within'` or `'off'`; `--m3-focus-ring-color` is set only with a `color`, `--m3-focus-ring-offset: -3px` only with `inset` (source: pkg:src/directives/vFocusRing.ts:27-33; pkg:src/__tests__/vFocusRing.test.ts:20-35).
- The rule is unlayered on purpose, so it overrides an `outline-none` utility on the same element (source: pkg:src/styles/theme.css:442-443).
- Updates re-apply the value; unmount removes the attribute and variables (source: pkg:src/directives/vFocusRing.ts:52-59; pkg:src/__tests__/vFocusRing.test.ts:20-35).

## Accessibility

- M3 requires a visible keyboard focus indicator on interactive elements; this directive supplies it for custom elements (source: https://m3.material.io/foundations/designing/focus-indicators).
- `:focus-visible` is the browser's own heuristic: the ring is hidden for a mouse or touch focus and shown for keyboard focus (source: pkg:src/styles/theme.css:444-445).
- The element still needs a role, an accessible name and `tabindex="0"` (or `-1` for programmatic focus) if it is not natively focusable (source: docs@b784151:src/pages/directives/v-focus-ring.vue).
- Hardware barcode scanners (keyboard-wedge devices) trigger `:focus-visible` on inputs: seeing a focus ring there is expected (see the `interaction-states` foundation).

## SSR / Nuxt

- `getSSRProps` renders only `data-m3-focus-ring` on the server (no inline style, to avoid hydration mismatches on elements with their own `:style`); colour and offset variables join on the client (source: pkg:src/directives/vFocusRing.ts:43-48; lib@5999b7c:CHANGELOG.md:476).
- Registered globally by the Nuxt module's plugin; no import (source: nuxt:dist/runtime/plugin.js:40; pkg:src/plugin.ts:146).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { vFocusRing } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div v-focus-ring tabindex="0" class="rounded-lg bg-surface-container p-4 text-on-surface">
    Naciśnij Tab, aby zobaczyć pierścień
  </div>
</template>
```

### Typical: custom button with the outline removed

```vue
<script setup lang="ts">
import { vFocusRing, vRipple, vStateLayer } from '@m3ui-vue/m3ui-vue'

defineEmits<{ press: [] }>()
</script>

<template>
  <div
    v-ripple
    v-state-layer
    v-focus-ring
    role="button"
    tabindex="0"
    class="rounded-full bg-primary px-6 py-3 text-label-large text-on-primary outline-none"
    @click="$emit('press')"
    @keydown.enter="$emit('press')"
    @keydown.space.prevent="$emit('press')"
  >
    <slot />
  </div>
</template>
```

### Advanced: card with a link inside, ring inside the clipped edge

```vue
<script setup lang="ts">
import { vFocusRing } from '@m3ui-vue/m3ui-vue'

defineProps<{ title: string, href: string }>()
</script>

<template>
  <!-- overflow-hidden would clip an outside ring: draw it inset; `within` shows it while the link has keyboard focus -->
  <article v-focus-ring="{ within: true, inset: true, color: 'var(--color-tertiary)' }" class="overflow-hidden rounded-xl bg-surface-container-high p-4">
    <a :href="href" class="text-title-medium text-primary outline-none">{{ title }}</a>
  </article>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <NuxtLink v-focus-ring to="/ustawienia" class="inline-block rounded-md px-3 py-2 text-primary outline-none">
    Ustawienia
  </NuxtLink>
</template>
```

## Pitfalls

- `within` relies on `:has()`; browsers without it never show the within-ring (source: docs@b784151:src/pages/directives/v-focus-ring.vue; pkg:src/styles/theme.css:445).
- With `within` and an inner element that also shows its own ring you get two rings; disable one of them (inferred from source: pkg:src/styles/theme.css:444-448).
- An outside ring (2 px offset) is clipped by an ancestor with `overflow: hidden`; use `inset` (source: pkg:src/directives/vFocusRing.ts:9-10).
- On a component the directive lands on the component's root element, and Vue ignores it when the component has more than one root (source: docs@b784151:src/pages/directives/v-focus-ring.vue).
- The variables are set inline on the element: an inline `style` binding on the same element that also sets them would conflict (inferred from source: pkg:src/directives/vFocusRing.ts:29-32).

## Demo

https://m3ui.dev/directives/v-focus-ring (source: docs@b784151:src/pages/directives/v-focus-ring.vue)
