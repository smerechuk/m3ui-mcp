---
name: amortize
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.4.0"
related: [MMortgageCalculator, MTextField, MList]
keywords: [amortization, loan schedule, mortgage, payment plan, installments, interest, principal, annuity, french system, german system, loan calculator, harmonogram spłat, rata kredytu, kredyt hipoteczny, raty równe, raty malejące, oprocentowanie, kalkulator kredytu, leasing, spłata]
sources:
  - "pkg:src/composables/mortgage.ts"
  - "pkg:src/components/MMortgageCalculator.vue"
  - "pkg:src/__tests__/mortgage.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/advanced/MMortgageCalculator.vue"
verified: { by: "v03-domain-helpers", at: "2026-11-28", method: "test-read" }
---

## Summary

`amortize({ principal, rate, years, system?, periodsPerYear? })` builds the payment schedule of a loan: for each period the payment, the part that repays the principal, the interest and the balance left, plus the first and last payment and the totals. It is the maths under `MMortgageCalculator`, usable on its own (source: pkg:src/composables/mortgage.ts:1-70; pkg:src/components/MMortgageCalculator.vue:72-75).

## Usage

- Pass the amount borrowed, the **nominal yearly** rate in percent (`6.5`, not `0.065`) and the term in years. The default is monthly payments (`periodsPerYear: 12`) (source: pkg:src/composables/mortgage.ts:12-26).
- `system: 'french'` (default) gives the same payment every period (an annuity); `'german'` repays the same principal every period, so payments start higher and fall (source: pkg:src/composables/mortgage.ts:19-23).
- Use the result for a table, a chart, or a summary (`firstPayment`, `totalInterest`, `totalPaid`). For a ready-made screen use `MMortgageCalculator` (source: pkg:src/composables/mortgage.ts:28-34).
- It is a plain calculation: no fees, no variable rates, no insurance, no overpayments. `MMortgageCalculator` adds monthly `extras` on top of the loan payment outside this function (source: pkg:src/components/MMortgageCalculator.vue:43-44; pkg:src/components/MMortgageCalculator.vue:77-78).

## Returns

`Amortization`: `payments` (array of `{ n, payment, principal, interest, balance }`, `n` starting at 1), `firstPayment`, `lastPayment`, `totalInterest`, `totalPaid` (source: pkg:src/composables/mortgage.ts:1-34).

## Lifecycle and SSR

Pure and synchronous, no browser APIs, safe on the server. A 30-year monthly loan builds 360 rows (cheap), but wrap it in `computed` so it is not rebuilt on every render. Not auto-imported in Nuxt: import it from `@m3ui-vue/m3ui-vue` (source: pkg:src/__tests__/mortgage.test.ts:5-8; pkg:src/index.ts:221; nuxt:dist/module.mjs:60-64).

## Behavior

- The number of payments is `round(years * periodsPerYear)`, the periodic rate `rate / 100 / periodsPerYear` (source: pkg:src/composables/mortgage.ts:43-44).
- Empty loan: a `principal` of 0 or less, or zero payments, returns no payments and all totals 0 (source: pkg:src/composables/mortgage.ts:46; pkg:src/__tests__/mortgage.test.ts:21-24).
- Zero rate: the payment is `principal / count` (source: pkg:src/composables/mortgage.ts:48; pkg:src/__tests__/mortgage.test.ts:22).
- Each amount is rounded to cents, the last payment takes what is left so the balance ends at exactly 0, and a part never exceeds the balance (source: pkg:src/composables/mortgage.ts:36-41; pkg:src/composables/mortgage.ts:53-57; pkg:src/__tests__/mortgage.test.ts:9).
- Because of rounding the last french payment differs slightly from the others (`1032.80` first, `1032.78` last for 12 000 at 6 % over one year) (inferred from source: pkg:src/composables/mortgage.ts:56-58).
- Reference results: 200 000 at 6 % over 30 years, french, gives 360 payments of about 1199.10; 120 000 at 12 % over 10 years, german, has a first payment of 2200 (principal 1000 plus interest 1200) (source: pkg:src/__tests__/mortgage.test.ts:5-19).
- `totalPaid` equals `totalInterest` plus the principal, within rounding (source: pkg:src/__tests__/mortgage.test.ts:10).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { amortize } from '@m3ui-vue/m3ui-vue'

const loan = amortize({ principal: 12000, rate: 6, years: 1 })
// loan.payments.length === 12, loan.firstPayment === 1032.8
</script>

<template>
  <p>Rata: {{ loan.firstPayment.toFixed(2) }}, odsetki razem: {{ loan.totalInterest.toFixed(2) }}</p>
</template>
```

### Typical: a table with a switch between systems

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { amortize } from '@m3ui-vue/m3ui-vue'

const system = ref<'french' | 'german'>('french')
const schedule = computed(() => amortize({ principal: 200_000, rate: 6.5, years: 20, system: system.value }))
const money = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' })
const firstYear = computed(() => schedule.value.payments.slice(0, 12))
</script>

<template>
  <label><input v-model="system" type="radio" value="french" /> Raty równe</label>
  <label><input v-model="system" type="radio" value="german" /> Raty malejące</label>
  <table>
    <thead><tr><th>Nr</th><th>Rata</th><th>Kapitał</th><th>Odsetki</th><th>Saldo</th></tr></thead>
    <tbody>
      <tr v-for="p in firstYear" :key="p.n">
        <td>{{ p.n }}</td>
        <td>{{ money.format(p.payment) }}</td>
        <td>{{ money.format(p.principal) }}</td>
        <td>{{ money.format(p.interest) }}</td>
        <td>{{ money.format(p.balance) }}</td>
      </tr>
    </tbody>
  </table>
  <p>Odsetki razem: {{ money.format(schedule.totalInterest) }}</p>
</template>
```

### Advanced: quarterly payments and a yearly roll-up

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { amortize } from '@m3ui-vue/m3ui-vue'

// 4 payments a year: `n` counts quarters, so the year of a payment is ceil(n / 4)
const PER_YEAR = 4
const schedule = computed(() => amortize({ principal: 80_000, rate: 8, years: 5, periodsPerYear: PER_YEAR }))

const byYear = computed(() => {
  const rows: { year: number; principal: number; interest: number; balance: number }[] = []
  for (const p of schedule.value.payments) {
    const year = Math.ceil(p.n / PER_YEAR)
    const row = (rows[year - 1] ??= { year, principal: 0, interest: 0, balance: 0 })
    row.principal += p.principal
    row.interest += p.interest
    row.balance = p.balance
  }
  return rows
})
</script>

<template>
  <ul>
    <li v-for="r in byYear" :key="r.year">Rok {{ r.year }}: kapitał {{ r.principal.toFixed(2) }}, odsetki {{ r.interest.toFixed(2) }}, saldo {{ r.balance.toFixed(2) }}</li>
  </ul>
</template>
```

### Scenario: practical usage

Packio has no loan screens. If the manager panel ever needs an instalment plan (for example a hardware lease), the function covers the maths; show the amounts with `Intl.NumberFormat` in the company currency.

## Pitfalls

- Rate is in **percent** per year (6.5 means 6.5 %); a fraction like `0.065` gives almost no interest (source: pkg:src/composables/mortgage.ts:14-15; pkg:src/composables/mortgage.ts:44).
- The nominal rate is divided by the number of periods; it is not an effective annual rate (APR/RRSO): a real offer's RRSO will differ (source: pkg:src/composables/mortgage.ts:44).
- Floating terms: `years: 1.5` with `periodsPerYear: 12` gives 18 payments, but `years: 0.04` rounds to 0 payments and returns an empty schedule (source: pkg:src/composables/mortgage.ts:43; pkg:src/composables/mortgage.ts:46).
- No input checks: a negative rate or `NaN` produces odd results rather than an error (inferred from source: pkg:src/composables/mortgage.ts:42-62).
- The result's `payments` is an array of 360 objects for a 30-year loan; slice or fold it before rendering if the table must stay short (source: pkg:src/__tests__/mortgage.test.ts:5-8).
- `MMortgageCalculator` folds payments by year assuming 12 per year; if you pass `periodsPerYear` other than 12 to `amortize`, fold by `periodsPerYear` yourself (source: pkg:src/components/MMortgageCalculator.vue:80-90).
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:60-64).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/advanced/MMortgageCalculator.vue (the component the function belongs to). Added in 1.4.0 (source: lib@9a05736:CHANGELOG.md:102).
