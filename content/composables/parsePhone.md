---
name: parsePhone
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.4.2"
related: [formatPhone, isValidPhone, phoneCountries, flagEmoji, MPhoneInput]
keywords: [parse phone, international number, e164, country code, calling code, dial code, split number, national number, 00 prefix, parsowanie telefonu, numer międzynarodowy, kierunkowy, kod kraju, numer krajowy, rozbij numer, prefiks 00]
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

`parsePhone(value, prefer?)` splits an international phone number into its country (`PhoneCountry`) and the national digits, or returns `null` when the string is not international. It understands a leading `+` or `00` and ignores spaces and punctuation, so it reads stored E.164 numbers and pasted ones alike (source: pkg:src/composables/phoneNumber.ts:52-68).

## Usage

- Use it to find out which country a stored number belongs to, to turn a pasted number into a country selection, or as the first step of your own formatting or validation. `formatPhone` and `isValidPhone` are built on it (source: pkg:src/composables/phoneNumber.ts:122-132).
- Give it an **international** number: it must start with `+` or `00`. A national number like `'123 456 789'` returns `null` (source: pkg:src/composables/phoneNumber.ts:58-59).
- For a calling code shared by several countries (`+1`: US, Canada, many Caribbean states) pass `prefer` (an ISO 3166-1 alpha-2 code, any case) to choose among them; without it the first listed wins (US for `+1`, RU for `+7`, GB for `+44`) (source: pkg:src/composables/phoneNumber.ts:52-55; pkg:src/composables/phoneNumber.ts:64; pkg:src/data/phone-countries.ts:1-6).
- This is not libphonenumber: it matches calling codes and applies simple masks, it does not know number ranges or carriers (source: pkg:src/composables/phoneNumber.ts:3-8).

## Returns

`ParsedPhone | null`: `{ country: PhoneCountry, national: string }` where `country` is `{ iso2, dial, masks }` (dial without `+`) and `national` holds digits only, with no trunk `0` (source: pkg:src/composables/phoneNumber.ts:10-23).

## Lifecycle and SSR

Pure and synchronous; the country table is built once when the module loads. Safe on the server and in the browser. Not auto-imported in Nuxt: import it from `@m3ui-vue/m3ui-vue` (source: pkg:src/composables/phoneNumber.ts:25-31; pkg:src/index.ts:200; nuxt:dist/module.mjs:60-64).

## Behavior

- A leading `00` is read as `+`; other prefixes (`011`) are not understood (source: pkg:src/composables/phoneNumber.ts:58).
- The calling code is looked up from 4 digits down to 1, so the longest match wins (`+380` Ukraine, not `+3`) (source: pkg:src/composables/phoneNumber.ts:61-66).
- The trunk `0` is dropped from the national part (`+44 07911 123456` gives `7911123456`) except for Italy, the Vatican and San Marino, where a leading 0 of landlines stays (`+39 06 1234 5678` gives `0612345678`) (source: pkg:src/composables/phoneNumber.ts:42-50; pkg:src/__tests__/MPhoneInput.test.ts:23-25).
- The national part is cut to what fits in 15 digits in total with the calling code, per the E.164 limit (source: pkg:src/composables/phoneNumber.ts:49).
- Tests: `'0034 612 34 56 78'` is Spain; `'+14165551234'` is `US` and `'CA'` with `prefer: 'CA'` (source: pkg:src/__tests__/MPhoneInput.test.ts:19-22).
- `MPhoneInput` uses it for a number pasted in the field (the country switches) and for its initial `v-model` (source: pkg:src/components/MPhoneInput.vue:96; pkg:src/components/MPhoneInput.vue:149; pkg:src/__tests__/MPhoneInput.test.ts:52-57).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { parsePhone } from '@m3ui-vue/m3ui-vue'

const p = parsePhone('+48 123 456 789')
// p?.country.iso2 === 'PL', p?.national === '123456789'
</script>

<template>
  <p v-if="p">{{ p.country.iso2 }}: {{ p.national }}</p>
  <p v-else>Nie jest numerem międzynarodowym</p>
</template>
```

### Typical: country of a stored number, with a hint for shared codes

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { parsePhone, flagEmoji } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ phone: string; homeCountry?: string }>()

const parsed = computed(() => parsePhone(props.phone, props.homeCountry))
</script>

<template>
  <span v-if="parsed">
    <span aria-hidden="true">{{ flagEmoji(parsed.country.iso2) }}</span>
    +{{ parsed.country.dial }} {{ parsed.national }}
  </span>
  <span v-else>{{ phone }}</span>
</template>
```

### Advanced: normalising input from a spreadsheet to E.164

```ts
import { parsePhone, isValidPhone } from '@m3ui-vue/m3ui-vue'

/** '0048 123-456-789' or '+48 (123) 456 789' becomes '+48123456789'; anything else is null. */
export function toE164(raw: string, prefer?: string): string | null {
  const p = parsePhone(raw, prefer)
  if (!p) return null
  const e164 = `+${p.country.dial}${p.national}`
  return isValidPhone(e164, prefer) ? e164 : null
}
```

### Scenario: practical usage

For a company contact number kept in settings, store E.164 (what `MPhoneInput` binds) and only format it for display. Do not pull customers' phone numbers out of Base into the app without a request (project rule: no personal data from Base).

## Pitfalls

- `null` for numbers without `+` or `00`; add the country yourself (`+${dial}${digits}`) or use `MPhoneInput`, which knows the selected country (source: pkg:src/composables/phoneNumber.ts:58-59).
- The result's `national` loses a leading zero for all countries except IT, VA and SM; do not rebuild a domestic number from it blindly (source: pkg:src/composables/phoneNumber.ts:42-50).
- Shared calling codes pick the first listed country unless you pass `prefer`; the returned country may not be the real one (source: pkg:src/composables/phoneNumber.ts:64).
- It returns a match for any known calling code, including numbers that are far too short; check with `isValidPhone` (source: pkg:src/composables/phoneNumber.ts:61-66; pkg:src/composables/phoneNumber.ts:129-132).
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:60-64).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MPhoneInput.vue (the component the helper belongs to). Exported since 1.4.2 (source: lib@9a05736:CHANGELOG.md:67).
