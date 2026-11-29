---
name: signPdf
kind: function
entry: "@m3ui-vue/m3ui-vue/pdf-sign"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.8.0"
covers: [shownToUser, fieldMissing]
related: [MPdfSigner, MPdfViewer]
keywords: [pdf sign, signpdf, showntouser, fieldmissing, iscomplete, sign pdf, pdf signature, pdf-lib, podpis pdf, podpisywanie dokumentu]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

Programmatic PDF signing utilities from `@m3ui-vue/m3ui-vue/pdf-sign`. Requires `pdfjs-dist` and `pdf-lib` as peer dependencies.

- `signPdf(pdfBytes, fields, options?)` — writes signature, text, date and checkbox field values into a PDF document; returns the signed `Uint8Array`. Works headlessly (no component needed), handles pages with rotation and crop boxes.
- `shownToUser(field, signerName?)` — returns the display string for a field in the UI (the drawn signature data URL, the typed name, today's date, etc.).
- `fieldMissing(field)` — returns `true` when a required field has not been filled in.
- `isComplete(fields, signerName?)` — returns `true` when all required fields for a signer are filled.

## Examples

### Sign a PDF programmatically

```ts
import { signPdf, fieldMissing } from '@m3ui-vue/m3ui-vue/pdf-sign'
import type { PdfSignField } from '@m3ui-vue/m3ui-vue/pdf-sign'

const pdfBytes = await fetch('/contract.pdf').then(r => r.arrayBuffer())
const signatureDataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
const fields: PdfSignField[] = [
  { id: 'sig', type: 'signature', page: 1, x: 0.1, y: 0.8, width: 0.3, height: 0.08, required: true, value: signatureDataUrl },
  { id: 'dt', type: 'date', page: 1, x: 0.5, y: 0.8, width: 0.2, height: 0.04 },
]

if (!fields.some(fieldMissing)) {
  const signed = await signPdf(new Uint8Array(pdfBytes), fields)
  console.log('Signed PDF bytes:', signed.length)
}
```
