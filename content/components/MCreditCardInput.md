---
name: MCreditCardInput
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCreditCardInput }
related: [MTextField, MMaskField, MPhoneInput, MPinInput, detectCardBrand, luhnCheck, formatCardNumber, isValidCardNumber, isValidExpiry]
keywords: [credit card, card input, payment card, card number, expiry, cvc, cvv, luhn, card brand, card preview, karta płatnicza, numer karty, data ważności, kod cvc, płatność, formularz płatności, visa, mastercard]
sources:
  - "pkg:src/components/MCreditCardInput.vue:1-92"
  - "pkg:src/components/MCreditCardInput.vue:94-201"
  - "pkg:src/components/MCreditCardInput.vue:203-231"
  - "pkg:src/components/MCreditCardInput.vue:234-323"
  - "pkg:src/composables/cardBrand.ts:1-104"
  - "pkg:src/__tests__/MCreditCardInput.test.ts:9-122"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:30"
  - "lib@9a05736:CHANGELOG.md:97"
  - "docs@51b7fdc:src/pages/components/inputs/MCreditCardInput.vue"
verified: { by: "c01-inputs-fields", at: "2026-11-26", method: "test-read" }
---

## Summary

Card payment fields: number, expiry, security code and optionally the cardholder's name, with a live card preview that
flips while the security code is typed. It groups the number as the card network prints it, detects the network from
the first digits and checks every field. It only collects and validates what is typed: it never tokenizes or sends
anything (source: pkg:src/components/MCreditCardInput.vue:14-27).

## Usage

### When to use

- A checkout or payment form in an app that hands the card data to a payment provider's own SDK or hosted fields
  (source: pkg:src/components/MCreditCardInput.vue:20-22).
- A form where you want grouping, brand detection, Luhn and expiry checks on the client before submit.

### When not to use

- Warehouse flows: Packio's picking, packing and admin screens collect no card data, so this component has no use there.
- When the provider requires its own iframe or hosted field for PCI scope: card digits typed here live in your page's
  DOM and your app state (inferred from source: pkg:src/components/MCreditCardInput.vue:43-44).
- A plain code split into cells: `MPinInput`. Other masked digits: `MMaskField`.

## Anatomy and variants

- An optional card preview (`preview`, default true) above the fields: a gradient card (`primary` to `tertiary`) showing
  placeholder bullets for missing digits, the expiry or `MM/YY`, and the brand wordmark; it flips to the back, showing the
  code, while the security code is focused (source: pkg:src/components/MCreditCardInput.vue:203-216; pkg:src/components/MCreditCardInput.vue:236-262;
  pkg:src/__tests__/MCreditCardInput.test.ts:115-121).
- The fields are `MTextField` instances: number (with a `credit_card` leading icon), optional name (`showName`), and expiry
  and security code side by side; `variant` filled or outlined applies to all (source: pkg:src/components/MCreditCardInput.vue:265-321).
- The `#brand` slot replaces the network wordmark on the preview; it receives `{ brand, name }` (source: pkg:src/components/MCreditCardInput.vue:23).
- Networks recognized by `detectCardBrand`: visa, mastercard, amex, discover, diners, jcb, unionpay, maestro, naranja,
  cabal, or unknown (source: pkg:src/composables/cardBrand.ts:1-13).

## Behavior

- **Value shape** (`CreditCardValue`): `number` holds digits only, `expiry` is `MM/YY`, `cvc` is digits, `name` is
  optional. The component never stores the grouped text in the model (source: pkg:src/components/MCreditCardInput.vue:1-8;
  pkg:src/components/MCreditCardInput.vue:138-142; pkg:src/__tests__/MCreditCardInput.test.ts:47-55).
- **Number**: non-digits are removed, the length is capped at the longest valid length of the detected network (15 for
  American Express, 16 for Visa and unknown), and the display is grouped by the network (4-6-5 for Amex)
  (source: pkg:src/components/MCreditCardInput.vue:138-146; pkg:src/__tests__/MCreditCardInput.test.ts:28-31; pkg:src/__tests__/MCreditCardInput.test.ts:56-68).
- **Expiry**: digits only, at most four, shown as `MM/YY`; a first digit above 1 is padded to a two-digit month (source: pkg:src/components/MCreditCardInput.vue:148-161;
  pkg:src/__tests__/MCreditCardInput.test.ts:70-77).
- **Security code**: digits only, capped at 3 digits, or 4 for the networks that use 4; it shortens when the network
  changes to one with a shorter code (source: pkg:src/components/MCreditCardInput.vue:163-176; pkg:src/__tests__/MCreditCardInput.test.ts:78-86).
- **Validity**: number must pass the length and Luhn checks; expiry must be a real month in the current month or later and
  at most 20 years ahead; the code must have the network's length; the name, when shown, must not be empty
  (source: pkg:src/components/MCreditCardInput.vue:83-89; pkg:src/composables/cardBrand.ts:94-104).
- **Errors** show after a field is left, using the locale keys `cardInvalidNumber`, `cardInvalidExpiry` and
  `cardInvalidCvc`; the name field has no built-in message (source: pkg:src/components/MCreditCardInput.vue:94-108;
  pkg:src/components/MCreditCardInput.vue:197-201; pkg:src/__tests__/MCreditCardInput.test.ts:87-92).
- **`errors`** prop: messages for `number`, `expiry`, `cvc` or `name` that show regardless of the built-in checks and
  of whether the field was touched, for example a server decline (source: pkg:src/components/MCreditCardInput.vue:53-54;
  pkg:src/components/MCreditCardInput.vue:104-107; pkg:src/__tests__/MCreditCardInput.test.ts:110-113).
- **Auto-advance** (`autoAdvance`, default true): focus moves to the name (when `showName`) or expiry once the number is
  complete and valid, and from expiry to the code once the expiry is valid (source: pkg:src/components/MCreditCardInput.vue:143-145;
  pkg:src/components/MCreditCardInput.vue:160).
- **Events**: `complete` fires with a copy of the value each time all fields become valid; `brand` fires when the detected
  network changes (source: pkg:src/components/MCreditCardInput.vue:91-92; pkg:src/__tests__/MCreditCardInput.test.ts:103-108).
- **Exposed**: `valid` (boolean ref), `brand` (detected network), `validate()` (marks every field as visited and returns
  validity) and `focus(field)` (`number` by default) (source: pkg:src/components/MCreditCardInput.vue:218-231; pkg:src/__tests__/MCreditCardInput.test.ts:94-101).
- **Input hints**: after mount the component sets `inputmode`, `name` (cc-number, cc-exp, cc-csc, cc-name) and `maxlength` on
  the inner inputs, and the fields carry `autocomplete` values, so browsers can autofill saved cards
  (source: pkg:src/components/MCreditCardInput.vue:181-191; pkg:src/components/MCreditCardInput.vue:273-314).

## Styling

- The preview card uses `primary`, `tertiary`, `on-primary` and elevation 2, with a flip transition; there is no prop
  for a different card color, only the `#brand` slot (source: pkg:src/components/MCreditCardInput.vue:236-262; pkg:src/components/MCreditCardInput.vue:326-350).
- The fields follow `MTextField` styling, so see its card for tokens and `fieldBg`.
- Hide the preview with `preview` false on narrow forms to save about 215px of height (source: pkg:src/components/MCreditCardInput.vue:236-237).
- `class` and `style` go to the root `<div>` (inferred from source: pkg:src/components/MCreditCardInput.vue:235).

## Accessibility

- Each field is an `MTextField` with a visible label from the locale keys `cardNumber`, `cardExpiry`, `cardCvc` and
  `cardName`; error messages are plain text below the field, with no `aria-invalid` link (source: pkg:src/components/MCreditCardInput.vue:266-318;
  inferred from source: pkg:src/components/MTextField.vue:201-214).
- The preview is `aria-hidden` and purely visual (source: pkg:src/components/MCreditCardInput.vue:236).
- The flip animation is switched off for reduced motion (inferred from source: pkg:src/components/MCreditCardInput.vue:344-350).
- Translate the labels and messages through `M3Locale` (source: pkg:src/components/MCreditCardInput.vue:39).

## SSR / Nuxt

Renders the same HTML on the server, including the `autocomplete` tokens (`cc-number`, `cc-exp`, `cc-csc`, `cc-name`).
Only the input attributes `name`, `inputmode` and `maxlength` are added after mount, so the numeric keyboard hint and
the `maxlength` limit are missing until hydration (source: pkg:src/components/MCreditCardInput.vue:181-191;
pkg:src/components/MCreditCardInput.vue:273-314). Auto-imported as `<MCreditCardInput>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCreditCardInput } from '@m3ui-vue/m3ui-vue'

const card = ref({ number: '', expiry: '', cvc: '' })
</script>

<template>
  <MCreditCardInput v-model="card" />
</template>
```

### Typical: name field, outlined, validate before pay

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MCreditCardInput } from '@m3ui-vue/m3ui-vue'

const emit = defineEmits<{ pay: [card: { number: string; expiry: string; cvc: string; name?: string }] }>()

const card = ref({ number: '', expiry: '', cvc: '', name: '' })
const form = ref<InstanceType<typeof MCreditCardInput> | null>(null)

function submit() {
  if (form.value?.validate()) emit('pay', card.value)
}
</script>

<template>
  <form class="flex flex-col gap-4" @submit.prevent="submit">
    <MCreditCardInput ref="form" v-model="card" show-name variant="outlined" />
    <MButton type="submit">Zapłać</MButton>
  </form>
</template>
```

### Advanced: server decline, brand tracking and no preview

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCreditCardInput, type CardBrand } from '@m3ui-vue/m3ui-vue'

const emit = defineEmits<{ complete: [card: { number: string; expiry: string; cvc: string; name?: string }] }>()

const card = ref({ number: '', expiry: '', cvc: '' })
const brand = ref<CardBrand>('unknown')
const errors = ref<{ number?: string }>({})

// The parent calls this when the payment provider declines the card.
function declined(message: string) {
  errors.value = { number: message }
}
defineExpose({ declined })
</script>

<template>
  <MCreditCardInput
    v-model="card"
    :preview="false"
    :auto-advance="false"
    :errors="errors"
    @brand="brand = $event"
    @update:model-value="errors = {}"
    @complete="emit('complete', $event)"
  />
  <p class="text-body-small text-on-surface-variant">Sieć: {{ brand }}</p>
</template>
```

### Nuxt: payment step with a custom brand mark

```vue
<!-- nuxt -->
<script setup lang="ts">
const card = defineModel<{ number: string; expiry: string; cvc: string; name?: string }>({
  default: () => ({ number: '', expiry: '', cvc: '' }),
})
</script>

<template>
  <MCreditCardInput v-model="card" show-name>
    <template #brand="{ name }">
      <span class="text-title-medium italic">{{ name }}</span>
    </template>
  </MCreditCardInput>
</template>
```

## Pitfalls

- It does not tokenize, encrypt or send anything. The value is plain card data in your component state; pass it to
  the provider's SDK at once and clear the ref, never log or persist it (source: pkg:src/components/MCreditCardInput.vue:20-22).
- Brand rules are local and prefix-based. A number with an unknown prefix is accepted at 12 to 16 digits with a Luhn
  check, and a network can opt out of Luhn, so a "valid" card here can still be refused by the provider, which remains the
  authority (source: pkg:src/composables/cardBrand.ts:43; pkg:src/composables/cardBrand.ts:85-91; pkg:src/__tests__/MCreditCardInput.test.ts:9-26).
- `complete` fires each time validity goes from false to true, so editing a valid card back and forth emits again
  (source: pkg:src/components/MCreditCardInput.vue:91).
- `brand` fires only on changes after setup; read the exposed `brand` for the initial value (source: pkg:src/components/MCreditCardInput.vue:92;
  pkg:src/components/MCreditCardInput.vue:220).
- With `showName`, the name is required for `valid` but has no error text of its own; show your own message with
  `errors` (source: pkg:src/components/MCreditCardInput.vue:87; pkg:src/components/MCreditCardInput.vue:97-102).
- `errors` stay until you clear them, even after the user edits the field (source: pkg:src/components/MCreditCardInput.vue:104-105).
- The component does not take `disabled` per field, `required` or `hint`; only the whole-form `disabled` (source: pkg:dist/api.json).
- `validate()` and `valid` are exposed members, available through a template ref only (source: pkg:src/components/MCreditCardInput.vue:218-227).
- Fields are `MTextField`s, so the attribute pitfalls of that component apply to anything else you pass (source: pkg:src/components/MCreditCardInput.vue:182).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mcreditcardinput
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MCreditCardInput.vue
- Used by example apps: none in the registry.
