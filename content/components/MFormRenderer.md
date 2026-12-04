---
name: MFormRenderer
category: inputs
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
  - "pkg:src/components/MFormRenderer.vue:206-211"
  - "pkg:src/components/MForm.vue:153-163"
verified:
  by: "R2"
  at: "2026-12-02"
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

- Layout contract: the root is `MForm` with the class `m3-form-renderer` plus a container-query class (the `<form>` is a container-query container) and a `grid grid-cols-12 gap-x-4 gap-y-5`. `width` maps to `col-span-12` and, from a container width of 32rem (lg) up, `half` = 6, `third` = 4, `two-thirds` = 8 columns: the breakpoint depends on the form's own width, not on the viewport, so a half-width field inside a narrow sidebar stays full width. Every control gets `class="w-full"` (source: pkg:src/components/MFormRenderer.vue:206-211; pkg:src/components/MFormRenderer.vue:273-312).
- Control mapping: `number` uses `MNumberField` (min/max/step), `select`/`autocomplete` get `clearable` when the field is not `required`, `textarea` is a multiline auto-growing `MTextField`, `date`, `time` and `phone` drop the leading icon, `rating` renders its label above the control and passes `aria-label`, `email`/`url` add the `email()`/`url()` rules, `pattern` and `minLength`/`maxLength` build rules (an invalid regex string is silently ignored) (source: pkg:src/components/MFormRenderer.vue:213-251; pkg:src/components/MFormRenderer.vue:301-304).
- `number` fields start as `null` and `select`/`radio`/`date`/`time` as `null`, text-like as `''`, `checkbox`/`switch` as `false`, `rating` as 0, `slider` as `min` or 0 (unless `default`) (source: pkg:src/components/MFormRenderer.vue:90-97).

## SSR / Nuxt

- `<component :is>` receives the imported component objects (`MTextField`, `MSelect`, ...) from a static `switch`, not functions or VNodes, so SSR and hydration are stable. `seed()` runs in setup and can emit `update:modelValue` during setup (to add missing keys with their defaults), also on the server (source: pkg:src/components/MFormRenderer.vue:181-197; pkg:src/components/MFormRenderer.vue:226-251).
- Nothing reads browser APIs while rendering; the container queries are CSS only (source: pkg:src/components/MFormRenderer.vue:273-312).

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
- `visibleWhen` takes one condition or an array (all must hold) of `{ field, equals?, notEquals?, in?, filled? }`: there is no `operator`/`value` pair. `filled: true` means the other field is not `null`, `''`, `false` or an empty array. Hidden fields are not rendered (so they are not registered with `MForm` and are not validated) and are left out of the `submit` payload, but their values stay in `modelValue` (source: pkg:src/components/MFormRenderer.vue:18-29; pkg:src/components/MFormRenderer.vue:100-114; pkg:src/components/MFormRenderer.vue:255-260).
- A field with `type` other than `heading`/`divider` needs a `name`: the value map, the `v-model` binding and the slot name all use it. Without `name` the value is read from `local[undefined]` and the field is not part of `submit` (source: pkg:src/components/MFormRenderer.vue:183-186; pkg:src/components/MFormRenderer.vue:258; pkg:src/components/MFormRenderer.vue:294-312).
- `submit` returns a flat `Record<name, value>` taken from `local` (no dotted-name nesting, no schema output as in `MForm`): a field named `address.city` yields the key `"address.city"` (source: pkg:src/components/MFormRenderer.vue:255-260; pkg:src/components/MForm.vue:153-163).
- The `#field-{name}` slot gets `{ field, value, update }`; the slot replaces the control, so validation only exists if the control you put there is itself an M3UI field with a `name` inside the same `MForm`, or you validate on your own (source: pkg:src/components/MFormRenderer.vue:295-300).
- `MFormBuilder` produces the same `FormSchema` that `MFormRenderer` consumes — store one, render the other.
- For fields not in the standard palette, replace a field slot with `#field-{name}` to render a fully custom control while keeping the form's validation wiring.

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MFormRenderer.vue and https://m3ui.dev/components/inputs/mformrenderer