---
name: MQRScanner
category: media
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: client-only
peerDependencies: []
nuxt: { autoImport: true, name: MQRScanner }
related: [MCameraCapture, MTextField]
keywords: [qr, barcode, scanner, scan, barcodedetector, camera, reader, skaner, kod qr, kod kreskowy, skanowanie, czytnik kodów, ean, skanowanie towarów]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MQRScanner.vue:1-177"
  - "pkg:src/composables/_useCamera.ts:1-66"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MQRScanner` reads QR codes and barcodes with the device's camera: a live preview with an M3-styled viewfinder that flashes on each read. Uses the browser's `BarcodeDetector` API (Chrome on Android/desktop, Edge, Samsung Internet; not Firefox or Safari desktop). Pass a custom `detector` function reading `ImageData` for broader support (jsQR, ZXing). The same code is not repeated for 2 seconds. `once` stops after the first read. Needs https or localhost (source: pkg:dist/api.json).

## Usage

### When to use

- Warehouse picking and receiving: scan product EAN/barcode.
- QR code login, ticket or voucher verification.
- In-app camera scanner where a hardware reader is not available.

### When not to use

- Hardware scanner (keyboard wedge): just focus `MTextField` and read the keystrokes — no camera component needed.
- Photo capture without code reading: use `MCameraCapture`.

## Behavior
**`modelValue`** (`string | null`): the last code read (v-model).

**`formats`** (`string[]`, default `['qr_code']`): formats for `BarcodeDetector` to look for (e.g. `['qr_code', 'ean_13', 'code_128']`).

**`detector`** (`ScanDetector`): custom reader `(frame: ImageData) => ScanResult | null | Promise<ScanResult | null>` (with `ScanResult = { rawValue: string; format: string }`) for browsers without `BarcodeDetector` (source: pkg:src/components/MQRScanner.vue:28-29).

**`once`** (`boolean`, default `false`): stop the camera after the first successful read.

**`autostart`** (`boolean`, default `false`): start on mount instead of on a button press.

**`interval`** (`number`, default `250`): how often to check for a code, in ms.

**`facing`** (`'environment' | 'user'`, default `'environment'`): camera to use.

**Events**: `detect({ rawValue, format })` on each read; `error('denied' | 'unavailable' | 'unsupported' | 'failed')` on failure.

Exposed: `start()`, `stop()`.

## Styling

- **Layout**: the single root is `m3-qr-scanner relative overflow-hidden rounded-xl bg-[#000] text-[#fff]` with an inline `aspect-ratio` from the `aspect` prop (default `1 / 1`); the `<video>` and every state overlay are `absolute inset-0`, so the width comes from the parent (block, full width by default) and the height from the aspect ratio. A `class`/`style` you pass merges onto this root; a fixed height class conflicts with the inline `aspect-ratio`. Colors are literal black/white, not theme tokens (source: pkg:src/components/MQRScanner.vue:48; pkg:src/components/MQRScanner.vue:140-141).

## SSR / Nuxt

- **Hydration mismatch risk without `detector`**: `supported` is `!!props.detector || !!window.BarcodeDetector`, which is `false` on the server (no `window`) but `true` in Chrome/Edge/Android, so the server HTML renders the "unsupported" `role="alert"` panel while the first client render renders the idle "start" button. Wrap `<MQRScanner>` in `<ClientOnly>` (or always pass a `detector`, which makes `supported` true in both) (source: pkg:src/components/MQRScanner.vue:63-66; pkg:src/components/MQRScanner.vue:161-167).
- Camera access starts only from `start()` (button press, or on mount with `autostart` when `supported`), never during setup; `getUserMedia` needs a secure context and every track is stopped on unmount (source: pkg:src/components/MQRScanner.vue:128-129; pkg:src/composables/_useCamera.ts:19-24; pkg:src/composables/_useCamera.ts:63).

## Examples

### Example 1

```vue
<script setup lang="ts">
import { MQRScanner } from '@m3ui-vue/m3ui-vue'

function onDetect(result: { rawValue: string; format: string }) {
  console.log('Scanned:', result.rawValue)
}
</script>

<template>
  <MQRScanner
    :formats="['qr_code', 'ean_13']"
    :once="true"
    @detect="onDetect"
  />
</template>
```

### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
function onScan(result: { rawValue: string; format: string }) {
  console.log('QR code:', result.rawValue)
}
</script>
<template>
  <MQRScanner @detect="onScan" />
</template>
```

### Continuous scan with pause

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MQRScanner, MButton } from '@m3ui-vue/m3ui-vue'

const lastCode = ref<string | null>(null)
const scannerRef = ref<InstanceType<typeof MQRScanner>>()

function onDetect(result: { rawValue: string; format: string }) {
  lastCode.value = result.rawValue
  scannerRef.value?.stop()
}
</script>
<template>
  <MQRScanner ref="scannerRef" v-model="lastCode" @detect="onDetect" />
  <div v-if="lastCode">
    <p>Scanned: {{ lastCode }}</p>
    <MButton @click="() => { lastCode = null; scannerRef?.start() }">Scan again</MButton>
  </div>
</template>
```

## Pitfalls
- `BarcodeDetector` is not available in Firefox or Safari desktop. Use jsQR or ZXing via the `detector` prop for cross-browser support.
- Requires https or localhost. On plain http the camera cannot be accessed.
- Not SSR-compatible: use `<ClientOnly>` in Nuxt.
- For warehouse apps that also allow manual entry, pair with `MTextField` as a fallback (see the `mobile-scan-screen` recipe).
- **`detector` returns a `ScanResult`, not a string**: the type is `(frame: ImageData) => ScanResult | null | Promise<ScanResult | null>` with `ScanResult = { rawValue, format }`; returning a bare string silently never matches (`result.rawValue` is read). `formats` is passed to the native `BarcodeDetector` only and ignored when `detector` is set (source: pkg:src/components/MQRScanner.vue:21-29; pkg:src/components/MQRScanner.vue:75-97).
- **Throttled repeats**: the same code is not emitted again for 2 seconds, polling runs every `interval` ms (default 250) only while the camera is `live`, and a frame that throws is skipped silently; `once` stops the camera after the first code (source: pkg:src/components/MQRScanner.vue:91-109).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/media/MQRScanner.vue and https://m3ui.dev/components/media/mqrscanner