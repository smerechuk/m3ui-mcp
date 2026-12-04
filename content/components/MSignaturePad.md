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
  - "pkg:src/components/MSignaturePad.vue:1-218"
  - "pkg:src/__tests__/MSignaturePad.test.ts:14-62"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:252"
  - "lib@63e26b0:CHANGELOG.md:1100"
  - "docs@a6d865f:src/pages/components/inputs/MSignaturePad.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A bordered canvas that records pointer strokes (mouse, pen or touch) as a signature. There is no v-model: you read the
result from the `@end` and `@change` events (a PNG data URL) or through the exposed `clear`, `undo`, `isEmpty` and
`toDataURL`. Inside an `MForm` it is a field whose value is the PNG data URL (`null` while empty), so `required`, `rules`
and `name` work (source: pkg:src/components/MSignaturePad.vue:2-12; pkg:src/components/MSignaturePad.vue:64-82).

## Usage

### When to use

- Capturing a handwritten signature or acknowledgement, for example a receipt of goods or a delivery handover, saved as an image.
- Feeding a signature image into `MCertificate`, which accepts images produced this way (source: lib@63e26b0:CHANGELOG.md:252).

### When not to use

- Free drawing with tools, layers and export: `MDrawCanvas`.
- Typed or selected names: `MTextField`.
- Legally binding electronic signatures: the component only captures an image; identity, time stamp and integrity are your responsibility.

## Anatomy and variants

- Two roots (a fragment): a `<div class="inline-block touch-none">` pad that holds one `<canvas>`, and, only when there is an error, a
  `<p role="alert" class="mt-1 text-body-small text-error">` after it. `inheritAttrs` is `false` and `$attrs` (so `class` and `style`)
  go on the pad `<div>`, not on the canvas and not on the message (source: pkg:src/components/MSignaturePad.vue:59-60;
  pkg:src/components/MSignaturePad.vue:196-218).
- `width` (default 400) and `height` (default 200) are the canvas size in px, set as the canvas attributes (source: pkg:src/components/MSignaturePad.vue:19-22;
  pkg:src/components/MSignaturePad.vue:203-206).
- `variant`: `outlined` (default, `rounded-sm border`) or `filled` (`bg-surface-container-highest`, bottom border only); the border turns `error`
  colour in the error state (source: pkg:src/components/MSignaturePad.vue:188-193).
- `color` (stroke, default black), `lineWidth` (2.5) and `background` (default white) are plain CSS color strings and a number; the background is
  painted into the canvas, so it is part of the exported image (source: pkg:src/components/MSignaturePad.vue:23-28; pkg:src/components/MSignaturePad.vue:98-110).
- `disabled` (or a disabled `MForm`) blocks drawing, dims the pad to 38% and shows `cursor-not-allowed`; otherwise the cursor is a crosshair
  (source: pkg:src/components/MSignaturePad.vue:83-84; pkg:src/components/MSignaturePad.vue:127; pkg:src/components/MSignaturePad.vue:201).

## Behavior

- **Drawing**: a press starts a stroke and sets pointer capture; moves add points and redraw the whole canvas; `pointerup` or `pointerleave` ends the stroke.
  With capture, `pointerleave` fires only after release, so a drag that leaves the pad keeps adding points (outside the canvas bounds) until the
  finger or mouse is lifted. There is no `pointercancel` handler (inferred from source: pkg:src/components/MSignaturePad.vue:126-149; pkg:src/components/MSignaturePad.vue:211-214).
- **Events**: `@begin` on the press of each stroke (not only the first); `@end` after each stroke with a PNG data URL; `@change` with the same data URL alongside
  `@end` and also after `undo()` (source: pkg:src/components/MSignaturePad.vue:6-8; pkg:src/components/MSignaturePad.vue:62; pkg:src/components/MSignaturePad.vue:126-163;
  pkg:src/__tests__/MSignaturePad.test.ts:25-33).
- **Exposed methods**: `clear()` removes all strokes (emits nothing); `undo()` removes the last stroke and emits `change` (with a blank-image data URL when it
  removed the last stroke); `isEmpty()` says whether there are strokes; `toDataURL(type?, quality?)` exports the canvas, PNG by default; `validate()` and
  `resetValidation()` (source: pkg:src/components/MSignaturePad.vue:151-186; pkg:src/__tests__/MSignaturePad.test.ts:34-62).
- **Validation**: the validated value is the data URL of the last finished stroke, `null` when empty. A finished stroke counts as leaving the field, so with
  the default `validateOn` the error appears after the first stroke or after clearing; `MForm` reset calls `clear()`; the message is linked with
  `aria-describedby` and `aria-invalid` on the canvas (source: pkg:src/components/MSignaturePad.vue:64-85; pkg:src/components/MSignaturePad.vue:147-148;
  pkg:src/components/MSignaturePad.vue:207-210).
- **Redraw**: changing `color`, `background` or `lineWidth` repaints all existing strokes with the new values; strokes do not remember their own color.
  Changing `width` or `height` is not watched (see Pitfalls) (source: pkg:src/components/MSignaturePad.vue:107-118; pkg:src/components/MSignaturePad.vue:173).
- **Touch**: the pad is `touch-none`, so drawing on a touch screen does not scroll the page, and a swipe that starts on the pad cannot scroll it
  (source: pkg:src/components/MSignaturePad.vue:200).
- **Strokes shorter than two points** (a single tap) are not drawn, although they count as a stroke for `isEmpty()` (source: pkg:src/components/MSignaturePad.vue:113;
  pkg:src/components/MSignaturePad.vue:129; pkg:src/components/MSignaturePad.vue:92).
- **`focus` of a failed form**: the canvas takes no focus, so an `MForm` scrolls the pad into view instead (source: pkg:src/components/MSignaturePad.vue:77-78).

## Styling

- Container classes follow `variant`; `color`, `background` and `lineWidth` set the look of the strokes. These are the only appearance props (source: pkg:src/components/MSignaturePad.vue:188-193).
- The pad has a fixed pixel size and is `inline-block`; it does not stretch to its parent. For a fluid layout wrap it and measure the container to set `width`
  (source: pkg:src/components/MSignaturePad.vue:200; pkg:src/components/MSignaturePad.vue:205).
- Do not scale the canvas with CSS (`w-full` or a transform): points are taken as pointer position minus the canvas's rectangle without scaling to the canvas resolution, so strokes would
  land off the finger (inferred from source: pkg:src/components/MSignaturePad.vue:121-124).
- There is no device-pixel-ratio handling; on high-density screens the line is rendered at the CSS size and may look soft (inferred from source: pkg:src/components/MSignaturePad.vue:203-206).

## Accessibility

- The canvas has `role="img"` and a fixed English `aria-label` "Signature pad", not taken from `M3Locale`; there is no keyboard way to draw (source: pkg:src/components/MSignaturePad.vue:207-208).
  Signing is a pointer-only task: offer an alternative (typing a name, a confirmation checkbox) where accessibility is required.
- The error message is `role="alert"` and the canvas gets `aria-invalid` and `aria-describedby` (source: pkg:src/components/MSignaturePad.vue:209-210; pkg:src/components/MSignaturePad.vue:217).
- Put buttons for "Wyczyść" and "Cofnij" (clear and undo) next to the pad, as native buttons; the component has none (source: pkg:src/components/MSignaturePad.vue:177-181).
- Provide a visible label such as "Podpis odbiorcy" above the pad; the pad has no label or `hint` prop.

## SSR / Nuxt

- Hydration-safe: the server and the client render the same `<canvas width height>` (no `Date`, `Math.random` or `window` in setup); the drawing happens in
  `onMounted`, so the server HTML has an empty canvas and every method returns an empty result until the client has mounted
  (source: pkg:src/components/MSignaturePad.vue:94-96; pkg:src/components/MSignaturePad.vue:175).
- Call `toDataURL`, `undo` and `clear` only from client code (event handlers); `toDataURL` returns `''` when the canvas is not mounted (source: pkg:src/components/MSignaturePad.vue:169-171).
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

- `clear()` emits no event. After clearing, `@change` does not fire, so update your own state (the examples reset flags in the handler). In an `MForm` the
  field's value does become `null` (source: pkg:src/components/MSignaturePad.vue:151-155).
- `isEmpty()` turns false on the first press and true again only when `clear()` or `undo()` removes every stroke; a single tap counts as a stroke although nothing is drawn, so a "signed" check can pass on an empty-looking pad
  (source: pkg:src/components/MSignaturePad.vue:92; pkg:src/components/MSignaturePad.vue:113; pkg:src/components/MSignaturePad.vue:129).
- Changing `width` or `height` after drawing clears the canvas bitmap (a browser rule for canvas size changes) and nothing redraws it: the watcher covers only `color`, `background`
  and `lineWidth`, so the strokes stay in memory but the pad looks empty until the next stroke or style change, while the validation value still holds the old image
  (source: pkg:src/components/MSignaturePad.vue:173; pkg:src/components/MSignaturePad.vue:203-206). Decide the size before the user starts signing, and `clear()` when you must resize.
- Do not resize with CSS (see Styling); set `width` and `height` instead.
- `pointerleave` is wired to end the stroke, but with pointer capture it does not fire while the button or finger is still down, so a stroke dragged out of the pad continues outside it
  and ends on release; there is also no `pointercancel` handler, so an interrupted touch can leave the stroke open until the next pointer event
  (source: pkg:src/components/MSignaturePad.vue:131; pkg:src/components/MSignaturePad.vue:211-214).
- `class` and attributes go to the pad `<div>`; the error `<p>` is a sibling outside it, so a width class on the pad does not constrain the message, and a v-if/`v-show`
  is not applied to the error (source: pkg:src/components/MSignaturePad.vue:196-217).
- The exported PNG includes `background`; with the default it is opaque white; use `background="transparent"` for a transparent PNG (source: pkg:src/components/MSignaturePad.vue:104-105).
- `required` needs a stroke, not a visible mark: a tap counts, and `undo()` back to no strokes makes the value `null` again (source: pkg:src/components/MSignaturePad.vue:161).
- The English `aria-label` and the lack of keyboard input make it unsuitable as the only way to confirm something where accessibility is required.
- Data URLs are large (tens to hundreds of KB) and `@end` and `@change` each build one on every stroke; upload as a file instead of storing it in a database text field
  or in local state that persists.
- There is no two-way binding: do not bind `modelValue`; read the value from events (source: pkg:dist/api.json).
## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/msignaturepad
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MSignaturePad.vue
- No example app in the docs registry uses it.
