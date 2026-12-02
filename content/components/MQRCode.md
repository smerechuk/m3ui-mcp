---
name: MQRCode
category: advanced
entry: "@m3ui-vue/m3ui-vue/qrcode"
m3: null
since: "0.6.0"
ssr: ok
peerDependencies: ["qrcode-generator"]
nuxt: { autoImport: true, name: MQRCode }
related: [MBarcode, MCopyButton, MCard]
keywords: [qr code, qrcode, matrix barcode, svg, 2d code, scanner, link, label, kod qr, fotokod, etykieta, skaner, magazyn]
sources:
  - "pkg:src/qrcode.ts"
  - "pkg:src/components/MQRCode.vue"
  - "pkg:src/__tests__/MQRCode.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/components/advanced/MQRCode.vue"
  - "docs@b784151:src/examples/registry.ts"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MQRCode` renders a crisp, inline SVG QR code using `qrcode-generator` from the dedicated `@m3ui-vue/m3ui-vue/qrcode` entry point, with configurable size, quiet-zone margin, error-correction level, outer corner rounding, and square or connected dot modules (source: pkg:src/qrcode.ts:1; pkg:src/components/MQRCode.vue:3-41).

## Usage

### When to use

- Sharing URLs, pairing tokens, warehouse bin/tote identifiers, or check-in passes as scalable vector QR codes without canvas or image assets (source: pkg:src/components/MQRCode.vue:3-4; docs@b784151:src/examples/registry.ts:117).
- Separate bundle entry: importing from `@m3ui-vue/m3ui-vue/qrcode` avoids adding `qrcode-generator` to the main bundle (source: pkg:src/components/MQRCode.vue:3-4).

### When not to use

- 1D linear barcodes (`CODE128`, `EAN13`, `CODE39`, etc.): use `MBarcode`.
- Apps where `qrcode-generator` cannot be installed as a peer dependency (source: pkg:src/components/MQRCode.vue:9).

## Anatomy and variants

- Multi-root template: renders `<div v-if="error">` (at `size` × `size` px) or `<svg v-else>` containing a background `<rect>` and either `<rect>` modules (`moduleStyle="square"`) or `<path>` modules (`moduleStyle="dots"`) (source: pkg:src/components/MQRCode.vue:115-143).
- `value` (required): string data to encode (source: pkg:src/components/MQRCode.vue:14).
- `size`: square width and height in px, defaulting to `200` (source: pkg:src/components/MQRCode.vue:16; pkg:src/components/MQRCode.vue:33).
- `margin`: quiet zone around the matrix in modules, defaulting to `4` (source: pkg:src/components/MQRCode.vue:18; pkg:src/components/MQRCode.vue:34).
- `errorCorrectionLevel`: `'L' | 'M' | 'Q' | 'H'`, defaulting to `'M'` (source: pkg:src/components/MQRCode.vue:20; pkg:src/components/MQRCode.vue:35).
- `color` (`'#000000'`) and `background` (`'#ffffff'`): foreground module fill and background `<rect>` fill (source: pkg:src/components/MQRCode.vue:22-24; pkg:src/components/MQRCode.vue:36-37).
- `rounded`: boolean (default `true`); sets `rx`/`ry` on the background `<rect>` to `size * 0.06` without rounding the modules themselves (source: pkg:src/components/MQRCode.vue:28; pkg:src/components/MQRCode.vue:38; pkg:src/components/MQRCode.vue:65; pkg:src/components/MQRCode.vue:127; pkg:src/__tests__/MQRCode.test.ts:34-41).
- `moduleStyle`: `'square' | 'dots'` (default `'square'`); `'dots'` rounds outer corners of dark modules based on orthogonal neighbors so connected runs merge cleanly (source: pkg:src/components/MQRCode.vue:30; pkg:src/components/MQRCode.vue:39; pkg:src/components/MQRCode.vue:67-111; pkg:src/__tests__/MQRCode.test.ts:43-50).
- `label`: `aria-label` on `<svg>`, defaulting to `value` (source: pkg:src/components/MQRCode.vue:26; pkg:src/components/MQRCode.vue:125).
- `#error` slot: replaces the `<svg>` when `qrcode-generator` throws (such as when `value` exceeds capacity for `errorCorrectionLevel`) (source: pkg:src/components/MQRCode.vue:6; pkg:src/components/MQRCode.vue:46-60; pkg:src/components/MQRCode.vue:116-118).

## Behavior

- `QRCode(0, errorCorrectionLevel)` selects the smallest QR version that fits `value`, computing the matrix and any error together inside a single `computed()` so template rendering stays synchronized (source: pkg:src/components/MQRCode.vue:43-60).
- In `moduleStyle="dots"`, each dark cell checks its four orthogonal neighbors (`up`, `down`, `left`, `right`) and rounds only exposed corners (`radius = moduleSize / 2`) so finder patterns and adjacent runs remain seamless (source: pkg:src/components/MQRCode.vue:67-109; lib@5999b7c:CHANGELOG.md:1093).
- When `qrcode-generator` throws an exception (for example `"code length overflow"`), the message is captured and rendered in the `#error` fallback (source: pkg:src/components/MQRCode.vue:52-56; pkg:src/components/MQRCode.vue:116-118; pkg:src/__tests__/MQRCode.test.ts:52-57).

## Styling

- Default dark modules (black, #000000) on light background (white, #ffffff) preserve scanner contrast regardless of light or dark theme (inferred from source: pkg:src/components/MQRCode.vue:36-37).
- Although `lib@5999b7c:CHANGELOG.md:897` lists `MQRCode` among fragment-root components, `MQRCode` uses `v-if`/`v-else` (one active root element at a time: `<div>` or `<svg>`), so Vue forwards fallthrough attributes (`class`, `style`, `id`) directly onto whichever root renders (source: pkg:src/components/MQRCode.vue:115-143).
- The `#error` fallback container uses `flex items-center justify-center text-body-small text-error` sized to `size` × `size` px (source: pkg:src/components/MQRCode.vue:116).
- **Sizing**: the `<svg>` is sized by `width`/`height` attributes from `size` (default `200`) and has a `viewBox` of `0 0 size size`, so a CSS class such as `w-full h-auto` rescales the whole drawing without distortion (CSS beats the presentation attributes). The `#error` fallback `<div>` instead has inline `width`/`height` styles that win over utility classes (source: pkg:src/components/MQRCode.vue:106-121).

## Accessibility

- `<svg>` sets `role="img"` and `aria-label` bound to `label ?? value` (source: pkg:src/components/MQRCode.vue:124-125; pkg:src/__tests__/MQRCode.test.ts:14-22).
- Supply a human-readable `label` when `value` is an opaque token or long URL (inferred from source: pkg:src/components/MQRCode.vue:26; pkg:src/components/MQRCode.vue:125).

## SSR / Nuxt

- Safe for SSR: `qrcode-generator` runs synchronously during setup/render inside `computed()`, producing the complete `<svg>` markup on the server (source: pkg:src/components/MQRCode.vue:46-112; pkg:src/__tests__/ssr.test.ts:92).
- Nuxt: auto-imported as `<MQRCode>` from `@m3ui-vue/m3ui-vue/qrcode`, **only if** `qrcode-generator` is resolvable in Nuxt's `nuxt.options.modulesDir`; otherwise `@m3ui-vue/nuxt` skips registering it (source: nuxt:dist/module.mjs:13; nuxt:dist/module.mjs:50-60).
- `qrcode-generator` is a static top-level import (not a dynamic one), so it is only pulled into bundles that import `@m3ui-vue/m3ui-vue/qrcode`; the generation runs identically on server and client from the same `value`, so there is no hydration mismatch and no `<ClientOnly>` is needed (source: pkg:src/components/MQRCode.vue:8-9; pkg:src/components/MQRCode.vue:43-60).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MQRCode } from '@m3ui-vue/m3ui-vue/qrcode'
</script>

<template>
  <MQRCode value="https://m3ui.dev" />
</template>
```

### Typical: styled dot modules with high error correction

```vue
<script setup lang="ts">
import { MQRCode } from '@m3ui-vue/m3ui-vue/qrcode'
</script>

<template>
  <div class="inline-block rounded-lg border border-outline-variant p-2">
    <MQRCode
      value="https://example.com/order/4821"
      :size="180"
      :margin="4"
      error-correction-level="H"
      module-style="dots"
      label="QR code for order 4821"
    />
  </div>
</template>
```

### Advanced: interactive error-correction level and custom error state

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSegmentedButton, MTextField } from '@m3ui-vue/m3ui-vue'
import { MQRCode } from '@m3ui-vue/m3ui-vue/qrcode'

const payload = ref('https://example.com/pick/CART-09')
const level = ref<'L' | 'M' | 'Q' | 'H'>('M')
const levels = [
  { value: 'L', label: 'L' },
  { value: 'M', label: 'M' },
  { value: 'Q', label: 'Q' },
  { value: 'H', label: 'H' },
]
</script>

<template>
  <div class="flex flex-col items-start gap-4">
    <MTextField v-model="payload" label="Encoded payload" class="w-80" />
    <MSegmentedButton v-model="level" :options="levels" />
    <MQRCode
      :value="payload"
      :size="200"
      :error-correction-level="level"
      :rounded="false"
      color="#1d1b20"
      background="#f7f2fa"
    >
      <template #error>
        <p class="p-3 text-center text-body-small text-error">
          Payload too long for level {{ level }}.
        </p>
      </template>
    </MQRCode>
  </div>
</template>
```

### Scenario: device pairing QR code on phone screen

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  pairingUrl: string
  stationName: string
}>()
</script>

<template>
  <div class="flex flex-col items-center gap-3 rounded-xl bg-surface-container-low p-6">
    <p class="text-title-medium text-on-surface">Sparuj stanowisko {{ props.stationName }}</p>
    <MQRCode
      :value="props.pairingUrl"
      :size="200"
      module-style="dots"
      :label="`Kod parowania dla ${props.stationName}`"
    />
  </div>
</template>
```

## Pitfalls

- `MQRCode` requires `qrcode-generator` as a peer dependency; without it, `@m3ui-vue/m3ui-vue/qrcode` fails to resolve (source: pkg:src/components/MQRCode.vue:9; lib@5999b7c:CHANGELOG.md:1091).
- `rounded` only sets `rx`/`ry` (`size * 0.06`) on the inner background `<rect>`, not CSS `border-radius` on the `<svg>` or `<div v-if="error">` root; if you add a border or shadow via `class`, style a wrapper `<div>` or match the rounding explicitly (source: pkg:src/components/MQRCode.vue:65; pkg:src/components/MQRCode.vue:115-127).
- Setting `margin` below `4` removes the standard QR quiet zone and can prevent cameras from detecting the code on dark or patterned backgrounds (inferred from source: pkg:src/components/MQRCode.vue:18; pkg:src/components/MQRCode.vue:34).
- Choosing `errorCorrectionLevel="H"` reduces maximum encodable byte capacity; long payloads trigger `#error` (source: pkg:src/components/MQRCode.vue:20; pkg:src/components/MQRCode.vue:48-56; pkg:src/__tests__/MQRCode.test.ts:52-57).
- **Colors do not follow the theme**: `color` and `background` default to literal black and white hex values (not M3 tokens) and the background `<rect>` is always painted, so the code is not transparent; passing `var(--color-*)` strings works as SVG `fill` but can drop scan contrast in dark themes (source: pkg:src/components/MQRCode.vue:36-37; pkg:src/components/MQRCode.vue:123).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/advanced/MQRCode.vue and https://m3ui.dev/components/advanced/mqrcode
- Used by example apps: `flick` (https://m3ui.dev/examples).
