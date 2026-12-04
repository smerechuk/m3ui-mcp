---
name: MCreditCardInput
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCreditCardInput }
related: [MTextField, MMaskField, MPhoneInput, MPinInput, MForm, detectCardBrand, luhnCheck, formatCardNumber, isValidCardNumber, isValidExpiry]
keywords: [credit card, card input, payment card, card number, expiry, cvc, cvv, luhn, card brand, card preview, karta płatnicza, numer karty, data ważności, kod cvc, płatność, formularz płatności, visa, mastercard]
sources:
  - "pkg:src/components/MCreditCardInput.vue:1-127"
  - "pkg:src/components/MCreditCardInput.vue:129-253"
  - "pkg:src/components/MCreditCardInput.vue:255-299"
  - "pkg:src/components/MCreditCardInput.vue:302-420"
  - "pkg:src/composables/cardBrand.ts:1-104"
  - "pkg:src/__tests__/MCreditCardInput.test.ts:8-122"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:173"
  - "lib@63e26b0:CHANGELOG.md:240"
  - "docs@a6d865f:src/pages/components/inputs/MCreditCardInput.vue"
  - "pkg:src/components/MTextField.vue:242-243"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

Card payment fields: number, expiry, security code and optionally the cardholder's name, with a live card preview that
flips while the security code is typed. It groups the number as the card network prints it, detects the network from
the first digits and checks every field. It only collects and validates what is typed: it never tokenizes or sends
anything (source: pkg:src/components/MCreditCardInput.vue:14-22). It behaves as one field in an `MForm`.

## Usage

### When to use

- A checkout or payment form in an app that hands the card data to a payment provider's own SDK or hosted fields
  (source: pkg:src/components/MCreditCardInput.vue:20-22).
- A form where you want grouping, brand detection, Luhn and expiry checks on the client before submit.

### When not to use

- When the provider requires its own iframe or hosted field for PCI scope: card digits typed here live in your page's
  DOM and your app state (inferred from source: pkg:src/components/MCreditCardInput.vue:172-174).
- A plain code split into cells: `MPinInput`. Other masked digits: `MMaskField`.

## Anatomy and variants

- Root: `<div class="flex flex-col gap-4">` (single root, so `class` and attributes fall through to it). It has no fixed
  width: the preview is `mx-auto w-full max-w-[340px]` and the fields fill the container (source: pkg:src/components/MCreditCardInput.vue:303-304).
- An optional card preview (`preview`, default true) above the fields: a `aspect-[1.586]` gradient card (`primary` to
  `tertiary`, about 215px high at 340px wide) showing placeholder bullets for missing digits, the name or the "Name on
  card" label, the expiry or `MM/YY`, and the brand wordmark; it flips to the back, showing the code, while the security
  code is focused (source: pkg:src/components/MCreditCardInput.vue:265-278; pkg:src/components/MCreditCardInput.vue:304-331;
  pkg:src/__tests__/MCreditCardInput.test.ts:115-121).
- The fields are `MTextField` instances: number (with a `credit_card` leading icon), optional name (`showName`), and expiry
  and security code in a two-column grid; `variant` filled or outlined applies to all (source: pkg:src/components/MCreditCardInput.vue:333-389).
- The `#brand` slot replaces the network wordmark on the preview; it receives `{ brand, name }` (source: pkg:src/components/MCreditCardInput.vue:23; pkg:src/components/MCreditCardInput.vue:310-312).
- Networks recognized by `detectCardBrand`: visa, mastercard, amex, discover, diners, jcb, unionpay, maestro, naranja,
  cabal, or unknown (source: pkg:src/composables/cardBrand.ts:2-13).

## Behavior

- **Value shape** (`CreditCardValue`): `number` holds digits only, `expiry` is `MM/YY`, `cvc` is digits, `name` is
  optional. The component never stores the grouped text in the model. `modelValue` is required and every change emits
  a new object (`{ ...modelValue, ...patch }`) (source: pkg:src/components/MCreditCardInput.vue:2-8; pkg:src/components/MCreditCardInput.vue:47;
  pkg:src/components/MCreditCardInput.vue:172-174; pkg:src/__tests__/MCreditCardInput.test.ts:47-55).
- **Number**: non-digits are removed, the length is capped at the longest valid length of the detected network (15 for
  American Express, 16 for Visa and unknown, 19 for Diners, JCB, UnionPay, Maestro and Discover), and the display is grouped by the
  network (4-6-5 for Amex) (source: pkg:src/components/MCreditCardInput.vue:200-208; pkg:src/composables/cardBrand.ts:33-43;
  pkg:src/__tests__/MCreditCardInput.test.ts:56-68).
- **Expiry**: digits only, at most four, shown as `MM/YY`; a first digit above 1 is padded to a two-digit month
  (source: pkg:src/components/MCreditCardInput.vue:210-223; pkg:src/__tests__/MCreditCardInput.test.ts:70-77).
- **Security code**: digits only, capped at 3 digits, or 4 for American Express; it shortens when the network changes to
  one with a shorter code (source: pkg:src/components/MCreditCardInput.vue:225-238; pkg:src/composables/cardBrand.ts:35;
  pkg:src/__tests__/MCreditCardInput.test.ts:78-86).
- **Validity**: number must pass the length and Luhn checks (a few networks skip Luhn); expiry must be a real month in the
  current month or later and at most 20 years ahead; the code must have the network's length; the name, when shown,
  must not be empty (source: pkg:src/components/MCreditCardInput.vue:101-107; pkg:src/composables/cardBrand.ts:85-104).
- **Field errors** show after a field is left (or after `validate()` or leaving the whole card), using the locale keys
  `cardInvalidNumber`, `cardInvalidExpiry` and `cardInvalidCvc`; the name field has no built-in message
  (source: pkg:src/components/MCreditCardInput.vue:112-120; pkg:src/components/MCreditCardInput.vue:166-170; pkg:src/components/MCreditCardInput.vue:255-263;
  pkg:src/__tests__/MCreditCardInput.test.ts:87-92).
- **`errors`** prop: messages for `number`, `expiry`, `cvc` or `name` that show regardless of the built-in checks and
  of whether the field was touched, for example a server decline (source: pkg:src/components/MCreditCardInput.vue:56-57;
  pkg:src/components/MCreditCardInput.vue:166-170; pkg:src/__tests__/MCreditCardInput.test.ts:110-113).
- **Whole-card validation**: `required`, `rules` (run on the whole `CreditCardValue`), `validateOn`, `validateDebounce`,
  `name`, `error` and `errorLabel` work as on the other form fields. The card's own check is one more rule after yours:
  an empty card passes unless `required`, a half-typed one never does. A card-level message (from `error`, `errorLabel`
  or your rules) is shown in a `<p role="alert">` under the fields only when no individual field already shows an
  error (source: pkg:src/components/MCreditCardInput.vue:60-73; pkg:src/components/MCreditCardInput.vue:122-164; pkg:src/components/MCreditCardInput.vue:390).
- **Form integration**: the inner `MTextField`s do not register with the `MForm` (the card provides a null form
  context for them), so the form sees one field; its `disabled` is inherited from the form (source: pkg:src/components/MCreditCardInput.vue:150-160).
- **Auto-advance** (`autoAdvance`, default true): focus moves to the name (when `showName`) or expiry once the number is
  complete and valid, and from expiry to the code once the expiry is valid (source: pkg:src/components/MCreditCardInput.vue:205-207;
  pkg:src/components/MCreditCardInput.vue:222).
- **Events**: `complete` fires with a copy of the value each time all fields become valid; `brand` fires when the detected
  network changes; `blur` fires when focus leaves the whole card, not between its fields
  (source: pkg:src/components/MCreditCardInput.vue:84-89; pkg:src/components/MCreditCardInput.vue:109-110; pkg:src/components/MCreditCardInput.vue:154-158;
  pkg:src/__tests__/MCreditCardInput.test.ts:103-108).
- **Exposed**: `valid` (boolean), `brand` (detected network), `validate()` (marks every field as visited and returns
  validity), `resetValidation()` and `focus(field)` (`number` by default) (source: pkg:src/components/MCreditCardInput.vue:280-299;
  pkg:src/__tests__/MCreditCardInput.test.ts:94-101).
- **Input hints**: after mount the component sets `inputmode`, `name` (cc-number, cc-exp, cc-csc, cc-name), `maxlength`
  (expiry 5, code 4) and, for the name, `autocapitalize` on the inner inputs with `setAttribute`, and the fields carry
  `autocomplete` values, so browsers can autofill saved cards (source: pkg:src/components/MCreditCardInput.vue:243-253;
  pkg:src/components/MCreditCardInput.vue:341-382).

## Styling

- The preview card uses `primary`, `tertiary`, `on-primary` and elevation 2, with a 500 ms flip transition; there is no
  prop for a different card colour, only the `#brand` slot (source: pkg:src/components/MCreditCardInput.vue:307; pkg:src/components/MCreditCardInput.vue:394-411).
- The card number line is `whitespace-nowrap` in a face with `overflow-hidden`, so a 17 to 19 digit number (JCB, UnionPay,
  Diners, Maestro) can be clipped on a narrow preview (inferred from source: pkg:src/components/MCreditCardInput.vue:266-276;
  pkg:src/components/MCreditCardInput.vue:307; pkg:src/components/MCreditCardInput.vue:314-317).
- The fields follow `MTextField` styling, so see its card for tokens and `fieldBg`.
- Hide the preview with `preview` false on narrow forms to save about 215px of height plus the 16px gap (source: pkg:src/components/MCreditCardInput.vue:303-305).

## Accessibility

- Each field is an `MTextField` with a visible label from the locale keys `cardNumber`, `cardExpiry`, `cardCvc` and
  `cardName`; an error sets `aria-invalid` and links the message with `aria-describedby` (in `MTextField`)
  (source: pkg:src/components/MCreditCardInput.vue:335-387; pkg:src/components/MTextField.vue:242-243).
- The card-level message is a `role="alert"` paragraph with the validation message id (source: pkg:src/components/MCreditCardInput.vue:390).
- The preview is `aria-hidden` and purely visual (source: pkg:src/components/MCreditCardInput.vue:304).
- The flip animation is switched off for reduced motion (source: pkg:src/components/MCreditCardInput.vue:415-419).
- Translate the labels and messages through `M3Locale` (source: pkg:src/components/MCreditCardInput.vue:42).

## SSR / Nuxt

Hydration-safe. Setup uses no `Date`, `Math.random`, `window` or `document`; the expiry check (`new Date()`) only runs
inside `validity`, which affects the output only after a field has been touched, and `document` is read only inside a
`nextTick` after typing. The server renders the `autocomplete` tokens, but `name`, `inputmode` and `maxlength` are added in
`onMounted`, so the numeric keyboard hint and the `maxlength` limit are missing until hydration (source: pkg:src/components/MCreditCardInput.vue:101-107;
pkg:src/components/MCreditCardInput.vue:176-192; pkg:src/components/MCreditCardInput.vue:243-253; pkg:src/composables/cardBrand.ts:94-104).
Auto-imported as `<MCreditCardInput>`.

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
  check, and a network can opt out of Luhn (UnionPay, Naranja), so a "valid" card here can still be refused by the
  provider, which remains the authority (source: pkg:src/composables/cardBrand.ts:31-43; pkg:src/composables/cardBrand.ts:85-91;
  pkg:src/__tests__/MCreditCardInput.test.ts:9-26).
- `complete` fires each time validity goes from false to true, so editing a valid card back and forth emits again
  (source: pkg:src/components/MCreditCardInput.vue:109).
- `brand` fires only on changes after setup; read the exposed `brand` for the initial value (source: pkg:src/components/MCreditCardInput.vue:110;
  pkg:src/components/MCreditCardInput.vue:282).
- With `showName`, the name is required for `valid` but has no error text of its own; show your own message with
  `errors` (source: pkg:src/components/MCreditCardInput.vue:105; pkg:src/components/MCreditCardInput.vue:115-120).
- `errors` stay until you clear them, even after the user edits the field (source: pkg:src/components/MCreditCardInput.vue:166-170).
- `disabled`, `required`, `rules`, `error` and `name` apply to the whole card; there is no per-field `disabled` and no
  `hint` (source: pkg:src/components/MCreditCardInput.vue:44-74).
- `required` and `rules` take effect only through the card's validation (inside an `MForm`, on blur, or `validate()`):
  `valid` is true only when all four built-in checks pass, but an empty card is not an error unless `required`
  (source: pkg:src/components/MCreditCardInput.vue:122-128; pkg:src/components/MCreditCardInput.vue:131-134).
- `validate()`, `resetValidation()` and `valid` are exposed members, available through a template ref only (source: pkg:src/components/MCreditCardInput.vue:280-299).
- `modelValue` has no default: pass an object with at least `number`, `expiry` and `cvc` (source: pkg:src/components/MCreditCardInput.vue:47).
- `class` goes to the root `<div>`, not to an input; inputs get their attributes only from the component itself
  (source: pkg:src/components/MCreditCardInput.vue:303; pkg:src/components/MCreditCardInput.vue:243-253).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mcreditcardinput
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MCreditCardInput.vue
- Used by example apps: none in the registry.
