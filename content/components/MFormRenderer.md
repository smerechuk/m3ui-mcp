---
name: MFormRenderer
category: undocumented
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.8.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFormRenderer }
related: [MFormBuilder, MForm, MTextField, MSelect]
keywords: [form renderer, schema form, json form, dynamic form, form schema, schema-driven, low code, formularz dynamiczny, schemat formularza, formularz z json, generator formularza]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

`MFormRenderer` renders a form from a `FormSchema` (plain JSON): text, email, password, phone, long text, number, select, searchable list, radio, checkbox, switch, date, time, slider, rating, and phone-with-country fields, plus headings and dividers. Fields lay out in responsive rows by their `width` (`full`, `half`, `third`, `two-thirds`; they stack on narrow forms). Validation is wired through `MForm` (`required`, `minLength`/`maxLength`, `pattern`, email/url by type, plus custom `rules`). Fields can be shown conditionally with `visibleWhen` (`equals`, `notEquals`, `in`, `filled`); hidden fields are neither validated nor submitted. Build schemas by hand, load them from a backend, or use `MFormBuilder` as a no-code designer. The `v-model` holds the current field values.

## Usage

### When to use

- Backend-driven or configurable forms where the schema is stored and may change without a code deploy.
- Multi-tenant apps where different customers have different data-capture requirements.
- Pairing with `MFormBuilder` for a full form-design + form-render pipeline.

### When not to use

- Forms with highly custom layout or non-standard controls not in `FormSchema`; write them directly with `MForm` + individual fields.
- One-off forms with unique UX flows.

## Behavior
`schema` (required): `FormSchema` — the JSON definition of the form. `modelValue`: `Record<string, unknown>` values by field `name` (each field starts from its `default`). `validateOn` and `validateDebounce` pass through to the underlying `MForm`. `errors`: server-side errors by field name. `disabled` locks every field. `actions` (default true): shows the submit (and reset) buttons. `loading` puts a spinner on the submit button.

Events: `submit(values)` fires when the form passes validation; `invalid(errors)` when it doesn't. `update:modelValue` on every change.

Slot `#actions { reset }` replaces the default submit/reset buttons. Exposed: `validate(names?, opts?)`, `resetValidation(names?)`, `values`.

## Examples

### Example 1

```vue
<script setup lang="ts">
import { MFormRenderer } from '@m3ui-vue/m3ui-vue'
import type { FormSchema } from '@m3ui-vue/m3ui-vue'
const schema: FormSchema = {
  fields: [
    { type: 'text', name: 'firstName', label: 'First name', required: true, width: 'half' },
    { type: 'text', name: 'lastName', label: 'Last name', required: true, width: 'half' },
    { type: 'email', name: 'email', label: 'Email', required: true },
    { type: 'select', name: 'role', label: 'Role', options: [{ label: 'Admin', value: 'admin' }, { label: 'User', value: 'user' }, { label: 'Viewer', value: 'viewer' }] },
  ],
}
</script>

<template>
  <MFormRenderer :schema="schema" @submit="console.log($event)" />
</template>
```


### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
import type { FormSchema } from '@m3ui-vue/m3ui-vue'
const schema: FormSchema = {
  fields: [
    { name: 'fullName', label: 'Name', type: 'text', required: true },
  ],
}
const values = ref<Record<string, unknown>>({})
</script>
<template>
  <MFormRenderer :schema="schema" v-model="values" />
</template>
```


### Submit with validation

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFormRenderer } from '@m3ui-vue/m3ui-vue'
import type { FormSchema } from '@m3ui-vue/m3ui-vue'

const schema: FormSchema = {
  fields: [
    { name: 'email', label: 'Email', type: 'email', required: true },
    { name: 'message', label: 'Message', type: 'textarea' },
  ],
}
const values = ref<Record<string, unknown>>({})
</script>
<template>
  <MFormRenderer :schema="schema" v-model="values" :actions="true" />
</template>
```

## Pitfalls
- `visibleWhen` takes `{ field, operator, value }` where `operator` is `'equals'`, `'notEquals'`, `'in'`, or `'filled'`. Hidden fields contribute no value to the submit payload.
- `MFormBuilder` produces the same `FormSchema` that `MFormRenderer` consumes — store one, render the other.
- For fields not in the standard palette, replace a field slot with `#field-{name}` to render a fully custom control while keeping the form's validation wiring.

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
