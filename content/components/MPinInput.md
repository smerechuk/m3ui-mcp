---
name: MPinInput
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.6.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MPinInput }
related: [MTextField, MMaskField, MCountdown, MPosKeypad, MPasswordMeter]
keywords: [pin, pin input, otp, one time code, verification code, code input, boxes, activation key, masked]
sources:
  - "pkg:src/components/MPinInput.vue:1-228"
  - "pkg:src/__tests__/MPinInput.test.ts:6-138"
  - "pkg:dist/api.json"
  - "lib@cdd6293:CHANGELOG.md:884"
  - "lib@cdd6293:CHANGELOG.md:1631"
  - "lib@cdd6293:CHANGELOG.md:1799-1802"
  - "docs@e5c48b9:src/pages/components/inputs/MPinInput.vue"
verified: { by: "audit-1.10.1", at: "2026-12-02", method: "source-read" }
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
  text (default `-`) between groups (source: pkg:src/components/MPinInput.vue:62-76; pkg:src/components/MPinInput.vue:225-228; pkg:src/__tests__/MPinInput.test.ts:107-120).
- `variant`: `filled` (default, bottom border) or `outlined` (full border); boxes are 56px high and 48px wide, shrinking in a narrow row
  (source: pkg:src/components/MPinInput.vue:179-203; lib@cdd6293:CHANGELOG.md:884).
- `type`: `numeric` (default, digits only, numeric keyboard) or `alphanumeric` (letters and digits) (source: pkg:src/components/MPinInput.vue:87; pkg:src/components/MPinInput.vue:214).
- `masked` renders each box as a password field (dots) (source: pkg:src/components/MPinInput.vue:213; pkg:src/__tests__/MPinInput.test.ts:102-106).
- `error` switches colors to error; `errorLabel` (shown with `error`) or `hint` appears below the row (source: pkg:src/components/MPinInput.vue:185-201; pkg:src/components/MPinInput.vue:228).
- `autoFocus` focuses the first box on mount (source: pkg:src/components/MPinInput.vue:171-177).

## Behavior

- **v-model** is a string; `update:modelValue` fires on every box change (source: pkg:src/components/MPinInput.vue:105-111).
- **`complete`** fires once with the full string as soon as the value has exactly the full length and no empty slot, the natural place for
  auto-submit (source: pkg:src/components/MPinInput.vue:105-111; pkg:src/__tests__/MPinInput.test.ts:49-55; pkg:src/__tests__/MPinInput.test.ts:121-131).
- **Typing**: a character that fails the type filter is discarded and the box keeps its old character; an accepted one is stored and
  focus moves to the next box. Only the last typed character of a box is used, and focusing a box selects its content so typing replaces it
  (source: pkg:src/components/MPinInput.vue:117-137; pkg:src/__tests__/MPinInput.test.ts:24-48).
- **Backspace** in an empty box clears the previous box and moves focus there; ArrowLeft and ArrowRight move focus between boxes
  (source: pkg:src/components/MPinInput.vue:139-153; pkg:src/__tests__/MPinInput.test.ts:56-66).
- **Paste** takes the clipboard text, keeps only allowed characters and fills from the pasted-into box onward; focus goes after the last filled
  box (source: pkg:src/components/MPinInput.vue:155-169; pkg:src/__tests__/MPinInput.test.ts:67-76).
- **Gaps**: if the user fills a later box while an earlier one is empty, the value keeps the position with a NUL character (`\0`) for the empty slot,
  and trailing empties are dropped (source: pkg:src/components/MPinInput.vue:89-103; pkg:src/__tests__/MPinInput.test.ts:77-101). Validate with a length check
  or by testing for NUL; `complete` never fires with a gap.
- **Right-to-left**: the group of boxes is forced to `dir="ltr"`, so the boxes keep their left-to-right order and ArrowLeft/ArrowRight keep their physical meaning on a `dir="rtl"` page, as codes are read left to right (since 1.9.0; source: pkg:src/components/MPinInput.vue:242; lib@cdd6293:CHANGELOG.md:771).
- **Disabled** disables every box (source: pkg:src/components/MPinInput.vue:217; pkg:src/__tests__/MPinInput.test.ts:132-138).
- **Autofill**: each box carries the one-time-code autocomplete hint and a maximum length of one character (source: pkg:src/components/MPinInput.vue:215-216).

## Styling

- Colors come from M3 roles through classes (focus border `primary`, error `error`, text `on-surface`); pick `variant` and `error` rather than overriding
  classes (source: pkg:src/components/MPinInput.vue:179-203).
- Layout: a column with a `role="group"` row (`gap-2`) and a text line below; place it in a container that allows the row to shrink, since boxes are
  `shrink` with `min-w-0` (source: pkg:src/components/MPinInput.vue:207-208; pkg:src/components/MPinInput.vue:181-182).
- `class` and other attributes land on the root column (inferred from source: pkg:src/components/MPinInput.vue:207).

## Accessibility

- The row is `role="group"` named by `label`; always set `label` (for example "Verification code") (source: pkg:src/components/MPinInput.vue:208).
- Each box has the English `aria-label` "Digit N of M", fixed in the template and not taken from `M3Locale` (source: pkg:src/components/MPinInput.vue:218).
  It cannot be replaced from outside; for screen reader users in other languages this is a gap in the library; report it to the maintainers or wrap the boxes with your own labelled group.
- Numeric type sets `inputmode="numeric"` so phones show a number pad (source: pkg:src/components/MPinInput.vue:214).
- `error` colors the boxes but the message is not linked with `aria-describedby`; the text under the row is plain
  (inferred from source: pkg:src/components/MPinInput.vue:210-228).
- Touch: each box is 48x56px (source: pkg:src/components/MPinInput.vue:182).

## SSR / Nuxt

- Renders the boxes on the server from `modelValue`; focus handling uses the next tick and element refs, which are empty on the server and do nothing
  there (inferred from source: pkg:src/components/MPinInput.vue:113-115; pkg:src/components/MPinInput.vue:171-177).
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
  <MPinInput v-model="code" label="Verification code" />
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
  wrong.value = code !== '0000' // replace with a server-side check
}
</script>

<template>
  <MPinInput
    v-model="pin"
    :length="4"
    masked
    variant="outlined"
    :error="wrong"
    error-label="Invalid code"
    hint="Enter the four-digit code"
    label="PIN code"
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
      label="Activation key"
      hint="Letters and digits from the email"
    />
    <p class="text-body-small text-on-surface-variant">{{ complete ? 'Complete' : 'Fill in all fields' }}</p>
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
    error-label="The code is invalid or has expired"
    label="One-time code"
    auto-focus
    @complete="verify"
  />
</template>
```

## Pitfalls

- A gap (a skipped box) is stored as a NUL character inside the string, not as a space; check `value.length` and `\0` before using it
  (source: pkg:src/components/MPinInput.vue:89-103).
- The "Digit N of M" box labels are English and fixed (see Accessibility).
- No native form participation: the boxes are not submitted by a `<form>` (no `name` attribute on them); `name` and
  `required` register the value with `MForm` validation only. Read it from v-model or `complete`
  (source: pkg:dist/api.json; pkg:src/components/MPinInput.vue:244-255).
- With `masked`, browsers and password managers may treat the boxes as password fields; the autocomplete hint stays one-time-code
  (source: pkg:src/components/MPinInput.vue:213; pkg:src/components/MPinInput.vue:215).
- Alphanumeric accepts only `a-z`, `A-Z` and `0-9`; case is kept, so normalize before comparing (source: pkg:src/components/MPinInput.vue:87).
- Resetting the code: set `v-model` to an empty string; the boxes clear, but focus does not return to the first box on its own. The component exposes only `validate()` and `resetValidation()`, no `focus()`: wrap it in an element with a template ref and call `nextTick(() => wrapper.value?.querySelector('input')?.focus())`, as the `otp-verification` recipe does (source: pkg:src/components/MPinInput.vue:232-237)
  (inferred from source: pkg:src/components/MPinInput.vue:94-97; pkg:src/components/MPinInput.vue:171-177).
- `length` is ignored when `groups` is set (source: pkg:src/components/MPinInput.vue:62).
- A PIN entered on a shared screen should use `masked`, otherwise the digits stay visible in the boxes.
- Validation props (`rules`, `required`, `validateOn` default `blur`, `validateDebounce`, `name`, `error`, `errorLabel`, `validate()`, `resetValidation()`, payload-less `blur`) exist, but the emptiness test for `required` compares the value length with the `length` prop, not with the sum of `groups`: with `groups` and the default `length` of 6, a 4-digit group layout `[2, 2]` is never "empty" once 6 characters, and a `[4, 4]` layout counts as filled at 6 of 8. Pass a matching `length` too (source: pkg:src/components/MPinInput.vue:49-55; pkg:src/components/MPinInput.vue:79; pkg:src/components/MPinInput.vue:110).
- `name` is not rendered on the boxes (they are anonymous one-time-code inputs); the message `<p>` and `aria-describedby` are on every box, so a screen reader repeats the error on each (source: pkg:src/components/MPinInput.vue:244-255; pkg:src/components/MPinInput.vue:269).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mpininput
- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MPinInput.vue
- Used by example apps: travel (code entry in the trip view).
