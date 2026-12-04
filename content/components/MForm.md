---
name: MForm
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.7.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MForm }
related: [MTextField, MSelect, MCheckbox, MFormRenderer, MFormBuilder]
keywords: [form, validation, submit, rules, schema, zod, valibot, standard schema, required, mform, walidacja, formularz, sprawdzanie danych, walidator, reguły walidacji, schemat walidacji]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MForm.vue:153-168"
  - "pkg:src/composables/_useFieldValidation.ts:119"
  - "pkg:src/components/MButton.vue:64"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "inferred"
---

## Summary

`MForm` is a `<form>` wrapper that connects M3UI fields for validation: each field registers via its `name` prop and checks its `rules` on blur (or `input`/`submit` via `validateOn`). `submit` fires only when all fields pass, with the values by name; `invalid` fires when it doesn't, focusing the first error field. A whole-form `schema` (zod, valibot, arktype — any Standard Schema) validates the whole object. Outside errors (a server's 422) are passed via `errors` and clear as the user edits that field (source: pkg:dist/api.json).

Covered built-in rules (all from `@m3ui-vue/m3ui-vue`): `required()`, `email()`, `url()`, `minLength(n)`, `maxLength(n)`, `min(n)`, `max(n)`, `pattern(re)`, `sameAs(fieldName)`, `isEmpty()`. All except `required` pass on empty values (optional fields stay optional). Last argument of each rule is an optional custom message.

Every M3UI form field (`MTextField`, `MSelect`, `MCheckbox`, `MSwitch`, `MRadioGroup`, `MDatePicker`, `MSlider`, `MRating`, `MSignaturePad`, `MFileUpload`, `MRichTextEditor`, etc.) participates when it has a `name` prop.

## Usage

### When to use

- Any form with validation: login, registration, settings, checkout, multi-step wizard.
- Server-driven validation: pass the server's field errors via `errors`.
- Schema-validated forms with zod or valibot for complex cross-field rules.

### When not to use

- Single-field validation without a form: use `rules` on the field directly (shows errors, but no submit event).
- Read-only data display: not a form.

## Behavior
**`errors`** (`Record<string, string | string[] | null>`): errors from outside (server), by field name. Shown over the fields' own rules; hides as soon as the user edits that field (unless `keepErrors` is set).

**`schema`** (`StandardSchemaV1`): a whole-form schema (zod, valibot, arktype, yup 1.7+). The `submit` event gets the schema's output.

**`validateOn`** (`ValidateOn`): when fields check and show rules: `'blur'` (default), `'input'`, `'submit'`.

**`validateDebounce`** (`number`): default debounce for all fields' async rules (ms).

**`disabled`** (`boolean`): disables every control and skips validation.

**Events**: `submit(values, event)`, `invalid(errors)`, `reset()`.

Exposed: `validate(names?, { focus? })`, `reset()`, `resetValidation(names?)`, `valid`, `pending`, `values`.

- Submit flow: `submit` is emitted only after `validate()` (all fields, async rules awaited) and schema `orphan` issues (issues whose path matches no registered field) pass. The payload is the nested values object (dotted names nested) or, with `schema`, the schema output (`result.value`, so zod transforms and defaults apply). On failure `invalid` is emitted with `{ [name]: message }` including orphan schema issues (source: pkg:src/components/MForm.vue:99-109; pkg:src/components/MForm.vue:153-168).
- Only fields with a `name` are part of `values`; a field without `name` still validates its own `rules`, but is not in the submit payload and gets no schema or `errors` message. Two fields with the same `name` overwrite each other in `values` (source: pkg:src/components/MForm.vue:42-49; pkg:src/composables/_useFieldValidation.ts:119; pkg:src/composables/_useFieldValidation.ts:236-239).
- `required` on a field inside `MForm` adds a "required" rule on its own (no `rules` needed); outside a form it does so only when the field has other `rules` (source: pkg:src/composables/_useFieldValidation.ts:114-117).
- `reset` (`<button type="reset">`, `@reset`, or `formRef.reset()`) restores each field's `modelValue` to the value it had when the field was created (a snapshot taken in setup) via `update:modelValue`, then clears validation and emits `reset`; reset does not use the form's own state (source: pkg:src/components/MForm.vue:171-179; pkg:src/composables/_useFieldValidation.ts:221-234).
- `errors` (server messages) replace a field's display until the user edits it (or `keepErrors`); a new `errors` object (new reference) shows them again (source: pkg:src/composables/_useFieldValidation.ts:179-186; pkg:src/composables/_useFieldValidation.ts:236-248).

## Styling

- Layout contract: the template is `<form novalidate>` containing `<fieldset class="contents" :disabled="disabled">` and the default slot. `display: contents` removes the fieldset from layout, so your fields are laid out as direct children of the `<form>`. The form is a plain block with no gap or flex classes: pass them yourself (`<MForm class="flex flex-col gap-4">`). `class`, `style` and other attrs fall through to the `<form>` (single root, no `inheritAttrs: false`) (source: pkg:src/components/MForm.vue:201-207).
- `novalidate` turns off the browser's own validation bubbles, so only the M3UI rules decide. `disabled` sets the native `disabled` on the fieldset, which disables every native control in it and also makes each M3UI field read `form.disabled()` and skip validation (source: pkg:src/components/MForm.vue:95; pkg:src/components/MForm.vue:202-204; pkg:src/composables/_useFieldValidation.ts:98).

## Accessibility

- Submit with Enter from a text field or a submit button: `MButton` has its native type set to button by default and does not submit, so pass the submit type to it. `onSubmit` always calls `preventDefault()`, so the page never reloads (source: pkg:src/components/MForm.vue:153-155; pkg:src/components/MButton.vue:64).
- After a failed submit the first invalid field in DOM order receives focus (`focus()` of that field), and `validate(names, { focus: true })` does the same on demand (source: pkg:src/components/MForm.vue:122-127; pkg:src/components/MForm.vue:144-150; pkg:src/components/MForm.vue:164-167).

## SSR / Nuxt

- Renders the same `<form>` on the server; there is no state, id or browser API at render time. Fields register in `onMounted`, so `valid`, `errors`, `values` and `pending` are empty on the server and become real after mount; do not read them in SSR-rendered template text (source: pkg:src/composables/_useFieldValidation.ts:251-268; pkg:src/components/MForm.vue:39-49; pkg:src/components/MForm.vue:186-198).
- `Node.DOCUMENT_POSITION_FOLLOWING` is used only inside `validate`/submit handlers, never during render (source: pkg:src/components/MForm.vue:122-127).

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MForm, MButton, MTextField, required, email, minLength } from '@m3ui-vue/m3ui-vue'

const serverErrors = ref({})
const emailValue = ref('')
const passwordValue = ref('')

async function saveProfile(_: unknown) {}

async function onSubmit(values: Record<string, unknown>) {
  try {
    await saveProfile(values)
  } catch (e: any) {
    serverErrors.value = e.fieldErrors // e.g. { email: 'Already taken' }
  }
}
</script>

<template>
  <MForm :errors="serverErrors" @submit="onSubmit">
    <MTextField v-model="emailValue" name="email" label="Email" :rules="[required(), email()]" />
    <MTextField v-model="passwordValue" name="password" label="Password" type="password" :rules="[required(), minLength(8)]" />
    <MButton type="submit">Save</MButton>
  </MForm>
</template>
```

### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
import { required, email } from '@m3ui-vue/m3ui-vue'

const data = reactive({ email: '', password: '' })
function onSubmit() { console.log(data) }
</script>
<template>
  <MForm @submit="onSubmit">
    <MTextField v-model="data.email" name="email" label="Email" :rules="[required(), email()]" />
    <MTextField v-model="data.password" name="password" label="Password" type="password" :rules="[required()]" />
    <MButton type="submit">Log in</MButton>
  </MForm>
</template>
```

### Programmatic validation

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MForm, MTextField, MButton, required } from '@m3ui-vue/m3ui-vue'

const formRef = ref<InstanceType<typeof MForm>>()
const name = ref('')

async function saveManually() {
  const ok = await formRef.value?.validate()
  if (ok) console.log('Valid:', name.value)
}
</script>
<template>
  <MForm ref="formRef">
    <MTextField v-model="name" name="name" label="Name" :rules="[required()]" />
  </MForm>
  <MButton @click="saveManually">Validate and save</MButton>
</template>
```

## Pitfalls
- `required` on a field without `MForm` / `rules` only shows the asterisk — it doesn't block submission. Inside `MForm` with `rules`, it also validates.
- Dotted field names nest in the submitted values: `address.city` → `{ address: { city } }`.
- `validate('address')` checks all fields whose name starts with `'address'` — useful for wizard step validation.
- The `sameAs('password')` rule re-checks the confirmation field whenever `password` changes.
- Rules are async-capable; `pending` is `true` while any async rule is running.

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MForm.vue and https://m3ui.dev/components/inputs/mform
- Used by example apps: store (https://m3ui.dev/examples).