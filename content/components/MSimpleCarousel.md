---
name: MSimpleCarousel
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.8.1"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MSimpleCarousel }
related: [MCarousel, MLightbox, MCard, MIconButton, MScrollable]
keywords: [carousel, simple carousel, slider, slides, autoplay, indicators, arrows, scroll snap, hero, karuzela, slajdy, pokaz slajdów, autoodtwarzanie, strzałki]
sources:
  - "pkg:src/components/MSimpleCarousel.vue"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md:403"
  - "lib@9a05736:CHANGELOG.md:764"
  - "docs@51b7fdc:src/pages/components/data-display/MSimpleCarousel.vue"
verified: { by: "B2", at: "2026-11-27", method: "source-read" }
---

## Summary

`MSimpleCarousel` is a CSS `scroll-snap` image carousel with fixed-width layouts (`hero`, `multi-browse`, `uncontained`), hover-revealed previous/next arrow buttons, dot/pill indicators, keyboard arrow navigation, and optional autoplay (source: pkg:src/components/MSimpleCarousel.vue:2-9; pkg:src/components/MSimpleCarousel.vue:23-57).

## Usage

### When to use

- Traditional slide decks or hero banners that need prev/next arrow buttons (`showArrows`), page indicator dots (`showIndicators`), or `autoplay` (source: pkg:src/components/MSimpleCarousel.vue:31-38; pkg:src/components/MSimpleCarousel.vue:305-340).
- Fixed-width multi-column shelves (`layout="multi-browse"` with `visibleItems`) or variable-aspect-ratio strips (`layout="uncontained"` using `item.ratio`) with optional scale animation (`animated`) (source: pkg:src/components/MSimpleCarousel.vue:14-20; pkg:src/components/MSimpleCarousel.vue:156-167).

### When not to use

- True Material 3 continuous keyline masking where items grow and shrink dynamically as you scroll: use `MCarousel` (source: pkg:src/components/MSimpleCarousel.vue:5-6).
- Full-screen image inspection with pinch/double-tap zoom and swipe-to-close: use `MLightbox`.
- Non-image arbitrary content slides: `MSimpleCarousel` has no slots and renders only `SimpleCarouselItem` images and text overlays (source: pkg:src/components/MSimpleCarousel.vue:281-302; pkg:dist/api.json).

## Anatomy and variants

- **Root & track**: a `div.group` (`tabindex="0"`) containing a horizontally scrollable `.carousel-track` (`scroll-snap-type: x mandatory`, hidden scrollbar) with `height` (default `"320px"`) and `gap` (default `8` px) (source: pkg:src/components/MSimpleCarousel.vue:266-280; pkg:src/components/MSimpleCarousel.vue:344-351).
- **Slide item**: each slide renders in a `rounded-2xl` box with an `object-cover` `<img>` and, if `label` or supporting text is present, a bottom dark gradient overlay (`text-title-medium` and `text-body-small` in white) (source: pkg:src/components/MSimpleCarousel.vue:281-302).
- **`layout`**:
  - `hero` (default): each slide is `calc(100% - 48px)` wide with `24px` horizontal track padding and center snapping, plus subtle parallax (`scale(1.1)` + horizontal translate) on the image during scroll (source: pkg:src/components/MSimpleCarousel.vue:128-130; pkg:src/components/MSimpleCarousel.vue:158-159; pkg:src/components/MSimpleCarousel.vue:240).
  - `multi-browse`: start-snapping track dividing width across `visibleItems` (default `3`) accounting for `gap` (source: pkg:src/components/MSimpleCarousel.vue:160-161; pkg:src/components/MSimpleCarousel.vue:277).
  - `uncontained`: center-snapping slides sized to `(item.ratio ?? 1) * 260` px with `24px` track padding; setting `animated` scales non-centered slides down to `0.88` (source: pkg:src/components/MSimpleCarousel.vue:131-134; pkg:src/components/MSimpleCarousel.vue:162-163; pkg:src/components/MSimpleCarousel.vue:241).
- **Arrows & indicators**: when `items.length > 1`, `showArrows` renders left/right circular buttons (`opacity-0` until `group-hover:opacity-100`). When there is more than one page, `showIndicators` renders dot/pill buttons below the root container (source: pkg:src/components/MSimpleCarousel.vue:305-340).

## Behavior

- **Active item & `change` event**: scroll events are throttled via animation frames to find the item closest to the left edge (`multi-browse`) or center (`hero`, `uncontained`), emitting `change` with the new index whenever it changes (source: pkg:src/components/MSimpleCarousel.vue:94-153).
- **Navigation & paging**: for `hero`, `next()`/`prev()` wrap around between items via `scrollToItem()`. For `multi-browse` and `uncontained`, navigation is page-based: `next()`/`prev()` scroll the track by one viewport width (without wrapping past the ends), and indicator dots call `scrollToPage(page)` (source: pkg:src/components/MSimpleCarousel.vue:66-82; pkg:src/components/MSimpleCarousel.vue:189-221; pkg:src/components/MSimpleCarousel.vue:338).
- **Autoplay**: when `autoplay` is true and `items.length > 1`, an interval (`interval`, default `5000` ms) calls `next()`, pausing on `mouseenter` and resuming on `mouseleave` (source: pkg:src/components/MSimpleCarousel.vue:223-232; pkg:src/components/MSimpleCarousel.vue:271-272).
- **Keyboard & exposed API**: `ArrowRight` and `ArrowLeft` on the focused root trigger `next()` and `prev()`. Exposed methods: `next`, `prev`, `scrollToItem`, `scrollToPage`, and `focus` (source: pkg:src/components/MSimpleCarousel.vue:234-237; pkg:src/components/MSimpleCarousel.vue:255-262).

## Styling

- **Tokens used**: arrow buttons use `bg-surface/80`, `text-on-surface`, `shadow-elevation-1` (hover `bg-surface`, `shadow-elevation-2`); active indicator uses `w-5 bg-on-surface` vs `w-2 bg-on-surface/30` (source: pkg:src/components/MSimpleCarousel.vue:309-320; pkg:src/components/MSimpleCarousel.vue:337).
- **Corners & height**: slides have `rounded-2xl` (16px) corners; control track height via `height` (CSS string) and spacing via `gap` (px) (source: pkg:src/components/MSimpleCarousel.vue:278; pkg:src/components/MSimpleCarousel.vue:285).
- **Fragment template**: the template has two root nodes — the `.group` container and the indicators `<div>` sibling — so attributes/classes passed to `<MSimpleCarousel>` do not automatically fall through to a single root element (inferred from source: pkg:src/components/MSimpleCarousel.vue:265-341).

## Accessibility

- **Button labels**: prev/next arrows use locale keys `previous` and `next`; indicator dots use `carouselItem` (`"{index} of {count}"`) and `aria-current="true"` on the active page (source: pkg:src/components/MSimpleCarousel.vue:307; pkg:src/components/MSimpleCarousel.vue:315; pkg:src/components/MSimpleCarousel.vue:334-335; pkg:src/composables/useLocale.ts:636-637; pkg:src/composables/useLocale.ts:813; lib@9a05736:CHANGELOG.md:403).
- **Keyboard focus**: the root has `tabindex="0"` for `ArrowLeft`/`ArrowRight`, though it adds no explicit `focus-visible` ring class of its own and no `role="region"` (inferred from source: pkg:src/components/MSimpleCarousel.vue:266-273).
- **Touch targets & hover arrows**: arrow buttons are `40×40` px and hidden with `opacity-0` until hover, making them hard to discover on touch-only devices where users rely on swipe scroll instead (inferred from source: pkg:src/components/MSimpleCarousel.vue:309; pkg:src/components/MSimpleCarousel.vue:317).

## SSR / Nuxt

- **Caveats**: renders slide markup without errors on the server (`ssr.test.ts`), but page count and active page indices depend on the track's scroll and client widths, so page indicators for `multi-browse`/`uncontained` and scroll transforms only compute after client mount (source: pkg:src/components/MSimpleCarousel.vue:68-82; pkg:src/components/MSimpleCarousel.vue:246-249; pkg:src/__tests__/ssr.test.ts:65-77).
- **Nuxt**: auto-imported as `<MSimpleCarousel>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MSimpleCarousel } from '@m3ui-vue/m3ui-vue'

const slides = [
  { src: '/img/banner-1.jpg', alt: 'Nowa strefa kompletacji' },
  { src: '/img/banner-2.jpg', alt: 'Przegląd ramp załadunkowych' },
  { src: '/img/banner-3.jpg', alt: 'Szkolenie BHP' },
]
</script>

<template>
  <MSimpleCarousel :items="slides" />
</template>
```

### Typical: hero banner with captions and autoplay

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSimpleCarousel } from '@m3ui-vue/m3ui-vue'

const activeSlide = ref(0)
const slides = [
  {
    src: '/img/pack-1.jpg',
    label: 'Stanowisko pakowania A',
    supportingText: 'Priorytetowe zamówienia kurierskie do 14:00',
  },
  {
    src: '/img/pack-2.jpg',
    label: 'Strefa chłodnicza',
    supportingText: 'Kontrola temperatury co 15 minut',
  },
  {
    src: '/img/pack-3.jpg',
    label: 'Wysyłka paletowa',
    supportingText: 'Nowe etykiety zbiorcze na rampie 4',
  },
]
</script>

<template>
  <div class="space-y-2">
    <MSimpleCarousel
      :items="slides"
      layout="hero"
      height="260px"
      autoplay
      :interval="6000"
      @change="activeSlide = $event"
    />
    <p class="text-body-small text-on-surface-variant">Slajd: {{ activeSlide + 1 }}</p>
  </div>
</template>
```

### Advanced: uncontained variable-ratio strip with external controls

```vue
<!-- nuxt -->
<script setup lang="ts">
const gallery = [
  { src: '/img/wide.jpg', alt: 'Panorama hali', ratio: 1.6 },
  { src: '/img/square.jpg', alt: 'Regał A12', ratio: 1 },
  { src: '/img/tall.jpg', alt: 'Wózek wysokiego składowania', ratio: 0.75 },
  { src: '/img/wide2.jpg', alt: 'Strefa przyjęć', ratio: 1.5 },
]

const carouselRef = ref<{ prev: () => void; next: () => void; scrollToItem: (i: number) => void } | null>(null)
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-center justify-end gap-2">
      <MButton variant="outlined" size="xs" @click="carouselRef?.prev()">Poprzedni</MButton>
      <MButton variant="tonal" size="xs" @click="carouselRef?.next()">Następny</MButton>
    </div>
    <MSimpleCarousel
      ref="carouselRef"
      :items="gallery"
      layout="uncontained"
      height="220px"
      :gap="12"
      animated
      :show-arrows="false"
    />
  </div>
</template>
```

## Pitfalls

- **No attribute fallthrough**: because the template renders two sibling root elements (the carousel container and the indicator bar), passing `class` or `style` directly to `<MSimpleCarousel>` does not apply to the wrapper; wrap it in a `<div>` instead (inferred from source: pkg:src/components/MSimpleCarousel.vue:265-341).
- **No wrapping in `multi-browse` / `uncontained` `next()`/`prev()`**: page-based layouts call `track.scrollBy` and stop at the start/end, unlike `hero` which wraps from last to first and vice versa (source: pkg:src/components/MSimpleCarousel.vue:203-221).
- **Watch on `autoplay` only**: `interval` changes do not restart the running timer unless `autoplay` toggles (inferred from source: pkg:src/components/MSimpleCarousel.vue:245).
- **No slots**: custom item templates are not supported; use `MCarousel` if you need a custom item slot (source: pkg:dist/api.json; pkg:src/components/MSimpleCarousel.vue:281-302).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/data-display/MSimpleCarousel.vue and https://m3ui.dev/components/data-display/msimplecarousel
- Used by example apps: `store` (https://m3ui.dev/examples).
