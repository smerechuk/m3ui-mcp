---
name: MNumberField
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MNumberField }
related: [MTextField, MSlider, MMaskField, MPinInput, MSeekBar]
keywords: [number field, numeric input, stepper, spinner, increment, decrement, quantity, min max, clamp, plus minus]
sources:
  - "pkg:src/components/MNumberField.vue:21-125"
  - "pkg:src/components/MNumberField.vue:170-242"
  - "pkg:dist/api.json"
  - "lib@ed784d6:CHANGELOG.md:292"
  - "lib@ed784d6:CHANGELOG.md:490"
  - "lib@ed784d6:CHANGELOG.md:1271"
  - "docs@a6729cf:src/pages/components/inputs/MNumberField.vue"
  - "pkg:src/composables/_useFieldValidation.ts:200"
  - "pkg:src/composables/_splitAttrs.ts"
verified: { by: "c01-inputs-fields", at: "2026-11-26", method: "source-read" }
---

## Summary

A numeric text field (filled or outlined) with minus and plus buttons, `min` and `max` clamping and ArrowUp / ArrowDown
stepping. The bound value is a number, or `null` when the field is empty.

## Usage

### When to use

- Quantities, counts, prices, thresholds: any single number where precise entry matters and steps are small.
- Phone or tablet entry of a quantity: the two 32px buttons let a user correct by one without opening the keyboard
  (source: pkg:src/components/MNumberField.vue:222-225).

### When not to use

- An approximate value on a continuous scale: `MSlider`. A wheel for a small bounded set (hours, minutes): `MScrollField`.
- Digits that are an identifier, not a quantity (postcode, phone, card): `MMaskField`, `MTextField`; leading zeros are
  lost in a number (inferred from source: pkg:src/components/MNumberField.vue:93).
- Free text that may be a number: `MTextField`.
- Material 3 has no number-field component; this one follows the text-field style (https://m3.material.io/components/text-fields/overview).

## Anatomy and variants

- Same field chrome as `MTextField`: `variant` filled or outlined, floating label, `leadingIcon`, `hint` or `errorLabel`
  below (source: pkg:src/components/MNumberField.vue:129-155; pkg:src/components/MNumberField.vue:228-229).
- A native `<input type="number">` with its browser spin buttons hidden; the library's own two icon buttons (`remove`,
  `add`) sit at the right when `stepper` is true (the default) (source: pkg:src/components/MNumberField.vue:201-225;
  pkg:src/components/MNumberField.vue:233-242).
- `min`, `max` and `step` are also written to the native input (source: pkg:src/components/MNumberField.vue:208-210).

## Behavior

- **Empty means `null`**: clearing the text emits `null`, not `0` (source: pkg:src/components/MNumberField.vue:86-92).
  Text that does not parse as a number is ignored (source: pkg:src/components/MNumberField.vue:93-99).
- **Clamping on every input**: each typed value is clamped to `[min, max]` before it is emitted, so with `min` of 10 the
  first digit typed "1" is emitted as 10 immediately (inferred from source: pkg:src/components/MNumberField.vue:80-84;
  pkg:src/components/MNumberField.vue:93-98).
- **Stepping**: the buttons and ArrowUp / ArrowDown add or subtract `step` (default 1) to the current value, treating
  `null` as 0, then clamp; the arrow keys prevent the browser default (source: pkg:src/components/MNumberField.vue:101-124).
  There is no PageUp / PageDown or Shift multiplier.
- **Disabled buttons at the limits**: the minus button is disabled when the value is at or below `min`, the plus button
  at or above `max`; both when the field is `disabled` (source: pkg:src/components/MNumberField.vue:223-224).
- **debounce**: `debounced` fires `debounce` ms after typing stops, and also after stepper clicks and arrow keys; v-model
  itself is never delayed (source: pkg:src/components/MNumberField.vue:76; pkg:src/components/MNumberField.vue:90-118).
- **Exposed**: `inputEl`, `focus()`, `blur()`, `select()`; there is no `setSelectionRange()` on this field
  (source: pkg:src/components/MNumberField.vue:170-179; lib@ed784d6:CHANGELOG.md:490).
- **Attributes** (since 1.11.0): `class`, `style` and `data-*` go on the root `<div>`; everything else (`id`, `aria-*`, `inputmode`, `enterkeyhint`, `readonly`, native listeners) goes on the `<input>`; your `aria-describedby` is merged with the message id
  (source: pkg:src/components/MNumberField.vue:107-112; pkg:src/components/MNumberField.vue:223-248; pkg:src/composables/_splitAttrs.ts:3-11).
- Validation: `rules`, `required`, `validateOn` (default `blur`), `validateDebounce`, `name`, `error` (boolean or message), `errorLabel`, `validate()` and `resetValidation()`; `blur` has no payload. `name` is the `MForm` key and, since 1.11.0, also the input's `name` attribute, so a native form submit includes it. `required` means a non-null value; a rule gets the clamped number, never the raw text (source: pkg:src/components/MNumberField.vue:30-71; pkg:src/components/MNumberField.vue:85-105; pkg:src/components/MNumberField.vue:241-255).
- Non-numeric text and exponent forms are controlled by the browser's native number input: `Number(raw)` NaN results are ignored (no emit), so the visible text and the model can differ until the next valid input (source: pkg:src/components/MNumberField.vue:128-141).

## Styling

- Same tokens as `MTextField`: `surface-container-highest`, `outline`, `primary`, `error`, corner `rounded-xs`
  (source: pkg:src/components/MNumberField.vue:129-155).
- The input reserves the right 96px for the stepper buttons (the label stops there too); with `stepper` false it reserves
  16px (source: pkg:src/components/MNumberField.vue:126-127).
- Use `fieldBg` for the outlined label cut-out on non-standard backgrounds (source: pkg:src/components/MNumberField.vue:53-56).

## Accessibility

- The label is tied to the input with `for`; a native number input is exposed as a spinbutton, with `min`, `max` and `step`
  (inferred from source: pkg:src/components/MNumberField.vue:201-218).
- The two buttons are `MIconButton`s named from the locale keys `decrease` and `increase` since 1.11.0 (English "Decrease" / "Increase" by default; the locale presets translate them) (source: pkg:src/components/MNumberField.vue:267-268; lib@ed784d6:CHANGELOG.md:70).
- The input has `aria-invalid` while an error is shown and `aria-describedby` pointing to the error/hint `<p>`; the error `<p>` is `role="alert"` (source: pkg:src/components/MNumberField.vue:241-245; pkg:src/components/MNumberField.vue:272-273).

## SSR / Nuxt

Renders the same HTML on the server (source: pkg:src/components/MNumberField.vue:182-231). In Nuxt it is auto-imported
as `<MNumberField>`.
- The input id and the message id are generated with `useId()` (stable in Nuxt); validation runs in `onMounted`, so no error text is rendered on the server. `useFieldBg` only refines the outlined `--field-bg` after mount (source: pkg:src/components/MNumberField.vue:107-116; pkg:src/composables/_useFieldValidation.ts:200).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MNumberField } from '@m3ui-vue/m3ui-vue'

const quantity = ref<number | null>(1)
</script>

<template>
  <MNumberField v-model="quantity" label="Quantity" :min="0" />
</template>
```

### Typical: limits, decimal step and validation

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MNumberField } from '@m3ui-vue/m3ui-vue'

const weight = ref<number | null>(null)
const missing = computed(() => weight.value === null)
</script>

<template>
  <MNumberField
    v-model="weight"
    label="Weight (kg)"
    variant="outlined"
    leading-icon="scale"
    :min="0"
    :max="1000"
    :step="0.5"
    required
    hint="From 0 to 1000 kg"
    :error="missing"
    error-label="Enter the weight"
  />
</template>
```

### Advanced: autosave after a pause, custom buttons

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MIconButton, MNumberField } from '@m3ui-vue/m3ui-vue'

const emit = defineEmits<{ commit: [value: number | null] }>()

const level = ref<number | null>(0)

function bump(delta: number) {
  level.value = Math.max(0, (level.value ?? 0) + delta)
}
</script>

<template>
  <div class="flex items-center gap-2">
    <MIconButton icon="keyboard_double_arrow_down" label="Minus 10" @click="bump(-10)" />
    <MNumberField
      v-model="level"
      label="Minimum stock"
      :min="0"
      :debounce="500"
      @debounced="emit('commit', $event)"
    />
    <MIconButton icon="keyboard_double_arrow_up" label="Plus 10" @click="bump(10)" />
  </div>
</template>
```

### Scenario: quantity picked on a phone

The bound value stays `null` until the picker enters or confirms a number, so "not counted yet" is distinguishable from 0.

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{ expected: number }>()
const picked = defineModel<number | null>({ default: null })

const short = computed(() => picked.value !== null && picked.value < props.expected)
</script>

<template>
  <MNumberField
    v-model="picked"
    label="Picked (pcs)"
    variant="outlined"
    :min="0"
    :hint="`To pick: ${expected}`"
    :error="short"
    error-label="Less than ordered"
  />
</template>
```

## Pitfalls

- Clamping happens while typing: a range like 100 to 500 cannot be typed digit by digit without the value jumping to
  100 on the first digit. Validate on blur and keep `min` loose when users type long numbers
  (inferred from source: pkg:src/components/MNumberField.vue:93-98).
- Decimal steps are plain floating-point additions without rounding: `0.1 + 0.2` becomes `0.30000000000000004`. Round
  in your handler, or use whole units (grams instead of kilograms) (inferred from source: pkg:src/components/MNumberField.vue:103;
  pkg:src/components/MNumberField.vue:116).
- Stepping from an empty field starts at 0, then clamps: with `min` of 5 the first plus click gives 5
  (source: pkg:src/components/MNumberField.vue:103).
- `null` is a real value: a `required` field still emits `null` when emptied; check it yourself. The `required` prop
  only adds the asterisk and the native attribute (source: pkg:src/components/MNumberField.vue:207; pkg:src/components/MNumberField.vue:219).
- Emptying the field gives `null`, not `undefined`, so a JSON body keeps the key; `MSelect` and `MAutocomplete` were
  aligned to the same rule (source: lib@ed784d6:CHANGELOG.md:292).
- `error` takes a boolean (message in `errorLabel`) or the message itself as a string, e.g. `:error="errors.weight"`
  (source: pkg:src/components/MNumberField.vue:41-44).
- Locale and browser quirks of `<input type="number">` apply, such as a decimal comma versus point depending on the
  browser's language (inferred from source: pkg:src/components/MNumberField.vue:204).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mnumberfield
- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MNumberField.vue
- Used by example apps: circuits, floor, maxflow, store, travel.
