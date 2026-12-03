---
name: MScrollable
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MScrollable }
related: [MInfiniteScroll, MPullToRefresh, MContainer, MBox, MText]
keywords: [scrollable, scroll container, overflow, scrollbar, indicator, non-interactive scrollbar, fade, horizontal scroll, vertical scroll, przewijanie, pasek przewijania, wskaźnik przewijania, obszar przewijany]
sources:
  - "pkg:src/components/MScrollable.vue:1-335"
  - "pkg:src/composables/_useSpring.ts:81"
  - "pkg:src/__tests__/MScrollable.test.ts:14-98"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:src/styles/theme.css:379-386"
  - "pkg:src/styles/theme.css:505-510"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:650"
  - "lib@5999b7c:CHANGELOG.md:694"
  - "docs@b784151:src/pages/components/layout/MScrollable.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MScrollable` constrains scrolling in `vertical`, `horizontal` or `both` directions with optional `height` and `maxHeight`, and can replace the native scrollbar with either no scrollbar (`scrollbar="none"`) or Material 3's thin 4px visual-only scroll indicator (`scrollbar="indicator"`) or, since 1.10.0, its 8dp interactive scrollbar (`scrollbar="interactive"`, Compose's `Modifier.interactiveScrollbar`), both of which fade out after scrolling stops (source: pkg:src/components/MScrollable.vue:1-31; pkg:src/components/MScrollable.vue:305-335; lib@5999b7c:CHANGELOG.md:20; lib@5999b7c:CHANGELOG.md:694).

## Usage

### When to use

- Scrollable panes inside cards, side panels, drawers or horizontal chip/card strips that need an explicit height or horizontal overflow rule (inferred from source: pkg:src/components/MScrollable.vue:13-30).
- Touch-first or clean UI regions where you want Compose's `Modifier.nonInteractiveScrollbar` 4px fading indicator instead of a thick desktop scrollbar (`scrollbar="indicator"`) (source: pkg:src/components/MScrollable.vue:4-5; pkg:src/components/MScrollable.vue:21-28).

### When not to use

- Containers where users expect to drag the scrollbar thumb with a mouse: use `scrollbar="interactive"` or `native`. `scrollbar="indicator"` sets `pointer-events: none` and cannot be dragged (source: pkg:src/components/MScrollable.vue:312-323).
- Infinite loading lists or pull-to-refresh feeds that need scroll callbacks: use `MInfiniteScroll` or `MPullToRefresh`.
- Simply hiding a scrollbar on an existing element: `theme.css` provides the `scrollbar-none` utility class directly (source: pkg:src/styles/theme.css:505-510; lib@5999b7c:CHANGELOG.md:650).

## Anatomy and variants

- Root element: a `<div>` with `:class` and `:style` (`height`, `maxHeight`) and a passive `@scroll` listener, containing the `default` slot (source: pkg:src/components/MScrollable.vue:269-302).
- `direction`:
  - `vertical` (default): `overflow-y-auto overflow-x-hidden` (source: pkg:src/components/MScrollable.vue:30; pkg:src/components/MScrollable.vue:34).
  - `horizontal`: `overflow-x-auto overflow-y-hidden` (source: pkg:src/components/MScrollable.vue:35).
  - `both`: `overflow-auto` (source: pkg:src/components/MScrollable.vue:36).
- `scrollbar`:
  - `native` (default): uses the browser scrollbar (styled thin by `theme.css` base layer) (source: pkg:src/components/MScrollable.vue:30; pkg:src/styles/theme.css:379-386).
  - `indicator`: hides the native scrollbar (`m3-scrollable-hidden`) and renders a track `<span aria-hidden="true" class="m3-scrollable-track">` with a `m3-scrollable-thumb` inside it, for the vertical and/or horizontal axis depending on `direction` (source: pkg:src/components/MScrollable.vue:41; pkg:src/components/MScrollable.vue:61-62; pkg:src/components/MScrollable.vue:272-292).
  - `interactive` (since 1.10.0): the same hidden native scrollbar, with M3's 8dp scrollbar drawn on each needed axis. The track takes pointer events: drag the thumb, or press the track to jump so the thumb centers on the press and keep dragging once the thumb is under the pointer. Hovering the track keeps it visible and it is not faded while pressed. Touch cannot wake a faded-out interactive scrollbar. The thumb is `outline` at 70% idle, 80% hovered and 95% pressed (source: pkg:src/components/MScrollable.vue:21-26; pkg:src/components/MScrollable.vue:159-247; pkg:src/components/MScrollable.vue:272-301; pkg:src/components/MScrollable.vue:320-323; lib@5999b7c:CHANGELOG.md:20).
  - `none`: applies `m3-scrollable-hidden` (`scrollbar-width: none` and `::-webkit-scrollbar { display: none }`) with no thumb elements (source: pkg:src/components/MScrollable.vue:41; pkg:src/components/MScrollable.vue:306-311).
- `scrollbarFade`: with `scrollbar="indicator"` or `"interactive"`, defaults to `true` (fades out after scrolling stops; `false` keeps the indicator visible) (source: pkg:src/components/MScrollable.vue:28-30; pkg:src/components/MScrollable.vue:68).

## Behavior

- Thumb sizing: the thickness is `4`px for `indicator` and `8`px for `interactive` (with a `2`px cross-axis inset), `MAIN_INSET` is `2`px at each end of the track, `MIN_LENGTH` is `24`px, and `MAX_FRACTION` is `0.9` of the track. When `content <= viewport` or the track is shorter than `24`px, `display: none` hides the thumb (source: pkg:src/components/MScrollable.vue:49-52; pkg:src/components/MScrollable.vue:78-99; pkg:src/__tests__/MScrollable.test.ts:15-97).
- Fade timing (`indicator` and `interactive`): scrolling sets opacity to `1` immediately; `400`ms (`FADE_DELAY`) after the last scroll event, `fadeOut()` animates opacity from `1` to `0` over `250`ms (`FADE_DURATION`) using Compose's default easing (`cubic-bezier(0.4, 0, 0.2, 1)`) via animation frames (source: pkg:src/components/MScrollable.vue:53-54; pkg:src/components/MScrollable.vue:138-157; pkg:src/composables/_useSpring.ts:81).
- Thumb positioning: the track `<span>` lives inside the scrolling container, so `draw()` translates it by the horizontal and vertical scroll offsets (the vertical track sits at the end edge, mirrored on RTL) and the thumb by its offset along the track (source: pkg:src/components/MScrollable.vue:100-123; pkg:src/__tests__/MScrollable.test.ts:35-36).
- Resize handling: on mount, a `ResizeObserver` watches the root element and its first child element to recalculate thumb sizes (source: pkg:src/components/MScrollable.vue:249-257).
- RTL support: the mount hook reads `direction === 'rtl'` from computed style; the vertical track sits on the left edge and the horizontal thumb mirrors its offset, using the absolute horizontal scroll distance; pointer positions on the horizontal track are mirrored as well (source: pkg:src/components/MScrollable.vue:91-92; pkg:src/components/MScrollable.vue:115-121; pkg:src/components/MScrollable.vue:164-169; pkg:src/components/MScrollable.vue:180; pkg:src/components/MScrollable.vue:252).

## Styling

- Thumbs are styled in an unscoped `<style>` block (`.m3-scrollable-thumb`) with `border-radius: 9999px` and `color-mix(in srgb, var(--color-outline) var(--m3-thumb-alpha, 70%), transparent)`; the interactive scrollbar sets `--m3-thumb-alpha` to 70, 80 or 95 percent (source: pkg:src/components/MScrollable.vue:312-319).
- `height` and `maxHeight` accept any CSS length (`"300px"`, `"20rem"`, `"50vh"`). Without them, constrain the container via `class` (such as `flex-1 min-h-0` inside a flex column) so overflow occurs (inferred from source: pkg:src/components/MScrollable.vue:44-47).

## Accessibility

- The scrollbar tracks carry `aria-hidden="true"`; with `indicator` they have `pointer-events: none`, with `interactive` they take pointer events (`touch-action: none`) but are not keyboard-operable or announced, so scrolling stays native via wheel, touch and keyboard (source: pkg:src/components/MScrollable.vue:272-292; pkg:src/components/MScrollable.vue:316).
- The root `<div>` has no `tabindex="0"`, so keyboard users can scroll it with arrow/Page keys only if focus lands on a focusable child inside or if you pass `tabindex="0"` on the component (inferred from source: pkg:src/components/MScrollable.vue:270).

## SSR / Nuxt

- Auto-imported as `<MScrollable>` in Nuxt. Renders safely without a DOM because `ResizeObserver`, computed-style reading, `window.setTimeout` and animation-frame calls run only on mount, in event handlers or in watchers (source: pkg:src/components/MScrollable.vue:138-266; pkg:src/__tests__/ssr.test.ts:65-77).
- Scrollbar tracks have initial `opacity: 0` in CSS, so server output shows no stray static thumb before client hydration (source: pkg:src/components/MScrollable.vue:317).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MScrollable } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MScrollable max-height="160px" class="rounded-lg border border-outline-variant p-3">
    <p v-for="i in 15" :key="i" class="py-1 text-body-small">Wiersz dziennika #{{ i }}</p>
  </MScrollable>
</template>
```

### Typical: horizontal strip with an always-visible M3 indicator, and an interactive scrollbar

```vue
<script setup lang="ts">
import { MScrollable, MBox } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="space-y-4">
    <MScrollable direction="horizontal" scrollbar="indicator" :scrollbar-fade="false" class="pb-2">
      <div class="flex w-max gap-2">
        <MBox v-for="i in 12" :key="i" surface="container-high" padding="sm" rounded="md" class="shrink-0">
          Lokacja A-{{ i }}
        </MBox>
      </div>
    </MScrollable>

    <MScrollable height="180px" scrollbar="interactive" class="rounded-lg bg-surface-container-low p-3">
      <div class="space-y-2">
        <p v-for="i in 20" :key="i" class="text-body-medium">Pozycja #{{ i }} — szczegóły skanowania</p>
      </div>
    </MScrollable>
  </div>
</template>
```

### Advanced: picking list inside a flex layout with keyboard-focusable scroll region

```vue
<script setup lang="ts">
import { MScrollable, MCard } from '@m3ui-vue/m3ui-vue'

const picks = Array.from({ length: 18 }, (_, i) => ({
  id: i + 1,
  bin: `R${Math.floor(i / 4) + 1}-P${(i % 4) + 1}`,
  sku: `SKU-${1040 + i}`,
  qty: (i % 5) + 1,
}))
</script>

<template>
  <MCard variant="outlined" class="flex h-80 flex-col overflow-hidden">
    <div class="border-b border-outline-variant px-4 py-3">
      <p class="text-title-medium">Lista pobrań ({{ picks.length }})</p>
    </div>
    <MScrollable
      scrollbar="indicator"
      :scrollbar-fade="false"
      tabindex="0"
      role="region"
      aria-label="Lista pobrań"
      class="min-h-0 flex-1 focus-visible:outline-2 focus-visible:outline-primary"
    >
      <div class="divide-y divide-outline-variant">
        <div v-for="pick in picks" :key="pick.id" class="flex items-center justify-between px-4 py-2.5">
          <div>
            <p class="text-body-medium font-medium">{{ pick.sku }}</p>
            <p class="text-body-small text-on-surface-variant">Półka {{ pick.bin }}</p>
          </div>
          <span class="text-label-large text-primary">{{ pick.qty }} szt.</span>
        </div>
      </div>
    </MScrollable>
  </MCard>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <MScrollable max-height="12rem" scrollbar="none" class="rounded-md bg-surface-container p-3">
    <p v-for="n in 16" :key="n" class="text-body-small">Zdarzenie #{{ n }}</p>
  </MScrollable>
</template>
```

## Pitfalls

- `height` and `maxHeight` are written as inline styles (only when you pass them), so they beat an `h-*` or `max-h-*` class on the same element; pick one way to size it per instance (source: pkg:src/components/MScrollable.vue:44-47; pkg:src/components/MScrollable.vue:270).
- With `indicator` or `interactive` the thumb is redrawn on scroll and when the root or its first element child resizes. Content that changes height without resizing the first child (several sibling nodes in the slot) leaves a stale thumb until the next scroll, and `class`/attributes fall through to the single root `<div>` which also carries `relative` (source: pkg:src/components/MScrollable.vue:39-42; pkg:src/components/MScrollable.vue:249-257; pkg:src/components/MScrollable.vue:270).
- Without `height`, `maxHeight` or a constrained parent (`h-*` / `flex-1 min-h-0`), vertical content expands the container and never scrolls (inferred from source: pkg:src/components/MScrollable.vue:44-47).
- `ResizeObserver` observes only the root container and its first element child: if you render multiple sibling nodes directly inside `<MScrollable>` (e.g. a `v-for` without a single wrapper element), resizing later siblings will not update the indicator thumb until a scroll event occurs (inferred from source: pkg:src/components/MScrollable.vue:253-255).
- `rtl` direction is read once on mount from the root element's computed style; changing `dir="rtl"` dynamically on an ancestor afterward does not flip the horizontal indicator offset (inferred from source: pkg:src/components/MScrollable.vue:252).
- `scrollbar="indicator"` and `"interactive"` add `position: relative` (`m3-scrollable-hidden relative`) to the scrolling element and draws thumbs inside it at `top: 0`: avoid putting sticky or negative-z-index children that depend on a different stacking context without testing (source: pkg:src/components/MScrollable.vue:41; pkg:src/components/MScrollable.vue:312-319).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/layout/MScrollable.vue and https://m3ui.dev/components/layout/mscrollable
