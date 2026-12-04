---
name: MCameraCapture
category: media
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MCameraCapture }
related: [MQRScanner, MFileUpload, MAudioRecorder]
keywords: [camera, photo, capture, selfie, picture, front camera, back camera, aparat, zdjęcie, robienie zdjęć, przechwytywanie obrazu, kamera]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MCameraCapture.vue:1-156"
  - "pkg:src/composables/_useCamera.ts:1-66"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MCameraCapture` takes a photo with the device's camera: a live preview, a shutter button, front/back camera switch, and Retake / Use photo once taken. The photo comes out as a `Blob` and a data URL via the `capture` event and `v-model` (the data URL). The camera starts on a button press or with `autostart`, stops when the photo is used, and when unmounted. Handles denied/unavailable camera with a retry button. Needs https or localhost (source: pkg:dist/api.json).

## Usage

### When to use

- KYC or document capture flows (ID, receipt photo).
- Profile picture upload with an in-app camera.
- Inspection or inventory apps where a quick photo is needed.

### When not to use

- Barcode or QR code scanning: use `MQRScanner`.
- Letting the user pick an existing photo from their library: use `MFileUpload` with an image MIME filter.

## Behavior
**`modelValue`** (`string | null`): the photo as a data URL, or `null` after Retake.

**`facing`** (`'environment' | 'user'`, default `'environment'`): start with the back (`environment`) or front (`user`) camera.

**`autostart`** (`boolean`, default `false`): start the camera on mount instead of on a button press.

**`type`** (`'image/jpeg' | 'image/png' | 'image/webp'`, default `'image/jpeg'`): output format.

**`quality`** (`number`, default `0.9`): JPEG/WebP quality, 0–1.

**`resolution`** (`number`, default `1920`): ideal resolution for the longer side.

**Events**: `capture({ blob, dataUrl, width, height })` when the photo is used; `error('denied' | 'unavailable' | 'unsupported' | 'failed')` on failure.

Exposed: `start()`, `stop()`, `capture()`.

## Styling

- **Layout**: root is `m3-camera relative overflow-hidden rounded-xl bg-[#000] text-[#fff]` with inline `aspect-ratio` from `aspect` (default `4 / 3`); the `<video>`, the used-photo `<img>` and the overlays are `absolute inset-0 object-cover`, so width comes from the parent and height from the ratio. The selfie camera previews mirrored (`-scale-x-100` on the video only); the captured photo is not mirrored (source: pkg:src/components/MCameraCapture.vue:65-66; pkg:src/components/MCameraCapture.vue:109-120).

## SSR / Nuxt

- No `<ClientOnly>` is needed: setup touches no browser API (`navigator.mediaDevices` is read inside `start()`), the first render on server and client is the `idle` state with a start button, and `autostart` only runs in `onMounted`. `getUserMedia` requires a secure context (https or localhost); all tracks are stopped on unmount (source: pkg:src/components/MCameraCapture.vue:96; pkg:src/composables/_useCamera.ts:26-31; pkg:src/composables/_useCamera.ts:63).

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCameraCapture } from '@m3ui-vue/m3ui-vue'

const photo = ref<string | null>(null)

function onCapture(result: { blob: Blob; dataUrl: string; width: number; height: number }) {
  photo.value = result.dataUrl
}
</script>

<template>
  <MCameraCapture v-model="photo" facing="environment" @capture="onCapture" />
  <img v-if="photo" :src="photo" alt="Captured photo" />
</template>
```

### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
function onCapture(result: { blob: Blob; dataUrl: string }) {
  const url = URL.createObjectURL(result.blob)
  console.log('Photo captured:', url)
}
</script>
<template>
  <MCameraCapture @capture="onCapture" />
</template>
```

### Rear camera

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCameraCapture } from '@m3ui-vue/m3ui-vue'

const photo = ref<string | null>(null)
</script>
<template>
  <MCameraCapture facing="environment" @capture="(r: { dataUrl: string }) => (photo = r.dataUrl)" />
  <img v-if="photo" :src="photo" alt="Captured photo" />
</template>
```

## Pitfalls
- Requires a secure context (https or localhost).
- Not SSR-compatible: use `<ClientOnly>` in Nuxt.
- The camera is stopped automatically on unmount — no need to clean up manually.
- For mobile warehouse or logistics apps, combine with `MQRScanner` for barcode reading or `MCameraCapture` for label photos.
- **`v-model` is set only on "Use photo"**: taking the picture only fills the internal `shot` (preview paused); `update:modelValue` and `capture` fire when the user confirms, and `Retake` emits `update:modelValue` with `null`. `modelValue` is a data URL (potentially several MB for `png`), while the `capture` event also carries the `Blob` (source: pkg:src/components/MCameraCapture.vue:68-94).
- **Camera errors map to four kinds**: `NotAllowedError`/`SecurityError` become `denied`; `NotFoundError`/`OverconstrainedError`/`NotReadableError` become `unavailable`; a missing `navigator.mediaDevices.getUserMedia` becomes `unsupported`; anything else is `failed` (source: pkg:src/composables/_useCamera.ts:26-31; pkg:src/composables/_useCamera.ts:52-58).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/media/MCameraCapture.vue and https://m3ui.dev/components/media/mcameracapture