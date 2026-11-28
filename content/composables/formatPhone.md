---
name: formatPhone
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.4.2"
related: [parsePhone, isValidPhone, phoneCountries, flagEmoji, MPhoneInput]
keywords: [format phone, phone display, e164, international format, phone mask, stored number, display number, formatowanie telefonu, numer telefonu, wyświetl numer, maska telefonu, zapisany numer, format międzynarodowy]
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

`formatPhone(e164, prefer?)` turns a stored international number into a readable one for display: `+541123456789` becomes `+54 11 2345-6789`. When the input is not an international number it is returned unchanged (source: pkg:src/composables/phoneNumber.ts:121-126; pkg:src/__tests__/MPhoneInput.test.ts:10-17).

## Usage

- Show stored numbers (a profile, a list, a company contact) with it so they look the same as in `MPhoneInput`. The input accepts `+` or `00` numbers with any spacing, not only strict E.164 (source: pkg:src/composables/phoneNumber.ts:56-68).
- Keep the **stored** value in E.164 and format only for display (that is what `MPhoneInput` binds) (source: pkg:src/__tests__/MPhoneInput.test.ts:38-44).
- For a country sharing its calling code (`+1`), pass `prefer` so the mask of that country is used (masks are mostly the same for NANP countries) (source: pkg:src/composables/phoneNumber.ts:56-68).

## Returns

`string`: `+<dial> <national formatted>`, or the unchanged input when `parsePhone` finds no country (source: pkg:src/composables/phoneNumber.ts:122-126).

The national part is formatted with the country's masks (for example `### ### ###` for Poland, `(###) ###-####` for the US); countries without masks get groups of three digits with the last four together, and a lone leftover digit joins the previous group (source: pkg:src/composables/phoneNumber.ts:86-107; pkg:src/data/phone-countries.ts:23).

## Lifecycle and SSR

Pure and synchronous; no browser APIs, so server and client render the same text (no hydration mismatch from this function). Not auto-imported in Nuxt: import it from `@m3ui-vue/m3ui-vue` (source: pkg:src/index.ts:200; nuxt:dist/module.mjs:60-64).

## Behavior

- Tests: `+541123456789` gives `+54 11 2345-6789`; `+5491123456789` gives `+54 9 11 2345-6789` (the Argentine mobile mask starts with 9); `+12125551234` gives `+1 (212) 555-1234`; `+5511987654321` gives `+55 (11) 98765-4321`; `+4930123456` (Germany, no mask) gives `+49 3012 3456`; `'not a number'` comes back as is (source: pkg:src/__tests__/MPhoneInput.test.ts:10-17).
- Among a country's masks, the one whose leading digits match is chosen, else the shortest that holds all the digits; digits past every mask are appended after a space (source: pkg:src/composables/phoneNumber.ts:86-101).
- A partial number is formatted as far as it goes (`+48123` gives `+48 123`) (source: pkg:src/composables/phoneNumber.ts:75-84; pkg:src/composables/phoneNumber.ts:91-100).
- It does not check validity: use `isValidPhone` (source: pkg:src/composables/phoneNumber.ts:128-132).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { formatPhone } from '@m3ui-vue/m3ui-vue'

const shown = formatPhone('+48123456789')   // '+48 123 456 789'
</script>

<template>
  <a :href="'tel:+48123456789'">{{ shown }}</a>
</template>
```

### Typical: a list that tolerates bad data

```vue
<script setup lang="ts">
import { MList, MListItem, formatPhone, isValidPhone } from '@m3ui-vue/m3ui-vue'

defineProps<{ contacts: { id: string; name: string; phone: string }[] }>()
</script>

<template>
  <MList>
    <MListItem
      v-for="c in contacts"
      :key="c.id"
      :title="c.name"
      :subtitle="isValidPhone(c.phone) ? formatPhone(c.phone) : `${c.phone} (niepełny numer)`"
      icon="call"
    />
  </MList>
</template>
```

### Advanced: a call link plus the formatted text, in the user's country

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { formatPhone, parsePhone } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ e164: string; country?: string }>()

const text = computed(() => formatPhone(props.e164, props.country))
// tel: links want digits and +, not the formatted text
const href = computed(() => {
  const p = parsePhone(props.e164, props.country)
  return p ? `tel:+${p.country.dial}${p.national}` : undefined
})
</script>

<template>
  <a v-if="href" :href="href">{{ text }}</a>
  <span v-else>{{ text }}</span>
</template>
```

### Scenario: practical usage

Show the company's contact number in the settings screen with `formatPhone` and store E.164. Customer phone numbers from Base are not shown (project rule on personal data).

## Pitfalls

- Input that is not an international number is returned as it was, so a list can mix formatted and raw strings. Check `isValidPhone` if that matters (source: pkg:src/composables/phoneNumber.ts:124).
- Numbers written without `+` or `00` are not reformatted (source: pkg:src/composables/phoneNumber.ts:58-59).
- Masks exist only for the most used countries; elsewhere the output is the simple three-digit grouping (source: pkg:src/composables/phoneNumber.ts:3-8; pkg:src/composables/phoneNumber.ts:102-106).
- The formatted text is for reading; do not store it or put it in `tel:` links as it is.
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:60-64).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MPhoneInput.vue (the component the helper belongs to). Exported since 1.4.2 (source: lib@9a05736:CHANGELOG.md:67).
