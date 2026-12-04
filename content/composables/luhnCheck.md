---
name: luhnCheck
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.4.0"
related: [detectCardBrand, isValidCardNumber, formatCardNumber, isValidExpiry, MCreditCardInput]
keywords: [luhn, mod 10, checksum, check digit, card number, credit card validation, typo detection, suma kontrolna, cyfra kontrolna, walidacja karty, algorytm luhna, numer karty, literówka]
sources:
  - "pkg:src/composables/cardBrand.ts"
  - "pkg:src/components/MCreditCardInput.vue"
  - "pkg:src/__tests__/MCreditCardInput.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/inputs/MCreditCardInput.vue"
verified: { by: "v03-domain-helpers", at: "2026-11-28", method: "test-read" }
---

## Summary

`luhnCheck(number)` runs the Luhn (mod 10) checksum over the digits of a string and returns `true` when it passes. It catches mistyped digits in card numbers; it says nothing about the network, the length or whether the card exists (source: pkg:src/composables/cardBrand.ts:55-71).

## Usage

- Use it for a quick "did the user mistype a digit" check on any Luhn-protected number. For card numbers prefer `isValidCardNumber`, which also checks the length for the detected network and skips Luhn for networks that do not use it (source: pkg:src/composables/cardBrand.ts:86-91).
- Spaces, dashes and other non-digits are ignored (source: pkg:src/composables/cardBrand.ts:56-57).
- It is a general mod-10 check: other Luhn-protected numbers can use it too, but the library only documents it for cards (inferred from source: pkg:src/composables/cardBrand.ts:56-71).

## Returns

`boolean`: `true` when the weighted digit sum is divisible by 10. An input with no digits returns `false` (source: pkg:src/composables/cardBrand.ts:57-58; pkg:src/composables/cardBrand.ts:70).

## Lifecycle and SSR

Pure and synchronous; safe on the server and in the browser. Not auto-imported in Nuxt: import it from `@m3ui-vue/m3ui-vue` (source: pkg:src/index.ts:200; nuxt:dist/module.mjs:65-69).

## Behavior

- Digits are read from the right; every second one is doubled and, if that gives more than 9, reduced by 9 (source: pkg:src/composables/cardBrand.ts:59-69).
- Tests: `4242424242424242` passes and `4242424242424241` fails (source: pkg:src/__tests__/MCreditCardInput.test.ts:21-22).
- The length is not checked: `'0'` passes, a 40-digit string that sums to a multiple of 10 passes (inferred from source: pkg:src/composables/cardBrand.ts:56-71).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { luhnCheck } from '@m3ui-vue/m3ui-vue'

const ok = luhnCheck('4242 4242 4242 4242')   // true
const typo = luhnCheck('4242 4242 4242 4241') // false
</script>

<template>
  <p>{{ ok }} / {{ typo }}</p>
</template>
```

### Typical: a field that warns after the number is complete

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { MTextField, detectCardBrand, luhnCheck } from '@m3ui-vue/m3ui-vue'

const value = ref('')
const digits = computed(() => value.value.replace(/\D/g, ''))
const complete = computed(() => digits.value.length >= Math.max(...detectCardBrand(digits.value).lengths))
const typo = computed(() => complete.value && detectCardBrand(digits.value).luhn && !luhnCheck(digits.value))
</script>

<template>
  <MTextField v-model="value" label="Numer karty" :error="typo" error-label="Sprawdź numer: wygląda na literówkę" />
</template>
```

### Advanced: any identifier protected by Luhn (as a plain checksum)

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { luhnCheck } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ code: string }>()

// The function is a generic mod-10 check; the length rule is yours
const valid = computed(() => /^\d{15}$/.test(props.code) && luhnCheck(props.code))
</script>

<template>
  <span :class="valid ? 'text-primary' : 'text-error'">{{ valid ? 'OK' : 'Błędny numer' }}</span>
</template>
```

## Pitfalls

- `true` does not mean a real card or the right length: `luhnCheck('0')` is `true`. Combine it with the network's lengths (`isValidCardNumber`) (inferred from source: pkg:src/composables/cardBrand.ts:56-71).
- UnionPay and Naranja numbers do not follow Luhn in the library's table (`luhn: false`): a failed `luhnCheck` is not an error for them (source: pkg:src/composables/cardBrand.ts:31; pkg:src/composables/cardBrand.ts:39).
- Passing a number with letters silently drops them (`'4242a4242'` is treated as `42424242`) (source: pkg:src/composables/cardBrand.ts:56-57).
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:65-69).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MCreditCardInput.vue (the component the helper belongs to). Exported since 1.4.0 (source: lib@63e26b0:CHANGELOG.md:240).
