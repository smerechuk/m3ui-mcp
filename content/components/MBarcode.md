---
name: MBarcode
category: advanced
entry: "@m3ui-vue/m3ui-vue/barcode"
m3: null
since: "0.6.0"
ssr: caveats
peerDependencies: ["jsbarcode"]
nuxt: { autoImport: true, name: MBarcode }
related: [MQRCode, MCopyButton, MTextField]
keywords: [barcode, ean13, code128, code39, upc, svg, scanner, label, warehouse, kod kreskowy, kody kreskowe, etykieta, skaner, magazyn, paczka]
sources:
  - "pkg:src/barcode.ts"
  - "pkg:src/components/MBarcode.vue"
  - "pkg:src/__tests__/MBarcode.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/advanced/MBarcode.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MBarcode` renders a 1D barcode (`CODE128`, `EAN13`, `EAN8`, `UPC`, `CODE39`, `ITF14`, `MSI`, `pharmacode`, `codabar`) as an inline `<svg>` using `jsbarcode`, exported from the dedicated `@m3ui-vue/m3ui-vue/barcode` entry point (source: pkg:src/barcode.ts:1; pkg:src/components/MBarcode.vue:3-45).

## Usage

### When to use

- Printable shipping labels, warehouse shelf tags, bin codes, SKU badges, and EAN/UPC product barcodes that optical or camera scanners must read (source: pkg:src/components/MBarcode.vue:16; pkg:src/components/MBarcode.vue:56-68).
- Separate bundle entry: importing from `@m3ui-vue/m3ui-vue/barcode` keeps `jsbarcode` out of the main bundle (source: pkg:src/barcode.ts:1; lib@63e26b0:CHANGELOG.md:1102).

### When not to use

- 2D matrix codes for URLs, pairing links, or dense payloads: use `MQRCode`.
- Apps where `jsbarcode` cannot be installed as a peer dependency (source: pkg:src/components/MBarcode.vue:8).

## Anatomy and variants

- Multi-root template: renders `<div v-if="error">` (containing the `#error` slot) and `<svg v-show="!error">` with `defineOptions({ inheritAttrs: false })` forwarding `$attrs` onto whichever element is currently visible (source: pkg:src/components/MBarcode.vue:10; pkg:src/components/MBarcode.vue:72-77; lib@63e26b0:CHANGELOG.md:751).
- `value` (required): string payload to encode (source: pkg:src/components/MBarcode.vue:15).
- `format`: `JsBarcode` symbology string, defaulting to `'CODE128'` (source: pkg:src/components/MBarcode.vue:17; pkg:src/components/MBarcode.vue:36).
- `width` (`2` px narrowest bar), `height` (`80` px bar height), `margin` (`10` px quiet zone), and `fontSize` (`20`) configure SVG geometry (source: pkg:src/components/MBarcode.vue:19-44).
- `displayValue`: boolean (default `true`); toggles the human-readable text rendered below the bars (source: pkg:src/components/MBarcode.vue:23; pkg:src/components/MBarcode.vue:39).
- `color` (`'#000000'`) and `background` (`'#ffffff'`): bar stroke and SVG background fill (source: pkg:src/components/MBarcode.vue:25-27; pkg:src/components/MBarcode.vue:40-41).
- `label`: accessible name for the `<svg>`; defaults to `value` (source: pkg:src/components/MBarcode.vue:33; pkg:src/components/MBarcode.vue:76).
- `#error` slot: shown instead of the `<svg>` when `JsBarcode` reports the `value` is invalid for `format` (source: pkg:src/components/MBarcode.vue:5; pkg:src/components/MBarcode.vue:65-67; pkg:src/components/MBarcode.vue:73-75).

## Behavior

- Rendering runs inside `watchEffect(..., { flush: 'post' })`: after Vue mounts or updates the `<svg>` element, `JsBarcode` populates the SVG bars and resets or sets `error` via its `valid` callback (source: pkg:src/components/MBarcode.vue:50-69; pkg:src/__tests__/MBarcode.test.ts:27-39).
- Any reactive change to `value`, `format`, or visual props re-runs `JsBarcode` and updates the `<svg>` in place (source: pkg:src/components/MBarcode.vue:53-69; pkg:src/__tests__/MBarcode.test.ts:34-39).
- When `valid(false)` fires, `error` becomes `` `Invalid value "${props.value}" for format "${props.format}"` ``, the `<svg>` is hidden via `v-show="!error"`, and `#error` renders (source: pkg:src/components/MBarcode.vue:65-67; pkg:src/components/MBarcode.vue:73-76).

## Styling

- Bar and background colors default to high-contrast black (#000000) on white (#ffffff) rather than M3 surface tokens so optical scanners work reliably even in dark mode (inferred from source: pkg:src/components/MBarcode.vue:40-41).
- The fallback error container uses `flex items-center justify-center text-body-small text-error` (source: pkg:src/components/MBarcode.vue:73).
- Attributes such as `class`, `style`, and `id` pass through to the visible `<svg>` (or the error `<div>` when invalid) (source: pkg:src/components/MBarcode.vue:10; pkg:src/components/MBarcode.vue:73-76; lib@63e26b0:CHANGELOG.md:751).

## Accessibility

- `<svg>` carries `role="img"` and `aria-label` bound to `label ?? value` (source: pkg:src/components/MBarcode.vue:76; pkg:src/__tests__/MBarcode.test.ts:17-25).
- Provide a descriptive `label` (such as `"EAN-13 barcode 5901234123457"`) when `value` alone lacks context (inferred from source: pkg:src/components/MBarcode.vue:33; pkg:src/components/MBarcode.vue:76).

## SSR / Nuxt

- Caveats on SSR: `watchEffect(..., { flush: 'post' })` does not run on the server, so SSR outputs an empty `<svg role="img">` element until hydrated on the client (`ssr.test.ts` confirms rendering succeeds without error) (source: pkg:src/components/MBarcode.vue:53-69; pkg:src/__tests__/ssr.test.ts:93).
- Nuxt: auto-imported as `<MBarcode>` from `@m3ui-vue/m3ui-vue/barcode`, **only if** `jsbarcode` is resolvable in Nuxt's `nuxt.options.modulesDir`; otherwise `@m3ui-vue/nuxt` skips registering it (source: nuxt:dist/module.mjs:14; nuxt:dist/module.mjs:50-60).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MBarcode } from '@m3ui-vue/m3ui-vue/barcode'
</script>

<template>
  <MBarcode value="PKG-2026-00481" />
</template>
```

### Typical: EAN-13 product barcode with custom dimensions

```vue
<script setup lang="ts">
import { MBarcode } from '@m3ui-vue/m3ui-vue/barcode'
</script>

<template>
  <MBarcode
    value="5901234123457"
    format="EAN13"
    label="Kod EAN-13 produktu 5901234123457"
    :width="2"
    :height="64"
    :margin="12"
    :font-size="16"
  />
</template>
```

### Advanced: interactive symbology switch and custom error slot

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSelect, MTextField } from '@m3ui-vue/m3ui-vue'
import { MBarcode } from '@m3ui-vue/m3ui-vue/barcode'

const code = ref('5901234123457')
const format = ref('EAN13')
const formats = [
  { value: 'CODE128', label: 'CODE128' },
  { value: 'EAN13', label: 'EAN13' },
  { value: 'CODE39', label: 'CODE39' },
]
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap gap-3">
      <MTextField v-model="code" label="Payload" class="w-56" />
      <MSelect v-model="format" :options="formats" label="Format" class="w-40" />
    </div>
    <MBarcode :value="code" :format="format" :height="72">
      <template #error>
        <span class="rounded bg-error-container px-3 py-2 text-on-error-container">
          Invalid payload for {{ format }}.
        </span>
      </template>
    </MBarcode>
  </div>
</template>
```

### Scenario: warehouse location label card

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  locationCode: string
  zoneName: string
}>()
</script>

<template>
  <div class="inline-flex flex-col items-center gap-2 rounded-lg border border-outline-variant bg-surface p-4">
    <span class="text-label-large text-on-surface-variant">{{ props.zoneName }}</span>
    <MBarcode
      :value="props.locationCode"
      format="CODE128"
      :label="`Lokalizacja ${props.locationCode}`"
      :height="56"
      :margin="8"
      :font-size="14"
    >
      <template #error>
        <span class="text-body-small text-error">Nieprawidłowy kod lokalizacji</span>
      </template>
    </MBarcode>
  </div>
</template>
```

## Pitfalls

- `MBarcode` requires `jsbarcode` as a peer dependency; without it, importing `@m3ui-vue/m3ui-vue/barcode` fails at bundle/runtime (source: pkg:src/components/MBarcode.vue:8; lib@63e26b0:CHANGELOG.md:1102).
- In SSR HTML, the `<svg>` has no child bar `<rect>` elements until the post-flush `watchEffect(..., { flush: 'post' })` runs on the client (source: pkg:src/components/MBarcode.vue:53-69).
- When `displayValue` is `true` (the default), `jsbarcode` uses a 2D `<canvas>` context to measure text width; unit tests in environments without canvas support (such as `happy-dom`) must pass `:display-value="false"` (source: pkg:src/__tests__/MBarcode.test.ts:6-8).
- **Not verifiable against the library here**: `jsbarcode` is not installed in this checkout's `node_modules`, so the claims about what `JsBarcode` does internally (measuring text with a canvas, throwing for an unknown `format`, the pixel `width`/`height` it writes on the `<svg>`) come from the component source and the unit test only, not from `jsbarcode`'s code. Everything about the component itself (watchEffect, error slot, attrs routing, SSR output) is read from `MBarcode.vue` (source: pkg:src/components/MBarcode.vue:8; pkg:src/components/MBarcode.vue:53-69).
- **Errors thrown by `JsBarcode` are not caught**: the effect only handles `valid(false)`; an exception from the library inside `watchEffect` propagates to Vue's error handler (a console error, and `error` is not set, so the empty `<svg>` stays visible) (source: pkg:src/components/MBarcode.vue:53-69).
- Passing an unsupported `format` string can cause `JsBarcode` to throw instead of invoking `valid(false)` (inferred from source: pkg:src/components/MBarcode.vue:56-68).
- Do not override `background` to a dark surface color if physical laser or camera scanners will read the screen — keep dark bars on a white quiet zone (inferred from source: pkg:src/components/MBarcode.vue:40-41).
- **Fragment root and `inheritAttrs: false`**: the template is `<div>` (error) plus `<svg>` (bars), and attributes are bound to the error div when invalid and to the svg otherwise, so a `class` passed to `<MBarcode>` always applies to whichever one is current; the bars `<svg>` stays in the DOM hidden with `v-show` while an error shows (source: pkg:src/components/MBarcode.vue:10; pkg:src/components/MBarcode.vue:72-76).
- **Not SSR-rendered**: `JsBarcode` is called in a post-flush `watchEffect` that needs the mounted `<svg>`, so the server (and the first client paint) emits an empty `<svg role="img">`; there is no hydration mismatch, but nothing is visible until mount (source: pkg:src/components/MBarcode.vue:53-69).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/advanced/MBarcode.vue and https://m3ui.dev/components/advanced/mbarcode
