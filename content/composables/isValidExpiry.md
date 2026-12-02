---
name: isValidExpiry
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.4.0"
related: [isValidCardNumber, detectCardBrand, luhnCheck, formatCardNumber, MCreditCardInput]
keywords: [card expiry, expiration date, mm/yy, valid through, credit card date, expired card, payment form, data ważności, termin ważności karty, karta wygasła, miesiąc rok, walidacja daty, formularz płatności]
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

`isValidExpiry(expiry, now?)` checks that a card expiry written as `MM/YY` is well formed and not in the past. A card is valid through the end of its expiry month (source: pkg:src/composables/cardBrand.ts:93-104).

## Usage

- Pass the exact `MM/YY` string with a slash and two digits for each part; `'1/27'`, `'12/2027'` and `'1227'` are rejected, so format the field first (`MCreditCardInput` pads a single-digit month and inserts the slash) (source: pkg:src/composables/cardBrand.ts:95; pkg:src/__tests__/MCreditCardInput.test.ts:38; pkg:src/__tests__/MCreditCardInput.test.ts:70-76).
- The optional second argument is the clock: pass a fixed `Date` in tests or when you validate on behalf of another time zone (source: pkg:src/composables/cardBrand.ts:94; pkg:src/__tests__/MCreditCardInput.test.ts:33-39).
- Surrounding whitespace is trimmed (source: pkg:src/composables/cardBrand.ts:95).

## Returns

`boolean`: `true` when the string matches `MM/YY`, the month is 1-12, the year (`2000 + YY`) is not more than 20 years ahead, and the month is the current one or later (source: pkg:src/composables/cardBrand.ts:95-103).

## Lifecycle and SSR

Pure and synchronous apart from reading `new Date()` when `now` is omitted, so on the server and in the browser it uses the local time zone of where it runs; during SSR that can differ from the user's, which matters only in the first and last hours of a month (inferred from source: pkg:src/composables/cardBrand.ts:94; pkg:src/composables/cardBrand.ts:100-101). Not auto-imported in Nuxt (source: pkg:src/index.ts:200; nuxt:dist/module.mjs:65-69).

## Behavior

- With "now" 17 Nov 2026: `'11/26'` is valid (current month), `'10/26'` is not, `'13/27'` is not (month 13), `'1/27'` is not (source: pkg:src/__tests__/MCreditCardInput.test.ts:33-39).
- A year more than 20 years ahead is rejected as a typo (source: pkg:src/composables/cardBrand.ts:102).
- Years are always 2000-based; `'12/99'` is read as 2099 and rejected as too far ahead (source: pkg:src/composables/cardBrand.ts:98; pkg:src/composables/cardBrand.ts:102).
- `MCreditCardInput` also uses it to move focus to the security code once the expiry is 5 characters and valid (only while its `autoAdvance` prop is on) (source: pkg:src/components/MCreditCardInput.vue:160).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { isValidExpiry } from '@m3ui-vue/m3ui-vue'

const now = new Date(2026, 10, 17)
const thisMonth = isValidExpiry('11/26', now)   // true
const lastMonth = isValidExpiry('10/26', now)   // false
</script>

<template>
  <p>{{ thisMonth }} {{ lastMonth }}</p>
</template>
```

### Typical: format `MM/YY` as the user types, then validate

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { MTextField, isValidExpiry } from '@m3ui-vue/m3ui-vue'

const expiry = ref('')
const touched = ref(false)

function onInput(value: string | number) {
  const digits = String(value).replace(/\D/g, '').slice(0, 4)
  expiry.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}
const invalid = computed(() => touched.value && !isValidExpiry(expiry.value))
</script>

<template>
  <MTextField
    :model-value="expiry"
    label="Ważna do (MM/RR)"
    autocomplete="cc-exp"
    :error="invalid"
    error-label="Nieprawidłowa lub minięta data"
    @update:model-value="onInput"
    @focusout="touched = true"
  />
</template>
```

### Advanced: testable validation with an injected clock

```ts
import { isValidExpiry } from '@m3ui-vue/m3ui-vue'

export function expiryError(expiry: string, now: Date = new Date()): string | null {
  if (!/^\d{2}\/\d{2}$/.test(expiry.trim())) return 'Wpisz datę jako MM/RR'
  return isValidExpiry(expiry, now) ? null : 'Karta wygasła lub data jest błędna'
}

// In a unit test: expiryError('10/26', new Date(2026, 10, 17)) === 'Karta wygasła lub data jest błędna'
```

## Pitfalls

- Only the strict `MM/YY` shape passes; reformat first (source: pkg:src/composables/cardBrand.ts:95).
- `now` is compared by calendar month; the day is ignored, so on the last day of a month an expiring card is still valid, and on the first day of the next month it is not (source: pkg:src/composables/cardBrand.ts:99-103).
- Two-digit years assume the 2000s; the helper is not meant for dates after 2099 (source: pkg:src/composables/cardBrand.ts:98).
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:65-69).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/inputs/MCreditCardInput.vue (the component the helper belongs to). Exported since 1.4.0 (source: lib@5999b7c:CHANGELOG.md:235).
