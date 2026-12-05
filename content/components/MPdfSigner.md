---
name: MPdfSigner
category: pdf
entry: "@m3ui-vue/m3ui-vue/pdf-sign"
m3: null
since: "1.8.0"
ssr: caveats
peerDependencies: [pdfjs-dist, pdf-lib]
nuxt: { autoImport: true, name: MPdfSigner }
related: [MPdfViewer, MSignaturePad]
keywords: [pdf, sign, signature, esign, e-signature, fill pdf, pdf fields, digital signature, signing flow, pdf signer]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MPdfSigner.vue:1-433"
  - "pkg:src/composables/pdfSign.ts:1-141"
  - "pkg:src/pdf-sign.ts:1-5"
  - "nuxt:dist/module.mjs:1-130"
verified:
  by: "update-1.13.0"
  at: "2026-12-05"
  method: source-read
---

## Summary

`MPdfSigner` is a PDF signing and filling component built on `MPdfViewer` and `MSignaturePad`. Fields (signature, initials, name, date, text, checkbox) are placed on pages as fractions of the page size; in `mode="sign"` the signer fills them in order (Next field, a count of what's missing, Finish). A signature drawn or typed is adopted once and reused for every signature field; date fields fill with today's date; `signerName` pre-fills name fields. `mode="prepare"` lets the sender place fields: add, drag, resize, mark required. `save()` returns the PDF bytes with everything written via `pdf-lib`. `signPdf(bytes, fields)` does the same without rendering the component. Fields are plain JSON (`v-model:fields`), storable in a database and assignable to multiple signers via the `signer` prop. This is a visual e-signature (ink-on-paper style), not a certificate-based digital signature (PAdES). Available from the `/pdf-sign` entry point (requires both `pdfjs-dist` and `pdf-lib`).

## Usage

### When to use

- Document signing flows: contracts, NDAs, offer letters, intake forms.
- Form-filling workflows where PDFs have fixed layouts.
- Multi-party signing: call `MPdfSigner` once per signer with their `signer` id.

### When not to use

- Certificate-based digital signatures (PAdES/PKCS#7): sign the saved file on a backend with a proper signing library.
- Fillable XFA forms: `pdf-lib` supports only AcroForm fields.

## Behavior
`src`: `PdfSource` (URL, `Uint8Array`, or `File`/`Blob`). `fields`: `PdfSignField[]` (v-model:fields) — field definitions with `id`, `type`, `page`, `x`/`y`/`width`/`height` as fractions, `required`, and optional `signer`. `mode`: `'sign'` (default) or `'prepare'`. `signer`: string — only this signer's fields are active. `signerName`: pre-fills name fields and typed signatures. `dateFormat`: `Intl.DateTimeFormatOptions` for date fields. `types`: the field types shown in prepare mode. `workerSrc`: pdf.js worker URL.

Events: `finish()` — the user pressed Finish; call `save()` here. `complete()` — all required fields are filled. `update:fields(fields)`.

Exposed: `save(options?)` → `Promise<Uint8Array>` — the signed PDF; `next()` — scroll to the next empty required field; `complete: boolean`.

## Styling

- **Layout contract**: the root is `<div class="m3-pdf-signer">` with the fallthrough attributes (`inheritAttrs: false`, bound with `$attrs` on that root); its base-layer rule is `display: flex; flex-direction: column; overflow: hidden`. A `shrink-0` toolbar sits above an `MPdfViewer` with `min-h-0 flex-1`, and the viewer's scroller is `absolute inset-0`, so the signer needs a definite height (`class="h-[640px]"`, or `flex-1` in a sized flex parent) or the document area collapses to 0 (source: pkg:src/components/MPdfSigner.vue:30; pkg:src/components/MPdfSigner.vue:295-296; pkg:src/components/MPdfSigner.vue:310-314; pkg:src/components/MPdfSigner.vue:400-407).

## SSR / Nuxt

- No `<ClientOnly>` required for correctness: pdf.js loads lazily through `MPdfViewer` (nothing on the server), the signature pad and canvas work happen in event handlers, and `pdf-lib` is a dynamic `import()` inside `signPdf`, so it is fetched only when `save()` is called. A missing `pdf-lib` therefore surfaces only at save time; in Nuxt the `/pdf-sign` components are registered only when `pdf-lib` resolves, while `pdfjs-dist` is not checked (source: pkg:src/composables/pdfSign.ts:105-108; pkg:src/components/MPdfSigner.vue:310-317; nuxt:dist/module.mjs:16-17; nuxt:dist/module.mjs:53-58).
- Set the pdf.js worker once with `setPdfWorker()` from `@m3ui-vue/m3ui-vue/pdf` in a client plugin, or pass `worker-src` (forwarded to the inner viewer); Nuxt's `mapWorker` option does not cover pdf.js (source: pkg:src/components/MPdfSigner.vue:48-49; pkg:src/components/MPdfSigner.vue:313).

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPdfSigner } from '@m3ui-vue/m3ui-vue/pdf-sign'
import type { PdfSignField } from '@m3ui-vue/m3ui-vue/pdf-sign'

const fields = ref<PdfSignField[]>([
  { id: 'sig', type: 'signature', page: 1, x: 0.1, y: 0.8, width: 0.35, height: 0.08, required: true },
  { id: 'date', type: 'date', page: 1, x: 0.5, y: 0.8, width: 0.2, height: 0.08, required: true },
])
const signer = ref<InstanceType<typeof MPdfSigner>>()

async function download() {
  const bytes = await signer.value?.save()
  if (bytes) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }))
    a.download = 'signed.pdf'
    a.click()
  }
}
</script>

<template>
  <MPdfSigner
    ref="signer"
    src="/contract.pdf"
    v-model:fields="fields"
    signer-name="Jane Smith"
    @finish="download"
  />
</template>
```

### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
import type { PdfSignField } from '@m3ui-vue/m3ui-vue/pdf-sign'
const pdfUrl = ref('/contracts/agreement.pdf')
const fields = ref<PdfSignField[]>([
  { id: 'sig1', type: 'signature', page: 1, x: 0.1, y: 0.8, width: 0.3, height: 0.08, required: true },
])
function onSign() { console.log('Signing complete') }
</script>
<template>
  <MPdfSigner :src="pdfUrl" :fields="fields" @complete="onSign" />
</template>
```

### Multi-page contract signing

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPdfSigner } from '@m3ui-vue/m3ui-vue/pdf-sign'
import type { PdfSignField } from '@m3ui-vue/m3ui-vue/pdf-sign'

const pdfUrl = ref('/contracts/nda.pdf')
const fields = ref<PdfSignField[]>([
  { id: 'sig', type: 'signature', page: 1, x: 0.1, y: 0.8, width: 0.3, height: 0.08, required: true },
  { id: 'date', type: 'date', page: 1, x: 0.5, y: 0.8, width: 0.2, height: 0.04 },
])

function onComplete() {
  console.log('All fields signed')
}
</script>
<template>
  <MPdfSigner :src="pdfUrl" :fields="fields" @complete="onComplete" />
</template>
```

## Pitfalls
- Import from `@m3ui-vue/m3ui-vue/pdf-sign` (not `/pdf`). The `/pdf` entry point provides only `MPdfViewer` and `usePdf` and does not require `pdf-lib`.
- `signPdf(bytes, fields)` is a standalone function for server-side or headless use (Node.js).
- In `mode="prepare"`, the sender places fields; store `fields` and load them for each signer later with `mode="sign"`.
- The `/pdf-sign` entry exports `MPdfSigner`, `signPdf`, `shownToUser` and `fieldMissing`. `fieldMissing(field)` takes ONE `PdfSignField` and is true when that field is required (by default `signature` and `initials` are) and has no `value`; `shownToUser(rect, box, rotate)` is a geometry helper (maps a fraction rect into the rotated page box), not a per-signer filter. There is no `isComplete` export: read the exposed `complete` boolean (source: pkg:src/composables/pdfSign.ts:26; pkg:src/composables/pdfSign.ts:35; pkg:src/pdf-sign.ts:1-3; pkg:src/components/MPdfSigner.vue:282-291).
- **Field coordinates are fractions of the page**: `x`, `y`, `width` and `height` are 0-1 fractions, so fields stay aligned when the view is zoomed or rotated; fields of another `signer` are shown dimmed (`opacity-40`) and are not activatable (source: pkg:src/components/MPdfSigner.vue:36-41; pkg:src/components/MPdfSigner.vue:325-331).
- Date fields are filled in the browser's language, not the app's: the date is formatted with `Intl.DateTimeFormat(undefined, dateFormat)`, so the app's M3 locale has no effect on it, as of 1.13.0. `dateFormat` sets only the parts and style; for a fixed language format the date yourself and set it as the field's `value` before signing: a date field that already has a value is not refilled (source: pkg:src/components/MPdfSigner.vue:102-104; pkg:src/components/MPdfSigner.vue:108).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/pdf/MPdfSigner.vue and https://m3ui.dev/components/pdf/mpdfsigner