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
keywords: [scrollable, scroll container, overflow, scrollbar, indicator, non-interactive scrollbar, fade, horizontal scroll, vertical scroll]
sources:
  - "pkg:src/components/MScrollable.vue:1-143"
  - "pkg:src/composables/_useSpring.ts:111"
  - "pkg:src/__tests__/MScrollable.test.ts:14-135"
  - "pkg:src/__tests__/ssr.test.ts:105-117"
  - "pkg:src/styles/theme.css:547-554"
  - "pkg:src/styles/theme.css:687-692"
  - "pkg:dist/api.json"
  - "lib@cdd6293:CHANGELOG.md:1367"
  - "lib@cdd6293:CHANGELOG.md:1411"
  - "docs@e5c48b9:src/pages/components/layout/MScrollable.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MScrollable` constrains scrolling in `vertical`, `horizontal` or `both` directions with optional `height` and `maxHeight`, and can replace the native scrollbar with either no scrollbar (`scrollbar="none"`) or Material 3's thin 4px visual-only scroll indicator (`scrollbar="indicator"`) or, since 1.10.0, its 8dp interactive scrollbar (`scrollbar="interactive"`, Compose's `Modifier.interactiveScrollbar`), both of which fade out after scrolling stops (source: pkg:src/components/MScrollable.vue:1-54; pkg:src/components/MScrollable.vue:117-143; lib@cdd6293:CHANGELOG.md:737; lib@cdd6293:CHANGELOG.md:1411).

## Usage

### When to use

- Scrollable panes inside cards, side panels, drawers or horizontal chip/card strips that need an explicit height or horizontal overflow rule (inferred from source: pkg:src/components/MScrollable.vue:23-53).
- Touch-first or clean UI regions where you want Compose's `Modifier.nonInteractiveScrollbar` 4px fading indicator instead of a thick desktop scrollbar (`scrollbar="indicator"`) (source: pkg:src/components/MScrollable.vue:4-5; pkg:src/components/MScrollable.vue:31-38).

### When not to use

- Containers where users expect to drag the scrollbar thumb with a mouse: use `scrollbar="interactive"` or `native`. `scrollbar="indicator"` sets `pointer-events: none` and cannot be dragged (source: pkg:src/components/MScrollable.vue:124-131).
- Infinite loading lists or pull-to-refresh feeds that need scroll callbacks: use `MInfiniteScroll` or `MPullToRefresh`.
- Simply hiding a scrollbar on an existing element: `theme.css` provides the `scrollbar-none` utility class directly (source: pkg:src/styles/theme.css:687-692; lib@cdd6293:CHANGELOG.md:1367).

## Anatomy and variants

- Root element: a `<div>` with `:class` and `:style` (`height`, `maxHeight`) and a passive `@scroll` listener, containing the `default` slot (source: pkg:src/components/MScrollable.vue:111-114).
- `direction`:
  - `vertical` (default): `overflow-y-auto overflow-x-hidden` (source: pkg:src/components/MScrollable.vue:53; pkg:src/components/MScrollable.vue:62).
  - `horizontal`: `overflow-x-auto overflow-y-hidden` (source: pkg:src/components/MScrollable.vue:63).
  - `both`: `overflow-auto` (source: pkg:src/components/MScrollable.vue:64).
- `scrollbar`:
  - `native` (default): uses the browser scrollbar (styled thin by `theme.css` base layer) (source: pkg:src/components/MScrollable.vue:53; pkg:src/styles/theme.css:547-554).
  - `indicator`: hides the native scrollbar (`m3-scrollable-hidden`) and renders a track `<span aria-hidden="true" class="m3-scrollable-track">` with a `m3-scrollable-thumb` inside it, for the vertical and/or horizontal axis depending on `direction` (source: pkg:src/components/MScrollable.vue:69; pkg:src/components/MScrollable.vue:83-84; pkg:src/components/MScrollable.vue:113).
  - `interactive` (since 1.10.0): the same hidden native scrollbar, with M3's 8dp scrollbar drawn on each needed axis. The track takes pointer events: drag the thumb, or press the track to jump so the thumb centers on the press and keep dragging once the thumb is under the pointer. Hovering the track keeps it visible and it is not faded while pressed. Touch cannot wake a faded-out interactive scrollbar. The thumb is `outline` at 70% idle, 80% hovered and 95% pressed (source: pkg:src/components/MScrollable.vue:31-36; pkg:src/components/MScrollable.vue:93; pkg:src/components/MScrollable.vue:113; pkg:src/components/MScrollable.vue:131; lib@cdd6293:CHANGELOG.md:737).
  - `none`: applies `m3-scrollable-hidden` (`scrollbar-width: none` and `::-webkit-scrollbar { display: none }`) with no thumb elements (source: pkg:src/components/MScrollable.vue:69; pkg:src/components/MScrollable.vue:118-123).
- `scrollbarFade`: with `scrollbar="indicator"` or `"interactive"`, defaults to `true` (fades out after scrolling stops; `false` keeps the indicator visible) (source: pkg:src/components/MScrollable.vue:38-53; pkg:src/components/MScrollable.vue:90).

## Behavior

- Thumb sizing: the thickness is `4`px for `indicator` and `8`px for `interactive` (with a `2`px cross-axis inset), `MAIN_INSET` is `2`px at each end of the track, `MIN_LENGTH` is `24`px, and `MAX_FRACTION` is `0.9` of the track. When `content <= viewport` or the track is shorter than `24`px, `display: none` hides the thumb (source: pkg:src/components/MScrollable.vue:77; pkg:src/components/MScrollable.vue:93; pkg:src/__tests__/MScrollable.test.ts:15-134).
- Fade timing (`indicator` and `interactive`): scrolling sets opacity to `1` immediately; `400`ms (`FADE_DELAY`) after the last scroll event, `fadeOut()` animates opacity from `1` to `0` over `250`ms (`FADE_DURATION`) using Compose's default easing (`cubic-bezier(0.4, 0, 0.2, 1)`) via animation frames (source: pkg:src/components/MScrollable.vue:77; pkg:src/components/MScrollable.vue:93; pkg:src/composables/_useSpring.ts:111).
- Thumb positioning: the track `<span>` lives inside the scrolling container, so `draw()` translates it by the horizontal and vertical scroll offsets (the vertical track sits at the end edge, mirrored on RTL) and the thumb by its offset along the track (source: pkg:src/components/MScrollable.vue:93; pkg:src/__tests__/MScrollable.test.ts:35-36).
- Resize handling: on mount, a `ResizeObserver` watches the root element and its first child element to recalculate thumb sizes (source: pkg:src/components/MScrollable.vue:93-94).
- RTL support: the mount hook reads `direction === 'rtl'` from computed style; the vertical track sits on the left edge and the horizontal thumb mirrors its offset, using the absolute horizontal scroll distance; pointer positions on the horizontal track are mirrored as well (source: pkg:src/components/MScrollable.vue:93; pkg:src/components/MScrollable.vue:93; pkg:src/components/MScrollable.vue:93; pkg:src/components/MScrollable.vue:93; pkg:src/components/MScrollable.vue:93).

## Styling

- Thumbs are styled in an unscoped `<style>` block (`.m3-scrollable-thumb`) with `border-radius: 9999px` and `color-mix(in srgb, var(--color-outline) var(--m3-thumb-alpha, 70%), transparent)`; the interactive scrollbar sets `--m3-thumb-alpha` to 70, 80 or 95 percent (source: pkg:src/components/MScrollable.vue:124-131).
- `height` and `maxHeight` accept any CSS length (`"300px"`, `"20rem"`, `"50vh"`). Without them, constrain the container via `class` (such as `flex-1 min-h-0` inside a flex column) so overflow occurs (inferred from source: pkg:src/components/MScrollable.vue:72-75).

## Accessibility

- The scrollbar tracks carry `aria-hidden="true"`; with `indicator` they have `pointer-events: none`, with `interactive` they take pointer events (`touch-action: none`) but are not keyboard-operable or announced, so scrolling stays native via wheel, touch and keyboard (source: pkg:src/components/MScrollable.vue:113; pkg:src/components/MScrollable.vue:128).
- The root `<div>` has no `tabindex="0"`, so keyboard users can scroll it with arrow/Page keys only if focus lands on a focusable child inside or if you pass `tabindex="0"` on the component (inferred from source: pkg:src/components/MScrollable.vue:112).

## SSR / Nuxt

- Auto-imported as `<MScrollable>` in Nuxt. Renders safely without a DOM because `ResizeObserver`, computed-style reading, `window.setTimeout` and animation-frame calls run only on mount, in event handlers or in watchers (source: pkg:src/components/MScrollable.vue:93-108; pkg:src/__tests__/ssr.test.ts:105-117).
- Scrollbar tracks have initial `opacity: 0` in CSS, so server output shows no stray static thumb before client hydration (source: pkg:src/components/MScrollable.vue:129).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MScrollable } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MScrollable max-height="160px" class="rounded-lg border border-outline-variant p-3">
    <p v-for="i in 15" :key="i" class="py-1 text-body-small">Log line #{{ i }}</p>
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
          Location A-{{ i }}
        </MBox>
      </div>
    </MScrollable>

    <MScrollable height="180px" scrollbar="interactive" class="rounded-lg bg-surface-container-low p-3">
      <div class="space-y-2">
        <p v-for="i in 20" :key="i" class="text-body-medium">Item #{{ i }}: scan details</p>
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
      <p class="text-title-medium">Pick list ({{ picks.length }})</p>
    </div>
    <MScrollable
      scrollbar="indicator"
      :scrollbar-fade="false"
      tabindex="0"
      role="region"
      aria-label="Pick list"
      class="min-h-0 flex-1 focus-visible:outline-2 focus-visible:outline-primary"
    >
      <div class="divide-y divide-outline-variant">
        <div v-for="pick in picks" :key="pick.id" class="flex items-center justify-between px-4 py-2.5">
          <div>
            <p class="text-body-medium font-medium">{{ pick.sku }}</p>
            <p class="text-body-small text-on-surface-variant">Shelf {{ pick.bin }}</p>
          </div>
          <span class="text-label-large text-primary">{{ pick.qty }} pcs</span>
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
    <p v-for="n in 16" :key="n" class="text-body-small">Event #{{ n }}</p>
  </MScrollable>
</template>
```

## Pitfalls

- `height` and `maxHeight` are written as inline styles (only when you pass them), so they beat an `h-*` or `max-h-*` class on the same element; pick one way to size it per instance (source: pkg:src/components/MScrollable.vue:72-75; pkg:src/components/MScrollable.vue:112).
- With `indicator` or `interactive` the thumb is redrawn on scroll and when the root or its first element child resizes. Content that changes height without resizing the first child (several sibling nodes in the slot) leaves a stale thumb until the next scroll, and `class`/attributes fall through to the single root `<div>` which also carries `relative` (source: pkg:src/components/MScrollable.vue:67-70; pkg:src/components/MScrollable.vue:93-94; pkg:src/components/MScrollable.vue:112).
- Without `height`, `maxHeight` or a constrained parent (`h-*` / `flex-1 min-h-0`), vertical content expands the container and never scrolls (inferred from source: pkg:src/components/MScrollable.vue:72-75).
- `ResizeObserver` observes only the root container and its first element child: if you render multiple sibling nodes directly inside `<MScrollable>` (e.g. a `v-for` without a single wrapper element), resizing later siblings will not update the indicator thumb until a scroll event occurs (inferred from source: pkg:src/components/MScrollable.vue:93).
- `rtl` direction is read once on mount from the root element's computed style; changing `dir="rtl"` dynamically on an ancestor afterward does not flip the horizontal indicator offset (inferred from source: pkg:src/components/MScrollable.vue:93).
- `scrollbar="indicator"` and `"interactive"` add `position: relative` (`m3-scrollable-hidden relative`) to the scrolling element and draws thumbs inside it at `top: 0`: avoid putting sticky or negative-z-index children that depend on a different stacking context without testing (source: pkg:src/components/MScrollable.vue:69; pkg:src/components/MScrollable.vue:124-131).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/layout/MScrollable.vue and https://m3ui.dev/components/layout/mscrollable
