---
name: seedFromPixels
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.1.3"
related: [seedFromImage, generateScheme, useColorPalette, MScheme]
keywords: [seed from pixels, dominant color, image color, quantize, wallpaper color, rgba, imagedata, source color, kolor dominujący, kolor z obrazu, piksele, kolor z logo, kwantyzacja]
sources:
  - "pkg:src/composables/dynamicColor.ts"
  - "pkg:src/__tests__/MScheme.test.ts"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/composables/useColorPalette.vue"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-27", method: "test-read" }
---

## Summary

Returns the seed colour (`#rrggbb`) of an image given as raw RGBA bytes (such as `ImageData.data`): the colours are quantized and scored the way Android picks a wallpaper's source colour (QuantizerCelebi + Score); fully transparent pixels are skipped (source: pkg:src/composables/dynamicColor.ts:87-109).

## Usage

- Use it when you already have pixels: a canvas you drew, a server-side decoded image (it does not touch the DOM), a video frame. For a URL, `<img>`, `ImageBitmap` or `Blob` use `seedFromImage`, which scales the image down and calls this function (source: pkg:src/composables/dynamicColor.ts:115-150).
- Feed the result to `generateScheme`, `useColorPalette().setSeed()` or `MScheme`.
- Pass a reasonably small image: `seedFromImage` scales to about 112 x 112 pixels first because that is plenty and fast, and the quantizer works on every pixel it is given (source: pkg:src/composables/dynamicColor.ts:111-113) (inferred from source: pkg:src/composables/dynamicColor.ts:105).

## Lifecycle and SSR

- Async: loads the colour utilities with a dynamic import on first use (source: pkg:src/composables/dynamicColor.ts:92).
- It needs no DOM, so it runs on the server or in a worker context where the package is available (inferred from source: pkg:src/composables/dynamicColor.ts:91-109).
- Quantization is synchronous inside the call, so the temporary `Math.random` swap is not visible to other code (source: pkg:src/composables/dynamicColor.ts:93-95).

## Behavior

- A single-colour image returns that colour: 400 pixels of rgb(200, 50, 40) give `#c83228` (source: pkg:src/__tests__/MScheme.test.ts:11-13).
- The dominant colourful colour wins over a larger dark but transparent area: transparent pixels are ignored (source: pkg:src/__tests__/MScheme.test.ts:15-20).
- The result is deterministic: the quantizer's `Math.random` is temporarily replaced by a generator seeded like Android's (0x42688) while it runs, then restored, so the same pixels always give the same seed (source: pkg:src/composables/dynamicColor.ts:93-108; pkg:src/__tests__/MScheme.test.ts:22-34).
- The input is any `ArrayLike<number>` in R, G, B, A order, 4 numbers per pixel (inferred from source: pkg:src/composables/dynamicColor.ts:91; pkg:src/composables/dynamicColor.ts:105).

## Examples

### Minimal

```ts
import { seedFromPixels } from '@m3ui-vue/m3ui-vue'

// two red pixels, fully opaque
const seed = await seedFromPixels([200, 50, 40, 255, 200, 50, 40, 255])
```

### Typical: dominant colour of a canvas the user drew on

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, seedFromPixels, useColorPalette } from '@m3ui-vue/m3ui-vue'

const canvas = ref<HTMLCanvasElement | null>(null)
const { setSeed } = useColorPalette()

async function useCanvasColor() {
  const el = canvas.value
  const ctx = el?.getContext('2d', { willReadFrequently: true })
  if (!el || !ctx) return
  const { data } = ctx.getImageData(0, 0, el.width, el.height)
  await setSeed(await seedFromPixels(data))
}
</script>

<template>
  <canvas ref="canvas" width="120" height="120" />
  <MButton @click="useCanvasColor">Użyj koloru z rysunku</MButton>
</template>
```

### Advanced: seed from a downscaled video frame, with a size guard

```ts
import { seedFromPixels } from '@m3ui-vue/m3ui-vue'

export async function seedFromVideoFrame(video: HTMLVideoElement): Promise<string> {
  const scale = Math.min(1, Math.sqrt((112 * 112) / (video.videoWidth * video.videoHeight)))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(video.videoWidth * scale))
  canvas.height = Math.max(1, Math.round(video.videoHeight * scale))
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('Brak kontekstu 2D')
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
  return seedFromPixels(ctx.getImageData(0, 0, canvas.width, canvas.height).data)
}
```

## Pitfalls

- A fully transparent or empty image has nothing to score; the library does not document the result in that case, so guard against empty input in your code (inferred from source: pkg:src/composables/dynamicColor.ts:105).
- Passing a huge image is slow: downscale first, as `seedFromImage` does (source: pkg:src/composables/dynamicColor.ts:111-113; pkg:src/composables/dynamicColor.ts:143).
- The extraction is "what Android does with the wallpaper": a mostly grey photo gives a muted seed, which is expected (inferred from source: pkg:src/composables/dynamicColor.ts:87-90).

## Demo

- Used by `MScheme` (image seeds): docs@b784151:src/pages/components/utility/MScheme.vue
