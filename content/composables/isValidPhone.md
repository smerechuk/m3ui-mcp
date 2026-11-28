---
name: isValidPhone
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.4.2"
related: [parsePhone, formatPhone, phoneCountries, flagEmoji, MPhoneInput]
keywords: [validate phone, phone validation, e164, plausible number, number length, form validation, phone mask, walidacja telefonu, poprawny numer, numer telefonu, długość numeru, formularz, sprawdzenie numeru]
sources:
  - "pkg:src/composables/phoneNumber.ts"
  - "pkg:src/data/phone-countries.ts"
  - "pkg:src/components/MPhoneInput.vue"
  - "pkg:src/__tests__/MPhoneInput.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/inputs/MPhoneInput.vue"
verified: { by: "v03-domain-helpers", at: "2026-11-28", method: "test-read" }
---

## Summary

`isValidPhone(e164, prefer?)` tells whether an international number is a plausible full number for its country: its national digits must fit one of the country's masks, or, for a country without masks, be 4 to 14 digits within the 15-digit E.164 limit. It checks the shape, not whether the number exists (source: pkg:src/composables/phoneNumber.ts:3-8; pkg:src/composables/phoneNumber.ts:108-114; pkg:src/composables/phoneNumber.ts:128-132).

## Usage

- Use it on stored or submitted values (`MPhoneInput`'s `v-model`, an imported list) for a plain "complete number" check. `MPhoneInput` also reports this through `update:valid`; use the function when no field is involved (source: pkg:src/__tests__/MPhoneInput.test.ts:38-44).
- The input must be international (`+` or `00`): a national number returns `false` because it cannot be parsed (source: pkg:src/composables/phoneNumber.ts:58-59; pkg:src/composables/phoneNumber.ts:131).
- Pass `prefer` for calling codes shared by several countries (`+1`), since each country has its own masks (source: pkg:src/composables/phoneNumber.ts:56-65).
- Not libphonenumber: it does not know area codes, number ranges, mobile versus landline or whether a number is in service (source: pkg:src/composables/phoneNumber.ts:3-8).

## Returns

`boolean`: `true` when `parsePhone` finds a country and the national digits are valid for it. With masks the length must equal a mask's size and start with the mask's literal leading digits (Argentine mobiles start with 9) (source: pkg:src/composables/phoneNumber.ts:70-73; pkg:src/composables/phoneNumber.ts:109-114).

## Lifecycle and SSR

Pure and synchronous; usable on the server to re-check a submitted number. Not auto-imported in Nuxt: import it from `@m3ui-vue/m3ui-vue` (source: pkg:src/index.ts:200; nuxt:dist/module.mjs:60-64).

## Behavior

- Tests: `+541123456789` is valid, `+54112345678` (one digit short) is not, `+4930123456` is valid (Germany has no masks: 4 to 14 digits) (source: pkg:src/__tests__/MPhoneInput.test.ts:28-32).
- Empty national digits are invalid (source: pkg:src/composables/phoneNumber.ts:111).
- Italy, the Vatican and San Marino keep their leading 0 in the national digits, so the mask-free length rule counts it (source: pkg:src/composables/phoneNumber.ts:42-50).
- `MPhoneInput` shows "Incomplete phone number" after blur for a number that fails this rule, unless `validate` is turned off (source: pkg:src/__tests__/MPhoneInput.test.ts:69-74; pkg:src/components/MPhoneInput.vue:101).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { isValidPhone } from '@m3ui-vue/m3ui-vue'

const full = isValidPhone('+48123456789')   // true: nine digits, Poland's mask
const short = isValidPhone('+4812345678')   // false: eight digits
</script>

<template>
  <p>{{ full }} {{ short }}</p>
</template>
```

### Typical: a field with the library's input and a save guard

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { MButton, MPhoneInput, isValidPhone } from '@m3ui-vue/m3ui-vue'

const phone = ref<string | null>(null)
const country = ref('PL')
const canSave = computed(() => !!phone.value && isValidPhone(phone.value, country.value))
</script>

<template>
  <MPhoneInput v-model="phone" v-model:country="country" label="Telefon kontaktowy" :preferred="['PL']" />
  <MButton :disabled="!canSave">Zapisz</MButton>
</template>
```

### Advanced: checking a whole import before saving

```ts
import { isValidPhone, parsePhone } from '@m3ui-vue/m3ui-vue'

export interface Row { name: string; phone: string }

/** Rows whose phone is not a plausible international number, with the country the parser guessed. */
export function badPhones(rows: Row[], prefer?: string) {
  return rows
    .filter((r) => !isValidPhone(r.phone, prefer))
    .map((r) => ({ ...r, guessedCountry: parsePhone(r.phone, prefer)?.country.iso2 ?? null }))
}
```

### Scenario: practical usage

Use it to guard a company contact number in settings before saving it. Customer phone numbers are not read from Base (project rule on personal data).

## Pitfalls

- `true` is "right length for the country", not "reachable": a mobile and a landline of the same length both pass, and a made-up `+48111111111` passes too (inferred from source: pkg:src/composables/phoneNumber.ts:108-114).
- Countries with masks reject any other length; countries without masks accept 4 to 14 national digits (within 15 digits in total), so validation is looser there (source: pkg:src/composables/phoneNumber.ts:112-113).
- Without `prefer`, every `+1` number is parsed as a US number and judged by the US mask (source: pkg:src/composables/phoneNumber.ts:64; pkg:src/data/phone-countries.ts:11-12).
- National numbers and numbers with a different international prefix (`011`) return `false` (source: pkg:src/composables/phoneNumber.ts:58-59).
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:60-64).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MPhoneInput.vue (the component the helper belongs to). Exported since 1.4.2 (source: lib@9a05736:CHANGELOG.md:67).
