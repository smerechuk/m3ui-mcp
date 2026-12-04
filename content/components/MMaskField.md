---
name: MMaskField
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MMaskField }
related: [MTextField, MNumberField, MPhoneInput, MCreditCardInput, MPinInput]
keywords: [mask field, input mask, masked input, pattern, format, postcode, zip code, date, time, phone, digits, pole z maską, maska, kod pocztowy, cyfry, nip, pesel, data, godzina]
sources:
  - "pkg:src/components/MMaskField.vue:15-26"
  - "pkg:src/components/MMaskField.vue:28-64"
  - "pkg:src/components/MMaskField.vue:73-128"
  - "pkg:src/components/MMaskField.vue:176-187"
  - "pkg:src/components/MMaskField.vue:191-241"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:421"
  - "docs@a6d865f:src/pages/components/inputs/MMaskField.vue"
verified: { by: "c01-inputs-fields", at: "2026-11-26", method: "source-read" }
---

## Summary

A text field that formats digits as they are typed through a mask: a built-in preset name (`credit-card`, `phone`,
`date`, `time`, `cpf`, `cnpj`, `zip`) or your own pattern in which `#` stands for a digit. The bound value is the
formatted text, literals included.

## Usage

### When to use

- Fixed-shape digit strings: a Polish postcode `##-###`, a phone `### ### ###`, a NIP `###-###-##-##`, a time `##:##`.
- Input that must look right while typing, with the separators added for the user.

### When not to use

- Letters or mixed characters (licence plates, SKUs with letters): the mask accepts digits only; use `MTextField`
  (source: pkg:src/components/MMaskField.vue:104).
- International phone numbers with a country and E.164 output: `MPhoneInput`. Card numbers with brand detection and
  checksums: `MCreditCardInput`.
- A quantity: `MNumberField`. A real date or time: `MDatePicker`, `MTimePicker`.
- The mask does not check completeness (a partly typed "12/0" is a valid model value), but the field has the shared validation props `rules`, `required`, `validateOn` (default `blur`), `validateDebounce`, `name`, `error` (boolean or message) and `errorLabel`: add a rule that compares the length of `modelValue` with the mask length (source: pkg:src/components/MMaskField.vue:41-54; pkg:src/components/MMaskField.vue:82-98).

## Anatomy and variants

- Same field chrome as `MTextField`: filled or outlined `variant`, floating label, `leadingIcon`, optional clear
  button, `hint` or `errorLabel` below (source: pkg:src/components/MMaskField.vue:191-241).
- Presets (the `MaskPreset` type): `credit-card` is `#### #### #### ####`, `phone` is `(###) ###-####` (US style), `date`
  is `##/##/####`, `time` is `##:##`, `cpf` is `###.###.###-##`, `cnpj` is `##.###.###/####-##`, `zip` is `#####-####`
  (US ZIP+4) (source: pkg:src/components/MMaskField.vue:15-26). Anything not matching a preset name is used as the pattern.

## Behavior

- **Digits only**: on every input event all non-digits are removed, the digits are poured into the `#` slots in order and
  extra digits beyond the mask are dropped (source: pkg:src/components/MMaskField.vue:79-91; pkg:src/components/MMaskField.vue:102-107).
- **Literals appear lazily**: a separator is added only once a following digit exists, so `##/##/####` shows "12", then
  "12/3" (inferred from source: pkg:src/components/MMaskField.vue:82-89).
- **The value is the masked text**, for example `12/03/2026`, not the digits. Strip non-digits yourself when you need
  the raw number (source: pkg:src/components/MMaskField.vue:105-106).
- **Backspace** is handled in code: it removes the last digit of the value and re-masks, so a trailing separator never
  gets stuck. It always removes the *last* digit, wherever the caret is (inferred from source: pkg:src/components/MMaskField.vue:114-127).
- **Mobile keyboard**: the input has `inputmode` numeric and type text (source: pkg:src/components/MMaskField.vue:211-213).
- **Rewriting the input**: after emitting, the component sets the input's text to the masked value on the next animation
  frame, so a digit that the mask rejects does not linger (source: pkg:src/components/MMaskField.vue:109-111).
- **debounce** and **clearable** work as in `MTextField`; the clear button also cancels a pending `debounced`
  (source: pkg:src/components/MMaskField.vue:75; pkg:src/components/MMaskField.vue:77; pkg:src/components/MMaskField.vue:228-235).
- **Exposed**: `inputEl`, `focus()`, `blur()`, `select()`, `setSelectionRange()` (source: pkg:src/components/MMaskField.vue:176-187; lib@63e26b0:CHANGELOG.md:421).
- A `modelValue` set from outside is shown as it is and is not re-masked until the user types (inferred from source:
  pkg:src/components/MMaskField.vue:214).
- `blur` has no payload and fires when focus leaves the root; `validate()`/`resetValidation()` plus `inputEl`, `focus()`, `blur()`, `select()` and `setSelectionRange()` are exposed. `name` is not rendered on the `<input>` (it only registers the field in `MForm`) and `required` sets the native attribute plus an asterisk (source: pkg:src/components/MMaskField.vue:99-102; pkg:src/components/MMaskField.vue:212-227; pkg:src/components/MMaskField.vue:249-259).
- After each input the visible text is rewritten in a `requestAnimationFrame` (`inputEl.value = masked`) so the DOM value follows the mask even when the parent does not change the model; the caret is not restored, so editing in the middle of the text jumps the caret to the end (source: pkg:src/components/MMaskField.vue:138-148).

## Styling

- Identical to `MTextField`: M3 tokens inside the component, `variant`, `error`, `disabled`, `fieldBg` for the outlined
  label cut-out (source: pkg:src/components/MMaskField.vue:132-173).
- `class` and `style` go to the root `<div>`, not to the input (inferred from source: pkg:src/components/MMaskField.vue:191).
- Layout contract: root `div.flex.flex-col.gap-1` (gets `class`/`style`, fills a block parent), `h-14 w-full` input, floating label `truncate`d, clear button at `end-3` (the input reserves `pe-12` only while `clearable`) (source: pkg:src/components/MMaskField.vue:169-179; pkg:src/components/MMaskField.vue:231-278).

## Accessibility

- The label is tied to the input with `for`; `required` sets the native attribute and a visible asterisk
  (source: pkg:src/components/MMaskField.vue:206-224).
- The clear button is named from the locale key `clear` (source: pkg:src/components/MMaskField.vue:228).
- Error text is a plain `<p>`, with no `aria-invalid` or `aria-describedby` wiring (inferred from source:
  pkg:src/components/MMaskField.vue:239-240). Put the expected shape in `hint` ("00-000") so it is visible before the
  user makes a mistake.

## SSR / Nuxt

Renders the same HTML on the server; the animation-frame rewrite runs only in the browser after typing
(source: pkg:src/components/MMaskField.vue:109-111). Auto-imported in Nuxt as `<MMaskField>`.
- `requestAnimationFrame` is only called from the input and keydown handlers, never during setup or render. Ids come from `useId()` (stable in Nuxt) (source: pkg:src/components/MMaskField.vue:104; pkg:src/components/MMaskField.vue:145; pkg:src/components/MMaskField.vue:159).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMaskField } from '@m3ui-vue/m3ui-vue'

const time = ref('')
</script>

<template>
  <MMaskField v-model="time" label="Godzina" mask="time" />
</template>
```

### Typical: Polish postcode with completeness check

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MMaskField } from '@m3ui-vue/m3ui-vue'

const postcode = ref('')
const touched = ref(false)
const incomplete = computed(() => touched.value && postcode.value.length !== 6)
</script>

<template>
  <MMaskField
    v-model="postcode"
    label="Kod pocztowy"
    mask="##-###"
    variant="outlined"
    leading-icon="markunread_mailbox"
    clearable
    hint="Format 00-000"
    :error="incomplete"
    error-label="Wpisz pięć cyfr"
    @focusout="touched = true"
  />
</template>
```

### Advanced: raw digits for the API and a custom pattern

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MMaskField } from '@m3ui-vue/m3ui-vue'

const emit = defineEmits<{ valid: [nip: string] }>()

const nip = ref('')
const digits = computed(() => nip.value.replace(/\D/g, ''))

function onDebounced() {
  if (digits.value.length === 10) emit('valid', digits.value)
}
</script>

<template>
  <MMaskField
    v-model="nip"
    label="NIP"
    mask="###-###-##-##"
    :debounce="400"
    clearable
    @debounced="onDebounced"
  />
</template>
```

### Scenario: phone number of a contact on a tablet

```vue
<!-- nuxt -->
<script setup lang="ts">
const phone = defineModel<string>({ default: '' })
</script>

<template>
  <MMaskField
    v-model="phone"
    label="Telefon"
    mask="### ### ###"
    variant="outlined"
    leading-icon="call"
    hint="9 cyfr bez numeru kierunkowego"
  />
</template>
```

## Pitfalls

- The `phone` and `zip` presets are American formats. For Poland use a custom pattern (`### ### ###`, `##-###`)
  (source: pkg:src/components/MMaskField.vue:18-26).
- The model contains separators. Compare lengths against the mask length (`##-###` gives 6) or strip non-digits before
  sending to an API (source: pkg:src/components/MMaskField.vue:105-106).
- Only `#` is special and only digits are accepted; `A` or `*` in a pattern are plain literals, and typed letters are
  discarded (source: pkg:src/components/MMaskField.vue:83; pkg:src/components/MMaskField.vue:104).
- Editing in the middle is clumsy: Backspace always trims the last digit, and the rewrite of the text moves the caret to
  the end (inferred from source: pkg:src/components/MMaskField.vue:114-127; pkg:src/components/MMaskField.vue:109-111).
- Presets do not validate: `date` accepts `99/99/9999` (inferred from source: pkg:src/components/MMaskField.vue:21).
- `name`, `maxlength` and other attributes land on the root `<div>`, as with `MTextField` (inferred from source:
  pkg:src/components/MMaskField.vue:191).
- The `modelValue` prop is required; a `null` value breaks the length checks of the clear button (inferred from source:
  pkg:src/components/MMaskField.vue:77; pkg:src/components/MMaskField.vue:115).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mmaskfield
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MMaskField.vue
- Used by example apps: store.
