---
name: MCountrySelect
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MCountrySelect }
related: [MPhoneInput, MTimezoneSelect, MAutocomplete]
keywords: [country, select, picker, flag, iso, alpha-2, international, kraj, wybór kraju, flaga, lista krajów, numer kierunkowy]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MCountrySelect.vue:58-79"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "inferred"
---

## Summary

`MCountrySelect` is a searchable country picker: every ISO 3166-1 country, named in the app's language using the browser's `Intl.DisplayNames`, with its flag emoji. The `v-model` is the ISO alpha-2 code (`'PL'`, `'DE'`, `'US'`). Built on `MAutocomplete`, sharing its look and keyboard behaviour. The same country list as `MPhoneInput` (source: pkg:dist/api.json).

## Usage

### When to use

- Address or profile forms where the user picks their country.
- Any international form field requiring a standardised country code.

### When not to use

- Phone number input with auto-country-detection: use `MPhoneInput` (it embeds its own country selector).
- Simple 2–5 country choice: use `MSelect` or `MRadioGroup` for clarity.

## Behavior
**`modelValue`** (`string | null`): the ISO alpha-2 code of the selected country, or `null`.

**`only`** (`string[]`): restrict the list to only these codes, in this order.

**`preferred`** (`string[]`): pin these countries above the rest (e.g. most common for your user base).

**`flags`** (`boolean`, default `true`): show the flag emoji. On Windows the flag shows as the two-letter code — still readable.

**`mode`** (`'docked' | 'modal'`, default `'docked'`): dropdown or a full dialog (useful on small screens).

**`clearable`** (`boolean`): show a clear button.

Supports `MForm` integration via `name`, `rules`, `validateOn`, `validateDebounce`, `required`.

## SSR / Nuxt

- The list is built by a `computed` in setup with `Intl.DisplayNames([lang, 'en'], { type: 'region' })` and sorted with `localeCompare`. The closed field shows the selected option's label (flag emoji plus localized name) in the server HTML, so the server's ICU data and the browser's must produce the same name, or hydration reports a text mismatch. Set the locale explicitly (`M3Locale.lang`) and use `<ClientOnly>` if a mismatch shows up (source: pkg:src/components/MCountrySelect.vue:58-79).
- The countries come from the library's phone dataset (`PHONE_COUNTRIES`), not from a separate ISO 3166-1 list; `only` restricts and `preferred` pins countries to the top (source: pkg:src/components/MCountrySelect.vue:70-78).

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCountrySelect } from '@m3ui-vue/m3ui-vue'

const country = ref<string | null>(null)
</script>

<template>
  <MCountrySelect
    v-model="country"
    label="Country"
    :preferred="['PL', 'DE', 'GB', 'US']"
    variant="outlined"
  />
</template>
```

### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
const country = ref('PL')
</script>
<template>
  <MCountrySelect v-model="country" label="Country" />
</template>
```

### Required field in a form

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCountrySelect, MForm, MButton, required } from '@m3ui-vue/m3ui-vue'

const country = ref('')
</script>
<template>
  <MForm @submit="console.log(country)">
    <MCountrySelect v-model="country" name="country" label="Country" :rules="[required()]" />
    <MButton type="submit">Submit</MButton>
  </MForm>
</template>
```

## Pitfalls
- Country names are localised via `Intl.DisplayNames` using the app's current locale — no static translation table needed.
- The flag emoji renders as the two-letter code on Windows; this is a browser/OS limitation, not a component bug.
- Pairs naturally with `MTimezoneSelect` and `MPhoneInput` in international registration forms.

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MCountrySelect.vue and https://m3ui.dev/components/inputs/mcountryselect