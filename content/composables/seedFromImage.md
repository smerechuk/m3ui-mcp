---
name: seedFromImage
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: client-only
since: "1.1.3"
related: [seedFromPixels, generateScheme, useColorPalette, MScheme, MFileUpload]
keywords: [seed from image, dominant color, image color, logo color, wallpaper color, material you, extract color, cors, blob, file picker]
sources:
  - "pkg:src/composables/dynamicColor.ts"
  - "pkg:src/components/MScheme.vue"
  - "pkg:src/__tests__/MScheme.test.ts"
  - "lib@cdd6293:CHANGELOG.md"
  - "docs@e5c48b9:src/pages/components/utility/MScheme.vue"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-27", method: "test-read" }
---

## Summary

Browser-only: reads an image (URL, `<img>`, `ImageBitmap` or `Blob`/`File`) through a canvas and returns its seed colour as `#rrggbb`, picked as Android picks a wallpaper's colour; feed it to `generateScheme`, `useColorPalette().setSeed()` or `MScheme` (source: pkg:src/composables/dynamicColor.ts:194-229).

## Usage

- Use it for "colours from my logo/photo": a company logo upload, a product image, a cover picture. To theme a card or a section from an image without code, `MScheme` with its `image` prop does this for you (source: pkg:src/components/MScheme.vue:53-58; pkg:src/components/MScheme.vue:96-112).
- To theme the whole app: `await useColorPalette().setSeed(await seedFromImage(file))`.
- The result for the same image is stable between calls (see `seedFromPixels`) (source: pkg:src/__tests__/MScheme.test.ts:22-34).

## Lifecycle and SSR

- It uses `Image`, `document.createElement('canvas')` and `URL.createObjectURL`, so call it only in the browser (in an event handler or `onMounted`), never during server rendering (source: pkg:src/composables/dynamicColor.ts:205-226).
- `MScheme` caches the in-flight seed per image URL and drops a failed entry, so a broken image is retried on the next use, and keeps the app's colours when the image is unreadable (source: pkg:src/components/MScheme.vue:30; pkg:src/components/MScheme.vue:100-113).

## Behavior

- A string source or a `Blob` is loaded through an `Image` with `crossOrigin = 'anonymous'` and `decode()`. A `Blob` goes through an object URL that is revoked after decoding, because `createImageBitmap` would decode colours differently and give another seed than the URL of the same file (source: pkg:src/composables/dynamicColor.ts:200-215).
- An `HTMLImageElement` that is not yet `complete` is awaited with `decode()`; an `ImageBitmap` is used as given (source: pkg:src/composables/dynamicColor.ts:215-218).
- The image is scaled down (never up) to about 112 x 112 pixels of area before reading its pixels; the pixels go to `seedFromPixels` (source: pkg:src/composables/dynamicColor.ts:190-192; pkg:src/composables/dynamicColor.ts:222-229).
- It throws `seedFromImage: the image has no size` for a zero-size image and `seedFromImage: no 2D canvas` when no 2D context is available; a failed load or decode rejects as well (source: pkg:src/composables/dynamicColor.ts:219-227).
- Cross-origin URLs need CORS headers, otherwise the canvas cannot be read (source: pkg:src/composables/dynamicColor.ts:195-198).

## Examples

### Minimal

```ts
import { seedFromImage } from '@m3ui-vue/m3ui-vue'

const seed = await seedFromImage('/logo.png') // "#rrggbb"
```

### Typical: theme the app from a picked file

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { seedFromImage, useColorPalette } from '@m3ui-vue/m3ui-vue'

const { setSeed } = useColorPalette()
const error = ref('')

async function onPick(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  error.value = ''
  try {
    await setSeed(await seedFromImage(file), { variant: 'content' })
  } catch {
    error.value = 'Could not read the image.'
  }
}
</script>

<template>
  <input type="file" accept="image/*" @change="onPick">
  <p v-if="error" role="alert">{{ error }}</p>
</template>
```

### Advanced: scoped scheme from an image URL, showing the detected seed

`MScheme` reads the image itself and emits `seed` once it is read (source: pkg:src/components/MScheme.vue:43; pkg:src/components/MScheme.vue:74).

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCard, MScheme } from '@m3ui-vue/m3ui-vue'

const detected = ref<string>()
</script>

<template>
  <MScheme image="/product.jpg" variant="content" @seed="detected = $event">
    <MCard variant="filled" title="Product" :subtitle="detected ? `Colour: ${detected}` : 'Reading the colour…'" />
  </MScheme>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { seedFromImage } from '@m3ui-vue/m3ui-vue' // not auto-imported: only use* composables are
const { setSeed } = useM3ColorPalette()

async function fromLogo() {
  await setSeed(await seedFromImage('/logo.png'))
}
</script>

<template>
  <MButton @click="fromLogo">Colors from logo</MButton>
</template>
```

## Pitfalls

- Cross-origin images without CORS headers taint the canvas and the call rejects; serve the image from your own origin or with `Access-Control-Allow-Origin` (source: pkg:src/composables/dynamicColor.ts:195-198; pkg:src/composables/dynamicColor.ts:207).
- Do not run it during SSR or in a Nuxt `useAsyncData` that executes on the server: it needs the DOM (source: pkg:src/composables/dynamicColor.ts:223-226).
- A transparent logo on a transparent background has few opaque pixels; the seed then comes from the visible ink only, which may be a dark neutral. Check the result before applying it (inferred from source: pkg:src/composables/dynamicColor.ts:166-169).
- Every call reads and quantizes the image again; cache the seed (as `MScheme` does per URL) if the same image is used often (source: pkg:src/components/MScheme.vue:100-104).

## Demo

- Image seeds in a scoped scheme: docs@e5c48b9:src/pages/components/utility/MScheme.vue
