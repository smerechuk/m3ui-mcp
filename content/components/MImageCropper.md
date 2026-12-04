---
name: MImageCropper
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.3.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MImageCropper }
related: [MFileUpload, MIconButton, MChip, MAvatar]
keywords: [image cropper, crop, rotate, flip, avatar, aspect ratio, canvas, blob, kadrowanie zdjęcia, przycinanie obrazu, obrót, odbicie lustrzane, awatar]
sources:
  - "pkg:src/components/MImageCropper.vue:1-507"
  - "pkg:src/__tests__/MImageCropper.test.ts:29-89"
  - "pkg:src/composables/useLocale.ts:411-416"
  - "pkg:src/composables/useLocale.ts:1000-1005"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:420"
  - "docs@a6d865f:src/pages/components/utility/MImageCropper.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MImageCropper` displays an image inside a responsive stage with a draggable and resizable crop frame, rule-of-thirds guides, rectangular or circular mask (`shape="circle"`), quarter-turn rotation (`v-model:rotation`), horizontal flip (`v-model:flipped`), aspect ratio presets (`aspects`, `v-model:aspect`), and canvas/blob export via exposed `toCanvas()` and `toBlob()` methods (source: pkg:src/components/MImageCropper.vue:3-20; pkg:src/components/MImageCropper.vue:39-82; pkg:src/components/MImageCropper.vue:437).

## Usage

### When to use

- Cropping and rotating user-uploaded images (`File` or `Blob` from `MFileUpload`) or CORS-enabled URLs before upload (source: pkg:src/components/MImageCropper.vue:11-12; pkg:src/components/MImageCropper.vue:90-98).
- Avatar editors using `shape="circle"` and `aspect: 1` (producing a circular transparent PNG via `toBlob()`) (source: pkg:src/components/MImageCropper.vue:372-391).
- Document or product photo cropping with fixed aspect ratio chips (`aspects`) and reset/rotate/flip controls (source: pkg:src/components/MImageCropper.vue:47; pkg:src/components/MImageCropper.vue:493-505).

### When not to use

- Full-screen zooming and browsing of finished photos: use `MLightbox`.
- Comparing two versions of an image side by side: use `MBeforeAfter`.
- Simple file picking without editing: use `MFileUpload`.

## Anatomy and variants

- Stage (`ref="stage"`): `flex-1` container (`bg-surface-container-highest`, `rounded-md`, `touch-none`, `24` px internal padding around the fitted image) holding the transformed `<img>` and the `role="slider"` crop frame (source: pkg:src/components/MImageCropper.vue:117-123; pkg:src/components/MImageCropper.vue:442-491).
- Crop frame: `shape="rect"` (default) or `shape="circle"` (`rounded-full` preview and circular canvas clip on export), surrounded by a 55% black `box-shadow` mask, `border-2 border-white/90`, optional rule-of-thirds grid (`guides`: `"drag"` default, `"always"`, or `"never"`), and 8 `44x44` hit-target corner/edge handles (source: pkg:src/components/MImageCropper.vue:52-56; pkg:src/components/MImageCropper.vue:280-281; pkg:src/components/MImageCropper.vue:455-490).
- Toolbar (`controls`, default `true`): renders rotate-left, rotate-right, flip, and reset `MIconButton`s plus filter `MChip`s for `aspects` (`label: ''` falls back to `locale.cropFree`); replace it with `#controls` (`{ rotate, flip, reset, aspect, setAspect }`) or hide it with `:controls="false"` (source: pkg:src/components/MImageCropper.vue:493-505).

## Behavior

- Coordinate space: `v-model:crop` (`CropRect`: `{ x, y, width, height }`) is expressed in the **rotated** picture's natural pixels, clamped to `minSize` (default `24` px) and image bounds (source: pkg:src/components/MImageCropper.vue:8-9; pkg:src/components/MImageCropper.vue:108-112; pkg:src/components/MImageCropper.vue:146-160).
- Transform order: horizontal mirror (`flipped`) is applied before clockwise `rotation` (`0 | 90 | 180 | 270`); rotating or flipping transforms the crop frame alongside the image, and flipping while rotated by `90` or `270` flips the rotation (`90 <-> 270`) so the flip behaves visually left-to-right as seen (source: pkg:src/components/MImageCropper.vue:217-253; pkg:src/__tests__/MImageCropper.test.ts:71-88).
- Aspect locking & spring transitions: changing `aspect` via `setAspect()` or clicking an `aspects` chip refits the frame around its center and animates smoothly via a `requestAnimationFrame()` spring (`stiffness: 700`, `dampingRatio: 0.9`, skipped under `prefers-reduced-motion`); `reset()` clears rotation and flip while keeping the selected aspect (source: pkg:src/components/MImageCropper.vue:170-201; pkg:src/components/MImageCropper.vue:254-277; pkg:src/__tests__/MImageCropper.test.ts:85-87).
- Pointer & keyboard interaction: dragging the frame moves it; dragging any of the 8 handles resizes it (with opposite corner/edge anchored when `aspect` is set); arrow keys move by `1` screen px (`10` with `Alt`), and `Shift` + arrow keys resize from the bottom/right edge (source: pkg:src/components/MImageCropper.vue:307-350; pkg:src/__tests__/MImageCropper.test.ts:35-69).
- Events & export: emits `load` (`{ width, height }`) or `error`, `update:crop` continuously during drags, and `change` on pointer release, keyboard step, `setAspect`, or `reset`. Exposed `toCanvas(options?)` and `toBlob(options?)` support `width`, `height`, `maxSize`, `circle`, `type` (defaults to `'image/png'` for circles, `'image/jpeg'` otherwise), and `quality` (default `0.92`) (source: pkg:src/components/MImageCropper.vue:29-37; pkg:src/components/MImageCropper.vue:161-167; pkg:src/components/MImageCropper.vue:353-391).

## Styling

- Root element `.m3-image-cropper` is `flex flex-col gap-3` without a built-in height; give `<MImageCropper>` an explicit height class (for example `h-80` or `h-[420px]`) so the `flex-1` stage has space to measure via `ResizeObserver` (inferred from source: pkg:src/components/MImageCropper.vue:394-400; pkg:src/components/MImageCropper.vue:441-442).
- `src` object URLs created from `File` or `Blob` inputs are automatically revoked when `src` changes or on unmount (source: pkg:src/components/MImageCropper.vue:90-96; pkg:src/components/MImageCropper.vue:406).

## Accessibility

- The crop frame has `role="slider"`, `tabindex="0"`, `aria-label` set from `locale.cropArea`, and `aria-valuetext` reporting rounded pixel dimensions (`width × height`) (source: pkg:src/components/MImageCropper.vue:457-460).
- Toolbar icon buttons use `locale.cropRotateLeft`, `locale.cropRotateRight`, `locale.cropFlip`, and `locale.cropReset`, while the free-aspect `MChip` (`label: ''`) falls back to `locale.cropFree` (source: pkg:src/components/MImageCropper.vue:495-502; pkg:src/composables/useLocale.ts:1498-1503).
- Pass a descriptive `alt` prop for the underlying image (source: pkg:src/components/MImageCropper.vue:60; pkg:src/components/MImageCropper.vue:447).

## SSR / Nuxt

- `ssr: caveats`: computing the image CORS attribute reads `location.origin` whenever `src` is an `http://` or `https://` URL, which throws `ReferenceError: location is not defined` during Node.js SSR; pass `src` only on the client or wrap `<MImageCropper>` in `<ClientOnly>` when using remote URLs (inferred from source: pkg:src/components/MImageCropper.vue:98; pkg:src/components/MImageCropper.vue:448).
- Stage measurement (`ResizeObserver`) and image loading only run in the browser, so the crop frame does not render on the server (source: pkg:src/components/MImageCropper.vue:394-401; pkg:src/components/MImageCropper.vue:456).
- Auto-imported in Nuxt as `<MImageCropper>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MImageCropper } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MImageCropper src="/sample.jpg" alt="Sample photo" class="h-80" />
</template>
```

### Typical: avatar cropper with circle mask and PNG export

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MImageCropper, MButton } from '@m3ui-vue/m3ui-vue'

type CropBox = NonNullable<InstanceType<typeof MImageCropper>['$props']['crop']>

const cropper = ref<{ toBlob: (opts?: { maxSize?: number }) => Promise<Blob | null> } | null>(null)
const crop = ref<CropBox | null>(null)
const previewUrl = ref<string | null>(null)

async function exportAvatar() {
  const blob = await cropper.value?.toBlob({ maxSize: 256 })
  if (!blob) return
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = URL.createObjectURL(blob)
}
</script>

<template>
  <div class="space-y-4">
    <MImageCropper
      ref="cropper"
      v-model:crop="crop"
      src="/avatar.jpg"
      alt="User avatar"
      shape="circle"
      :aspect="1"
      class="h-80"
    />
    <MButton icon="check" @click="exportAvatar">Export avatar</MButton>
    <img v-if="previewUrl" :src="previewUrl" alt="Cropped preview" class="h-24 w-24 rounded-full" />
  </div>
</template>
```

### Advanced: Product photo cropper paired with file input

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MImageCropper, MFileUpload, MButton } from '@m3ui-vue/m3ui-vue'

type AspectPreset = NonNullable<InstanceType<typeof MImageCropper>['$props']['aspects']>[number]
type UploadEntry = Parameters<NonNullable<InstanceType<typeof MFileUpload>['$props']['onSelect']>>[0][number]

const cropper = ref<{ toBlob: (opts?: { maxSize?: number; quality?: number }) => Promise<Blob | null> } | null>(null)
const file = ref<File | null>(null)
const rotation = ref<0 | 90 | 180 | 270>(0)
const flipped = ref(false)
const aspect = ref<number | null>(1)

const aspects: AspectPreset[] = [
  { label: '', value: null },
  { label: '1:1', value: 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '16:9', value: 16 / 9 },
]

function onSelect(accepted: UploadEntry[]) {
  file.value = accepted[0]?.file ?? null
}

async function savePhoto() {
  const blob = await cropper.value?.toBlob({ maxSize: 1200, quality: 0.9 })
  if (blob) console.log('Ready to upload bytes:', blob.size)
}
</script>

<template>
  <div class="space-y-4">
    <MFileUpload accept="image/*" @select="onSelect" />
    <MImageCropper
      v-if="file"
      ref="cropper"
      v-model:rotation="rotation"
      v-model:flipped="flipped"
      v-model:aspect="aspect"
      :src="file"
      :aspects="aspects"
      guides="always"
      alt="Zdjęcie produktu"
      class="h-96"
    />
    <MButton v-if="file" icon="save" @click="savePhoto">Zapisz kadr</MButton>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const crop = ref(null)
</script>

<template>
  <ClientOnly>
    <MImageCropper v-model:crop="crop" src="/package.jpg" alt="Zdjęcie paczki" class="h-80" />
  </ClientOnly>
</template>
```

## Pitfalls

- Without a height class (e.g., `h-80`) on `<MImageCropper>`, the `flex-1` stage collapses to `0` height and no crop frame or image becomes visible (inferred from source: pkg:src/components/MImageCropper.vue:118-121; pkg:src/components/MImageCropper.vue:441-442).
- Passing a remote `http://` or `https://` `src` during SSR throws `ReferenceError: location is not defined` when computing the image CORS attribute; guard with `<ClientOnly>` or mount `src` on the client (inferred from source: pkg:src/components/MImageCropper.vue:98).
- Exporting via `toCanvas()` / `toBlob()` for cross-origin URLs requires the image server to send `Access-Control-Allow-Origin` headers, because cross-origin images receive an anonymous `crossorigin` attribute (source: pkg:src/components/MImageCropper.vue:11-12; pkg:src/components/MImageCropper.vue:98).
- **`shape="circle"` does not lock the aspect**: `shape` only rounds the frame and the export clip. With `aspect` left `null` the frame is free and the result is an ellipse, so pair `shape="circle"` with `:aspect="1"` for avatars (source: pkg:src/components/MImageCropper.vue:353-391; pkg:src/components/MImageCropper.vue:456-466).
- **`:controls="false"` also drops the `#controls` slot**: the whole slot block is rendered only when `controls` is true, so a custom toolbar needs `controls` left `true`. If you hide the toolbar and drive the cropper yourself, call the exposed `rotate(dir)` (1 or -1 for a quarter turn clockwise or anticlockwise), `flip()`, `reset()` and `setAspect(value)` through the template ref, next to `toCanvas` and `toBlob` (source: pkg:src/components/MImageCropper.vue:437; pkg:src/components/MImageCropper.vue:493-505).
- **Touch scrolling is off over the stage**: the stage is `touch-none overflow-hidden select-none`, so a finger on the picture never scrolls the page; leave room around the cropper for scrolling. The dark mask is a `9999px` box-shadow on the frame, clipped by the stage (source: pkg:src/components/MImageCropper.vue:442; pkg:src/components/MImageCropper.vue:463).
- **A Blob `src` is read at setup, also on the server**: a `File`/`Blob` `src` turns into an object URL in a `watch` with `immediate: true`, and the `<img>` is part of the server HTML as a hidden element; the frame appears only after `load` on the client. The `load` of an image that finished before hydration is picked up in `onMounted` (source: pkg:src/components/MImageCropper.vue:90-97; pkg:src/components/MImageCropper.vue:394-401; pkg:src/components/MImageCropper.vue:420-426).
- Setting `aspect` to `null` inside `setAspect(null)` keeps the current crop box as-is without resetting it, whereas setting a numeric aspect refits the frame immediately around its center (source: pkg:src/components/MImageCropper.vue:254-268).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/utility/MImageCropper.vue; site: https://m3ui.dev/components/utility/mimagecropper.
- Not used directly in any upstream example app in `docs@a6d865f`.
