---
name: MCameraCapture
category: undocumented
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: client-only
peerDependencies: []
nuxt: { autoImport: true, name: MCameraCapture }
related: [MQRScanner, MFileUpload, MAudioRecorder]
keywords: [camera, photo, capture, selfie, picture, front camera, back camera, aparat, zdjęcie, robienie zdjęć, przechwytywanie obrazu, kamera]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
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

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
