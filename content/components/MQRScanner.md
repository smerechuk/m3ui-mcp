---
name: MQRScanner
category: undocumented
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
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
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

**`detector`** (`ScanDetector`): custom reader function `(frame: ImageData) => Promise<string | null>` for browsers without `BarcodeDetector`.

**`once`** (`boolean`, default `false`): stop the camera after the first successful read.

**`autostart`** (`boolean`, default `false`): start on mount instead of on a button press.

**`interval`** (`number`, default `250`): how often to check for a code, in ms.

**`facing`** (`'environment' | 'user'`, default `'environment'`): camera to use.

**Events**: `detect({ rawValue, format })` on each read; `error('denied' | 'unavailable' | 'unsupported' | 'failed')` on failure.

Exposed: `start()`, `stop()`.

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

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
