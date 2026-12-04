---
name: MCarousel
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Carousel"
  url: "https://m3.material.io/components/carousel/overview"
  expressive: false
since: "0.2.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MCarousel }
related: [MSimpleCarousel, MLightbox, MCard, MScrollable, MAspectRatio]
keywords: [carousel, multi-browse, hero, uncontained, full-screen, gallery, slider, swipe, snap, keyline, karuzela, galeria, slajdy, przewijanie, karty]
sources:
  - "pkg:src/components/MCarousel.vue"
  - "pkg:src/composables/_carouselStrategy.ts"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/MCarousel.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:dist/api.json"
  - "pkg:dist/components/MCarousel.vue.d.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:743"
  - "lib@63e26b0:CHANGELOG.md:1399"
  - "docs@a6d865f:src/pages/components/data-display/MCarousel.vue"
  - "https://m3.material.io/components/carousel/overview"
  - "https://m3.material.io/components/carousel/guidelines"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MCarousel` is the Material 3 carousel implementing the four M3 layouts (`multi-browse`, `uncontained`, `hero`, `full-screen`) using Compose Material 3's keyline strategy: items share a uniform focal box size and are visually masked and translated via `clip-path` and `transform` as you scroll (source: pkg:src/components/MCarousel.vue:13-42; lib@63e26b0:CHANGELOG.md:743).

## Usage

### When to use

- Browsing visual items (photos, product batches, destinations, stories) with M3's dynamic focal/medium/small item hierarchy rather than static equal slides (source: https://m3.material.io/components/carousel/overview; pkg:src/components/MCarousel.vue:13-17).
- Full-screen vertical or horizontal stories (`variant="full-screen"`, `orientation="vertical"`) or centered hero showcases (`variant="hero"`) (source: pkg:src/components/MCarousel.vue:32-34; pkg:src/components/MCarousel.vue:131-144).
- Custom item templates via `#item` with any item shape `T` (source: pkg:src/components/MCarousel.vue:12; pkg:src/components/MCarousel.vue:605).

### When not to use

- Fixed-width slides with built-in prev/next arrow buttons, dot indicators, or autoplay: use `MSimpleCarousel` (source: pkg:src/components/MCarousel.vue:17; lib@63e26b0:CHANGELOG.md:743).
- Opening an image full-screen with pinch/double-tap zoom and swipe-down dismissal: use `MLightbox`.
- Plain scrollable rows of cards or chips without M3 keyline masking: use `MScrollable` or `MFlex`.

## Anatomy and variants

- **Root container**: `div.m3-carousel` (`role="region"`, `tabindex="0"`) with `overflow-hidden`, touch-axis pan locking (`touch-pan-y` when horizontal, `touch-pan-x` when vertical), and an M3 secondary focus outline on focus-visible (source: pkg:src/components/MCarousel.vue:580-593).
- **Items**: each entry in `items` renders in an absolutely positioned wrapper (`role="group"`, `bg-surface-container-highest`) sized to the computed main-axis item size and `100%` along the cross axis (source: pkg:src/components/MCarousel.vue:594-604).
- **Default item content**: an `<img>` (`object-cover`, `draggable="false"`) plus, when `label` is set on `CarouselItem`, a bottom black gradient scrim and a white `text-title-medium` label whose opacity fades as the item's mask shrinks and whose inline start tracks `--m3-carousel-mask-start` (source: pkg:src/components/MCarousel.vue:228-234; pkg:src/components/MCarousel.vue:606-619).
- **`variant`**:
  - `multi-browse` (default): left-aligned (start-aligned) large focal item, optional medium item, and small peek items between `minSmallItemSize` (40px) and `maxSmallItemSize` (56px) using `itemSize` (defaults to 186px) as a preferred size (source: pkg:src/components/MCarousel.vue:115; pkg:src/components/MCarousel.vue:135-143; pkg:src/__tests__/MCarousel.test.ts:18-28).
  - `hero`: centers a large item flanked by small peek items; when `itemSize` is omitted, the large item fills the container minus the small items (source: pkg:src/components/MCarousel.vue:67-70; pkg:src/components/MCarousel.vue:138-139; pkg:src/__tests__/MCarousel.test.ts:30-33).
  - `uncontained`: renders items at `itemSize` (default 186px) plus `itemSpacing` without resizing non-focal items, cutting off the trailing item at the container edge (source: pkg:src/components/MCarousel.vue:136-137; pkg:src/__tests__/MCarousel.test.ts:35-39).
  - `full-screen`: single item filling the viewport along the scroll axis; ignores `itemSize` and has no default `height` (source: pkg:src/components/MCarousel.vue:69-70; pkg:src/components/MCarousel.vue:140-141; pkg:src/components/MCarousel.vue:154-156).
- **`orientation`**: `horizontal` (default, default height `205px` unless `variant="full-screen"`) or `vertical` (no default height; pass `height` or a Tailwind class) (source: pkg:src/components/MCarousel.vue:84-85; pkg:src/components/MCarousel.vue:154-156).

## Behavior

- **Direct DOM animation loop**: scrolling, pointer drag, wheel events, and spring physics run in an animation-frame loop that writes `translate3d`, `clip-path`, `visibility`, `z-index`, and CSS variables directly to item elements rather than through reactive `:style` bindings (source: pkg:src/components/MCarousel.vue:36-41; pkg:src/components/MCarousel.vue:194-236).
- **Release & fling (`flingBehavior`)**: defaults to `'single-advance'` for `multi-browse`, `hero`, and `full-screen` (advancing at most one item from where the drag started when release velocity reaches `400` px/s, then snapping with a spring of stiffness `400` and damping `1`), and `'no-snap'` for `uncontained` (exponential decay without snapping). `'multi-browse'` flings proportionally to velocity and snaps to the nearest item (source: pkg:src/components/MCarousel.vue:111-114; pkg:src/components/MCarousel.vue:150-152; pkg:src/components/MCarousel.vue:302-328; pkg:src/__tests__/MCarousel.test.ts:150-164).
- **Pointer, wheel, and keyboard**: dragging past slop (`8` px touch, `4` px mouse) captures the pointer, suppresses the trailing click so a drag does not emit `itemClick`, and respects RTL direction. Wheel scrolling handles horizontal wheel delta (or Shift + vertical wheel) horizontally and vertical wheel delta vertically, letting the page scroll once at either edge. When focused, `ArrowRight`/`ArrowLeft` (or `ArrowDown`/`ArrowUp` when vertical), `Home`, and `End` navigate items (source: pkg:src/components/MCarousel.vue:369-510; pkg:src/__tests__/MCarousel.test.ts:135-141; pkg:src/__tests__/MCarousel.test.ts:166-174).
- **`v-model` and `itemClick`**: `modelValue` tracks and drives the current snapped index. Clicking an item always emits `itemClick` with `(item, index)`; if that item is partly masked or outside the viewport, it also springs into focus (source: pkg:src/components/MCarousel.vue:203-207; pkg:src/components/MCarousel.vue:458-466; pkg:src/components/MCarousel.vue:539-544; pkg:src/__tests__/MCarousel.test.ts:176-183).
- **`userScrollEnabled`**: when `false`, pointer drag and wheel input are disabled (source: pkg:src/components/MCarousel.vue:370; pkg:src/components/MCarousel.vue:473). Note that the keydown handler in MCarousel.vue does not check `userScrollEnabled` (inferred from source: pkg:src/components/MCarousel.vue:499-510).
- **Imperative methods**: the source exposes `scrollToItem(index, animate?)`, `next()`, `prev()`, and `focus(options?)` via Vue's expose macro (source: pkg:src/components/MCarousel.vue:570-576; pkg:src/__tests__/MCarousel.test.ts:197-203).

## Styling

- **Rounded corners**: each item's `clip-path` rounds corners with `var(--radius-xl)` (28dp) directly in inline `clip-path` styles (source: pkg:src/components/MCarousel.vue:220-222; lib@63e26b0:CHANGELOG.md:743).
- **CSS variables for `#item` slots**: each item wrapper exposes `--m3-carousel-mask-start` and `--m3-carousel-mask-size` (in `px`) so custom slot content can position badges or text inside the visible unmasked slice (source: pkg:src/components/MCarousel.vue:225-226; lib@63e26b0:CHANGELOG.md:736).
- **Background and padding**: item wrappers use `bg-surface-container-highest`; `contentPadding` adds scroll-axis padding at both ends under which items scroll (source: pkg:src/components/MCarousel.vue:75; pkg:src/components/MCarousel.vue:598).
- **Sizing**: the root is a block-level `div.m3-carousel` (`relative overflow-hidden`), so it fills the parent width. Pass `height` as a CSS length string (e.g. `"280px"`): it is written as an inline `style="height: ..."`, and for a horizontal non-`full-screen` carousel an inline `205px` is applied even when `height` is omitted, so a Tailwind `h-*` class on `<MCarousel>` loses to it. Height classes only work for `orientation="vertical"` and `variant="full-screen"`, where no inline height is set. `class` and other attrs fall through to the root (source: pkg:src/components/MCarousel.vue:154-156; pkg:src/components/MCarousel.vue:580-584).
- **Item box**: every item wrapper is `absolute left-0 top-0 overflow-hidden` with an inline `width` (horizontal) or `height` (vertical) equal to the full unmasked item size, so content in `#item` is laid out at the full size and only revealed through the `clip-path` mask; content that depends on viewport width (centred text, right-aligned badges) sits outside the visible slice while the item is masked. Use `--m3-carousel-mask-start` / `--m3-carousel-mask-size` to stay inside it (source: pkg:src/components/MCarousel.vue:216-226; pkg:src/components/MCarousel.vue:596-604).
- **Default label is single-line**: the label span is `whitespace-nowrap` with no `truncate`, positioned 16 px from the mask start, so a long (for example Polish) label is cut by the mask and not ellipsised. Keep `label` short or render your own `#item` (source: pkg:src/components/MCarousel.vue:614-619).

## Accessibility

- **Region & groups**: the root has `role="region"`, `aria-roledescription` from locale (`t.carousel`, default `"Carousel"`), and `aria-label` from the `label` prop. Always pass `label` so screen readers identify the carousel (source: pkg:src/components/MCarousel.vue:585-587; pkg:src/composables/useLocale.ts:1125; pkg:src/__tests__/MCarousel.test.ts:115-123).
- **Item labels**: each item has `role="group"` and `aria-label` formatted from locale key `carouselItem` (`"{index} of {count}"` in English) (source: pkg:src/components/MCarousel.vue:158-160; pkg:src/components/MCarousel.vue:600-601; pkg:src/composables/useLocale.ts:1126).
- **Keyboard focus**: the root is focusable (`tabindex="0"`) with a 3px `outline-secondary` focus-visible ring (source: pkg:src/components/MCarousel.vue:582; pkg:src/components/MCarousel.vue:588).

## SSR / Nuxt

- **Caveats**: `MCarousel` renders item markup on the server (`ssr.test.ts` renders it without a DOM), but the container size starts at `0` until mount runs `ResizeObserver` and measures width/height, so item positioning and `clip-path` masking only initialize on the client (source: pkg:src/components/MCarousel.vue:121; pkg:src/components/MCarousel.vue:197; pkg:src/components/MCarousel.vue:548-558; pkg:src/__tests__/ssr.test.ts:65-77).
- **Nuxt**: auto-imported as `<MCarousel>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MCarousel } from '@m3ui-vue/m3ui-vue'

const items = [
  { src: '/photos/zone-a.jpg', alt: 'Strefa A', label: 'Strefa A' },
  { src: '/photos/zone-b.jpg', alt: 'Strefa B', label: 'Strefa B' },
  { src: '/photos/zone-c.jpg', alt: 'Strefa C', label: 'Strefa C' },
  { src: '/photos/zone-d.jpg', alt: 'Strefa D', label: 'Strefa D' },
]
</script>

<template>
  <MCarousel :items="items" label="Strefy magazynu" />
</template>
```

### Typical: hero layout with v-model and click handling

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCarousel } from '@m3ui-vue/m3ui-vue'

interface Slide { src: string; alt?: string; label?: string }

const current = ref(0)
const items: Slide[] = [
  { src: '/img/dock-1.jpg', alt: 'Rampa 1', label: 'Rampa 1' },
  { src: '/img/dock-2.jpg', alt: 'Rampa 2', label: 'Rampa 2' },
  { src: '/img/dock-3.jpg', alt: 'Rampa 3', label: 'Rampa 3' },
]

function onPick(item: Slide, index: number) {
  console.log('Selected', index, item.label)
}
</script>

<template>
  <div class="space-y-2">
    <MCarousel
      v-model="current"
      :items="items"
      variant="hero"
      height="280px"
      :content-padding="16"
      label="Stanowiska załadunku"
      @item-click="onPick"
    />
    <p class="text-body-small text-on-surface-variant">Aktywne stanowisko: {{ current + 1 }} / {{ items.length }}</p>
  </div>
</template>
```

### Advanced: custom #item slot using mask CSS variables

```vue
<!-- nuxt -->
<script setup lang="ts">
interface DockSlide {
  id: string
  title: string
  pallets: number
  src: string
}

const slides: DockSlide[] = [
  { id: 'D1', title: 'Brama 1', pallets: 14, src: '/img/gate-1.jpg' },
  { id: 'D2', title: 'Brama 2', pallets: 8, src: '/img/gate-2.jpg' },
  { id: 'D3', title: 'Brama 3', pallets: 22, src: '/img/gate-3.jpg' },
  { id: 'D4', title: 'Brama 4', pallets: 5, src: '/img/gate-4.jpg' },
]

const active = ref(0)
</script>

<template>
  <MCarousel
    v-model="active"
    :items="slides"
    variant="multi-browse"
    :item-size="240"
    height="220px"
    :content-padding="16"
    fling-behavior="multi-browse"
    label="Bramy wysyłkowe"
  >
    <template #item="{ item }">
      <div class="relative size-full">
        <img :src="item.src" :alt="item.title" draggable="false" class="size-full object-cover" />
        <div
          class="absolute bottom-3 rounded-lg bg-scrim/60 px-3 py-1.5 text-white"
          style="inset-inline-start: calc(var(--m3-carousel-mask-start, 0px) + 12px)"
        >
          <p class="text-title-small">{{ item.title }}</p>
          <p class="text-body-small opacity-85">{{ item.pallets }} palet</p>
        </div>
      </div>
    </template>
  </MCarousel>
</template>
```

## Pitfalls

- **Vertical and `full-screen` carousels have no default height**: `height` only defaults to `'205px'` when `orientation="horizontal"` and `variant !== 'full-screen'`; otherwise the container collapses to `0px` unless you pass `height` or a CSS height class (source: pkg:src/components/MCarousel.vue:154-156).
- **No arrow buttons, dots, or autoplay**: unlike `MSimpleCarousel`, `MCarousel` intentionally omits `showArrows`, `showIndicators`, and `autoplay`, and uses `v-model` instead of a `change` event (source: pkg:src/components/MCarousel.vue:17; lib@63e26b0:CHANGELOG.md:743).
- **Generic SFC and `api.json` exposed metadata**: MCarousel.vue uses `<script setup lang="ts" generic="T = CarouselItem">`, so `InstanceType<typeof MCarousel>` does not expose methods in TypeScript, and `dist/api.json` lists `"exposed": []` even though MCarousel.vue exposes `scrollToItem`, `next`, `prev`, and `focus` (source: pkg:src/components/MCarousel.vue:12; pkg:src/components/MCarousel.vue:570-576; pkg:dist/api.json).
- **`itemClick` is mouse/touch only**: the item wrappers carry `role="group"` and a `click` handler but no `tabindex` or key handler, so keyboard users cannot trigger `itemClick`. Put a real `<button>` or link inside `#item` for the action (source: pkg:src/components/MCarousel.vue:596-604).
- **Only the item count rebuilds the layout**: the strategy depends on `items.length`, not the array, so replacing items with the same number of entries does not re-snap, and the per-item DOM elements are keyed by index (`:key="i"`), so `#item` state is reused across reorders (source: pkg:src/components/MCarousel.vue:127-129; pkg:src/components/MCarousel.vue:596-597).
- **Window listeners and body style while dragging**: a pointer press adds `pointermove`/`pointerup`/`pointercancel` listeners on `window` and sets `document.body.style.userSelect = 'none'` until release or unmount; they are removed in `onBeforeUnmount` (source: pkg:src/components/MCarousel.vue:369-397; pkg:src/components/MCarousel.vue:444-450; pkg:src/components/MCarousel.vue:561-568).
- **`userScrollEnabled="false"` still handles keyboard arrows**: the pointer-down and wheel handlers check `userScrollEnabled`, whereas the keydown handler does not (inferred from source: pkg:src/components/MCarousel.vue:370; pkg:src/components/MCarousel.vue:473; pkg:src/components/MCarousel.vue:499-510).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MCarousel.vue and https://m3ui.dev/components/data-display/mcarousel
- Used by example apps: `flick`, `recipes`, `travel` (https://m3ui.dev/examples).
