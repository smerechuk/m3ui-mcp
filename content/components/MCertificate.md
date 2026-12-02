---
name: MCertificate
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MCertificate }
related: [MSignaturePad, MQRCode, MReceipt, MTicket, MButton]
keywords: [certificate, diploma, award, printable, a4, signature, seal, certyfikat, dyplom, zaświadczenie, wydruk, podpis, pieczęć]
sources:
  - "pkg:src/components/MCertificate.vue:1-351"
  - "pkg:src/__tests__/MCertificate.test.ts:5-32"
  - "pkg:src/__tests__/ssr.test.ts:44"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:src/composables/_printElement.ts:1-36"
  - "pkg:src/composables/useLocale.ts:645-648"
  - "pkg:src/composables/useLocale.ts:1236-1239"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md:247"
  - "docs@b784151:src/pages/components/data-display/MCertificate.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MCertificate` renders a printable certificate or diploma that maintains an A4 aspect ratio (`landscape` or `portrait`) at any container width, scaling typography and spacing proportionally via CSS container query units (`cqw`) (source: pkg:src/components/MCertificate.vue:14-18; pkg:src/components/MCertificate.vue:93; pkg:src/components/MCertificate.vue:156-160). It offers three visual variants (`classic`, `modern`, `minimal`), date formatting, signature lines with optional images, a rosette seal, verification code, and an exposed `print()` method that prints only the certificate on an A4 page (source: pkg:src/components/MCertificate.vue:32-85). Not an M3 spec component.

## Usage

### When to use

- Training completions, operator safety/forklift certifications, quality compliance awards or membership diplomas that work both as on-screen previews and A4 printouts (source: pkg:src/components/MCertificate.vue:14-17; docs@b784151:src/pages/components/data-display/MCertificate.vue).
- Embedding digital signatures captured via `MSignaturePad` (`CertificateSignature.image`) or adding a verification `MQRCode` inside `#default` (source: pkg:src/components/MCertificate.vue:7-8; pkg:src/components/MCertificate.vue:21).

### When not to use

- Thermal POS receipts or shipping slips with line-item totals: use `MReceipt`.
- Tear-off boarding passes, event tickets or parcel manifests: use `MTicket`.
- Live warehouse kitchen/packing queue tickets: use `MOrderTicket`.

## Anatomy and variants

- Root `<div class="m3-certificate">` with `container-type: inline-size`, warm paper background (#fffdf8), dark ink (#1d1b20), and `aspectRatio` `297 / 210` (`landscape`, default) or `210 / 297` (`portrait`) (source: pkg:src/components/MCertificate.vue:89-95; pkg:src/components/MCertificate.vue:147-160).
- Content inside `.m3-certificate__frame`: `#logo` + `issuer`, `title`, `presentedTo`, `recipient`, optional `description`, `#default` extra block, footer (award `date`, rosette `seal` or `#seal`, and `signatures`), and bottom-right `code` (source: pkg:src/components/MCertificate.vue:96-141).
- `variant`:
  - `classic` (default): serif font, double border with outer outline, uppercase `title`, italic `recipient` (source: pkg:src/components/MCertificate.vue:289-304).
  - `modern`: sans-serif font, vertical accent band on the left (`2.4cqw`), subtle tinted circle in top-right, left-aligned text and footer (source: pkg:src/components/MCertificate.vue:307-339).
  - `minimal`: sans-serif font, hairline #cac4d0 frame, light `title` weight (source: pkg:src/components/MCertificate.vue:342-350).

## Behavior

- Localized defaults: `title`, `presentedTo`, the `"Date"` label and `"Certificate ID"` prefix fall back to `useLocale()` keys (`certTitle`, `certPresentedTo`, `certDate`, `certId`); `date` formats with `Intl.DateTimeFormat(locale.lang, { dateStyle: 'long' })` (source: pkg:src/components/MCertificate.vue:68-72; pkg:src/components/MCertificate.vue:102-140; pkg:src/composables/useLocale.ts:1236-1239).
- Seal: renders a 24-point SVG rosette with `MIcon` (`workspace_premium` by default); passing `:seal="false"` hides it unless the `#seal` slot is provided (source: pkg:src/components/MCertificate.vue:115-129; pkg:src/__tests__/MCertificate.test.ts:25-31).
- Printing: calling `certRef.value?.print()` passes the element to internal `printElement()`, which copies current page stylesheets into a hidden `<iframe>`, removes `.dark` so print output is always light-mode, sets `@page { size: A4 <orientation>; margin: 0 }`, and calls `window.print()` (source: pkg:src/components/MCertificate.vue:77-85; pkg:src/composables/_printElement.ts:6-36).

## Styling

- `color` resolves M3 roles (`primary`, `secondary`, `tertiary`, `error`, `success`) to `var(--color-<role>)` or uses any CSS color directly (source: pkg:src/components/MCertificate.vue:30; pkg:src/components/MCertificate.vue:66).
- Because the certificate paper is always light (#fffdf8), dark mode automatically mixes `--m3-cert-accent` with 45% black (`--m3-cert-ink`) so light dark-mode role colors remain readable on cream paper (source: pkg:src/components/MCertificate.vue:158-163).
- Constrain preview width with utility classes (e.g. `max-w-3xl`) rather than setting fixed heights, since height is derived from `aspectRatio` (inferred from source: pkg:src/components/MCertificate.vue:93; pkg:src/components/MCertificate.vue:148).

## Accessibility

- Uses semantic `<h2>` for the title and `<p>` elements for lead, recipient, description and code; signature images carry empty alt text (decorative over the printed name) and the rosette seal has `aria-hidden="true"` (source: pkg:src/components/MCertificate.vue:102-140).
- Note that all typography uses `cqw` (`1.1cqw` to `5.4cqw`): when rendered as a small thumbnail, text becomes tiny visually, though DOM text remains readable to screen readers (inferred from source: pkg:src/components/MCertificate.vue:175-286).

## SSR / Nuxt

- Renders cleanly on SSR (`ssr.test.ts` passes `{ recipient: 'Ana' }`); `print()` touches `document` only when invoked imperatively on the client (source: pkg:src/components/MCertificate.vue:77-83; pkg:src/__tests__/ssr.test.ts:44; pkg:src/__tests__/ssr.test.ts:65-77; pkg:src/composables/_printElement.ts:7).
- Auto-imported in Nuxt as `<MCertificate>` (source: nuxt:dist/module.mjs:56-60).
- **Time zone.** `date` is formatted with `Intl.DateTimeFormat(..., { dateStyle: 'long' })` in the host time zone, so a `Date` or ISO string with a time part can print another day on a server in a different zone; pass a date-only value or format the date yourself (source: pkg:src/components/MCertificate.vue:68-72).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MCertificate } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MCertificate
    recipient="Jan Kowalski"
    description="has completed Safety & Scanner Onboarding"
    class="max-w-2xl"
  />
</template>
```

### Typical: modern variant, signatures, verification code and print button

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCertificate, MButton } from '@m3ui-vue/m3ui-vue'

const certRef = ref<InstanceType<typeof MCertificate> | null>(null)
const signatures = [
  { name: 'Anna Nowak', role: 'Kierownik magazynu' },
  { name: 'Piotr Zieliński', role: 'BHP' },
]
</script>

<template>
  <div class="flex flex-col items-start gap-4">
    <MButton icon="print" @click="certRef?.print()">Print A4 certificate</MButton>
    <MCertificate
      ref="certRef"
      recipient="Marek Wiśniewski"
      issuer="Warehouse App"
      title="Certyfikat operatora"
      presented-to="Zaświadcza się, że"
      description="ukończył szkolenie obsługi wózka wysokiego składowania (24 godziny)"
      :date="new Date(2026, 10, 27)"
      code="PK-2026-0412"
      variant="modern"
      color="tertiary"
      :signatures="signatures"
      class="max-w-3xl"
    />
  </div>
</template>
```

### Advanced: portrait certificate with MQRCode in #default (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  operatorName: string
  certCode: string
  verifyUrl: string
}>()
</script>

<template>
  <MCertificate
    :recipient="props.operatorName"
    issuer="App Academy"
    title="Certyfikat jakości pakowania"
    presented-to="Niniejszym potwierdzamy, że"
    description="uzyskał wynik 99.8% bezbłędnych wysyłek w kwartale Q4 2026"
    :date="new Date(2026, 10, 27)"
    :code="props.certCode"
    variant="minimal"
    orientation="portrait"
    seal="verified"
    class="max-w-lg"
  >
    <div class="mt-2 flex flex-col items-center gap-1">
      <MQRCode :value="props.verifyUrl" :size="64" label="Kod weryfikacji certyfikatu" />
    </div>
  </MCertificate>
</template>
```

## Pitfalls

- `.m3-certificate__frame` uses `position: absolute; inset: 3.2cqw` inside an `aspect-ratio` box with `overflow: hidden` (`cqw` sizing), while `.m3-certificate__code` is absolutely positioned in the bottom-right corner: overly long descriptions or too many entries in `signatures` can crowd or clip inside the frame (inferred from source: pkg:src/components/MCertificate.vue:147-174; pkg:src/components/MCertificate.vue:218-225; pkg:src/components/MCertificate.vue:279-286).
- `MCertificate` has no `locale` prop of its own; date formatting and default labels always follow the app-level `useLocale()` configuration (source: pkg:src/components/MCertificate.vue:28; pkg:src/components/MCertificate.vue:71; pkg:dist/api.json).
- Passing an invalid `date` string causes `Intl.DateTimeFormat.format()` to throw a `RangeError` (inferred from source: pkg:src/components/MCertificate.vue:70-71).
- `print()` spawns a hidden `<iframe>` and triggers `window.print()`, removing the iframe after `1000ms` — in browsers where `print()` is blocked or cancelled slowly, test across target desktop printers (source: pkg:src/composables/_printElement.ts:28-35).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/data-display/MCertificate.vue and https://m3ui.dev/components/data-display/mcertificate
