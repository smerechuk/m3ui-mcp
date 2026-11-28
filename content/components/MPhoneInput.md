---
name: MPhoneInput
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.2"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MPhoneInput }
related: [MTextField, MMaskField, MCreditCardInput, MSelect, formatPhone, isValidPhone, parsePhone]
keywords: [phone input, phone number, telephone, country code, calling code, e164, flag, country selector, international, pole telefonu, numer telefonu, telefon, kierunkowy, kraj, flaga, międzynarodowy, sms, kontakt]
sources:
  - "pkg:src/components/MPhoneInput.vue:1-81"
  - "pkg:src/components/MPhoneInput.vue:84-192"
  - "pkg:src/components/MPhoneInput.vue:194-334"
  - "pkg:src/components/MPhoneInput.vue:337-475"
  - "pkg:src/composables/phoneNumber.ts:1-135"
  - "pkg:src/data/phone-countries.ts:23"
  - "pkg:src/__tests__/MPhoneInput.test.ts:9-97"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:67"
  - "docs@51b7fdc:src/pages/components/inputs/MPhoneInput.vue"
verified: { by: "c01-inputs-fields", at: "2026-11-26", method: "test-read" }
---

## Summary

A phone number field with a country selector (flag, calling code, searchable list of countries named by `Intl`). The
number is formatted with the country's mask while typed and bound as E.164 (`+48123456789`) or `null`, ready for an API
or an SMS provider. A full international number typed or pasted switches the country.

## Usage

### When to use

- Collecting a contact phone number that must be stored in one canonical, international form (source: pkg:src/components/MPhoneInput.vue:2-8).
- Any screen where the country can vary: the selector, the preferred countries (`preferred`) and the allowed countries
  (`countries`) shape the list (source: pkg:src/components/MPhoneInput.vue:43-46).

### When not to use

- A national number in a fixed shape with no country: `MMaskField` with a custom pattern.
- A display of a stored number: use the exported helpers `formatPhone`, `isValidPhone`, `parsePhone`, `phoneCountries`
  and `flagEmoji` (source: lib@9a05736:CHANGELOG.md:67).
- Not libphonenumber: masks exist for the most used countries and the rest follow plain E.164 length rules, so it cannot
  tell mobile from landline or reject unassigned prefixes (source: pkg:src/composables/phoneNumber.ts:3-8).

## Anatomy and variants

- A `filled` or `outlined` field made of a country button (flag emoji, `+` code, arrow), the number input and a floating
  label, with `hint` or an error text below (source: pkg:src/components/MPhoneInput.vue:337-415).
- The country list is a teleported menu surface (`surface-container`, elevation 2, at least 280px wide, up to 360px
  high) with a search field, optional pinned countries followed by a separator, and every country with flag, name and
  code (source: pkg:src/components/MPhoneInput.vue:247-257; pkg:src/components/MPhoneInput.vue:417-475).
- `flags` false hides flag emoji; the `#flag` slot (receives `iso2`) replaces them with images, useful on Windows, which
  has no flag emoji (source: pkg:src/components/MPhoneInput.vue:9-10; pkg:src/components/MPhoneInput.vue:63-64).
- Poland uses the mask `### ### ###` (9 digits) (source: pkg:src/data/phone-countries.ts:23).

## Behavior

- **Value**: `update:modelValue` carries E.164 (`+` calling code and the national digits) or `null` when empty
  (source: pkg:src/components/MPhoneInput.vue:100; pkg:src/composables/phoneNumber.ts:117-119; pkg:src/__tests__/MPhoneInput.test.ts:38-44).
- **Typing**: input is reduced to digits, a leading trunk zero is dropped (except for Italy and a few others), the total
  is capped at 15 digits including the calling code, and the text is reformatted with the caret kept after the same digit
  (source: pkg:src/components/MPhoneInput.vue:136-175; pkg:src/composables/phoneNumber.ts:42-50).
- **International input**: text starting with `+` or `00` is parsed and the country changes to the one that owns the
  calling code; for shared codes (+1) the current country wins if it has that code (source: pkg:src/components/MPhoneInput.vue:147-157;
  pkg:src/composables/phoneNumber.ts:52-56; pkg:src/__tests__/MPhoneInput.test.ts:52-57).
- **Backspace after a separator** deletes the digit before it instead of a separator the mask would restore
  (source: pkg:src/components/MPhoneInput.vue:177-188; pkg:src/__tests__/MPhoneInput.test.ts:59-67).
- **Country**: `v-model:country` is the ISO code. When `country` is not set, the field starts on the country of the
  number, else `defaultCountry`, else the region of the app locale, else US, and it emits `update:country` during setup
  with that choice (source: pkg:src/components/MPhoneInput.vue:85-101; pkg:src/components/MPhoneInput.vue:114-115).
- **Changing the country** keeps the typed digits and emits the new E.164 (source: pkg:src/components/MPhoneInput.vue:117-123).
- **Validation**: a number is valid when its digit count fits one of its country's masks (and it starts with the mask's
  leading digits, if any); a country without masks needs at least 4 national digits, and the calling code plus the
  digits at most 15 (the file comment says "4 to 14", which is only true for one-digit calling codes)
  (source: pkg:src/composables/phoneNumber.ts:3-8; pkg:src/composables/phoneNumber.ts:110-114). `update:valid` fires whenever validity
  changes, including once at setup (source: pkg:src/components/MPhoneInput.vue:113).
- **Error display**: with `validate` (default true) an "Incomplete phone number" error (locale key `phoneInvalid`) shows
  after the input is left, only when there are digits and they are not valid; `errorLabel` overrides the text and
  `error` forces the error state (source: pkg:src/components/MPhoneInput.vue:190-192; pkg:src/__tests__/MPhoneInput.test.ts:69-74).
- **Country list**: opens from the button; the search box is focused and matches the translated name (accent-insensitive),
  the ISO code or the calling code; ArrowUp / ArrowDown move, Enter chooses, Tab or Escape closes
  (source: pkg:src/components/MPhoneInput.vue:221-240; pkg:src/components/MPhoneInput.vue:259-302).
- **External model changes** re-parse the number and may switch the country (source: pkg:src/components/MPhoneInput.vue:104-112).
- **Exposed**: `focus()` and `valid` (source: pkg:src/components/MPhoneInput.vue:330-334).
- Country names come from `Intl.DisplayNames` in the `locale` prop or the app locale (source: pkg:src/components/MPhoneInput.vue:80; pkg:src/components/MPhoneInput.vue:207-220).

## Styling

- Same field chrome as `MTextField` (filled or outlined with `fieldBg` for the label cut-out), with the country button
  inside the field on the left (source: pkg:src/components/MPhoneInput.vue:337-392).
- The input has a real placeholder, by default an example number in the country's mask (digits 1 to 9); set
  `placeholder` to override (source: pkg:src/components/MPhoneInput.vue:126-130; pkg:src/components/MPhoneInput.vue:404).
- The list is `z-500` and follows scroll and resize while open (source: pkg:src/components/MPhoneInput.vue:309-322; pkg:src/components/MPhoneInput.vue:428).
- `class` and `style` go to the root `<div>` (inferred from source: pkg:src/components/MPhoneInput.vue:338).

## Accessibility

- The country button is named "Country: <name> +<code>" (locale key `phoneCountry`) with `aria-haspopup="listbox"`,
  `aria-expanded` and `aria-controls`; the search box is a combobox named by the locale key `phoneSearchCountry`, with
  `aria-activedescendant`; the list is a `listbox` of options with `aria-selected`
  (source: pkg:src/components/MPhoneInput.vue:382-385; pkg:src/components/MPhoneInput.vue:438-456).
- The input is a telephone-type input with `inputmode` tel, `autocomplete` tel and `aria-invalid` in the error state
  (source: pkg:src/components/MPhoneInput.vue:398-405). Unlike `MTextField`, the error text is not linked by `aria-describedby`.
- Flags are `aria-hidden`; the name and code carry the meaning (source: pkg:src/components/MPhoneInput.vue:389; pkg:src/components/MPhoneInput.vue:467).
- The list joins the Escape stack, so Escape closes only the list and returns focus to the button
  (source: pkg:src/components/MPhoneInput.vue:270-274; pkg:src/components/MPhoneInput.vue:302).

## SSR / Nuxt

The initial country is chosen at setup from `country`, the number, `defaultCountry`, then the locale region; it reads
`navigator.language` only when the locale gives no usable region, so the server and the browser can pick different
countries in that case and cause a hydration mismatch (inferred from source: pkg:src/components/MPhoneInput.vue:85-98).
Pass `country` (or `defaultCountry`) explicitly in Nuxt. The country list renders only after opening, in a
`Teleport to="body"`. Auto-imported as `<MPhoneInput>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPhoneInput } from '@m3ui-vue/m3ui-vue'

const phone = ref<string | null>(null)
</script>

<template>
  <MPhoneInput v-model="phone" label="Telefon" country="PL" />
</template>
```

### Typical: v-model, country binding and validity, outlined

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPhoneInput } from '@m3ui-vue/m3ui-vue'

const phone = ref<string | null>(null)
const country = ref('PL')
const valid = ref(false)
</script>

<template>
  <MPhoneInput
    v-model="phone"
    v-model:country="country"
    label="Telefon kontaktowy"
    variant="outlined"
    required
    hint="Numer zapisujemy w formacie międzynarodowym"
    @update:valid="valid = $event"
  />
  <p class="text-body-small text-on-surface-variant">{{ phone ?? 'brak numeru' }} · {{ valid ? 'poprawny' : 'niepełny' }}</p>
</template>
```

### Advanced: limited countries, pinned countries and a custom flag

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPhoneInput } from '@m3ui-vue/m3ui-vue'

const phone = ref<string | null>(null)
const countries = ['PL', 'DE', 'CZ', 'SK', 'LT']
</script>

<template>
  <MPhoneInput
    v-model="phone"
    label="Telefon"
    default-country="PL"
    :countries="countries"
    :preferred="['PL']"
  >
    <template #flag="{ iso2 }">
      <span class="text-label-small font-medium">{{ iso2 }}</span>
    </template>
  </MPhoneInput>
</template>
```

### Scenario: contact phone for a carrier

```vue
<!-- nuxt -->
<script setup lang="ts">
const phone = defineModel<string | null>({ default: null })
const emit = defineEmits<{ valid: [ok: boolean] }>()
</script>

<template>
  <MPhoneInput
    v-model="phone"
    label="Telefon kontaktowy"
    variant="outlined"
    default-country="PL"
    :preferred="['PL']"
    @update:valid="emit('valid', $event)"
  />
</template>
```

## Pitfalls

- The bound value is E.164 with the country code, not what is shown: show it with `formatPhone` (it takes `prefer` for
  shared codes) (source: pkg:src/composables/phoneNumber.ts:121-127).
- `update:valid` is `false` for an empty field, so an optional phone must not be treated as a failure when empty; check
  the model for `null` first (source: pkg:src/composables/phoneNumber.ts:110-112; pkg:src/components/MPhoneInput.vue:113).
- Listen to validity with `@update:valid`. `valid` is an exposed member, not a declared prop, so a two-way binding on
  it would also pass a stray `valid` attribute to the root element (inferred from source: pkg:src/components/MPhoneInput.vue:73-77;
  pkg:src/components/MPhoneInput.vue:330-334).
- The component emits `update:country` and `update:valid` during setup; a parent that reacts to them (a dirty flag, a
  request) must ignore the first call (source: pkg:src/components/MPhoneInput.vue:113-115).
- Setting `country` to an unknown ISO code is ignored and the field stays on the previous country, falling back to US
  at the start (source: pkg:src/components/MPhoneInput.vue:98; pkg:src/components/MPhoneInput.vue:117-119).
- A national number typed without `+` or `00` is read as belonging to the selected country: leading zeros are removed
  and only digits are kept, so pasting "0048 ..." is international but "048 ..." is not (source: pkg:src/components/MPhoneInput.vue:147-161;
  pkg:src/composables/phoneNumber.ts:46-49).
- A number longer than the country's masks is accepted up to 15 digits and shown after the longest mask, but it is
  reported as invalid (source: pkg:src/composables/phoneNumber.ts:91-115).
- The error shows only after blur. Use `error` and `errorLabel` for your own submit-time check (source: pkg:src/components/MPhoneInput.vue:190-192).
- `validate` false removes the built-in "incomplete" error but not the `update:valid` event (source: pkg:src/components/MPhoneInput.vue:113; pkg:src/components/MPhoneInput.vue:190).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mphoneinput
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MPhoneInput.vue
- Used by example apps: none in the registry.
