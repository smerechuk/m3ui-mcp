---
id: invoice-line-items
title: "Invoice form with dynamic line items: add and remove rows, VAT per line, live totals"
devices: [tablet, desktop, phone]
components: [MForm, MTextField, MNumberField, MSelect, MIconButton, MButton, MDivider]
composables: []
guidelines: [accessibility, interaction-states]
keywords: [invoice, line items, dynamic rows, add row, remove row, repeater, order lines, quote, vat, net gross, totals, form array]
sources:
  - "pkg:src/components/MNumberField.vue:2-10"
  - "pkg:src/components/MNumberField.vue:127-140"
  - "pkg:src/components/MNumberField.vue:247"
  - "pkg:src/components/MTextField.vue:208-227"
  - "pkg:src/components/MIconButton.vue:17-18"
  - "pkg:src/components/MForm.vue:2-37"
verified:
  by: "R3"
  at: "2026-12-04"
  method: source-read
---

## When

Use it for an invoice, a quote or an order typed by hand: a list of lines (name, quantity, unit, net price, VAT rate), a button that adds a line and puts the cursor in it, a delete button per line, and totals (net, VAT by rate, gross) that update as you type.

For a long list edited like a spreadsheet (hundreds of rows, paste from Excel) use `MSpreadsheet`; for a read-only order use a table (`data-table` recipe).

## Components

- `MNumberField` (`v-model` is a `number` or `null` when empty, `min`, `step`, `stepper`): quantity and price. It is an `<input type="number">`, and every change (typing, stepper, arrows) emits at once (source: pkg:src/components/MNumberField.vue:2-10; pkg:src/components/MNumberField.vue:127-140; pkg:src/components/MNumberField.vue:247).
- `MTextField` for the item name; its template ref exposes `focus()` (source: pkg:src/components/MTextField.vue:208-227).
- `MSelect` for the VAT rate, `MIconButton` with `label` for "Remove line" (the label is its accessible name) (source: pkg:src/components/MIconButton.vue:17-18).
- `MForm` validates all lines on submit and focuses the first invalid field (source: pkg:src/components/MForm.vue:2-37).

## M3 guideline

Each line reads left to right in the order of the paper invoice, with the computed value at the end and visibly not editable. Adding is one obvious action under the list; deleting is a quiet icon per line. The totals stay in one place and change with every keystroke, so the person sees the effect at once.

## Code

### Line items with live totals

```vue
<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { MButton, MDivider, MForm, MIconButton, MNumberField, MSelect, MTextField, required } from '@m3ui-vue/m3ui-vue'
import type { SelectOption } from '@m3ui-vue/m3ui-vue'

interface Line { id: number, name: string, qty: number | null, unit: string, price: number | null, vat: number }

const vatOptions: SelectOption[] = [
  { label: '23%', value: 23 },
  { label: '8%', value: 8 },
  { label: '5%', value: 5 },
  { label: '0%', value: 0 },
]
const unitOptions: SelectOption[] = ['pcs', 'kg', 'm', 'h'].map((u) => ({ label: u, value: u }))

let nextId = 1
const newLine = (): Line => ({ id: nextId++, name: '', qty: 1, unit: 'pcs', price: null, vat: 20 })
const lines = ref<Line[]>([newLine()])

// Money in cents (integers): 0.1 + 0.2 in floating point is not 0.3
const cents = (amount: number) => Math.round(amount * 100)
const lineNet = (l: Line) => cents((l.qty ?? 0) * (l.price ?? 0))
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const fmt = (c: number) => money.format(c / 100)

const totals = computed(() => {
  const byRate = new Map<number, { net: number, vat: number }>()
  for (const l of lines.value) {
    const t = byRate.get(l.vat) ?? { net: 0, vat: 0 }
    t.net += lineNet(l)
    byRate.set(l.vat, t)
  }
  // VAT is computed on the sum per rate, as many invoice rules require, not per line
  for (const [rate, t] of byRate) t.vat = Math.round((t.net * rate) / 100)
  const net = [...byRate.values()].reduce((s, t) => s + t.net, 0)
  const vat = [...byRate.values()].reduce((s, t) => s + t.vat, 0)
  return { byRate: [...byRate].sort((a, b) => b[0] - a[0]), net, vat, gross: net + vat }
})

// Focus the name of a new line: one ref per line id
const nameFields = new Map<number, { focus: () => void }>()
function setNameRef(id: number, el: unknown) {
  if (el) nameFields.set(id, el as { focus: () => void })
  else nameFields.delete(id)
}

async function addLine() {
  const line = newLine()
  lines.value.push(line)
  await nextTick()
  nameFields.get(line.id)?.focus()
}

function removeLine(index: number) {
  lines.value.splice(index, 1)
  if (!lines.value.length) lines.value.push(newLine())
}

function onSubmit() {
  // your POST: lines.value with prices in cents, totals.value
}
</script>

<template>
  <MForm class="mx-auto flex max-w-5xl flex-col gap-4 bg-surface p-4" @submit="onSubmit">
    <h1 class="text-headline-small text-on-surface">New invoice</h1>

    <ol class="flex flex-col gap-3">
      <li
        v-for="(line, i) in lines"
        :key="line.id"
        class="grid grid-cols-2 items-start gap-2 rounded-lg bg-surface-container-low p-3 md:grid-cols-[minmax(12rem,1fr)_7rem_6rem_9rem_6rem_8rem_auto] md:bg-transparent md:p-0"
      >
        <MTextField
          :ref="(el) => setNameRef(line.id, el)"
          v-model="line.name"
          :name="`lines.${i}.name`"
          :label="`Line ${i + 1}`"
          class="col-span-2 md:col-span-1"
          required
          :rules="[required('Enter a name')]"
        />
        <MNumberField v-model="line.qty" :name="`lines.${i}.qty`" label="Quantity" :min="0" :step="1" :stepper="false" required />
        <MSelect v-model="line.unit" :options="unitOptions" label="J.m." />
        <MNumberField v-model="line.price" :name="`lines.${i}.price`" label="Net price" :min="0" :step="0.01" :stepper="false" required />
        <MSelect v-model="line.vat" :options="vatOptions" label="VAT" />
        <p class="self-center text-end text-body-large text-on-surface" :aria-label="`Net value of line ${i + 1}`">
          {{ fmt(lineNet(line)) }}
        </p>
        <MIconButton icon="delete" :label="`Remove line ${i + 1}`" class="self-center justify-self-end" @click="removeLine(i)" />
      </li>
    </ol>

    <MButton variant="tonal" icon="add" class="self-start" @click="addLine">Add line</MButton>

    <MDivider />

    <dl class="ms-auto grid w-full max-w-xs grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-body-large text-on-surface" aria-live="polite">
      <template v-for="[rate, t] in totals.byRate" :key="rate">
        <dt class="text-on-surface-variant">VAT {{ rate }}% of {{ fmt(t.net) }}</dt>
        <dd class="text-end">{{ fmt(t.vat) }}</dd>
      </template>
      <dt>Net total</dt>
      <dd class="text-end">{{ fmt(totals.net) }}</dd>
      <dt>VAT</dt>
      <dd class="text-end">{{ fmt(totals.vat) }}</dd>
      <dt class="text-title-large">Amount due</dt>
      <dd class="text-end text-title-large">{{ fmt(totals.gross) }}</dd>
    </dl>

    <MButton type="submit" class="self-end">Save invoice</MButton>
  </MForm>
</template>
```

## Phone

Below `md` each line becomes a card of two columns (`grid-cols-2` in `bg-surface-container-low`): the name across the top, then quantity and unit, price and VAT, the value and the delete button. A seven-column row does not fit a phone, and a horizontally scrolling form is hard to fill in.

## Wide window

From `md` the line is one row of fixed columns, the name taking the free space; the totals sit under the amounts on the right, where accountants look for them. Keep the form within `max-w-5xl`: wider rows separate the name from its price.

## Pitfalls

- Key the rows by a stable `id`, never by the index: with `:key="i"` deleting line 2 moves the typed text of line 3 into it.
- Compute money in integer cents and round once per step; floating point sums (`0.1 + 0.2`) give `0.30000000000000004` and totals one cent off.
- Where invoice rules require it, VAT is computed on the net sum per rate, not per line and summed; the two can differ by a cent or more.
- An emptied `MNumberField` gives `null`, not `0`; treat `null` as "not typed" in the totals (`?? 0`) and as an error in validation (source: pkg:src/components/MNumberField.vue:127-140).
- Field `name`s in an `MForm` must be unique per line (`lines.0.qty`), or the errors of one line show on another.
- The delete button needs a name that says which line it removes ("Remove line 3"); a list of identical "Remove" buttons is useless with a screen reader.
- Keep at least one line: removing the last one leaves a form with nothing to fill in, so a fresh empty line replaces it.
