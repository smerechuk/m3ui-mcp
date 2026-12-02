---
name: MMortgageCalculator
category: advanced
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MMortgageCalculator }
related: [amortize, MNumberField, MSlider, MButton, MChart]
keywords: [mortgage calculator, loan calculator, amortization, french system, german system, monthly payment, kalkulator kredytu, kredyt hipoteczny, rata, harmonogram spłat]
sources:
  - "pkg:src/components/MMortgageCalculator.vue:1-258"
  - "pkg:src/composables/mortgage.ts:1-70"
  - "pkg:src/__tests__/MMortgageCalculator.test.ts:15-49"
  - "pkg:src/composables/useLocale.ts:562-576"
  - "pkg:src/composables/useLocale.ts:1140-1154"
  - "pkg:src/__tests__/ssr.test.ts:37"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:56-60"
  - "lib@5999b7c:CHANGELOG.md:240"
  - "docs@b784151:src/pages/components/advanced/MMortgageCalculator.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MMortgageCalculator` computes and displays a mortgage or installment loan breakdown (`v-model` over `MortgageInput`: `{ price, down, rate, years }`): monthly payment (including optional `extras`), principal vs. interest donut summary, and a collapsible yearly amortization schedule, supporting both `french` (fixed payment) and `german` (fixed principal) repayment systems via `amortize()` (source: pkg:src/components/MMortgageCalculator.vue:1-24; pkg:src/components/MMortgageCalculator.vue:70-109; pkg:src/composables/mortgage.ts:38-70). Not an M3 spec component.

## Usage

### When to use

- Interactive property-listing or financing calculators where users adjust property price, down payment (field + percentage slider), yearly interest rate, and term chips (source: pkg:src/components/MMortgageCalculator.vue:115-180).
- Read-only loan quote summaries using `readonly` (`scheduleOpen` optional) or custom `#summary` panels backed by the exposed `loan`, `monthly`, and `schedule` values (source: pkg:src/components/MMortgageCalculator.vue:49-52; pkg:src/components/MMortgageCalculator.vue:109; pkg:src/components/MMortgageCalculator.vue:184).

### When not to use

- Pure backend/headless amortization math without UI: call the exported `amortize()` function directly (source: pkg:src/composables/mortgage.ts:42-70; lib@5999b7c:CHANGELOG.md:240).
- Arbitrary multi-series financial charts: use `MChart`.

## Anatomy and variants

- Root `<div class="m3-mortgage @container text-on-surface">` with a responsive two-column container-query grid (`@2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]`) (source: pkg:src/components/MMortgageCalculator.vue:113-114).
- Left input column (hidden when `readonly` is true):
  - `MNumberField` for property `price` (step 1000, `home` icon), `down` payment (step 1000, `savings` icon, hint showing down payment percentage) paired with a 0–100% `MSlider` (`MSlider.size="xs"`), and `rate` (step 0.05, `percent` icon) (source: pkg:src/components/MMortgageCalculator.vue:115-159).
  - Term selector (`role="radiogroup"`) of buttons from `terms` (default `[10, 15, 20, 25, 30]`) with `v-ripple` (source: pkg:src/components/MMortgageCalculator.vue:56; pkg:src/components/MMortgageCalculator.vue:160-180).
  - `variant` (`'outlined'` default, or `'filled'`) is forwarded to all three `MNumberField` controls (source: pkg:src/components/MMortgageCalculator.vue:48; pkg:src/components/MMortgageCalculator.vue:58; pkg:src/components/MMortgageCalculator.vue:119-152).
- Right summary card (`bg-surface-container rounded-lg p-5`): payment headline (`data-monthly`), optional `extras` breakdown line (`data-extras`), optional `german` last-payment line, SVG donut ring (`primary` loan vs. `tertiary` total interest), and `<dl>` totals; replaced by the `#summary` slot (`{ loan, monthly, schedule }`) (source: pkg:src/components/MMortgageCalculator.vue:183-222).
- Bottom collapsible yearly schedule (`data-schedule`): toggled by an `MButton` (`MButton.variant="text"`, initialized from `scheduleOpen`), folding monthly `amortize()` payments into yearly principal, interest, and remaining-balance progress bars (source: pkg:src/components/MMortgageCalculator.vue:79-90; pkg:src/components/MMortgageCalculator.vue:107; pkg:src/components/MMortgageCalculator.vue:225-256).
- Exposes `loan`, `monthly`, and `schedule` on the component instance (source: pkg:src/components/MMortgageCalculator.vue:109; pkg:dist/api.json).

## Behavior

- **Clamping & emission**: changing any input emits a shallow-merged `MortgageInput` on `update:modelValue`; lowering `price` clamps `down` to `Math.min(modelValue.down, price)` and raising `down` clamps to `modelValue.price` (source: pkg:src/components/MMortgageCalculator.vue:66-68; pkg:src/components/MMortgageCalculator.vue:124; pkg:src/components/MMortgageCalculator.vue:137; pkg:src/__tests__/MMortgageCalculator.test.ts:44-48).
- **French vs. German amortization**: `loan` equals `Math.max(0, price - down)` and feeds `amortize({ principal, rate, years, system })` (`periodsPerYear = 12`). `french` computes a fixed monthly payment; `german` fixes monthly principal (`principal / count`) so the first payment is highest and the last payment drops (`lastPayment` is displayed when `system="german"`) (source: pkg:src/components/MMortgageCalculator.vue:70-75; pkg:src/components/MMortgageCalculator.vue:187-195; pkg:src/composables/mortgage.ts:42-69; pkg:src/__tests__/MMortgageCalculator.test.ts:29-34).
- **Monthly extras & currency**: `monthly` equals `schedule.firstPayment + sum(extras)`. Amounts format with `Intl.NumberFormat(locale.lang, ...)` using `currency` (ISO 4217) when provided, or plain decimal numbers otherwise (`0` fraction digits in totals/table, `2` in headline payments) (source: pkg:src/components/MMortgageCalculator.vue:76-77; pkg:src/components/MMortgageCalculator.vue:92-97).
- **Schedule initial state**: `scheduleOpen` only initializes internal toggle state at setup (`ref(props.scheduleOpen)`) and is not a `v-model` prop (source: pkg:src/components/MMortgageCalculator.vue:107).

## Styling

- Uses Tailwind container queries (two-column `2xl` container grid on `.m3-mortgage`) so layout responds to parent container width rather than only viewport breakpoints (source: pkg:src/components/MMortgageCalculator.vue:113-114).
- Uses M3 tokens `--color-primary`, `--color-tertiary` in the SVG donut, `bg-surface-container`, `bg-surface-container-high`, `bg-secondary-container text-on-secondary-container`, and `border-outline-variant` (source: pkg:src/components/MMortgageCalculator.vue:183-255).

## Accessibility

- Term chips use `role="radiogroup"` with an aria-label from `mortgageTerm` and `role="radio"` with aria-checked; the down-payment `MSlider` sets an aria-label from `mortgageDown` (source: pkg:src/components/MMortgageCalculator.vue:145; pkg:src/components/MMortgageCalculator.vue:162-169).
- The decorative SVG donut has `aria-hidden="true"`, and the schedule toggle `MButton` exposes aria-expanded (source: pkg:src/components/MMortgageCalculator.vue:199; pkg:src/components/MMortgageCalculator.vue:226).
- Reads `useLocale()` keys (`mortgagePrice`, `mortgageDown`, `mortgageRate`, `mortgageTerm`, `mortgageYears`, `mortgageLoan`, `mortgageMonthly`, `mortgageFirstPayment`, `mortgageLastPayment`, `mortgagePrincipal`, `mortgageInterest`, `mortgageTotal`, plus schedule headers) (source: pkg:src/composables/useLocale.ts:562-576; pkg:src/composables/useLocale.ts:1140-1154).

## SSR / Nuxt

- Renders cleanly on SSR (`ssr.test.ts` mounts it with `{ modelValue: { price: 100, down: 10, rate: 5, years: 10 } }`) with no browser-only setup dependencies (source: pkg:src/__tests__/ssr.test.ts:37; pkg:src/__tests__/ssr.test.ts:65-77).
- Auto-imported in Nuxt as `<MMortgageCalculator>` (source: nuxt:dist/module.mjs:56-60).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMortgageCalculator } from '@m3ui-vue/m3ui-vue'

type MortgageInput = InstanceType<typeof MMortgageCalculator>['$props']['modelValue']

const loanInput = ref<MortgageInput>({
  price: 650_000,
  down: 130_000,
  rate: 7.2,
  years: 25,
})
</script>

<template>
  <MMortgageCalculator v-model="loanInput" currency="PLN" />
</template>
```

### Typical: German decreasing installments, monthly extras, and open schedule

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMortgageCalculator } from '@m3ui-vue/m3ui-vue'

type MortgageInput = InstanceType<typeof MMortgageCalculator>['$props']['modelValue']

const input = ref<MortgageInput>({
  price: 800_000,
  down: 200_000,
  rate: 6.5,
  years: 20,
})

const extras = [
  { label: 'Property insurance', amount: 140 },
  { label: 'Bridge fee', amount: 95 },
]
</script>

<template>
  <MMortgageCalculator
    v-model="input"
    system="german"
    variant="filled"
    currency="USD"
    :terms="[10, 15, 20, 25]"
    :extras="extras"
    schedule-open
  />
</template>
```

### Advanced: read-only quote with custom #summary slot and template ref in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const quote = ref({
  price: 500_000,
  down: 100_000,
  rate: 6.8,
  years: 15,
})

const calcRef = ref<{ loan: number; monthly: number } | null>(null)
</script>

<template>
  <div class="flex flex-col gap-3">
    <MMortgageCalculator ref="calcRef" v-model="quote" currency="PLN" readonly schedule-open>
      <template #summary="{ loan, monthly, schedule }">
        <div class="flex flex-col gap-2">
          <p class="text-label-large text-on-surface-variant">Rata miesięczna</p>
          <p class="text-display-small text-primary tabular-nums">{{ monthly.toFixed(2) }} PLN</p>
          <p class="text-body-medium text-on-surface-variant">
            Kwota kredytu: {{ loan.toLocaleString('pl-PL') }} PLN · Odsetki łącznie: {{ schedule.totalInterest.toLocaleString('pl-PL') }} PLN
          </p>
        </div>
      </template>
    </MMortgageCalculator>
  </div>
</template>
```

## Pitfalls

- **Fully controlled**: there is no internal copy of the input. Every edit only emits `update:modelValue` with `{ ...modelValue, ...patch }`, so without `v-model` the fields snap back and the result never changes. Editing `price` also clamps `down` to the new price; editing `down` is clamped to `price` (source: pkg:src/components/MMortgageCalculator.vue:64-68; pkg:src/components/MMortgageCalculator.vue:124; pkg:src/components/MMortgageCalculator.vue:137).
- **Layout reacts to the container, the schedule's bar to the viewport**: the root is a container-query host and the two columns start at the 2xl container width (42rem); inside the schedule table the balance bar uses the viewport `sm:` breakpoint (`hidden sm:block`), not the container (source: pkg:src/components/MMortgageCalculator.vue:113-114; pkg:src/components/MMortgageCalculator.vue:246).
- **Not everything is localized**: money and counts use `Intl.NumberFormat(locale.lang)`, but the down payment hint is `downPercent.toFixed(1) + '%'` with a dot decimal separator. `extras` rows are keyed by `label`, so two extras with the same label share a key (source: pkg:src/components/MMortgageCalculator.vue:134; pkg:src/components/MMortgageCalculator.vue:191).
- **`readonly` hides the inputs entirely** (the whole input column is skipped), leaving only the summary and the schedule; the donut and schedule are `aria-hidden`/plain table respectively, with no chart text alternative besides the figures beside it (source: pkg:src/components/MMortgageCalculator.vue:115; pkg:src/components/MMortgageCalculator.vue:199).
- `down` in `MortgageInput` is a currency amount, **not** a percentage—converting the slider back to money rounds to the nearest integer (`Math.round(price * pct / 100)`) (source: pkg:src/components/MMortgageCalculator.vue:5-7; pkg:src/components/MMortgageCalculator.vue:146).
- Notice the default `variant` is `'outlined'`, even though its doc comment mentions "the default filled or outlined"; pass `variant="filled"` explicitly if you want filled fields (source: pkg:src/components/MMortgageCalculator.vue:47-58).
- `scheduleOpen` is read only once to seed internal state (`ref(props.scheduleOpen)`); changing `:schedule-open` dynamically after mount has no effect (source: pkg:src/components/MMortgageCalculator.vue:107).
- `extras` are included in the headline `monthly` figure (`data-monthly`), whereas `schedule.totalPaid` and `schedule.totalInterest` inside the summary `<dl>` reflect only the loan principal and interest without `extras` (source: pkg:src/components/MMortgageCalculator.vue:76-77; pkg:src/components/MMortgageCalculator.vue:218).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/advanced/MMortgageCalculator.vue and https://m3ui.dev/components/advanced/mmortgagecalculator
- No example app in `src/examples` uses `MMortgageCalculator`.
