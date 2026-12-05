---
name: MLightbox
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.6.1"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MLightbox }
related: [MCarousel, MSimpleCarousel, MDialog, MOverlay, MIconButton, MSpinner]
keywords: [lightbox, image viewer, gallery, zoom, pinch, fullscreen, photo, preview, modal]
sources:
  - "pkg:src/components/MLightbox.vue"
  - "pkg:src/composables/_useScrollLock.ts"
  - "pkg:src/composables/_useEscapeStack.ts"
  - "pkg:src/composables/_hydration.ts"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/MLightbox.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@9f843a3:CHANGELOG.md:659"
  - "lib@9f843a3:CHANGELOG.md:688"
  - "lib@9f843a3:CHANGELOG.md:821"
  - "lib@9f843a3:CHANGELOG.md:1153-1158"
  - "docs@5c4de07:src/pages/components/data-display/MLightbox.vue"
  - "nuxt:dist/runtime/plugin.js:40"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MLightbox` is a full-screen, gesture-driven image viewer (`Teleport` to `body`) supporting explicit `items` or auto-detected `<img>` elements in its default slot, spring-animated container-transform opening from thumbnails, swipe navigation, pinch/wheel/double-tap zoom, and drag-to-dismiss (source: pkg:src/components/MLightbox.vue:2-28; lib@9f843a3:CHANGELOG.md:821).

## Usage

### When to use

- Inspecting product, damage, or proof-of-delivery photos full-screen with pan and zoom (source: pkg:src/components/MLightbox.vue:2-6).
- Wrapping existing markup (such as a photo grid or `MMarkdown` output) without building an `items` array manually — `MLightbox` scans `<img>` tags in its default slot unless marked `data-lightbox="false"` (source: pkg:src/components/MLightbox.vue:745-770; pkg:src/__tests__/MLightbox.test.ts:86-110).

### When not to use

- Inline multi-image browsing within a page section: use `MCarousel` or `MSimpleCarousel`.
- Comparing two aligned photos side-by-side: use `MBeforeAfter`.
- Cropping or editing an image: use `MImageCropper`.

## Anatomy and variants

- **Slot wrapper**: `<div class="contents">` holds the default slot (receiving `$attrs`) and is scanned by `MutationObserver` when `items` is omitted (source: pkg:src/components/MLightbox.vue:772-778; pkg:src/components/MLightbox.vue:808-810).
- **Modal overlay** (`Teleport to="body"`): rendered when open (`role="dialog"`, `aria-modal="true"`, `z-[100]`) over a black backdrop (`[data-lb-backdrop]`) (source: pkg:src/components/MLightbox.vue:812-821).
- **Image stage**: renders up to three preloaded slides (current `0`, next `1`, previous `-1`), each with a `[data-lb-zoom]` container, `<img>` (`rounded-2xl` when `rounded` is `true`, default), and an `MSpinner` while loading (source: pkg:src/components/MLightbox.vue:126-132; pkg:src/components/MLightbox.vue:824-860).
- **Chrome bars** (`chrome` toggles on single image tap):
  - **Top bar**: close `MIconButton`, `"index / count"` counter (when multiple images), and `#actions` slot (`{ item, index }`) (source: pkg:src/components/MLightbox.vue:864-876).
  - **Side arrows**: tonal `MIconButton` prev/next controls hidden on coarse pointers (`@media(pointer:coarse)`) (source: pkg:src/components/MLightbox.vue:879-892).
  - **Bottom bar**: caption (`text-body-large`) and optional scrollable thumbnail strip (`showThumbnails`) (source: pkg:src/components/MLightbox.vue:895-917).

## Behavior

- **Auto-scan vs explicit `items`**: omitting `items` scans `<img>` children (using `currentSrc || src`, `alt`, and `dataset.caption || title`) and attaches `cursor: zoom-in` and click handlers; `data-lightbox="false"` opts an image out (source: pkg:src/components/MLightbox.vue:752-770; pkg:src/__tests__/MLightbox.test.ts:86-110).
- **Container-transform open/close**: when opened from a scanned `<img>` or `open(index, sourceEl)`, `MLightbox` computes the thumbnail's rect, crop (`clip-path: inset(...)`), and border radius, springing from the thumbnail into the stage and back on close; without an origin element, it scales and fades (source: pkg:src/components/MLightbox.vue:228-242; pkg:src/components/MLightbox.vue:264-290; pkg:src/__tests__/MLightbox.test.ts:436-459).
- **Gestures & zoom**:
  - **Swipe / drag**: horizontal drag switches images past 25% of stage width (capped at 120px) or velocity > 500 px/s, respecting `loop` (resists 0.3× past non-looping ends). Vertical drag (or horizontal when single image) enters dismiss mode, fading the backdrop and closing beyond 120px or 800 px/s (source: pkg:src/components/MLightbox.vue:543-559; pkg:src/components/MLightbox.vue:627-650; pkg:src/__tests__/MLightbox.test.ts:148-185; pkg:src/__tests__/MLightbox.test.ts:233-254).
  - **Zoom (`zoom`, `maxZoom`)**: double-tap/double-click toggles 2.5× zoom (clamped to `maxZoom`, default `4`) around the tapped point; two-finger pinch, mouse wheel / trackpad `ctrl+wheel`, and `+`/`=`/`-`/`0` keys also zoom, and single-pointer dragging pans within image bounds while zoomed (source: pkg:src/components/MLightbox.vue:430-489; pkg:src/components/MLightbox.vue:522-618; pkg:src/components/MLightbox.vue:687-689; pkg:src/__tests__/MLightbox.test.ts:256-287; pkg:src/__tests__/MLightbox.test.ts:368-434).
  - **Tap**: tapping the image toggles top/bottom bars; tapping outside the image closes the viewer (source: pkg:src/components/MLightbox.vue:662-680; pkg:src/__tests__/MLightbox.test.ts:289-306).
- **Scroll lock, Escape stack, and SVG sizing**: uses shared `useScrollLock()` while open, `useEscapeStack()` so Escape closes only the topmost overlay, and an off-screen probe image to compute aspect ratio for SVGs lacking `width`/`height` attributes (source: pkg:src/components/MLightbox.vue:292-296; pkg:src/components/MLightbox.vue:710-743; pkg:src/composables/_useScrollLock.ts:15-40; pkg:src/composables/_useEscapeStack.ts:20-34; pkg:src/__tests__/MLightbox.test.ts:461-482).
- **Model & exposed methods**: supports `v-model` (open), `v-model:index`, `change` event, and exposed `open(i?, sourceEl?)`, `close()`, `next()`, `prev()` (source: pkg:src/components/MLightbox.vue:374-416; pkg:src/components/MLightbox.vue:804).

## Styling

- **Persistent dark chrome**: uses `bg-black`, `text-white`, and dark gradient bars intentionally (not theme `bg-scrim` or surface tokens) so photos appear on a neutral dark stage regardless of app palette (source: pkg:src/components/MLightbox.vue:816-821; lib@9f843a3:CHANGELOG.md:1073).
- **Image corners**: `rounded` (default `true`) applies `rounded-2xl` (and interpolates `16px` radius during container transform); set `:rounded="false"` for sharp edges (source: pkg:src/components/MLightbox.vue:236; pkg:src/components/MLightbox.vue:849).
- **Attribute fallthrough**: `$attrs` are bound onto the `<div class="contents">` slot wrapper (source: pkg:src/components/MLightbox.vue:45; pkg:src/components/MLightbox.vue:808).

## Accessibility

- **Dialog & focus management**: renders `role="dialog"` with `aria-modal="true"`, focuses the close button (`[data-lb-close]`) on open, traps `Tab`/`Shift+Tab` inside the modal, and restores focus to the previously active element after closing (source: pkg:src/components/MLightbox.vue:299; pkg:src/components/MLightbox.vue:315; pkg:src/components/MLightbox.vue:346; pkg:src/components/MLightbox.vue:695-703; pkg:src/__tests__/MLightbox.test.ts:217-231).
- **Keyboard shortcuts**: `ArrowRight` / `ArrowLeft` navigate, `+`/`=`/`-`/`0` zoom/reset, and `Escape` closes via the escape stack (source: pkg:src/components/MLightbox.vue:295-296; pkg:src/components/MLightbox.vue:684-693; pkg:src/__tests__/MLightbox.test.ts:308-315).
- **Screen reader labels & live region**: close button uses `closeLabel ?? locale.close`, arrows use `locale.previous`/`locale.next`, thumbnails use `item.alt || locale.carouselItem`, and an `aria-live="polite"` `.sr-only` span announces the position label (`"{index} of {count}"`) (source: pkg:src/components/MLightbox.vue:134-136; pkg:src/components/MLightbox.vue:870; pkg:src/components/MLightbox.vue:884-890; pkg:src/components/MLightbox.vue:910; pkg:src/components/MLightbox.vue:919).
- **Reduced motion**: springs snap immediately when `prefers-reduced-motion: reduce` matches (source: pkg:src/components/MLightbox.vue:161; pkg:src/components/MLightbox.vue:169-170).

## SSR / Nuxt

- **Caveats**: renders only the default slot on the server (never teleports the dialog during SSR). When `modelValue` starts as `true` and `createM3UI({ isHydrating })` indicates hydration, opening is deferred until mounted on the client so server and initial client HTML match (source: pkg:src/components/MLightbox.vue:352-360; lib@9f843a3:CHANGELOG.md:688; pkg:src/__tests__/ssr.test.ts:55; pkg:src/__tests__/ssr.test.ts:79-82).
- **Nuxt**: auto-imported as `<MLightbox>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MLightbox } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MLightbox>
    <div class="grid grid-cols-3 gap-2">
      <img src="/photos/damage-1.jpg" alt="Damaged box 1" class="aspect-square w-full rounded-md object-cover" />
      <img src="/photos/damage-2.jpg" alt="Damaged box 2" class="aspect-square w-full rounded-md object-cover" />
      <img src="/photos/label.jpg" alt="Shipping label" class="aspect-square w-full rounded-md object-cover" />
    </div>
  </MLightbox>
</template>
```

### Typical: controlled gallery with thumbnails and captions

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MLightbox } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const index = ref(0)

const photos = [
  { src: '/photos/pallet-a.jpg', alt: 'Pallet A', caption: 'Pallet A, wrap intact' },
  { src: '/photos/pallet-b.jpg', alt: 'Pallet B', caption: 'Pallet B, dented corner' },
  { src: '/photos/pallet-c.jpg', alt: 'Pallet C', caption: 'Pallet C, seal checked' },
]

function showPhoto(i: number) {
  index.value = i
  open.value = true
}
</script>

<template>
  <div>
    <div class="flex gap-2">
      <button v-for="(p, i) in photos" :key="p.src" type="button" @click="showPhoto(i)">
        <img :src="p.src" :alt="p.alt" class="h-20 w-20 rounded-md object-cover" />
      </button>
    </div>

    <MLightbox v-model="open" v-model:index="index" :items="photos" show-thumbnails />
  </div>
</template>
```

### Advanced: imperative open with origin transform and #actions slot

```vue
<!-- nuxt -->
<script setup lang="ts">
interface PhotoItem { src: string; alt?: string; caption?: string }

const lightbox = ref<{ open: (index?: number, sourceEl?: HTMLElement) => void } | null>(null)
const items: PhotoItem[] = [
  { src: '/photos/pod-1.jpg', alt: 'Delivery note 104', caption: 'Recipient signature' },
  { src: '/photos/pod-2.jpg', alt: 'Delivery note 104, page 2', caption: 'Complaint attachment' },
]

function openFromThumb(i: number, e: MouseEvent) {
  lightbox.value?.open(i, e.currentTarget as HTMLElement)
}

function download(item: PhotoItem) {
  window.open(item.src, '_blank', 'noopener')
}
</script>

<template>
  <div class="flex gap-3">
    <button
      v-for="(item, i) in items"
      :key="item.src"
      type="button"
      class="overflow-hidden rounded-lg"
      @click="openFromThumb(i, $event)"
    >
      <img :src="item.src" :alt="item.alt" class="h-24 w-24 object-cover" />
    </button>

    <MLightbox ref="lightbox" :items="items" :max-zoom="5" :loop="false">
      <template #actions="{ item }">
        <MIconButton icon="download" label="Download photo" style="color: #fff" @click="download(item)" />
      </template>
    </MLightbox>
  </div>
</template>
```

## Pitfalls

- **Auto-scan is disabled when `items` is passed**: `scan()` exits early if `props.items` is defined, so clicking `<img>` elements inside the default slot will not open the viewer when using `:items="..."`; wire click handlers or call `open(index, el)` yourself (source: pkg:src/components/MLightbox.vue:752-753).
- **Single-image click delay when `zoom` is enabled**: single taps wait `260` ms before toggling the chrome bars (or closing on backdrop tap) so double-tap zoom can be detected; disabling `:zoom="false"` removes the delay (source: pkg:src/components/MLightbox.vue:675-679).
- **No `class` styling on the modal overlay**: `inheritAttrs` is `false` and `$attrs` go onto the `<div class="contents">` slot wrapper rather than the teleported dialog. That wrapper is `display: contents`, so a `class` such as `w-64` or `bg-surface` on `<MLightbox>` has no visible box to act on (source: pkg:src/components/MLightbox.vue:45; pkg:src/components/MLightbox.vue:808-815).
- **Auto-scan overwrites `onclick` and `cursor` on your images**: `scan()` assigns `img.onclick` (replacing any existing property handler, and calling `preventDefault()` so an `<a>` around the image does not navigate) and sets `style.cursor = 'zoom-in'`. It runs once on mount and again from a `MutationObserver` (child list, subtree, `src` attribute) only; it never runs on the server, so scanned images are not clickable until hydration (source: pkg:src/components/MLightbox.vue:752-777).
- **Open on first render needs `isHydrating`**: with SSR the viewer is closed in the server HTML. A `v-model` that is already `true` on the first client render opens in `setup` unless `createM3UI({ isHydrating })` reports hydration, and the teleported dialog then mounts during hydration (mismatch). `@m3ui-vue/nuxt` wires `isHydrating`; a hand-rolled `createSSRApp` must do it, or start `v-model` as `false` and set it in `onMounted` (source: pkg:src/components/MLightbox.vue:352-360; nuxt:dist/runtime/plugin.js:40).
- **Document-wide keys while open**: `ArrowLeft`/`ArrowRight`, `+`/`=`/`-`/`0` are listened on `document` and `preventDefault()`ed, so they also fire when focus sits in an input behind the viewer (only `Tab` is trapped, and only among the viewer's own buttons) (source: pkg:src/components/MLightbox.vue:684-703).
- **`aria-label` of the dialog comes from the data**: it is `alt`, else `caption`, else the position label of the current item, so give every item an `alt` (source: pkg:src/components/MLightbox.vue:819).
- **Thumbnails are cropped squares**: `showThumbnails` renders 56 px (`h-14 w-14`) `object-cover` buttons with an empty `alt`; the accessible name is `item.alt` or the "item n of m" locale string. The strip is only shown with 2 or more items (source: pkg:src/components/MLightbox.vue:900-917).
- **`actions` slot buttons sit on a dark stage**: style custom `#actions` icons in light/white color (e.g. `style="color: #fff"`), because theme `on-surface` may be dark in light mode while the lightbox backdrop is always hex #000 (inferred from source: pkg:src/components/MLightbox.vue:870; pkg:src/components/MLightbox.vue:873-875).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/5c4de073918af4bead20f473912331222125ff80/src/pages/components/data-display/MLightbox.vue and https://m3ui.dev/components/data-display/mlightbox
- Used by example apps: `chat`, `feed`, `files`, `mail`, `store` (https://m3ui.dev/examples).
