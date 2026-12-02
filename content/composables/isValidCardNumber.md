---
name: isValidCardNumber
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.4.0"
related: [detectCardBrand, luhnCheck, formatCardNumber, isValidExpiry, MCreditCardInput, MTextField]
keywords: [validate card number, card validation, credit card, luhn, card length, form validation, payment form, poprawny numer karty, walidacja karty, walidacja numeru, formularz płatności, długość numeru, sprawdzenie karty]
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

`isValidCardNumber(number)` is `true` when a card number is complete for its detected network (one of that network's valid lengths) and, for networks that use it, passes the Luhn checksum. It is what `MCreditCardInput` uses to flag the number field (source: pkg:src/composables/cardBrand.ts:85-91; pkg:src/components/MCreditCardInput.vue:83-86).

## Usage

- Use it in a submit handler or `blur` check of your own card field. Show the error only after the user leaves the field; `MCreditCardInput` waits for `focusout` and so should you (source: pkg:src/__tests__/MCreditCardInput.test.ts:87-92).
- Formatting characters are fine: `'4242 4242 4242 4242'` is valid (source: pkg:src/composables/cardBrand.ts:87; pkg:src/__tests__/MCreditCardInput.test.ts:23).
- It is a format check, never proof that a card exists or can pay; the payment provider decides that.
- Pair it with `isValidExpiry` and the security-code length from `detectCardBrand(number).cvcLength` for a whole card (source: pkg:src/composables/cardBrand.ts:15-27).

## Returns

`boolean`. Steps: strip non-digits; detect the network; the digit count must be in `lengths`; if the network has `luhn: true`, `luhnCheck` must pass (source: pkg:src/composables/cardBrand.ts:86-91).

## Lifecycle and SSR

Pure and synchronous; usable on the server as a second line of defence for a payload. Not auto-imported in Nuxt: import it from `@m3ui-vue/m3ui-vue` (source: pkg:src/index.ts:200; nuxt:dist/module.mjs:65-69).

## Behavior

- Tests: `'4242 4242 4242 4242'` and the Amex `'378282246310005'` are valid; `'424242424242'` (12 digits, Visa wants 13 or 16) is not (source: pkg:src/__tests__/MCreditCardInput.test.ts:20-26).
- A partial number is `false` until it reaches a valid length. Visa has two valid lengths (13, 16), so a 13-digit Luhn-correct Visa number is valid even while the user may still be typing a 16-digit one (source: pkg:src/composables/cardBrand.ts:33; pkg:src/composables/cardBrand.ts:89).
- Unrecognised prefixes are checked as 12-16 digits with Luhn (`unknown`) (source: pkg:src/composables/cardBrand.ts:43).
- UnionPay and Naranja are valid by length alone (no Luhn) (source: pkg:src/composables/cardBrand.ts:31; pkg:src/composables/cardBrand.ts:39; pkg:src/composables/cardBrand.ts:90).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { isValidCardNumber } from '@m3ui-vue/m3ui-vue'

const a = isValidCardNumber('4242 4242 4242 4242')   // true
const b = isValidCardNumber('4242 4242 4242 4241')   // false (checksum)
const c = isValidCardNumber('4242')                   // false (too short)
</script>

<template>
  <p>{{ a }} {{ b }} {{ c }}</p>
</template>
```

### Typical: error shown after leaving the field

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { MTextField, isValidCardNumber } from '@m3ui-vue/m3ui-vue'

const number = ref('')
const touched = ref(false)
const invalid = computed(() => touched.value && !isValidCardNumber(number.value))
</script>

<template>
  <MTextField
    v-model="number"
    label="Numer karty"
    autocomplete="cc-number"
    :error="invalid"
    error-label="Nieprawidłowy numer karty"
    @focusout="touched = true"
  />
</template>
```

### Advanced: a whole card check on the server

```ts
import { detectCardBrand, isValidCardNumber, isValidExpiry } from '@m3ui-vue/m3ui-vue'

export interface CardInput { number: string; expiry: string; cvc: string }

/** Returns the names of invalid fields (a format check, not an authorization). */
export function invalidCardFields({ number, expiry, cvc }: CardInput): Array<keyof CardInput> {
  const bad: Array<keyof CardInput> = []
  if (!isValidCardNumber(number)) bad.push('number')
  if (!isValidExpiry(expiry)) bad.push('expiry')
  if (!/^\d+$/.test(cvc) || cvc.length !== detectCardBrand(number).cvcLength) bad.push('cvc')
  return bad
}
```

### Scenario: practical usage

For standard billing forms, prefer `MCreditCardInput`, which already runs these checks, and use `isValidCardNumber` directly when validating custom or imported card fields (source: pkg:src/components/MCreditCardInput.vue:78-90).

## Pitfalls

- `true` is not "the card is good": no issuer lookup, no balance, no fraud check.
- An unrecognised network with a Luhn-correct 12-16 digit string passes; `'0000000000000000'` is valid by this function (source: pkg:src/composables/cardBrand.ts:43; pkg:src/composables/cardBrand.ts:86-91).
- Digits only count: letters in the string are dropped before checking, so `'4242 4242 4242 4242 abc'` is valid (source: pkg:src/composables/cardBrand.ts:87).
- Do not log or store card numbers because a validation failed; send them only to the payment provider.
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:65-69).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/inputs/MCreditCardInput.vue (the component the helper belongs to). Exported since 1.4.0 (source: lib@5999b7c:CHANGELOG.md:235).
