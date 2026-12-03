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
keywords: [lightbox, image viewer, gallery, zoom, pinch, fullscreen, photo, preview, modal, podgląd zdjęcia, galeria, powiększenie, pełny ekran]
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
  - "lib@5999b7c:CHANGELOG.md:574"
  - "lib@5999b7c:CHANGELOG.md:603"
  - "lib@5999b7c:CHANGELOG.md:736"
  - "lib@5999b7c:CHANGELOG.md:1068-1073"
  - "docs@b784151:src/pages/components/data-display/MLightbox.vue"
  - "nuxt:dist/runtime/plugin.js:40"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MLightbox` is a full-screen, gesture-driven image viewer (`Teleport` to `body`) supporting explicit `items` or auto-detected `<img>` elements in its default slot, spring-animated container-transform opening from thumbnails, swipe navigation, pinch/wheel/double-tap zoom, and drag-to-dismiss (source: pkg:src/components/MLightbox.vue:2-28; lib@5999b7c:CHANGELOG.md:736).

## Usage

### When to use

- Inspecting product, damage, or proof-of-delivery photos full-screen with pan and zoom (source: pkg:src/components/MLightbox.vue:2-6).
- Wrapping existing markup (such as a photo grid or `MMarkdown` output) without building an `items` array manually — `MLightbox` scans `<img>` tags in its default slot unless marked `data-lightbox="false"` (source: pkg:src/components/MLightbox.vue:743-768; pkg:src/__tests__/MLightbox.test.ts:86-110).

### When not to use

- Inline multi-image browsing within a page section: use `MCarousel` or `MSimpleCarousel`.
- Comparing two aligned photos side-by-side: use `MBeforeAfter`.
- Cropping or editing an image: use `MImageCropper`.

## Anatomy and variants

- **Slot wrapper**: `<div class="contents">` holds the default slot (receiving `$attrs`) and is scanned by `MutationObserver` when `items` is omitted (source: pkg:src/components/MLightbox.vue:770-776; pkg:src/components/MLightbox.vue:806-808).
- **Modal overlay** (`Teleport to="body"`): rendered when open (`role="dialog"`, `aria-modal="true"`, `z-[100]`) over a black backdrop (`[data-lb-backdrop]`) (source: pkg:src/components/MLightbox.vue:810-819).
- **Image stage**: renders up to three preloaded slides (current `0`, next `1`, previous `-1`), each with a `[data-lb-zoom]` container, `<img>` (`rounded-2xl` when `rounded` is `true`, default), and an `MSpinner` while loading (source: pkg:src/components/MLightbox.vue:124-130; pkg:src/components/MLightbox.vue:822-858).
- **Chrome bars** (`chrome` toggles on single image tap):
  - **Top bar**: close `MIconButton`, `"index / count"` counter (when multiple images), and `#actions` slot (`{ item, index }`) (source: pkg:src/components/MLightbox.vue:862-874).
  - **Side arrows**: tonal `MIconButton` prev/next controls hidden on coarse pointers (`@media(pointer:coarse)`) (source: pkg:src/components/MLightbox.vue:877-890).
  - **Bottom bar**: caption (`text-body-large`) and optional scrollable thumbnail strip (`showThumbnails`) (source: pkg:src/components/MLightbox.vue:893-915).

## Behavior

- **Auto-scan vs explicit `items`**: omitting `items` scans `<img>` children (using `currentSrc || src`, `alt`, and `dataset.caption || title`) and attaches `cursor: zoom-in` and click handlers; `data-lightbox="false"` opts an image out (source: pkg:src/components/MLightbox.vue:750-768; pkg:src/__tests__/MLightbox.test.ts:86-110).
- **Container-transform open/close**: when opened from a scanned `<img>` or `open(index, sourceEl)`, `MLightbox` computes the thumbnail's rect, crop (`clip-path: inset(...)`), and border radius, springing from the thumbnail into the stage and back on close; without an origin element, it scales and fades (source: pkg:src/components/MLightbox.vue:226-240; pkg:src/components/MLightbox.vue:262-288; pkg:src/__tests__/MLightbox.test.ts:436-459).
- **Gestures & zoom**:
  - **Swipe / drag**: horizontal drag switches images past 25% of stage width (capped at 120px) or velocity > 500 px/s, respecting `loop` (resists 0.3× past non-looping ends). Vertical drag (or horizontal when single image) enters dismiss mode, fading the backdrop and closing beyond 120px or 800 px/s (source: pkg:src/components/MLightbox.vue:541-557; pkg:src/components/MLightbox.vue:625-648; pkg:src/__tests__/MLightbox.test.ts:148-185; pkg:src/__tests__/MLightbox.test.ts:233-254).
  - **Zoom (`zoom`, `maxZoom`)**: double-tap/double-click toggles 2.5× zoom (clamped to `maxZoom`, default `4`) around the tapped point; two-finger pinch, mouse wheel / trackpad `ctrl+wheel`, and `+`/`=`/`-`/`0` keys also zoom, and single-pointer dragging pans within image bounds while zoomed (source: pkg:src/components/MLightbox.vue:428-487; pkg:src/components/MLightbox.vue:520-616; pkg:src/components/MLightbox.vue:685-687; pkg:src/__tests__/MLightbox.test.ts:256-287; pkg:src/__tests__/MLightbox.test.ts:368-434).
  - **Tap**: tapping the image toggles top/bottom bars; tapping outside the image closes the viewer (source: pkg:src/components/MLightbox.vue:660-678; pkg:src/__tests__/MLightbox.test.ts:289-306).
- **Scroll lock, Escape stack, and SVG sizing**: uses shared `useScrollLock()` while open, `useEscapeStack()` so Escape closes only the topmost overlay, and an off-screen probe image to compute aspect ratio for SVGs lacking `width`/`height` attributes (source: pkg:src/components/MLightbox.vue:290-294; pkg:src/components/MLightbox.vue:708-741; pkg:src/composables/_useScrollLock.ts:15-40; pkg:src/composables/_useEscapeStack.ts:20-34; pkg:src/__tests__/MLightbox.test.ts:461-482).
- **Model & exposed methods**: supports `v-model` (open), `v-model:index`, `change` event, and exposed `open(i?, sourceEl?)`, `close()`, `next()`, `prev()` (source: pkg:src/components/MLightbox.vue:372-414; pkg:src/components/MLightbox.vue:802).

## Styling

- **Persistent dark chrome**: uses `bg-black`, `text-white`, and dark gradient bars intentionally (not theme `bg-scrim` or surface tokens) so photos appear on a neutral dark stage regardless of app palette (source: pkg:src/components/MLightbox.vue:814-819; lib@5999b7c:CHANGELOG.md:988).
- **Image corners**: `rounded` (default `true`) applies `rounded-2xl` (and interpolates `16px` radius during container transform); set `:rounded="false"` for sharp edges (source: pkg:src/components/MLightbox.vue:234; pkg:src/components/MLightbox.vue:847).
- **Attribute fallthrough**: `$attrs` are bound onto the `<div class="contents">` slot wrapper (source: pkg:src/components/MLightbox.vue:43; pkg:src/components/MLightbox.vue:806).

## Accessibility

- **Dialog & focus management**: renders `role="dialog"` with `aria-modal="true"`, focuses the close button (`[data-lb-close]`) on open, traps `Tab`/`Shift+Tab` inside the modal, and restores focus to the previously active element after closing (source: pkg:src/components/MLightbox.vue:297; pkg:src/components/MLightbox.vue:313; pkg:src/components/MLightbox.vue:344; pkg:src/components/MLightbox.vue:693-701; pkg:src/__tests__/MLightbox.test.ts:217-231).
- **Keyboard shortcuts**: `ArrowRight` / `ArrowLeft` navigate, `+`/`=`/`-`/`0` zoom/reset, and `Escape` closes via the escape stack (source: pkg:src/components/MLightbox.vue:293-294; pkg:src/components/MLightbox.vue:682-691; pkg:src/__tests__/MLightbox.test.ts:308-315).
- **Screen reader labels & live region**: close button uses `closeLabel ?? locale.close`, arrows use `locale.previous`/`locale.next`, thumbnails use `item.alt || locale.carouselItem`, and an `aria-live="polite"` `.sr-only` span announces the position label (`"{index} of {count}"`) (source: pkg:src/components/MLightbox.vue:132-134; pkg:src/components/MLightbox.vue:868; pkg:src/components/MLightbox.vue:882-888; pkg:src/components/MLightbox.vue:908; pkg:src/components/MLightbox.vue:917).
- **Reduced motion**: springs snap immediately when `prefers-reduced-motion: reduce` matches (source: pkg:src/components/MLightbox.vue:159; pkg:src/components/MLightbox.vue:167-168).

## SSR / Nuxt

- **Caveats**: renders only the default slot on the server (never teleports the dialog during SSR). When `modelValue` starts as `true` and `createM3UI({ isHydrating })` indicates hydration, opening is deferred until mounted on the client so server and initial client HTML match (source: pkg:src/components/MLightbox.vue:350-358; lib@5999b7c:CHANGELOG.md:603; pkg:src/__tests__/ssr.test.ts:55; pkg:src/__tests__/ssr.test.ts:79-82).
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
      <img src="/photos/damage-1.jpg" alt="Uszkodzony karton 1" class="aspect-square w-full rounded-md object-cover" />
      <img src="/photos/damage-2.jpg" alt="Uszkodzony karton 2" class="aspect-square w-full rounded-md object-cover" />
      <img src="/photos/label.jpg" alt="Etykieta przewozowa" class="aspect-square w-full rounded-md object-cover" />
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
  { src: '/photos/pallet-a.jpg', alt: 'Paleta A', caption: 'Paleta A — folia nienaruszona' },
  { src: '/photos/pallet-b.jpg', alt: 'Paleta B', caption: 'Paleta B — wgnieciony narożnik' },
  { src: '/photos/pallet-c.jpg', alt: 'Paleta C', caption: 'Paleta C — plomba sprawdzona' },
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
  { src: '/photos/pod-1.jpg', alt: 'Dokument WZ 104', caption: 'Podpis odbiorcy' },
  { src: '/photos/pod-2.jpg', alt: 'Dokument WZ 104 strona 2', caption: 'Załącznik reklamacyjny' },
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
        <MIconButton icon="download" label="Pobierz zdjęcie" style="color: #fff" @click="download(item)" />
      </template>
    </MLightbox>
  </div>
</template>
```

## Pitfalls

- **Auto-scan is disabled when `items` is passed**: `scan()` exits early if `props.items` is defined, so clicking `<img>` elements inside the default slot will not open the viewer when using `:items="..."`; wire click handlers or call `open(index, el)` yourself (source: pkg:src/components/MLightbox.vue:750-751).
- **Single-image click delay when `zoom` is enabled**: single taps wait `260` ms before toggling the chrome bars (or closing on backdrop tap) so double-tap zoom can be detected; disabling `:zoom="false"` removes the delay (source: pkg:src/components/MLightbox.vue:673-677).
- **No `class` styling on the modal overlay**: `inheritAttrs` is `false` and `$attrs` go onto the `<div class="contents">` slot wrapper rather than the teleported dialog. That wrapper is `display: contents`, so a `class` such as `w-64` or `bg-surface` on `<MLightbox>` has no visible box to act on (source: pkg:src/components/MLightbox.vue:43; pkg:src/components/MLightbox.vue:806-813).
- **Auto-scan overwrites `onclick` and `cursor` on your images**: `scan()` assigns `img.onclick` (replacing any existing property handler, and calling `preventDefault()` so an `<a>` around the image does not navigate) and sets `style.cursor = 'zoom-in'`. It runs once on mount and again from a `MutationObserver` (child list, subtree, `src` attribute) only; it never runs on the server, so scanned images are not clickable until hydration (source: pkg:src/components/MLightbox.vue:750-775).
- **Open on first render needs `isHydrating`**: with SSR the viewer is closed in the server HTML. A `v-model` that is already `true` on the first client render opens in `setup` unless `createM3UI({ isHydrating })` reports hydration, and the teleported dialog then mounts during hydration (mismatch). `@m3ui-vue/nuxt` wires `isHydrating`; a hand-rolled `createSSRApp` must do it, or start `v-model` as `false` and set it in `onMounted` (source: pkg:src/components/MLightbox.vue:350-358; nuxt:dist/runtime/plugin.js:40).
- **Document-wide keys while open**: `ArrowLeft`/`ArrowRight`, `+`/`=`/`-`/`0` are listened on `document` and `preventDefault()`ed, so they also fire when focus sits in an input behind the viewer (only `Tab` is trapped, and only among the viewer's own buttons) (source: pkg:src/components/MLightbox.vue:682-701).
- **`aria-label` of the dialog comes from the data**: it is `alt`, else `caption`, else the position label of the current item, so give every item an `alt` (source: pkg:src/components/MLightbox.vue:817).
- **Thumbnails are cropped squares**: `showThumbnails` renders 56 px (`h-14 w-14`) `object-cover` buttons with an empty `alt`; the accessible name is `item.alt` or the "item n of m" locale string. The strip is only shown with 2 or more items (source: pkg:src/components/MLightbox.vue:898-915).
- **`actions` slot buttons sit on a dark stage**: style custom `#actions` icons in light/white color (e.g. `style="color: #fff"`), because theme `on-surface` may be dark in light mode while the lightbox backdrop is always hex #000 (inferred from source: pkg:src/components/MLightbox.vue:868; pkg:src/components/MLightbox.vue:871-873).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/data-display/MLightbox.vue and https://m3ui.dev/components/data-display/mlightbox
- Used by example apps: `chat`, `feed`, `files`, `mail`, `store` (https://m3ui.dev/examples).
