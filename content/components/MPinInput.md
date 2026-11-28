---
name: MPinInput
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.6.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MPinInput }
related: [MTextField, MMaskField, MPosKeypad, MPasswordMeter]
keywords: [pin, pin input, otp, one time code, verification code, code input, boxes, activation key, masked, kod pin, kod jednorazowy, kod weryfikacyjny, pola kodu, klucz aktywacyjny, ukryty kod]
sources:
  - "pkg:src/components/MPinInput.vue:1-225"
  - "pkg:src/__tests__/MPinInput.test.ts:6-138"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:29"
  - "lib@9a05736:CHANGELOG.md:776"
  - "lib@9a05736:CHANGELOG.md:944-947"
  - "docs@51b7fdc:src/pages/components/inputs/MPinInput.vue"
verified: { by: "c02-inputs-controls", at: "2026-11-26", method: "test-read" }
---

## Summary

A row of single-character boxes for PIN, one-time and activation codes: typing advances to the next box, Backspace on an
empty box goes back, and pasting a full code fills every box. The value is a plain string bound with v-model.

## Usage

### When to use

- Short fixed-length codes (4 to 8 characters) that users type or paste from a message.
- Activation or license keys with a grouped layout and separators (`groups`).

### When not to use

- Free text or passwords: `MTextField`.
- Formatted numbers such as phone or card numbers: `MMaskField`, `MPhoneInput`, `MCreditCardInput`.
- Entering a PIN or an amount on a touch screen without a system keyboard: `MPosKeypad`.

## Anatomy and variants

- `length` boxes (default 6), or `groups` such as `[3, 3]` (the length becomes the sum and `length` is ignored), with `separator`
  text (default `-`) between groups (source: pkg:src/components/MPinInput.vue:53-66; pkg:src/components/MPinInput.vue:214-218; pkg:src/__tests__/MPinInput.test.ts:107-120).
- `variant`: `filled` (default, bottom border) or `outlined` (full border); boxes are 56px high and 48px wide, shrinking in a narrow row
  (source: pkg:src/components/MPinInput.vue:168-192; lib@9a05736:CHANGELOG.md:29).
- `type`: `numeric` (default, digits only, numeric keyboard) or `alphanumeric` (letters and digits) (source: pkg:src/components/MPinInput.vue:76; pkg:src/components/MPinInput.vue:203).
- `masked` renders each box as a password field (dots) (source: pkg:src/components/MPinInput.vue:202; pkg:src/__tests__/MPinInput.test.ts:102-106).
- `error` switches colors to error; `errorLabel` (shown with `error`) or `hint` appears below the row (source: pkg:src/components/MPinInput.vue:174-190; pkg:src/components/MPinInput.vue:222-223).
- `autoFocus` focuses the first box on mount (source: pkg:src/components/MPinInput.vue:160-166).

## Behavior

- **v-model** is a string; `update:modelValue` fires on every box change (source: pkg:src/components/MPinInput.vue:94-100).
- **`complete`** fires once with the full string as soon as the value has exactly the full length and no empty slot, the natural place for
  auto-submit (source: pkg:src/components/MPinInput.vue:94-100; pkg:src/__tests__/MPinInput.test.ts:49-55; pkg:src/__tests__/MPinInput.test.ts:121-131).
- **Typing**: a character that fails the type filter is discarded and the box keeps its old character; an accepted one is stored and
  focus moves to the next box. Only the last typed character of a box is used, and focusing a box selects its content so typing replaces it
  (source: pkg:src/components/MPinInput.vue:106-126; pkg:src/__tests__/MPinInput.test.ts:24-48).
- **Backspace** in an empty box clears the previous box and moves focus there; ArrowLeft and ArrowRight move focus between boxes
  (source: pkg:src/components/MPinInput.vue:128-142; pkg:src/__tests__/MPinInput.test.ts:56-66).
- **Paste** takes the clipboard text, keeps only allowed characters and fills from the pasted-into box onward; focus goes after the last filled
  box (source: pkg:src/components/MPinInput.vue:144-158; pkg:src/__tests__/MPinInput.test.ts:67-76).
- **Gaps**: if the user fills a later box while an earlier one is empty, the value keeps the position with a NUL character (`\0`) for the empty slot,
  and trailing empties are dropped (source: pkg:src/components/MPinInput.vue:78-92; pkg:src/__tests__/MPinInput.test.ts:77-101). Validate with a length check
  or by testing for NUL; `complete` never fires with a gap.
- **Disabled** disables every box (source: pkg:src/components/MPinInput.vue:206; pkg:src/__tests__/MPinInput.test.ts:132-138).
- **Autofill**: each box carries the one-time-code autocomplete hint and a maximum length of one character (source: pkg:src/components/MPinInput.vue:204-205).

## Styling

- Colors come from M3 roles through classes (focus border `primary`, error `error`, text `on-surface`); pick `variant` and `error` rather than overriding
  classes (source: pkg:src/components/MPinInput.vue:168-192).
- Layout: a column with a `role="group"` row (`gap-2`) and a text line below; place it in a container that allows the row to shrink, since boxes are
  `shrink` with `min-w-0` (source: pkg:src/components/MPinInput.vue:196-197; pkg:src/components/MPinInput.vue:170-171).
- `class` and other attributes land on the root column (inferred from source: pkg:src/components/MPinInput.vue:196).

## Accessibility

- The row is `role="group"` named by `label`; always set `label` (for example "Kod weryfikacyjny") (source: pkg:src/components/MPinInput.vue:197).
- Each box has the English `aria-label` "Digit N of M", fixed in the template and not taken from `M3Locale` (source: pkg:src/components/MPinInput.vue:207).
  It cannot be replaced from outside; for Polish screen reader users this is a gap in the library; report it to the maintainers or wrap the boxes with your own labelled group.
- Numeric type sets `inputmode="numeric"` so phones show a number pad (source: pkg:src/components/MPinInput.vue:203).
- `error` colors the boxes but the message is not linked with `aria-describedby`; the text under the row is plain
  (inferred from source: pkg:src/components/MPinInput.vue:199-223).
- Touch: each box is 48x56px (source: pkg:src/components/MPinInput.vue:171).

## SSR / Nuxt

- Renders the boxes on the server from `modelValue`; focus handling uses the next tick and element refs, which are empty on the server and do nothing
  there (inferred from source: pkg:src/components/MPinInput.vue:102-104; pkg:src/components/MPinInput.vue:160-166).
- Nuxt: auto-registered as `<MPinInput>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPinInput } from '@m3ui-vue/m3ui-vue'

const code = ref('')
</script>

<template>
  <MPinInput v-model="code" label="Kod weryfikacyjny" />
</template>
```

### Typical: four digits, masked, with an error message

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPinInput } from '@m3ui-vue/m3ui-vue'

const pin = ref('')
const wrong = ref(false)

function check(code: string) {
  wrong.value = code !== '0000' // zastąp sprawdzeniem po stronie serwera
}
</script>

<template>
  <MPinInput
    v-model="pin"
    :length="4"
    masked
    variant="outlined"
    :error="wrong"
    error-label="Nieprawidłowy kod"
    hint="Wpisz czterocyfrowy kod"
    label="Kod PIN"
    @complete="check"
  />
</template>
```

### Advanced: grouped activation key, letters allowed

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MPinInput } from '@m3ui-vue/m3ui-vue'

const key = ref('')
const complete = computed(() => key.value.length === 12 && !key.value.includes('\0'))
</script>

<template>
  <div class="flex flex-col gap-2">
    <MPinInput
      v-model="key"
      :groups="[4, 4, 4]"
      separator="-"
      type="alphanumeric"
      label="Klucz aktywacyjny"
      hint="Litery i cyfry z wiadomości e-mail"
    />
    <p class="text-body-small text-on-surface-variant">{{ complete ? 'Komplet' : 'Uzupełnij wszystkie pola' }}</p>
  </div>
</template>
```

### Nuxt: auto-submit on complete

```vue
<!-- nuxt -->
<script setup lang="ts">
const emit = defineEmits<{ verified: [code: string] }>()

const code = ref('')
const failed = ref(false)
const busy = ref(false)

async function verify(value: string) {
  busy.value = true
  failed.value = false
  try {
    await $fetch('/api/verify-code', { method: 'POST', body: { code: value } })
    emit('verified', value)
  } catch {
    failed.value = true
    code.value = ''
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <MPinInput
    v-model="code"
    :disabled="busy"
    :error="failed"
    error-label="Kod jest nieprawidłowy lub wygasł"
    label="Kod jednorazowy"
    auto-focus
    @complete="verify"
  />
</template>
```

## Pitfalls

- A gap (a skipped box) is stored as a NUL character inside the string, not as a space; check `value.length` and `\0` before using it
  (source: pkg:src/components/MPinInput.vue:78-92).
- The "Digit N of M" box labels are English and fixed (see Accessibility).
- No `name`, `required` or form participation: the boxes are not submitted by a native form; use v-model and `complete`
  (source: pkg:dist/api.json).
- With `masked`, browsers and password managers may treat the boxes as password fields; the autocomplete hint stays one-time-code
  (source: pkg:src/components/MPinInput.vue:202; pkg:src/components/MPinInput.vue:204).
- Alphanumeric accepts only `a-z`, `A-Z` and `0-9`; case is kept, so normalize before comparing (source: pkg:src/components/MPinInput.vue:76).
- Resetting the code: set `v-model` to an empty string; the boxes clear, but focus does not return to the first box on its own
  (inferred from source: pkg:src/components/MPinInput.vue:83-86; pkg:src/components/MPinInput.vue:160-166).
- `length` is ignored when `groups` is set (source: pkg:src/components/MPinInput.vue:53).
- A PIN entered on a shared screen should use `masked`, otherwise the digits stay visible in the boxes.

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mpininput
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MPinInput.vue
- Used by example apps: travel (code entry in the trip view).
