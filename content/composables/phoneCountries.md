---
name: phoneCountries
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.4.2"
related: [parsePhone, formatPhone, isValidPhone, flagEmoji, MPhoneInput]
keywords: [phone countries, country list, calling codes, dial codes, country picker, iso2, phone masks, select country, lista krajów, kody kierunkowe, kierunkowy, wybór kraju, kraje, maski telefonów, kod kraju]
sources:
  - "pkg:src/composables/phoneNumber.ts"
  - "pkg:src/data/phone-countries.ts"
  - "pkg:src/components/MPhoneInput.vue"
  - "pkg:src/__tests__/MPhoneInput.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/components/inputs/MPhoneInput.vue"
verified: { by: "v03-domain-helpers", at: "2026-11-28", method: "source-read" }
---

## Summary

`phoneCountries()` returns every country the phone helpers know as `PhoneCountry` objects: `iso2` code, calling code (`dial`, no `+`) and the national `masks`. It is the data under `MPhoneInput`'s country selector, for pickers and tables of your own (source: pkg:src/composables/phoneNumber.ts:10-17; pkg:src/composables/phoneNumber.ts:33-36; pkg:src/components/MPhoneInput.vue:226-229).

## Usage

- Use it to build a custom country select, to restrict countries to a short list, or to map a calling code to countries. For the common case use `MPhoneInput` with its `countries` and `preferred` props (source: pkg:src/components/MPhoneInput.vue:225-229).
- **Names are not in the data.** Get them from `Intl.DisplayNames` in the language of your app, as `MPhoneInput` does; fall back to the ISO code when `Intl.DisplayNames` is unavailable (source: pkg:src/data/phone-countries.ts:1-6; pkg:src/components/MPhoneInput.vue:207-219).
- Combine with `flagEmoji(iso2)` for a flag next to each name (source: pkg:src/components/MPhoneInput.vue:390).

## Returns

`PhoneCountry[]`: a fresh array on each call (a copy), in the order of the data (grouped by calling code, `+1` first), not sorted by name. The objects are shared with the module, so treat them as read-only (source: pkg:src/composables/phoneNumber.ts:25-36; pkg:src/data/phone-countries.ts:11-15).

| Field | Meaning |
|---|---|
| `iso2` | ISO 3166-1 alpha-2, upper case (`PL`) |
| `dial` | Calling code without `+` (`48`) |
| `masks` | National number masks, `#` is a digit; empty for countries without masks |

(source: pkg:src/composables/phoneNumber.ts:10-17; pkg:src/composables/phoneNumber.ts:28)

## Lifecycle and SSR

Pure and synchronous; the table is built when the module loads. Safe on the server and the client, so a country list rendered on the server matches the client. Names from `Intl` depend on the runtime's ICU data: compare the two before relying on identical text (inferred from source: pkg:src/components/MPhoneInput.vue:207-219). Not auto-imported in Nuxt (source: pkg:src/index.ts:202; nuxt:dist/module.mjs:65-69).

## Behavior

- Where several countries share a calling code (`+1`, `+7`, `+44`, `+61`), the first listed is the one a pasted number lands on in `parsePhone` (source: pkg:src/data/phone-countries.ts:1-6; pkg:src/composables/phoneNumber.ts:64).
- At 1.6.0 the table lists about 240 countries and territories, a bit over 50 of them with masks (counted by running the data; may change in new versions) (inferred from source: pkg:src/data/phone-countries.ts:10-62).
- Poland has the single mask `### ### ###` (source: pkg:src/data/phone-countries.ts:23).
- `MPhoneInput` sorts its list by localized name and pins `preferred` countries first (source: pkg:src/components/MPhoneInput.vue:226-231; pkg:src/__tests__/MPhoneInput.test.ts:76-82).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { phoneCountries } from '@m3ui-vue/m3ui-vue'

const total = phoneCountries().length
</script>

<template>
  <p>{{ total }} krajów</p>
</template>
```

### Typical: a sorted, localized country list with flags

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { phoneCountries, flagEmoji } from '@m3ui-vue/m3ui-vue'

const lang = 'pl'
const names = new Intl.DisplayNames([lang, 'en'], { type: 'region' })

const countries = computed(() =>
  phoneCountries()
    .map((c) => ({ ...c, name: names.of(c.iso2) ?? c.iso2 }))
    .sort((a, b) => a.name.localeCompare(b.name, lang)),
)
</script>

<template>
  <ul>
    <li v-for="c in countries" :key="c.iso2">
      <span aria-hidden="true">{{ flagEmoji(c.iso2) }}</span> {{ c.name }} +{{ c.dial }}
    </li>
  </ul>
</template>
```

### Advanced: the countries of one calling code, and a restricted field

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPhoneInput, phoneCountries } from '@m3ui-vue/m3ui-vue'

// Countries a warehouse ships to (ISO codes), kept only if the library knows them
const shipTo = ['PL', 'DE', 'CZ', 'SK', 'LT'].filter((iso) => phoneCountries().some((c) => c.iso2 === iso))

const phone = ref<string | null>(null)
const country = ref('PL')
</script>

<template>
  <MPhoneInput v-model="phone" v-model:country="country" label="Telefon" :countries="shipTo" :preferred="['PL']" />
</template>
```

### Scenario: practical usage

Prefer `MPhoneInput` with `countries` set to the markets the company serves. The list helper is only needed for a custom picker.

## Pitfalls

- No names, no flags in the objects; add them yourself (source: pkg:src/data/phone-countries.ts:1-6).
- The order is not alphabetical, and not stable between library versions; sort by a localized name for display (inferred from source: pkg:src/composables/phoneNumber.ts:34-36).
- Mutating the returned objects (for example `masks`) changes what the parsing helpers use (inferred from source: pkg:src/composables/phoneNumber.ts:25-31).
- The `iso2` values are upper case; compare with `toUpperCase()` input (source: pkg:src/composables/phoneNumber.ts:38-40).
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:65-69).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/inputs/MPhoneInput.vue (the component the helper belongs to). Exported since 1.4.2 (source: lib@5999b7c:CHANGELOG.md:205).
