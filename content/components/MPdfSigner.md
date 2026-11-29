---
name: MPdfSigner
category: undocumented
entry: "@m3ui-vue/m3ui-vue/pdf-sign"
m3: null
since: "1.8.0"
ssr: client-only
peerDependencies: [pdfjs-dist, pdf-lib]
nuxt: { autoImport: true, name: MPdfSigner }
related: [MPdfViewer, MSignaturePad]
keywords: [pdf, sign, signature, esign, e-signature, fill pdf, pdf fields, digital signature, signing flow, pdf signer, podpisywanie pdf, podpis elektroniczny, wypełnianie pdf, pola pdf, podpis]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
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
- `shownToUser(fields)` returns only the fields visible to a given signer. `fieldMissing(fields)` lists unfilled required fields. `isComplete(fields)` returns true when all required fields are filled.

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
