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
  - "pkg:src/components/MScrollable.vue:1-194"
  - "pkg:src/composables/_useSpring.ts:81"
  - "pkg:src/__tests__/MScrollable.test.ts:14-42"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:src/styles/theme.css:326-333"
  - "pkg:src/styles/theme.css:452-457"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:512"
  - "lib@9a05736:CHANGELOG.md:556"
  - "docs@51b7fdc:src/pages/components/layout/MScrollable.vue"
verified: { by: "B3", at: "2026-11-27", method: "source-read" }
---

## Summary

`MScrollable` constrains scrolling in `vertical`, `horizontal` or `both` directions with optional `height` and `maxHeight`, and can replace the native scrollbar with either no scrollbar (`scrollbar="none"`) or Material 3's thin 4px visual-only scroll indicator (`scrollbar="indicator"`) that fades out after scrolling stops (source: pkg:src/components/MScrollable.vue:1-29; pkg:src/components/MScrollable.vue:169-194; lib@9a05736:CHANGELOG.md:556).

## Usage

### When to use

- Scrollable panes inside cards, side panels, drawers or horizontal chip/card strips that need an explicit height or horizontal overflow rule (inferred from source: pkg:src/components/MScrollable.vue:12-28).
- Touch-first or clean UI regions where you want Compose's `Modifier.nonInteractiveScrollbar` 4px fading indicator instead of a thick desktop scrollbar (`scrollbar="indicator"`) (source: pkg:src/components/MScrollable.vue:4-5; pkg:src/components/MScrollable.vue:20-26).

### When not to use

- Containers where users expect to drag the scrollbar thumb with a mouse: `scrollbar="indicator"` sets `pointer-events: none` and cannot be dragged (source: pkg:src/components/MScrollable.vue:182).
- Infinite loading lists or pull-to-refresh feeds that need scroll callbacks: use `MInfiniteScroll` or `MPullToRefresh`.
- Simply hiding a scrollbar on an existing element: `theme.css` provides the `scrollbar-none` utility class directly (source: pkg:src/styles/theme.css:452-457; lib@9a05736:CHANGELOG.md:512).

## Anatomy and variants

- Root element: a `<div>` with `:class` and `:style` (`height`, `maxHeight`) and a passive `@scroll` listener, containing the `default` slot (source: pkg:src/components/MScrollable.vue:151-166).
- `direction`:
  - `vertical` (default): `overflow-y-auto overflow-x-hidden` (source: pkg:src/components/MScrollable.vue:28; pkg:src/components/MScrollable.vue:32).
  - `horizontal`: `overflow-x-auto overflow-y-hidden` (source: pkg:src/components/MScrollable.vue:33).
  - `both`: `overflow-auto` (source: pkg:src/components/MScrollable.vue:34).
- `scrollbar`:
  - `native` (default): uses the browser scrollbar (styled thin by `theme.css` base layer) (source: pkg:src/components/MScrollable.vue:28; pkg:src/styles/theme.css:326-333).
  - `indicator`: hides the native scrollbar (`m3-scrollable-hidden`) and renders `<span aria-hidden="true" class="m3-scrollable-thumb m3-scrollable-thumb-v">` and/or `...-h` depending on `direction` (source: pkg:src/components/MScrollable.vue:39; pkg:src/components/MScrollable.vue:58-59; pkg:src/components/MScrollable.vue:154-165).
  - `none`: applies `m3-scrollable-hidden` (`scrollbar-width: none` and `::-webkit-scrollbar { display: none }`) with no thumb elements (source: pkg:src/components/MScrollable.vue:39; pkg:src/components/MScrollable.vue:170-175).
- `scrollbarFade`: with `scrollbar="indicator"`, defaults to `true` (fades out after scrolling stops; `false` keeps the indicator visible) (source: pkg:src/components/MScrollable.vue:26-28; pkg:src/components/MScrollable.vue:61).

## Behavior

- Indicator thumb sizing: `THICKNESS` is `4`px, `MAIN_INSET` is `2`px at each end of the track, `MIN_LENGTH` is `24`px, and `MAX_FRACTION` is `0.9` of the track. When `content <= viewport` or the track is shorter than `24`px, `display: none` hides the thumb (source: pkg:src/components/MScrollable.vue:48-51; pkg:src/components/MScrollable.vue:67-86; pkg:src/__tests__/MScrollable.test.ts:15-41).
- Indicator fade timing: scrolling sets opacity to `1` immediately; `400`ms (`FADE_DELAY`) after the last scroll event, `fadeOut()` animates opacity from `1` to `0` over `250`ms (`FADE_DURATION`) using Compose's default easing (`cubic-bezier(0.4, 0, 0.2, 1)`) via animation frames (source: pkg:src/components/MScrollable.vue:52-53; pkg:src/components/MScrollable.vue:108-129; pkg:src/composables/_useSpring.ts:81).
- Thumb positioning: the indicator `<span>` lives inside the scrolling container, so `draw()` translates it by the horizontal and vertical scroll offsets plus its track offset (source: pkg:src/components/MScrollable.vue:87-104; pkg:src/__tests__/MScrollable.test.ts:29-30).
- Resize handling: on mount, a `ResizeObserver` watches the root element and its first child element to recalculate thumb sizes (source: pkg:src/components/MScrollable.vue:131-139).
- RTL support: the mount hook reads `direction === 'rtl'` from computed style; the vertical thumb uses `inset-inline-end: 0` and the horizontal thumb mirrors its offset and uses the absolute horizontal scroll distance (source: pkg:src/components/MScrollable.vue:80-81; pkg:src/components/MScrollable.vue:99-101; pkg:src/components/MScrollable.vue:134; pkg:src/components/MScrollable.vue:187).

## Styling

- Indicator thumbs are styled in an unscoped `<style>` block (`.m3-scrollable-thumb`) with `border-radius: 9999px` and `color-mix(in srgb, var(--color-outline) 70%, transparent)` (source: pkg:src/components/MScrollable.vue:176-184).
- `height` and `maxHeight` accept any CSS length (`"300px"`, `"20rem"`, `"50vh"`). Without them, constrain the container via `class` (such as `flex-1 min-h-0` inside a flex column) so overflow occurs (inferred from source: pkg:src/components/MScrollable.vue:42-45).

## Accessibility

- Both indicator thumbs carry `aria-hidden="true"` and `pointer-events: none`; scrolling stays native via wheel, touch and keyboard (source: pkg:src/components/MScrollable.vue:154-165; pkg:src/components/MScrollable.vue:182).
- The root `<div>` has no `tabindex="0"`, so keyboard users can scroll it with arrow/Page keys only if focus lands on a focusable child inside or if you pass `tabindex="0"` on the component (inferred from source: pkg:src/components/MScrollable.vue:152).

## SSR / Nuxt

- Auto-imported as `<MScrollable>` in Nuxt. Renders safely without a DOM because `ResizeObserver`, computed-style reading, `window.setTimeout` and animation-frame calls run only on mount, in event handlers or in watchers (source: pkg:src/components/MScrollable.vue:108-148; pkg:src/__tests__/ssr.test.ts:65-77).
- Indicator thumbs have initial `opacity: 0` in CSS, so server output shows no stray static thumb before client hydration (source: pkg:src/components/MScrollable.vue:183).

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

### Typical: horizontal strip and always-visible M3 scroll indicator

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

    <MScrollable height="180px" scrollbar="indicator" class="rounded-lg bg-surface-container-low p-3">
      <div class="space-y-2">
        <p v-for="i in 20" :key="i" class="text-body-medium">Pozycja #{{ i }} — szczegóły skanowania</p>
      </div>
    </MScrollable>
  </div>
</template>
```

### Advanced: Packio picking list inside a flex layout with keyboard-focusable scroll region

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

- Without `height`, `maxHeight` or a constrained parent (`h-*` / `flex-1 min-h-0`), vertical content expands the container and never scrolls (inferred from source: pkg:src/components/MScrollable.vue:42-45).
- `ResizeObserver` observes only the root container and its first element child: if you render multiple sibling nodes directly inside `<MScrollable>` (e.g. a `v-for` without a single wrapper element), resizing later siblings will not update the indicator thumb until a scroll event occurs (inferred from source: pkg:src/components/MScrollable.vue:135-137).
- `rtl` direction is read once on mount from the root element's computed style; changing `dir="rtl"` dynamically on an ancestor afterward does not flip the horizontal indicator offset (inferred from source: pkg:src/components/MScrollable.vue:134).
- `scrollbar="indicator"` adds `position: relative` (`m3-scrollable-hidden relative`) to the scrolling element and draws thumbs inside it at `top: 0`: avoid putting sticky or negative-z-index children that depend on a different stacking context without testing (source: pkg:src/components/MScrollable.vue:39; pkg:src/components/MScrollable.vue:176-184).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/layout/MScrollable.vue and https://m3ui.dev/components/layout/mscrollable
