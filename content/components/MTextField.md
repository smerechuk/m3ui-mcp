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
keywords: [text field, text input, input, textarea, multiline, filled, outlined, floating label, clearable, password, email, debounce, pole tekstowe, pole tekstu, pole wprowadzania, wielowierszowe, etykieta, hasło, formularz, walidacja]
sources:
  - "pkg:src/components/MTextField.vue:19-67"
  - "pkg:src/components/MTextField.vue:77-91"
  - "pkg:src/components/MTextField.vue:145-162"
  - "pkg:src/components/MTextField.vue:165-237"
  - "pkg:src/components/MCreditCardInput.vue:182-191"
  - "pkg:src/composables/useFieldBg.ts:48-97"
  - "pkg:src/composables/useDebounce.ts:1-24"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:421"
  - "lib@63e26b0:CHANGELOG.md:458"
  - "lib@63e26b0:CHANGELOG.md:922"
  - "lib@63e26b0:CHANGELOG.md:1202"
  - "lib@63e26b0:CHANGELOG.md:1257"
  - "docs@a6d865f:src/pages/components/inputs/MTextField.vue"
  - "https://m3.material.io/components/text-fields/overview"
  - "pkg:src/composables/_useFieldValidation.ts:93-250"
  - "pkg:src/composables/_fieldLayout.ts:82-117"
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
  (inferred from source: pkg:src/components/MTextField.vue:201-214).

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
  (source: pkg:src/components/MTextField.vue:93-130).
- A 56px field (`h-14`), or at least 56px with `multiline` (source: pkg:src/components/MTextField.vue:96).
- Parts: optional `leadingIcon` (24px Material Symbol), floating label (with a red asterisk when `required`), optional
  clear button or the `#trailing` slot, then `errorLabel` or `hint` below the field
  (source: pkg:src/components/MTextField.vue:178-235).
- Below the field one message shows: the error (`error` string, `errorLabel`, or a failed rule, in that order) in a `role="alert"` `<p class="px-4 text-body-small text-error">`, otherwise `hint`; they never appear together
  (source: pkg:src/components/MTextField.vue:234-235).

## Behavior

- **v-model** always updates on every keystroke with the string from the input event, even for `type="number"`
  (source: pkg:src/components/MTextField.vue:145-149; pkg:dist/api.json). The prop type is `string | number`, the event
  payload is always `string`.
- **debounce**: `debounced` fires `debounce` ms after the last keystroke, only when `debounce` is above 0; v-model is
  never delayed (source: pkg:src/components/MTextField.vue:77; pkg:src/components/MTextField.vue:148). The delay is read
  once when the component is set up, so changing `debounce` later has no effect (inferred from source:
  pkg:src/components/MTextField.vue:77; pkg:src/composables/useDebounce.ts:3-12).
- **clearable**: the clear button shows only when the field has text and is not disabled; it cancels a pending
  `debounced` and emits an empty string (source: pkg:src/components/MTextField.vue:88; pkg:src/components/MTextField.vue:223-231).
  If the `#trailing` slot is filled, it replaces the clear button (source: pkg:src/components/MTextField.vue:220-225).
- **multiline**: renders a `<textarea>` with `rows` (default 3). Without `autoGrow` it has a vertical drag handle; with
  `autoGrow` it grows from `rows` up to `maxRows` (unlimited when unset) and then scrolls
  (source: pkg:src/components/MTextField.vue:82-86; pkg:src/components/MTextField.vue:96; pkg:src/components/MTextField.vue:189-200; lib@63e26b0:CHANGELOG.md:458).
- **Native attributes**: the component does not set `inheritAttrs: false`, so every attribute you pass that is not a declared prop (`placeholder`, `maxlength`, `inputmode`, `readonly`, `pattern`, `aria-*`, `data-*`, `@keydown`, `class`, `style`) lands on the root `<div class="flex flex-col gap-1">`, not on the input. Only these reach the `<input>` / `<textarea>`: `type` (input only), `name`, `disabled`, `required`, `autocomplete` (input only), the generated `id`, `aria-invalid` and `aria-describedby` (source: pkg:src/components/MTextField.vue:23-77; pkg:src/components/MTextField.vue:233-268).
- **Validation**: `rules`, `validateOn` (default `blur`), `validateDebounce`, `name`, `required`, `error` (boolean or message string) and `errorLabel`. Rules run on mount and on change but the message only shows after blur, after `validate()`, or on every change with `validateOn="input"`. `error="text"` shows that text; `error` (true) shows `errorLabel`, else the rule message; with no `error` the rule or form-server message shows. `disabled` (or a disabled `MForm`) switches validation off (source: pkg:src/components/MTextField.vue:101-116; pkg:src/composables/_useFieldValidation.ts:93-250).
- **Events**: `update:modelValue` (string), `debounced`, `blur` and `focus` (both with the `FocusEvent`; blur also triggers the validation display). There is no `keydown`/`change` declaration, so native listeners go to the root `div` and receive bubbled events from the input (source: pkg:src/components/MTextField.vue:87; pkg:src/components/MTextField.vue:118-121).
- **Overflow title**: a single-line `<input>` has `v-overflow-title`: on `pointerenter`, when the text is wider than the box, the input gets a `title` with the full value (source: pkg:src/components/MTextField.vue:264; pkg:src/composables/_fieldLayout.ts:82-117).
- **Exposed methods**: `inputEl`, `focus()`, `blur()`, `select()`, `setSelectionRange()`; use them to focus the field in
  a dialog or select a file name without its extension (source: pkg:src/components/MTextField.vue:151-162; lib@63e26b0:CHANGELOG.md:421).
- **Outlined label cut-out**: `fieldBg` (or the background auto-detected from the nearest opaque ancestor) fills the
  label so it interrupts the border (source: pkg:src/composables/useFieldBg.ts:48-70).

## Styling

- Colors, shape and typography come from M3 tokens inside the component: `surface-container-highest`, `on-surface`,
  `on-surface-variant`, `primary`, `error`, corner `rounded-xs`, text `text-body-large` (source: pkg:src/components/MTextField.vue:93-143).
  Switch the whole look with `variant`, `error` and `disabled`, not with utility classes on the input.
- A `class` or `style` on `<MTextField>` goes to the root `<div>` (width, margin), not to the input
  (inferred from source: pkg:src/components/MTextField.vue:165-166).
- On a tinted surface the outlined label cut-out follows the background of the nearest ancestor; pass `fieldBg` with a
  CSS color or `var(--color-surface-container-low)` when the background is a gradient or image
  (source: pkg:src/composables/useFieldBg.ts:31-45; pkg:src/composables/useFieldBg.ts:68-97).
- The disabled filled field uses on-surface at 4% for the container and 38% for text, label and border
  (source: pkg:src/components/MTextField.vue:100; pkg:src/components/MTextField.vue:128; lib@63e26b0:CHANGELOG.md:922).
- Layout contract: the root is a block-level flex column (`flex flex-col gap-1`) with no width, so it fills its parent (block flow) and the input is `w-full`; in a flex row give the field `class="flex-1 min-w-0"` or a width. The floating label is `absolute truncate`, so a long (Polish) label is cut with an ellipsis rather than wrapped, and it is limited to the width of the field minus the clear/trailing inset (`end-12` when `clearable` or `#trailing`). The single-line input is fixed `h-14` (source: pkg:src/components/MTextField.vue:133-145; pkg:src/components/MTextField.vue:209-221; pkg:src/composables/_fieldLayout.ts:53-75).
- The `#trailing` slot sits in an absolutely positioned box at `end-2`, vertically centred; the input reserves `pe-12` for it (clear button: `end-3`, 24px) (source: pkg:src/components/MTextField.vue:131; pkg:src/components/MTextField.vue:274-285).

## Accessibility

- The `<label>` is tied to the input with `for` and a generated id, so the label is the accessible name
  (source: pkg:src/components/MTextField.vue:71; pkg:src/components/MTextField.vue:216).
- `required` sets the native `required` attribute and adds a visible asterisk (source: pkg:src/components/MTextField.vue:196;
  pkg:src/components/MTextField.vue:208; pkg:src/components/MTextField.vue:217).
- The input has `aria-invalid` while an error exists and `aria-describedby` pointing to the message or hint `<p>` (same `useId()`-based id) when either is shown. The error `<p>` has `role="alert"`, the hint does not (source: pkg:src/components/MTextField.vue:242-243; pkg:src/components/MTextField.vue:259-260; pkg:src/components/MTextField.vue:288-289).
- `aria-*` attributes you pass yourself land on the root `<div>`, so use `error`/`rules` for invalid state rather than a manual `aria-invalid`.- The clear button is named from the locale key `clear` ("Clear"); translate it with `M3Locale`
  (source: pkg:src/components/MTextField.vue:224).
- The field is 56px high; keep ancestors from shrinking it below a 48px touch target.

## SSR / Nuxt

Renders the same HTML on the server. `useFieldBg` reads computed styles only after mount (after mount), so until
hydration the outlined label cut-out uses `var(--color-surface)` (source: pkg:src/composables/useFieldBg.ts:83-88).
In Nuxt the component is auto-imported as `<MTextField>`; nothing needs importing.
- The generated id (`useId()`) is shared by the input, the label `for` and the message `<p>`, and is stable between server and client in Nuxt. Validation runs in `onMounted`, so server HTML never contains an error message. With `modelValue` defined the SSR input has the `value` attribute set; a `number` modelValue is rendered as the string (source: pkg:src/components/MTextField.vue:89; pkg:src/composables/_useFieldValidation.ts:96; pkg:src/composables/_useFieldValidation.ts:200).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTextField } from '@m3ui-vue/m3ui-vue'

const name = ref('')
</script>

<template>
  <MTextField v-model="name" label="Nazwa" />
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
    hint="Na ten adres wyślemy potwierdzenie"
    :error="invalid"
    error-label="Podaj poprawny adres e-mail"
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
    label="Notatka"
    multiline
    auto-grow
    :rows="2"
    :max-rows="6"
    :debounce="600"
    @debounced="emit('save', $event)"
  >
    <template #trailing>
      <MIconButton icon="backspace" label="Wyczyść i wpisz od nowa" @click="clearAndFocus" />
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
    label="Kod produktu lub lokalizacji"
    variant="outlined"
    leading-icon="barcode_scanner"
    clearable
    @keydown.enter.prevent="submit"
  />
</template>
```

## Pitfalls

- `placeholder` is not a prop: the label is the prompt, and the input's own placeholder is a single space used to
  float the label (source: pkg:src/components/MTextField.vue:197; pkg:src/components/MTextField.vue:210). A `placeholder`
  attribute lands on the root `<div>` and does nothing.
- `maxlength`, `inputmode`, `pattern`, `readonly`, `enterkeyhint` and `aria-*` do not reach the input (`name` does, since it is a prop); set them through `inputEl` after mount, as `MCreditCardInput` does (source: pkg:src/components/MTextField.vue:239; pkg:src/components/MTextField.vue:257; pkg:src/components/MCreditCardInput.vue:182-191).
- `type="number"` still emits strings; use `MNumberField` for numbers (source: pkg:src/components/MTextField.vue:145-149).
- `errorLabel` is shown only when `error` is `true` and no `error` string is given; a rule message shows without `error` (source: pkg:src/composables/_useFieldValidation.ts:243-248).
- `error` accepts `boolean | string` in the current version. The older `error` boolean + `errorLabel` pair still works (source: pkg:src/components/MTextField.vue:37-39).- With the `#trailing` slot filled the built-in clear button disappears even when `clearable` is set
  (source: pkg:src/components/MTextField.vue:220-225).
- Enter is not intercepted: inside a `<form>` it submits the form from a single-line field (inferred from source:
  pkg:src/components/MTextField.vue:201-214).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mtextfield
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MTextField.vue
- Used by example apps: automations, circuits, clock, feed, files, flick, floor, forge, maxflow, music, photo, recipes, roadmap, store.
