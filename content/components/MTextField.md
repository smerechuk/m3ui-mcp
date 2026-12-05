---
name: MTextField
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Text fields"
  url: "https://m3.material.io/components/text-fields/overview"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTextField }
related: [MNumberField, MMaskField, MSearchField, MTagInput, MSelect, MAutocomplete, MPinInput, MPhoneInput]
keywords: [text field, text input, input, textarea, multiline, filled, outlined, floating label, clearable, password, email, debounce]
sources:
  - "pkg:src/components/MTextField.vue:23-76"
  - "pkg:src/components/MTextField.vue:86-102"
  - "pkg:src/components/MTextField.vue:157-174"
  - "pkg:src/components/MTextField.vue:177-255"
  - "pkg:src/components/MCreditCardInput.vue:182-191"
  - "pkg:src/composables/useFieldBg.ts:52-101"
  - "pkg:src/composables/useDebounce.ts:1-24"
  - "pkg:dist/api.json"
  - "lib@9f843a3:CHANGELOG.md:501"
  - "lib@9f843a3:CHANGELOG.md:538"
  - "lib@9f843a3:CHANGELOG.md:1002"
  - "lib@9f843a3:CHANGELOG.md:1282"
  - "lib@9f843a3:CHANGELOG.md:1337"
  - "docs@5c4de07:src/pages/components/inputs/MTextField.vue"
  - "https://m3.material.io/components/text-fields/overview"
  - "pkg:src/composables/_useFieldValidation.ts:93-250"
  - "pkg:src/composables/_fieldLayout.ts:82-117"
  - "pkg:src/composables/_splitAttrs.ts"
verified: { by: "c01-inputs-fields", at: "2026-11-26", method: "source-read" }
---

## Summary

The standard single- or multi-line text input in the filled or outlined M3 style, with a floating label, hint or error
text below, an optional leading icon, a clear button and a debounced change event. It wraps a native `<input>` (or a
`<textarea>` with `multiline`). `MCreditCardInput` is built from four of these fields.

## Usage

### When to use

- Any free text: names, notes, codes, e-mail, password (`type="password"`), search text inside a form.
- Multi-line notes with `multiline`, optionally growing with the text (`autoGrow` and `maxRows`).
- Scanner input on a phone: a hardware or camera scanner "types" the code, so a plain text field receives it
  (inferred from source: pkg:src/components/MTextField.vue:218-231).

### When not to use

- Numbers with a stepper and clamping: `MNumberField`. Fixed-format digits (postcode, phone, date): `MMaskField`; a
  phone number with country: `MPhoneInput`.
- A filter box over a list or table, in the M3 search bar shape: `MSearchField`.
- A choice from a list: `MSelect`, `MAutocomplete`. A list of free-form tokens: `MTagInput`.
- A short numeric code split into cells: `MPinInput`.
- M3 guidance: https://m3.material.io/components/text-fields/overview

## Anatomy and variants

- `variant="filled"` (default): `surface-container-highest` container, rounded top corners, bottom indicator that grows
  to 2px in `primary` on focus. `variant="outlined"`: 1px `outline` border that grows to 2px, the label cuts through it
  (source: pkg:src/components/MTextField.vue:104-141).
- A 56px field (`h-14`), or at least 56px with `multiline` (source: pkg:src/components/MTextField.vue:107).
- Parts: optional `leadingIcon` (24px Material Symbol), floating label (with a red asterisk when `required`), optional
  clear button or the `#trailing` slot, then `errorLabel` or `hint` below the field
  (source: pkg:src/components/MTextField.vue:190-252).
- Below the field one message shows: the error (`error` string, `errorLabel`, or a failed rule, in that order) in a `role="alert"` `<p class="px-4 text-body-small text-error">`, otherwise `hint`; they never appear together
  (source: pkg:src/components/MTextField.vue:251-252).

## Behavior

- **v-model** always updates on every keystroke with the string from the input event, even for `type="number"`
  (source: pkg:src/components/MTextField.vue:157-161; pkg:dist/api.json). The prop type is `string | number`, the event
  payload is always `string`.
- **debounce**: `debounced` fires `debounce` ms after the last keystroke, only when `debounce` is above 0; v-model is
  never delayed (source: pkg:src/components/MTextField.vue:86; pkg:src/components/MTextField.vue:160). The delay is read
  once when the component is set up, so changing `debounce` later has no effect (inferred from source:
  pkg:src/components/MTextField.vue:86; pkg:src/composables/useDebounce.ts:3-12).
- **clearable**: the clear button shows only when the field has text and is not disabled; it cancels a pending
  `debounced` and emits an empty string (source: pkg:src/components/MTextField.vue:97; pkg:src/components/MTextField.vue:240-248).
  If the `#trailing` slot is filled, it replaces the clear button (source: pkg:src/components/MTextField.vue:237-242).
- **multiline**: renders a `<textarea>` with `rows` (default 3). Without `autoGrow` it has a vertical drag handle; with
  `autoGrow` it grows from `rows` up to `maxRows` (unlimited when unset) and then scrolls
  (source: pkg:src/components/MTextField.vue:91-95; pkg:src/components/MTextField.vue:107; pkg:src/components/MTextField.vue:206-217; lib@9f843a3:CHANGELOG.md:538).
- **Native attributes** (since 1.11.0): `class`, `style` and `data-*` go on the field's box (the root `<div class="flex flex-col gap-1">`); every other attribute goes on the `<input>` / `<textarea>`: `maxlength`, `inputmode`, `enterkeyhint`, `pattern`, `readonly`, `autocapitalize`, `aria-*`, your `id` (the label's `for` follows it) and native listeners such as `@keydown` or `@paste`. The attributes the component sets itself are bound after yours and win: `type`, `name`, `disabled`, `required`, `autocomplete` (input only), `aria-invalid`, `placeholder`; your `aria-describedby` is merged with the message id (source: pkg:src/components/MTextField.vue:1-8; pkg:src/components/MTextField.vue:98-100; pkg:src/components/MTextField.vue:199; pkg:src/components/MTextField.vue:250-287; pkg:src/composables/_splitAttrs.ts:3-11).
- **Validation**: `rules`, `validateOn` (default `blur`), `validateDebounce`, `name`, `required`, `error` (boolean or message string) and `errorLabel`. Rules run on mount and on change but the message only shows after blur, after `validate()`, or on every change with `validateOn="input"`. `error="text"` shows that text; `error` (true) shows `errorLabel`, else the rule message; with no `error` the rule or form-server message shows. `disabled` (or a disabled `MForm`) switches validation off (source: pkg:src/components/MTextField.vue:112-127; pkg:src/composables/_useFieldValidation.ts:93-250).
- **Events**: `update:modelValue` (string), `debounced`, `blur` and `focus` (both with the `FocusEvent`; blur also triggers the validation display). Undeclared native listeners (`@keydown`, `@paste`, `@change`) are bound on the input itself since 1.11.0 (source: pkg:src/components/MTextField.vue:96; pkg:src/components/MTextField.vue:129-132; pkg:src/composables/_splitAttrs.ts:3-11).
- **Overflow title**: a single-line `<input>` has `v-overflow-title`: on `pointerenter`, when the text is wider than the box, the input gets a `title` with the full value (source: pkg:src/components/MTextField.vue:283; pkg:src/composables/_fieldLayout.ts:82-117).
- **Exposed methods**: `inputEl`, `focus()`, `blur()`, `select()`, `setSelectionRange()`; use them to focus the field in
  a dialog or select a file name without its extension (source: pkg:src/components/MTextField.vue:163-174; lib@9f843a3:CHANGELOG.md:501).
- **Outlined label cut-out**: `fieldBg` (or the background auto-detected from the nearest opaque ancestor) fills the
  label so it interrupts the border (source: pkg:src/composables/useFieldBg.ts:52-74).

## Styling

- Colors, shape and typography come from M3 tokens inside the component: `surface-container-highest`, `on-surface`,
  `on-surface-variant`, `primary`, `error`, corner `rounded-xs`, text `text-body-large` (source: pkg:src/components/MTextField.vue:104-155).
  Switch the whole look with `variant`, `error` and `disabled`, not with utility classes on the input.
- A `class` or `style` on `<MTextField>` goes to the root `<div>` (width, margin), not to the input
  (inferred from source: pkg:src/components/MTextField.vue:177-178).
- On a tinted surface the outlined label cut-out follows the background of the nearest ancestor; pass `fieldBg` with a
  CSS color or `var(--color-surface-container-low)` when the background is a gradient or image
  (source: pkg:src/composables/useFieldBg.ts:35-49; pkg:src/composables/useFieldBg.ts:72-101).
- The disabled filled field uses on-surface at 4% for the container and 38% for text, label and border
  (source: pkg:src/components/MTextField.vue:111; pkg:src/components/MTextField.vue:139; lib@9f843a3:CHANGELOG.md:1002).
- Layout contract: the root is a block-level flex column (`flex flex-col gap-1`) with no width, so it fills its parent (block flow) and the input is `w-full`; in a flex row give the field `class="flex-1 min-w-0"` or a width. The floating label is `absolute truncate`, so a long (translated) label is cut with an ellipsis rather than wrapped, and it is limited to the width of the field minus the clear/trailing inset (`end-12` when `clearable` or `#trailing`). The single-line input is fixed `h-14` (source: pkg:src/components/MTextField.vue:144-157; pkg:src/components/MTextField.vue:226-238; pkg:src/composables/_fieldLayout.ts:53-75).
- The `#trailing` slot sits in an absolutely positioned box at `end-2`, vertically centred; the input reserves `pe-12` for it (clear button: `end-3`, 24px) (source: pkg:src/components/MTextField.vue:142; pkg:src/components/MTextField.vue:293-304).

## Accessibility

- The `<label>` is tied to the input with `for` and a generated id, so the label is the accessible name
  (source: pkg:src/components/MTextField.vue:80; pkg:src/components/MTextField.vue:233).
- `required` sets the native `required` attribute and adds a visible asterisk (source: pkg:src/components/MTextField.vue:213;
  pkg:src/components/MTextField.vue:225; pkg:src/components/MTextField.vue:234).
- The input has `aria-invalid` while an error exists and `aria-describedby` pointing to the message or hint `<p>` (same `useId()`-based id) when either is shown. The error `<p>` has `role="alert"`, the hint does not (source: pkg:src/components/MTextField.vue:260-261; pkg:src/components/MTextField.vue:278-279; pkg:src/components/MTextField.vue:307-308).
- `aria-*` attributes you pass yourself reach the input since 1.11.0 (for example `aria-label` on a field whose label is visually elsewhere), but `aria-invalid` is the component's own and wins: use `error`/`rules` for invalid state (source: pkg:src/components/MTextField.vue:250-287).
- The clear button is named from the locale key `clear` ("Clear"); translate it with `M3Locale`
  (source: pkg:src/components/MTextField.vue:241).
- The field is 56px high; keep ancestors from shrinking it below a 48px touch target.

## SSR / Nuxt

Renders the same HTML on the server. `useFieldBg` reads computed styles only after mount (after mount), so until
hydration the outlined label cut-out uses `var(--color-surface)` (source: pkg:src/composables/useFieldBg.ts:87-92).
In Nuxt the component is auto-imported as `<MTextField>`; nothing needs importing.
- The generated id (`useId()`) is shared by the input, the label `for` and the message `<p>`, and is stable between server and client in Nuxt. Validation runs in `onMounted`, so server HTML never contains an error message. With `modelValue` defined the SSR input has the `value` attribute set; a `number` modelValue is rendered as the string (source: pkg:src/components/MTextField.vue:98; pkg:src/composables/_useFieldValidation.ts:96; pkg:src/composables/_useFieldValidation.ts:200).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTextField } from '@m3ui-vue/m3ui-vue'

const name = ref('')
</script>

<template>
  <MTextField v-model="name" label="Name" />
</template>
```

### Typical: outlined field with hint, error and clear button

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MTextField } from '@m3ui-vue/m3ui-vue'

const email = ref('')
const touched = ref(false)
const invalid = computed(() => touched.value && !/^\S+@\S+\.\S+$/.test(email.value))
</script>

<template>
  <MTextField
    v-model="email"
    label="E-mail"
    type="email"
    variant="outlined"
    leading-icon="mail"
    autocomplete="email"
    clearable
    required
    hint="We will send the confirmation to this address"
    :error="invalid"
    error-label="Enter a valid email address"
    @focusout="touched = true"
  />
</template>
```

### Advanced: auto-growing note with debounced save and exposed focus

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MIconButton, MTextField } from '@m3ui-vue/m3ui-vue'

const emit = defineEmits<{ save: [note: string] }>()

const note = ref('')
const field = ref<InstanceType<typeof MTextField> | null>(null)

function clearAndFocus() {
  note.value = ''
  field.value?.focus()
}
</script>

<template>
  <MTextField
    ref="field"
    v-model="note"
    label="Note"
    multiline
    auto-grow
    :rows="2"
    :max-rows="6"
    :debounce="600"
    @debounced="emit('save', $event)"
  >
    <template #trailing>
      <MIconButton icon="backspace" label="Clear and type again" @click="clearAndFocus" />
    </template>
  </MTextField>
</template>
```

### Scenario: barcode entry on a phone

A scanner types the code and sends Enter; the field keeps focus for the next scan. The component holds no sample data.

```vue
<!-- nuxt -->
<script setup lang="ts">
const emit = defineEmits<{ scanned: [code: string] }>()

const code = ref('')
// In Nuxt the components are auto-imported for templates only, so type the ref by the method it needs
const field = useTemplateRef<{ focus: () => void }>('field')

function submit() {
  const value = code.value.trim()
  if (!value) return
  emit('scanned', value)
  code.value = ''
  field.value?.focus()
}
</script>

<template>
  <MTextField
    ref="field"
    v-model="code"
    label="Product or location code"
    variant="outlined"
    leading-icon="barcode_scanner"
    clearable
    @keydown.enter.prevent="submit"
  />
</template>
```

## Pitfalls

- `placeholder` is a prop since 1.11.0, shown only while the field is focused and empty (the label sits in the field otherwise); without it the input's placeholder is a single space used to float the label (source: pkg:src/components/MTextField.vue:37; pkg:src/components/MTextField.vue:149-150; pkg:src/components/MTextField.vue:262).
- `maxlength`, `inputmode`, `pattern`, `readonly` and `enterkeyhint` reach the input since 1.11.0; with 1.10 or older they landed on the root `<div>`, and setting them through `inputEl` after mount is no longer needed. `data-*` still stays on the root, so a test selector `[data-testid=x] input` keeps working (source: pkg:src/composables/_splitAttrs.ts:3-11; lib@9f843a3:CHANGELOG.md:70).
- `type="number"` still emits strings; use `MNumberField` for numbers (source: pkg:src/components/MTextField.vue:157-161).
- `errorLabel` is shown only when `error` is `true` and no `error` string is given; a rule message shows without `error` (source: pkg:src/composables/_useFieldValidation.ts:243-248).
- `error` accepts `boolean | string` in the current version. The older `error` boolean + `errorLabel` pair still works (source: pkg:src/components/MTextField.vue:46-48).
- With the `#trailing` slot filled the built-in clear button disappears even when `clearable` is set
  (source: pkg:src/components/MTextField.vue:237-242).
- Enter is not intercepted: inside a `<form>` it submits the form from a single-line field (inferred from source:
  pkg:src/components/MTextField.vue:218-231).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mtextfield
- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MTextField.vue
- Used by example apps: automations, circuits, clock, feed, files, flick, floor, forge, maxflow, music, photo, recipes, roadmap, store.
