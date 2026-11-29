---
name: MSignaturePad
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.6.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSignaturePad }
related: [MCertificate, MDrawCanvas, MImageCropper, MFileUpload]
keywords: [signature, signature pad, sign, handwriting, canvas, draw, proof of delivery, acceptance, podpis, pole podpisu, odręczny podpis, potwierdzenie odbioru, odbiór, rysowanie, płótno]
sources:
  - "pkg:src/components/MSignaturePad.vue:1-153"
  - "pkg:src/__tests__/MSignaturePad.test.ts:14-62"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:109"
  - "lib@9a05736:CHANGELOG.md:957"
  - "docs@51b7fdc:src/pages/components/inputs/MSignaturePad.vue"
verified: { by: "c02-inputs-controls", at: "2026-11-26", method: "test-read" }
---

## Summary

A bordered canvas that records pointer strokes (mouse, pen or touch) as a signature. There is no v-model: you read the result from the `@end`
and `@change` events (a PNG data URL) or through the exposed `clear`, `undo`, `isEmpty` and `toDataURL`.

## Usage

### When to use

- Capturing a handwritten signature or acknowledgement, for example a receipt of goods or a delivery handover, saved as an image.
- Feeding a signature image into `MCertificate`, which accepts images produced this way (source: lib@9a05736:CHANGELOG.md:109).

### When not to use

- Free drawing with tools, layers and export: `MDrawCanvas`.
- Typed or selected names: `MTextField`.
- Legally binding electronic signatures: the component only captures an image; identity, time stamp and integrity are your responsibility.

## Anatomy and variants

- One `<canvas>` in a container with a border; `width` (default 400) and `height` (default 200) are the canvas size in px
  (source: pkg:src/components/MSignaturePad.vue:136-152).
- `variant`: `outlined` (default, rounded border) or `filled` (filled bottom-border field look) (source: pkg:src/components/MSignaturePad.vue:128-133).
- `color` (stroke, default black), `lineWidth` (2.5) and `background` (default white) are plain CSS color strings and a number; the background is painted into the canvas, so it is part of the
  exported image (source: pkg:src/components/MSignaturePad.vue:53-74).
- `disabled` blocks drawing, dims the pad to 38% and changes the cursor (source: pkg:src/components/MSignaturePad.vue:81-83; pkg:src/components/MSignaturePad.vue:139; pkg:src/__tests__/MSignaturePad.test.ts:51-57).

## Behavior

- **Drawing**: a press starts a stroke and sets pointer capture; moves add points and redraw the whole canvas; `pointerup` or `pointerleave` ends the stroke. Because the pointer is captured
  from the press, a browser fires `pointerleave` only after release, so a drag that leaves the pad keeps adding points (outside the canvas bounds) until the finger or mouse is lifted
  (inferred from source: pkg:src/components/MSignaturePad.vue:81-101; pkg:src/components/MSignaturePad.vue:149-150). This also follows the browser's pointer-capture rules. There is no `pointercancel` handler.
- **Events**: `@begin` on the first press of a stroke; `@end` after each stroke with a PNG data URL; `@change` with the same data URL alongside `@end` and also after `undo()`
  (source: pkg:src/components/MSignaturePad.vue:84-87; pkg:src/components/MSignaturePad.vue:95-112; pkg:src/__tests__/MSignaturePad.test.ts:25-33).
- **Exposed methods**: `clear()` removes all strokes; `undo()` removes the last stroke; `isEmpty()` says whether there are strokes; `toDataURL(type?, quality?)` exports the canvas, PNG by default
  (source: pkg:src/components/MSignaturePad.vue:103-126; pkg:src/__tests__/MSignaturePad.test.ts:34-62).
- **Redraw**: changing `color`, `background` or `lineWidth` repaints all existing strokes with the new values; strokes do not remember their own color
  (inferred from source: pkg:src/components/MSignaturePad.vue:45; pkg:src/components/MSignaturePad.vue:122).
- **Touch**: the container is `touch-none`, so drawing on a touch screen does not scroll the page (source: pkg:src/components/MSignaturePad.vue:138).
- **Strokes shorter than two points** (a single tap) are not drawn, although they count as a stroke for `isEmpty()` (source: pkg:src/components/MSignaturePad.vue:67-68; pkg:src/components/MSignaturePad.vue:47).

## Styling

- Container classes follow `variant`; `color`, `background` and `lineWidth` set the look of the strokes. These are the only appearance props (source: pkg:src/components/MSignaturePad.vue:128-133).
- The pad has a fixed pixel size and is `inline-block`; it does not stretch to its parent. For a fluid layout wrap it and measure the container to set `width`
  (source: pkg:src/components/MSignaturePad.vue:138; pkg:src/components/MSignaturePad.vue:143).
- Do not scale the canvas with CSS (`w-full` or a transform): points are taken as pointer position minus the canvas's rectangle without scaling to the canvas resolution, so strokes would
  land off the finger (inferred from source: pkg:src/components/MSignaturePad.vue:76-79).
- There is no device-pixel-ratio handling; on high-density screens the line is rendered at the CSS size and may look soft (inferred from source: pkg:src/components/MSignaturePad.vue:141-144).

## Accessibility

- The canvas has `role="img"` and a fixed English `aria-label` "Signature pad", not taken from `M3Locale`; there is no keyboard way to draw (source: pkg:src/components/MSignaturePad.vue:145-146).
  Signing is a pointer-only task: offer an alternative (typing a name, a confirmation checkbox) where accessibility is required.
- Put buttons for "Wyczyść" and "Cofnij" (clear and undo) next to the pad, as native buttons; the component has none (source: pkg:src/components/MSignaturePad.vue:126).
- Provide a visible label such as "Podpis odbiorcy" above the pad.

## SSR / Nuxt

- The canvas is drawn in a mounted hook, so the server renders an empty canvas element; all methods return empty results until the client has mounted
  (source: pkg:src/components/MSignaturePad.vue:44; pkg:src/components/MSignaturePad.vue:124).
- Call `toDataURL`, `undo` and `clear` only from client code (event handlers).
- Nuxt: auto-registered as `<MSignaturePad>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MSignaturePad } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MSignaturePad />
</template>
```

### Typical: clear, undo and read the image

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MSignaturePad } from '@m3ui-vue/m3ui-vue'

const pad = ref<InstanceType<typeof MSignaturePad>>()
const image = ref('')
const hasStrokes = ref(false)

function onChange(dataUrl: string) {
  image.value = dataUrl
  hasStrokes.value = !pad.value?.isEmpty()
}

function save() {
  console.info('rozmiar podpisu', image.value.length)
}

function clear() {
  pad.value?.clear()
  image.value = ''
  hasStrokes.value = false // clear() does not emit an event, so we refresh the state manually
}
</script>

<template>
  <div class="flex max-w-md flex-col gap-3">
    <span class="text-label-large">Podpis odbiorcy</span>
    <MSignaturePad ref="pad" @change="onChange" />
    <div class="flex gap-2">
      <MButton variant="outlined" @click="pad?.undo()">Cofnij</MButton>
      <MButton variant="outlined" @click="clear">Wyczyść</MButton>
      <MButton :disabled="!hasStrokes" @click="save">Zapisz</MButton>
    </div>
  </div>
</template>
```

### Advanced: fill the container width and export a transparent background

The pad has a fixed pixel size, so measure the container and pass it in; a transparent background gives a PNG signature to place on a document.

```vue
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { MSignaturePad } from '@m3ui-vue/m3ui-vue'

const emit = defineEmits<{ signed: [dataUrl: string] }>()

const wrapper = ref<HTMLElement>()
const width = ref(320)
const pad = ref<InstanceType<typeof MSignaturePad>>()

onMounted(() => {
  if (wrapper.value) width.value = Math.floor(wrapper.value.clientWidth)
})

function onEnd() {
  if (pad.value && !pad.value.isEmpty()) emit('signed', pad.value.toDataURL('image/png'))
}
</script>

<template>
  <div ref="wrapper" class="w-full">
    <MSignaturePad
      ref="pad"
      :width="width"
      :height="180"
      background="transparent"
      color="#1a1a1a"
      :line-width="3"
      variant="filled"
      @end="onEnd"
    />
  </div>
</template>
```

### Scenario: delivery handover signature, Nuxt

The image is a data URL; persist it through the app's own upload path, not through the component.

```vue
<!-- nuxt -->
<script setup lang="ts">
const emit = defineEmits<{ confirm: [dataUrl: string] }>()

const pad = ref<InstanceType<typeof MSignaturePad>>()
const signed = ref(false)

function onEnd() {
  signed.value = !pad.value?.isEmpty()
}
function reset() {
  pad.value?.clear()
  signed.value = false
}
function confirm() {
  if (pad.value && !pad.value.isEmpty()) emit('confirm', pad.value.toDataURL())
}
</script>

<template>
  <section aria-label="Podpis przy odbiorze" class="flex flex-col gap-3">
    <p class="text-title-small">Podpis przy odbiorze</p>
    <MSignaturePad ref="pad" :width="320" :height="160" @end="onEnd" />
    <div class="flex gap-2">
      <MButton variant="outlined" @click="reset">Wyczyść</MButton>
      <MButton :disabled="!signed" @click="confirm">Potwierdź odbiór</MButton>
    </div>
  </section>
</template>
```

## Pitfalls

- `clear()` emits no event. After clearing, `@change` does not fire, so update your own state (the examples reset flags in the handler)
  (source: pkg:src/components/MSignaturePad.vue:103-106; pkg:src/components/MSignaturePad.vue:108-112).
- `isEmpty()` turns false on the first press and true again only when `clear()` or `undo()` removes every stroke; a single tap counts as a stroke although nothing is drawn, so a "signed" check can pass on an empty-looking pad
  (inferred from source: pkg:src/components/MSignaturePad.vue:47; pkg:src/components/MSignaturePad.vue:67-68).
- Changing `width` or `height` after drawing resets the canvas bitmap without a redraw: the strokes are kept in memory but the pad looks empty until the next stroke or style change
  (inferred from source: pkg:src/components/MSignaturePad.vue:122; pkg:src/components/MSignaturePad.vue:141-144). Decide the size before the user starts signing.
- Do not resize with CSS (see Styling); set `width` and `height` instead.
- `pointerleave` is wired to end the stroke, but with pointer capture it does not fire while the button or finger is still down, so a stroke dragged out of the pad continues outside it
  and ends on release; there is also no `pointercancel` handler, so an interrupted touch can leave the stroke open until the next pointer event
  (inferred from source: pkg:src/components/MSignaturePad.vue:86; pkg:src/components/MSignaturePad.vue:147-150). The capture behavior is the browser's pointer-capture rule.
- The exported PNG includes `background`; with the default it is opaque white (source: pkg:src/components/MSignaturePad.vue:58-60).
- The English `aria-label` and the lack of keyboard input make it unsuitable as the only way to confirm something where accessibility is required.
- Data URLs are large (tens to hundreds of KB); upload as a file instead of storing it in a database text field or in local state that persists.
- There is no two-way binding: do not bind `modelValue`; read the value from events (source: pkg:dist/api.json).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/msignaturepad
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MSignaturePad.vue
- No example app in the docs registry uses it.
