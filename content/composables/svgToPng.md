---
name: svgToPng
kind: function
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: false, name: null }
ssr: client-only
since: "1.3.0"
related: [toDrawSvg, itemSvg, MDrawCanvas, useDrawing, MExportButton]
keywords: [svg to png, export png, rasterize, canvas to blob, download image, share image, scale, retina, blob, eksport png, rasteryzacja, svg na png, pobierz obraz, udostępnij obraz, skala, rysunek]
sources:
  - "pkg:src/composables/drawGeometry.ts:390-405"
  - "pkg:src/components/MDrawCanvas.vue:634"
  - "pkg:src/composables/useDrawing.ts:7-14"
  - "lib@5999b7c:CHANGELOG.md:410"
  - "lib@5999b7c:CHANGELOG.md:412"
  - "docs@b784151:src/pages/components/draw/MDrawCanvas.vue"
  - "nuxt:dist/module.mjs:63-70"
verified: { by: "v07-draw", at: "2026-11-28", method: "source-read" }
---

## Summary

Renders an SVG document string into a PNG `Blob` in the browser, `scale` times its own size (default 2). It is what `exportPng` of the canvas uses on the output of `toDrawSvg` (source: pkg:src/composables/drawGeometry.ts:390-405; pkg:src/components/MDrawCanvas.vue:634).

## Usage

- Signature: `svgToPng(svg: string, scale = 2): Promise<Blob>`. Call it from a user action or client-only code, never during SSR (source: pkg:src/composables/drawGeometry.ts:391).
- Typical pipeline: `svgToPng(toDrawSvg(items, { background: '#fff' }), 2)`. The canvas' own `exportPng({ page?, scale?, background? })` does the same with canvas settings (source: pkg:src/components/MDrawCanvas.vue:634; pkg:src/composables/useDrawing.ts:7-14).
- The SVG must have `width` and `height` (a `toDrawSvg` document always has them): the output size is `ceil(img.width * scale)` by `ceil(img.height * scale)` (source: pkg:src/composables/drawGeometry.ts:397-399).
- Hand the blob to a download link, `navigator.share({ files })`, an upload (`FormData`) or `URL.createObjectURL` for a preview.

## Returns

`Promise<Blob>` of type `image/png`. It rejects with `Error('PNG export failed')` when the canvas cannot encode the image, or with the image decode error when the SVG is invalid (source: pkg:src/composables/drawGeometry.ts:401).

## Lifecycle and SSR

- Browser only: it uses `URL.createObjectURL`, `Image`, `document.createElement('canvas')` and `canvas.toBlob`, none of which exist on the server. Mark callers `client-only` or run them in event handlers and `onMounted` (source: pkg:src/composables/drawGeometry.ts:392-401).
- The temporary object URL is revoked in a `finally` block, also when decoding fails (source: pkg:src/composables/drawGeometry.ts:402-404).
- Not auto-imported in Nuxt: import from `@m3ui-vue/m3ui-vue/draw` (source: nuxt:dist/module.mjs:63-70).

## Behavior

- Steps: build a `Blob` of type `image/svg+xml`, create an object URL, set it as `Image.src`, `await img.decode()`, draw into a canvas sized `ceil(width * scale)` x `ceil(height * scale)`, `toBlob('image/png')` (source: pkg:src/composables/drawGeometry.ts:392-401).
- Transparent background stays transparent; use the `background` option of `toDrawSvg` (or `exportPng({ background: true })` on a canvas, which uses the paper colour) for an opaque picture (source: pkg:src/composables/drawGeometry.ts:386; pkg:src/composables/useDrawing.ts:12-13).
- The SVG is rendered as an image: external fonts, stylesheets and CSS variables of the page are not available to it (inferred from source: pkg:src/composables/drawGeometry.ts:392-396).
- Very large `scale` values produce very large bitmaps; the browser's canvas size limits then make `toBlob` return `null`, which becomes `PNG export failed` (inferred from source: pkg:src/composables/drawGeometry.ts:401).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { svgToPng, toDrawSvg, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const items: DrawItem[] = [{ id: 'a', type: 'text', at: [0, 0], text: 'OK', size: 24, color: '#000000' }]

async function png() {
  const blob = await svgToPng(toDrawSvg(items, { background: '#ffffff' }))
  console.log(blob.type, blob.size)
}
</script>

<template>
  <button type="button" @click="png">PNG</button>
</template>
```

### Typical: preview the PNG in an image

```vue
<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { svgToPng, toDrawSvg, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{ items: DrawItem[] }>()
const src = ref<string | null>(null)

async function render() {
  const blob = await svgToPng(toDrawSvg(props.items, { background: '#ffffff', padding: 20 }), 2)
  if (src.value) URL.revokeObjectURL(src.value)
  src.value = URL.createObjectURL(blob)
}
onBeforeUnmount(() => src.value && URL.revokeObjectURL(src.value))
</script>

<template>
  <MButton variant="tonal" @click="render">Podgląd PNG</MButton>
  <img v-if="src" :src="src" alt="Eksport rysunku" class="mt-2 max-w-full">
</template>
```

### Advanced: share a picture with error handling

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, useToast } from '@m3ui-vue/m3ui-vue'
import { svgToPng, toDrawSvg, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{ items: DrawItem[] }>()
const toast = useToast()
const busy = ref(false)

async function share() {
  busy.value = true
  try {
    // 1x for a small file; transparent background becomes white for chat apps
    const blob = await svgToPng(toDrawSvg(props.items, { background: '#ffffff' }), 1)
    const file = new File([blob], 'rysunek.png', { type: 'image/png' })
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] })
    else {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = file.name
      a.click()
      URL.revokeObjectURL(a.href)
    }
  } catch {
    toast.error('Nie udało się wyeksportować obrazu')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <MButton :loading="busy" icon="ios_share" @click="share">Udostępnij</MButton>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { svgToPng, toDrawSvg, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{ items: DrawItem[] }>()

// only in the browser: call from an event handler, not from setup
async function toBlob() {
  return svgToPng(toDrawSvg(props.items, { background: '#ffffff' }))
}
</script>

<template>
  <ClientOnly>
    <MButton @click="toBlob">PNG</MButton>
  </ClientOnly>
</template>
```

## Pitfalls

- Fails on the server (`document`/`Image` undefined): never call it in `setup()` of an SSR page body or in a server route; use `toDrawSvg` there.
- The SVG needs `width` and `height`. A hand-written SVG with only a `viewBox` may decode to a default size or to zero (inferred from source: pkg:src/composables/drawGeometry.ts:397-398).
- Text in an exported SVG uses the font family written into it; a font that is not installed on the device falls back silently. Pass a safe `fontFamily` to `toDrawSvg` (source: pkg:src/composables/drawGeometry.ts:355).
- Revoke object URLs you create from the blob.
- `img.decode()` rejects for malformed SVG; wrap the call in `try/catch` and tell the user (source: pkg:src/composables/drawGeometry.ts:394-396).

## Demo

- No page of its own; see https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/draw/MDrawCanvas.vue ; site: https://m3ui.dev/components/draw/mdrawcanvas. Added in 1.3.0 (source: lib@5999b7c:CHANGELOG.md:412).
