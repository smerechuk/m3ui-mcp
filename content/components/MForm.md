---
name: MForm
category: undocumented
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
verified:
  by: "B8"
  at: "2026-11-29"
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

Component added in a recent release; demo page not yet available on m3ui.dev.
