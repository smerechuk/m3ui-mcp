---
name: MSpinner
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Progress indicators"
  url: "https://m3.material.io/components/progress-indicators/overview"
  expressive: true
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSpinner }
related: [MLoadingIndicator, MCircleProgressBar, MProgressBar, MButton, MLoadingOverlay, MSkeleton]
keywords: [spinner, loading, busy, activity indicator, wavy, circular, indeterminate, small loader, ładowanie, kółko ładowania, wskaźnik ładowania, trwa wczytywanie, oczekiwanie]
sources:
  - "pkg:src/components/MSpinner.vue"
  - "pkg:src/__tests__/MSpinner.test.ts"
  - "pkg:dist/api.json"
  - "pkg:src/components/MSnackbar.vue"
  - "docs@51b7fdc:src/pages/components/feedback/MSpinner.vue"
  - "https://m3.material.io/components/progress-indicators/overview"
verified: { by: "c13-feedback", at: "2026-11-26", method: "test-read" }
---

## Summary

A small, indeterminate loading ring that takes the current text colour: a plain rotating ring, or the Expressive wavy ring. For a bigger, shape-morphing indicator use `MLoadingIndicator` (source: pkg:src/components/MSpinner.vue:2-5).

## Usage

### When to use

- Inline busy state next to text or inside a control: a button with a pending request (`MButton` has its own `loading`), a list row refreshing, a status label (source: pkg:src/components/MSpinner.vue:68-79).
- Wavy variant when the interface already uses M3 Expressive shapes (source: pkg:src/components/MSpinner.vue:13-17).

### When not to use

- A page or panel loading for more than a moment: `MLoadingIndicator` (M3 Expressive's replacement for indeterminate circles) or a skeleton (`MSkeleton`).
- Known progress: `MProgressBar` or `MCircleProgressBar`.
- Blocking the whole screen: `MLoadingOverlay`.
- Do not spin a tiny ring and also write "Ładowanie…" twice; the component already carries an accessible label.

## Anatomy and variants

- Root `span` of `size` x `size` px (default 20) with `role="status"`; inside either a bordered ring (`border-2`, top segment transparent, `animate-spin`) or an SVG (source: pkg:src/components/MSpinner.vue:68-102; pkg:src/__tests__/MSpinner.test.ts:28-36).
- `wavy`: a bumpy circle of 9 lobes drawn with a 3px round-capped stroke, about 58% of the circumference visible; the whole SVG rotates in 2.8 s while the stroke offset travels in 2 s (source: pkg:src/components/MSpinner.vue:26-27; pkg:src/components/MSpinner.vue:57-64; pkg:src/components/MSpinner.vue:83-101).
- Colour is the inherited text colour in both forms: set it with a text colour class on the spinner or its parent (source: pkg:src/components/MSpinner.vue:78; pkg:src/components/MSpinner.vue:94).
- There is no `color` prop and no determinate mode (source: pkg:dist/api.json).

## Behavior

- Purely visual: no events, no slots, no exposed members (source: pkg:dist/api.json).
- The wavy shape is computed from `size`; the radius is constrained so the wave stays 1 px inside the box (source: pkg:src/components/MSpinner.vue:29-32).
- The plain ring uses a Tailwind `animate-spin` utility; the wavy ring uses two keyframe animations. For `prefers-reduced-motion: reduce` the wave travel stops while the 2.8 s rotation stays; the plain ring has no reduced-motion rule in this file (source: pkg:src/components/MSpinner.vue:128-135).

## Styling

- Control size with `size` (px), not with width classes (the inline style sets width and height) (source: pkg:src/components/MSpinner.vue:71).
- Colour through `text-primary`, `text-on-surface-variant`, etc. on the spinner (`class` falls through to the root `span`) or inherit from the parent text colour (inferred from source: pkg:src/components/MSpinner.vue:69-70).
- Used inside other components at fixed sizes, for example 24px in a toast (source: pkg:src/components/MSnackbar.vue:115).

## Accessibility

- `role="status"` with `aria-label` from `label`, falling back to locale key `loading` (English "Loading") (source: pkg:src/components/MSpinner.vue:72-73; pkg:src/__tests__/MSpinner.test.ts:18-26).
- `role="status"` is an implicit polite live region, but the label is an attribute, not text content, so most screen readers do not announce it on insertion; if the user must hear "ładowanie", add a visible or visually hidden text next to it (inferred from source: pkg:src/components/MSpinner.vue:68-74).
- Several spinners on one screen produce several "Loading" statuses; give each a distinct `label` in Polish ("Ładowanie koszyka").

## SSR / Nuxt

- Pure template with computed geometry, no browser API: server and client render the same SVG numbers (source: pkg:src/components/MSpinner.vue:35-65).
- Auto-imported as `<MSpinner>`; it does not need a client-only wrapper.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MSpinner } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MSpinner />
</template>
```

### Typical: coloured spinner next to a message

```vue
<script setup lang="ts">
import { MSpinner } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <p class="flex items-center gap-2 text-body-medium text-on-surface-variant">
    <MSpinner :size="18" label="Wczytywanie zamówień" class="text-primary" />
    Wczytywanie zamówień…
  </p>
</template>
```

### Advanced: wavy spinner swapped for the result

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSpinner, MIcon, MButton } from '@m3ui-vue/m3ui-vue'

const state = ref<'idle' | 'busy' | 'done'>('idle')

async function run() {
  state.value = 'busy'
  await new Promise((resolve) => setTimeout(resolve, 1200)) // your request
  state.value = 'done'
}
</script>

<template>
  <div class="flex items-center gap-3">
    <MButton :disabled="state === 'busy'" @click="run">Pobierz etykietę</MButton>
    <MSpinner v-if="state === 'busy'" wavy :size="28" label="Pobieranie etykiety" class="text-tertiary" />
    <MIcon v-else-if="state === 'done'" name="check_circle" class="text-success" />
  </div>
</template>
```

### Scenario: row-level sync state in the manager list

```vue
<!-- nuxt -->
<script setup lang="ts">
defineProps<{ syncing: boolean }>()
</script>

<template>
  <MSpinner v-if="syncing" :size="16" label="Synchronizacja" class="text-on-surface-variant" />
</template>
```

## Pitfalls

- No `color` prop: forgetting a text colour on a dark surface leaves it the inherited colour, which can be low-contrast (source: pkg:src/components/MSpinner.vue:78; pkg:dist/api.json).
- `size` below about 12 makes the wavy radius tiny and the stroke (3px fixed) dominate; use the plain ring for small sizes (inferred from source: pkg:src/components/MSpinner.vue:26-32).
- It is indeterminate only; a looped spinner for a task with known progress hides information, use `MProgressBar` (source: pkg:dist/api.json).
- Without a Polish locale the status label is English "Loading" (source: pkg:src/__tests__/MSpinner.test.ts:18-21).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/feedback/MSpinner.vue; site: https://m3ui.dev/components/feedback/mspinner.
- No example application uses it directly.
