---
id: pos-checkout
title: "Point of sale: amount on a keypad, cash or card, receipt with print"
devices: [tablet, phone]
components: [MPosKeypad, MReceipt, MDialog, MButton]
composables: []
guidelines: [accessibility, i18n]
keywords: [pos, point of sale, cash register, till, checkout, keypad, numpad, amount entry, cash payment, change, card payment, receipt, print receipt, vat]
sources:
  - "pkg:src/components/MPosKeypad.vue:205-224"
  - "pkg:src/components/MReceipt.vue:3-27"
  - "pkg:src/components/MReceipt.vue:34"
  - "pkg:src/components/MReceipt.vue:87-96"
  - "pkg:src/components/MReceipt.vue:125-134"
  - "pkg:src/composables/useLocale.ts:1709-1712"
  - "pkg:src/composables/useLocale.ts:1718-1721"
verified:
  by: "R3"
  at: "2026-12-04"
  method: source-read
---

## When

Use it for a till on a tablet or a phone: the cashier types the amount, takes cash (the keypad shows what is still due or the change) or a card, and gets a receipt to print. For a full shop cart with products, put the product list next to this flow; the payment part stays the same.

## Components

- `MPosKeypad`: `v-model` is a string; `currency`, `entry="shift"` (digits fill from the cents, as on a till), `max`, `quickAmounts` (bank notes), `due` (the amount to pay: the display then shows "Amount due" or "Change" from the locale), `actionLabel` / `actionIcon` / `actionDisabled` and `@submit`. With `due`, the action button stays disabled until the amount covers it (source: pkg:src/components/MPosKeypad.vue:205-224).
- `MReceipt`: `items` (`{ name, quantity?, price, note? }`), `adjustments` (discounts, taxes; `included: true` for VAT inside the price), `payments` (more than the total prints the change), `currency`, `number`, `date`, `paper`, `footer`, and the exposed `print()` that prints only the receipt (source: pkg:src/components/MReceipt.vue:3-27; pkg:src/components/MReceipt.vue:34; pkg:src/components/MReceipt.vue:125-134). `ReceiptItem`, `ReceiptAdjustment` and `ReceiptPayment` are exported from the package.
- `MDialog` (`persistent`) shows the receipt after payment; `MButton` for "Cash", "Card", "Print", "New sale".

## M3 guideline

Large targets and one main action per step: the amount, then the payment method, then the receipt. The money on screen is the most important text, so it is the largest; the remaining amount and the change must not rely on color alone (the keypad writes the word too).

## Code

### Sale with cash or card and a printed receipt

```vue
<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { MButton, MDialog, MPosKeypad, MReceipt } from '@m3ui-vue/m3ui-vue'
import type { ReceiptAdjustment, ReceiptItem, ReceiptPayment } from '@m3ui-vue/m3ui-vue'

const amount = ref('')
const tendered = ref('')
const step = ref<'amount' | 'cash'>('amount')
const receiptOpen = ref(false)
const sale = ref<{ number: string, date: Date, items: ReceiptItem[], payments: ReceiptPayment[] } | null>(null)
const receipt = useTemplateRef<InstanceType<typeof MReceipt>>('receipt')
let nextNumber = 1042

const vat: ReceiptAdjustment[] = [{ label: 'incl. VAT 20%', percent: 20, included: true }]
const due = computed(() => Number(amount.value || 0))

function finish(method: string, paid: number) {
  sale.value = {
    number: `RCP/${nextNumber++}`,
    date: new Date(),
    items: [{ name: 'Sale', quantity: 1, price: due.value }],
    payments: [{ method, amount: paid }],
  }
  receiptOpen.value = true
}

function payCash(value: string) {
  // Enter on a hardware keyboard can submit before the amount covers the sale: check it here too.
  if (Number(value || 0) >= due.value) finish('Cash', Number(value))
}

function newSale() {
  receiptOpen.value = false
  amount.value = ''
  tendered.value = ''
  step.value = 'amount'
}
</script>

<template>
  <main class="mx-auto flex min-h-dvh max-w-sm flex-col gap-4 bg-surface p-4">
    <h1 class="text-title-large text-on-surface">Checkout</h1>

    <template v-if="step === 'amount'">
      <MPosKeypad v-model="amount" currency="EUR" entry="shift" :max="99999.99" />
      <div class="grid grid-cols-2 gap-3">
        <MButton variant="tonal" icon="payments" :disabled="!due" @click="step = 'cash'">Cash</MButton>
        <MButton icon="credit_card" :disabled="!due" @click="finish('Card', due)">Card</MButton>
      </div>
    </template>

    <template v-else>
      <MPosKeypad
        v-model="tendered"
        currency="EUR"
        entry="shift"
        :due="due"
        :quick-amounts="[50, 100, 200]"
        action-label="Take cash"
        action-icon="payments"
        @submit="payCash"
      />
      <MButton variant="text" icon="arrow_back" @click="step = 'amount'">Change amount</MButton>
    </template>

    <MDialog v-model="receiptOpen" title="Receipt" max-width="max-w-sm" persistent>
      <div v-if="sale" class="flex justify-center bg-surface-container p-2">
        <MReceipt
          ref="receipt"
          :items="sale.items"
          :adjustments="vat"
          :payments="sale.payments"
          currency="EUR"
          :number="sale.number"
          :date="sale.date"
          footer="Thank you for shopping!"
        />
      </div>
      <template #actions>
        <MButton variant="text" icon="print" @click="receipt?.print()">Print</MButton>
        <MButton icon="add" @click="newSale">New sale</MButton>
      </template>
    </MDialog>
  </main>
</template>
```

The keypad's "Amount due", "Change", "Delete" and the receipt's "Total" come from the app locale: for another language add the `keypad*` and `receipt*` keys (every locale preset has them) and `lang`, or they stay English and amounts are formatted as `12.50` (source: pkg:src/composables/useLocale.ts:1709-1712; pkg:src/composables/useLocale.ts:1718-1721).

## Phone

The keypad fills the width of a `max-w-sm` column; on a phone in portrait it takes most of the screen, which is right for a till. Keep the two payment buttons side by side under it, at full height of the thumb zone.

## Wide window

On a tablet in landscape put the product list or the cart on the left and this column on the right; the receipt dialog stays centered. Do not stretch the keypad wider than about 400 px: keys far apart are slower to hit.

## Pitfalls

- The model is a string: convert it with `Number(value || 0)`, and treat `''` as no amount.
- Enter on a keyboard can emit `submit` even when the amount does not cover `due` if no `actionLabel` / `actionDisabled` is set; with them, as above, it is blocked, but check in your handler anyway (source: pkg:src/components/MPosKeypad.vue:205-224).
- `MReceipt` has no `locale` prop: its labels, money and date follow the app locale (see above).
- Percentage adjustments apply one after another: a discount listed after the VAT line is computed on the amount with VAT (source: pkg:src/components/MReceipt.vue:87-96).
- `print()` prints the receipt in its paper width (`paper`, default `80mm`); test it with the real printer driver, since browsers add their own margins.
- A receipt shown on screen is not a fiscal receipt: in many countries a sale must also go through a fiscal printer or a certified cash register.
