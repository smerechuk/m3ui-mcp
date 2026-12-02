---
name: detectCardBrand
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.4.0"
related: [luhnCheck, formatCardNumber, isValidCardNumber, isValidExpiry, MCreditCardInput, MTextField]
keywords: [credit card, card brand, card network, visa, mastercard, amex, bin, card type, cvc length, card prefix, karta płatnicza, rodzaj karty, sieć kartowa, numer karty, długość cvc, prefiks karty, wykrywanie karty]
sources:
  - "pkg:src/composables/cardBrand.ts"
  - "pkg:src/components/MCreditCardInput.vue"
  - "pkg:src/__tests__/MCreditCardInput.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/components/inputs/MCreditCardInput.vue"
verified: { by: "v03-domain-helpers", at: "2026-11-28", method: "test-read" }
---

## Summary

`detectCardBrand(number)` returns the card network of a full or partial card number from its leading digits, together with that network's valid lengths, digit grouping, security-code length and whether it uses the Luhn checksum. It is the lookup behind `MCreditCardInput` and the other card helpers (source: pkg:src/composables/cardBrand.ts:45-53; pkg:src/components/MCreditCardInput.vue:78-85).

## Usage

- Call it on whatever the user has typed so far: spaces, dashes and any non-digits are stripped first, so `'4242 4242'` and `'4242-4242'` give the same answer (source: pkg:src/composables/cardBrand.ts:46-47; pkg:src/__tests__/MCreditCardInput.test.ts:9-18).
- Use it to show a network logo or name, to limit the input length (`Math.max(...info.lengths)`), to choose the CVC length and to know whether Luhn applies. `MCreditCardInput` does all of this itself; use the function when you build a different field (source: pkg:src/components/MCreditCardInput.vue:140-143).
- It identifies a **format**, not a real card: a recognised prefix says nothing about whether the number exists. Validation is `isValidCardNumber`.
- Not an M3 feature; the library's own helper (source: pkg:src/composables/cardBrand.ts:1).

## Returns

`CardBrandInfo`: `brand` (`CardBrand`), `name` (display name), `lengths` (valid digit counts), `gaps` (digit positions after which a space is shown), `cvcLength`, `luhn` (source: pkg:src/composables/cardBrand.ts:15-27).

`CardBrand` is one of `visa`, `mastercard`, `amex`, `discover`, `diners`, `jcb`, `unionpay`, `maestro`, `naranja`, `cabal`, `unknown` (source: pkg:src/composables/cardBrand.ts:2-13).

| Brand | Prefix (leading digits) | Lengths | Gaps | CVC | Luhn |
|---|---|---|---|---|---|
| naranja | 589562 | 16 | 4 8 12 | 3 | no |
| cabal | 60420x-60439x, 604400, 589657 | 16 | 4 8 12 | 3 | yes |
| visa | 4 | 13, 16 | 4 8 12 | 3 | yes |
| mastercard | 51-55, 2221-2720 | 16 | 4 8 12 | 3 | yes |
| amex | 34, 37 | 15 | 4 10 | 4 | yes |
| diners | 36, 38, 300-305 | 14, 16, 19 | 4 10 | 3 | yes |
| jcb | 3528-3589 | 16-19 | 4 8 12 | 3 | yes |
| discover | 6011, 65, 644-649 | 16, 19 | 4 8 12 | 3 | yes |
| unionpay | 62 | 16-19 | 4 8 12 | 3 | no |
| maestro | 5018, 5020, 5038, 5893, 6304, 6759, 6761-6763 | 12-19 | 4 8 12 | 3 | yes |
| unknown | anything else, or no digits | 12-16 | 4 8 12 | 3 | yes |

(source: pkg:src/composables/cardBrand.ts:29-43). Regular expressions are simplified in the table; the code is the reference.

## Lifecycle and SSR

Pure, synchronous and side-effect free; safe on the server and in the browser. No Nuxt auto-import: import it from `@m3ui-vue/m3ui-vue` (source: pkg:src/index.ts:200; nuxt:dist/module.mjs:65-69).

## Behavior

- The patterns are tried in the listed order and the first match wins; the local networks (Naranja, Cabal) come first because their ranges sit inside broader ones (source: pkg:src/composables/cardBrand.ts:30-41).
- No digits, or a prefix no pattern matches, returns the `unknown` info (empty `name`), which still has usable lengths and gaps (source: pkg:src/composables/cardBrand.ts:43-50).
- The result for a short prefix can change as digits are added (`'4'` is Visa, `'3'` is unknown, `'37'` is Amex); expect the brand to settle after the first digits (inferred from source: pkg:src/composables/cardBrand.ts:49-50).
- The returned object has no `pattern` field (source: pkg:src/composables/cardBrand.ts:51-52).
- Tests pin the main cases: `4242` Visa, `5555 5555` and `2223` Mastercard, `3782` Amex, `6011` Discover, `3530` JCB, `589562` Naranja, `9999` unknown (source: pkg:src/__tests__/MCreditCardInput.test.ts:9-18).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { detectCardBrand } from '@m3ui-vue/m3ui-vue'

const number = ref('')
const info = computed(() => detectCardBrand(number.value))
</script>

<template>
  <input v-model="number" inputmode="numeric" autocomplete="cc-number" />
  <span>{{ info.name || 'Nieznana sieć' }}</span>
</template>
```

### Typical: cap the length and the security code by network

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { MTextField, detectCardBrand, formatCardNumber } from '@m3ui-vue/m3ui-vue'

const digits = ref('')
const info = computed(() => detectCardBrand(digits.value))
const maxDigits = computed(() => Math.max(...info.value.lengths))

function onInput(value: string | number) {
  digits.value = String(value).replace(/\D/g, '').slice(0, maxDigits.value)
}
</script>

<template>
  <MTextField
    :model-value="formatCardNumber(digits)"
    label="Numer karty"
    :hint="info.name ? `Sieć: ${info.name}, kod CVC: ${info.cvcLength} cyfry` : undefined"
    @update:model-value="onInput"
  />
</template>
```

### Advanced: a brand badge with a fallback and a check of the network

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MIcon, detectCardBrand, isValidCardNumber, type CardBrand } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ number: string }>()

const ICONS: Partial<Record<CardBrand, string>> = { visa: 'credit_card', amex: 'credit_card', mastercard: 'credit_card' }
const info = computed(() => detectCardBrand(props.number))
const icon = computed(() => ICONS[info.value.brand] ?? 'credit_card_off')
const complete = computed(() => isValidCardNumber(props.number))
</script>

<template>
  <span class="inline-flex items-center gap-1 text-label-large">
    <MIcon :name="icon" />
    {{ info.name || 'Karta' }}
    <span v-if="complete" class="text-primary">poprawny numer</span>
  </span>
</template>
```

### Scenario: practical usage

When building a payment or billing screen, let a payment provider's hosted fields handle card data instead of keeping raw card numbers in app state or logs, and use `detectCardBrand` only for lightweight UI hints such as network icons or formatting (guidance, not from the library).

## Pitfalls

- A detected brand is not a validity check: `'4'` is already `visa`. Use `isValidCardNumber` for validity (source: pkg:src/composables/cardBrand.ts:86-91).
- UnionPay and Naranja skip Luhn (`luhn: false`), so a Luhn failure there is not an error; do not call `luhnCheck` yourself on `info.luhn === false` brands (source: pkg:src/composables/cardBrand.ts:31; pkg:src/composables/cardBrand.ts:39; pkg:src/composables/cardBrand.ts:90).
- The `unknown` info allows 12 to 16 digits with Luhn. An unrecognised but Luhn-correct 16-digit string (even `0000000000000000`) passes `isValidCardNumber` (source: pkg:src/composables/cardBrand.ts:43; pkg:src/composables/cardBrand.ts:86-91).
- `gaps` are digit positions, not group sizes: `[4, 10]` for Amex means a space after the 4th and the 10th digit (`3782 822463 10005`) (source: pkg:src/composables/cardBrand.ts:21; pkg:src/__tests__/MCreditCardInput.test.ts:28-31).
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:65-69).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/inputs/MCreditCardInput.vue (the component the helper belongs to). Helpers exported since 1.4.0 (source: lib@5999b7c:CHANGELOG.md:235).
