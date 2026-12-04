---
name: MReceipt
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MReceipt }
related: [MOrderTicket, MTicket, MCertificate, MQRCode, MBarcode, MPosKeypad]
keywords: [receipt, invoice, thermal printer, pos, subtotal, tax, discount, change, print, paragon, rachunek, wydruk termiczny, podsumowanie, rabat]
sources:
  - "pkg:src/components/MReceipt.vue:1-249"
  - "pkg:src/__tests__/MReceipt.test.ts:10-52"
  - "pkg:src/__tests__/ssr.test.ts:33"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:src/composables/_printElement.ts:1-36"
  - "pkg:src/composables/useLocale.ts:1110-1113"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:234"
  - "docs@a6d865f:src/pages/components/data-display/MReceipt.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MReceipt` renders a thermal-printer style sales receipt or packing slip (`58mm`, `80mm` or `auto` width) with `zigzag` or `straight` edges, itemized quantities and notes, ordered discounts/taxes/tips (`adjustments`), payments with automatic change calculation, and exposed `print()` and `totals` (source: pkg:src/components/MReceipt.vue:32-39; pkg:src/components/MReceipt.vue:133-142). All monetary math runs in integer cents so totals never suffer from IEEE-754 floating-point drift (source: pkg:src/components/MReceipt.vue:75-103; pkg:src/__tests__/MReceipt.test.ts:11-18). Not an M3 spec component.

## Usage

### When to use

- Point-of-sale receipts, warehouse packing summaries, return slips or printable order cost breakdowns (source: pkg:src/components/MReceipt.vue:32-34; docs@a6d865f:src/pages/components/data-display/MReceipt.vue).
- Receipts requiring sequential percentage/fixed discounts and added or tax-included (`included: true`) VAT calculations (source: pkg:src/components/MReceipt.vue:11-21; pkg:src/__tests__/MReceipt.test.ts:20-37).

### When not to use

- Live kitchen/packing fulfillment checklists with aging timers and line cross-off: use `MOrderTicket`.
- Tear-off tickets or boarding passes with stub perforations: use `MTicket`.
- A4 formal certificates: use `MCertificate`.

## Anatomy and variants

- Root `<div class="m3-receipt font-mono text-body-medium">`: `#header` slot, optional `number` (`#<number>`) and `date` row, dashed divider, `items` list (customizable via `#item`), subtotal/adjustments/total summary, optional `payments` and `change` section, and `footer` text or `#footer` slot (source: pkg:src/components/MReceipt.vue:146-218).
- `paper`: `'80mm'` (default, sets `width: 80mm`), `'58mm'` (sets `width: 58mm`), or `'auto'` (fills container width) (source: pkg:src/components/MReceipt.vue:60-61; pkg:src/components/MReceipt.vue:150).
- `edge`: `'zigzag'` (default, sawtooth top/bottom via CSS `conic-gradient` mask, `box-shadow: none`) or `'straight'` (`border-radius: var(--radius-xs, 4px)` with `shadow-elevation-1`) (source: pkg:src/components/MReceipt.vue:62-63; pkg:src/components/MReceipt.vue:223-242).

## Behavior

- Integer-cent math: prices and amounts are converted with `Math.round(n * 100)` (`cents()`), and percentage rounding uses half-away-from-zero rounding so `-10%` of `30.05` yields `-3.01` symmetrically (source: pkg:src/components/MReceipt.vue:75-83; pkg:src/__tests__/MReceipt.test.ts:11-18).
- Ordered `adjustments`: processed sequentially against a running total. Put discounts before taxes so percentage taxes apply to the discounted base. When `included: true`, the tax portion inside the running total is extracted as `running - running / (1 + percent / 100)` and displayed dimmed without adding to `total` (source: pkg:src/components/MReceipt.vue:85-100; pkg:src/__tests__/MReceipt.test.ts:20-37).
- `subtotal` row appears only when `adjustments.length > 0`; `change` row appears only when `payments.length > 0` and `paid > total` (source: pkg:src/components/MReceipt.vue:102; pkg:src/components/MReceipt.vue:181; pkg:src/components/MReceipt.vue:207).
- Currency and date formatting: uses `useLocale().lang`. With `currency` (ISO 4217), formats via `Intl.NumberFormat(..., { style: 'currency', currency })`; without `currency`, renders plain 2-decimal numbers. `date` uses `Intl.DateTimeFormat(..., { dateStyle: 'short', timeStyle: 'short' })` (source: pkg:src/components/MReceipt.vue:104-120).
- Exposed members: `totals` (computed `{ subtotal, total, paid, change }` in receipt units, not cents) and `print()` (prints only the receipt in a hidden iframe sized to `@page { size: <paper> auto; margin: 0 }`) (source: pkg:src/components/MReceipt.vue:125-142; pkg:src/composables/_printElement.ts:6-36).

## Styling

- Background, ink and elevation use M3 tokens (`var(--color-surface-container-lowest)`, `var(--color-on-surface)`, `var(--shadow-elevation-1)`) placed in `@layer base` (source: pkg:src/components/MReceipt.vue:222-229).
- In `edge="zigzag"`, CSS `mask` disables `box-shadow` explicitly (`box-shadow: none`); use a subtle background behind the receipt if contrast against the page surface is needed (source: pkg:src/components/MReceipt.vue:230-239).

## Accessibility

- Line items sit inside a `<ul role="list">` and monetary figures use `tabular-nums` (source: pkg:src/components/MReceipt.vue:163-210).
- Summary sections expose `data-receipt="subtotal"`, `data-receipt="total"`, and `data-receipt="change"` attributes (source: pkg:src/components/MReceipt.vue:181; pkg:src/components/MReceipt.vue:194; pkg:src/components/MReceipt.vue:207).

## SSR / Nuxt

- Renders cleanly on SSR (`ssr.test.ts` renders `{ items: [{ name: 'Coffee', price: 2 }] }`); `print()` runs only when called on the client (source: pkg:src/__tests__/ssr.test.ts:33; pkg:src/__tests__/ssr.test.ts:65-77; pkg:src/composables/_printElement.ts:7).
- Auto-imported in Nuxt as `<MReceipt>` (source: nuxt:dist/module.mjs:56-60).
- **Time zone.** `date` is formatted with `dateStyle: 'short'` and `timeStyle: 'short'` in the host time zone, so server and browser print different clock times unless both run in the same zone; money and quantities use `Intl.NumberFormat` with the active locale, which must match on both sides (source: pkg:src/components/MReceipt.vue:104-120).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MReceipt } from '@m3ui-vue/m3ui-vue'

const items = [
  { name: 'Karton 40x30x20', quantity: 2, price: 4.5 },
  { name: 'Taśma pakowa', price: 8.2 },
]
</script>

<template>
  <MReceipt :items="items" currency="PLN" />
</template>
```

### Typical: adjustments, payments, change and print button

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MReceipt, MButton } from '@m3ui-vue/m3ui-vue'

const receiptRef = ref<InstanceType<typeof MReceipt> | null>(null)
const items = [
  { name: 'Kubek ceramiczny', quantity: 2, price: 24.5, note: 'SKU: KUB-01' },
  { name: 'Zestaw prezentowy', price: 79.0 },
]
const adjustments = [
  { label: 'Rabat stały', percent: -10 },
  { label: 'VAT 23% (zawarty)', percent: 23, included: true },
]
const payments = [{ method: 'Gotówka', amount: 150 }]
</script>

<template>
  <div class="flex flex-col items-start gap-4">
    <MButton icon="print" @click="receiptRef?.print()">Drukuj paragon</MButton>
    <MReceipt
      ref="receiptRef"
      :items="items"
      :adjustments="adjustments"
      :payments="payments"
      currency="PLN"
      number="PAR-2026-0815"
      :date="new Date()"
      footer="Dziękujemy za zakupy!"
    >
      <template #header>
        <p class="font-bold">SKLEP DEMO</p>
        <p class="text-body-small opacity-75">ul. Magazynowa 12, Warszawa</p>
      </template>
    </MReceipt>
  </div>
</template>
```

### Advanced: 58mm packing slip with barcode in #footer (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  orderNumber: string
  items: { name: string; quantity?: number; price: number; note?: string }[]
}>()

const slipRef = ref<{ print: () => void; totals: { total: number } } | null>(null)
</script>

<template>
  <div class="flex flex-col items-start gap-3">
    <MButton variant="tonal" icon="receipt_long" @click="slipRef?.print()">
      Drukuj specyfikację ({{ slipRef?.totals.total.toFixed(2) }})
    </MButton>
    <MReceipt
      ref="slipRef"
      :items="props.items"
      :number="props.orderNumber"
      paper="58mm"
      edge="straight"
      currency="PLN"
    >
      <template #header>
        <p class="font-bold">SPECYFIKACJA WYSYŁKI</p>
      </template>
      <template #item="{ item, amount }">
        <div class="flex justify-between gap-2">
          <span class="min-w-0 flex-1 truncate">{{ item.quantity ?? 1 }}× {{ item.name }}</span>
          <span class="tabular-nums">{{ amount.toFixed(2) }}</span>
        </div>
        <div v-if="item.note" class="text-body-small opacity-70">{{ item.note }}</div>
      </template>
      <template #footer>
        <div class="flex justify-center pt-2">
          <MBarcode :value="props.orderNumber" :height="32" :width="1.4" :font-size="10" />
        </div>
      </template>
    </MReceipt>
  </div>
</template>
```

## Pitfalls

- Percentage `adjustments` run sequentially against the running total: placing a tax before a discount calculates the tax on the pre-discount amount (source: pkg:src/components/MReceipt.vue:13-14; pkg:src/components/MReceipt.vue:87-96).
- `included: true` only works with `percent` adjustments; if both `amount` and `percent` are passed on an adjustment, `amount` takes precedence and `percent` is ignored (source: pkg:src/components/MReceipt.vue:91-93; pkg:src/components/MReceipt.vue:191).
- `MReceipt` has no `locale` prop; currency formatting, `"Subtotal"` / `"Total"` / `"Change"` (`receiptSubtotal`, `receiptTotal`, `receiptChange`), and date formatting use the app-level `useLocale()` (source: pkg:src/components/MReceipt.vue:44; pkg:src/components/MReceipt.vue:106-120; pkg:dist/api.json).
- `edge="zigzag"` uses a CSS mask that removes `box-shadow` on light backgrounds; use `edge="straight"` or place the receipt on a contrasting `surface-container` background (source: pkg:src/components/MReceipt.vue:230-239).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MReceipt.vue and https://m3ui.dev/components/data-display/mreceipt
