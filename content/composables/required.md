---
name: required
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.7.0"
covers: [email, url, minLength, maxLength, min, max, pattern, sameAs, isEmpty]
related: [MForm, MTextField, MSelect, MCheckbox]
keywords: [validation rules, required, email, url, min, max, pattern, sameas, isempty, form validation, rules, walidacja, reguły, wymagane, walidator pola]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

Built-in validation rule factories for `MForm` fields. Each returns a `ValidationRule` function `(value, ctx) => true | 'message'`. All except `required` pass on empty values so optional fields stay optional. The last argument of each factory is an optional custom error message string; messages default to locale keys.

- `required()` — value must not be empty (string, array, null, undefined, false).
- `email()` — string must look like an email address.
- `url()` — string must look like a URL.
- `minLength(n)` — string length or array length ≥ n.
- `maxLength(n)` — string length or array length ≤ n.
- `min(n)` — number ≥ n.
- `max(n)` — number ≤ n.
- `pattern(re)` — string matches the RegExp.
- `sameAs(fieldName)` — value equals the named field in the same `MForm`; re-validates whenever that field changes.
- `isEmpty(value)` — helper that returns true when a value is considered empty (useful for custom rules).

## Examples

### Basic usage

```ts
import { required, email, minLength, maxLength, min, max, pattern, sameAs } from '@m3ui-vue/m3ui-vue'

// In a template: <MTextField name="email" :rules="[required(), email()]" />
// Custom message:
const noEmpty = required('This field is required')
const shortPass = minLength(8, 'Password must be at least 8 characters')
// sameAs re-checks confirmation when password changes:
const matchPass = sameAs('password', 'Passwords must match')
```

### Nuxt form with validation rules

```vue
<!-- nuxt -->
<script setup lang="ts">
import { required, email, minLength, sameAs } from '@m3ui-vue/m3ui-vue'
const emailVal = ref('')
const passwordVal = ref('')
const confirmVal = ref('')
function onSubmit(values: Record<string, unknown>) { console.log(values) }
</script>
<template>
  <MForm @submit="onSubmit">
    <MTextField v-model="emailVal" name="email" label="Email" :rules="[required(), email()]" />
    <MTextField v-model="passwordVal" name="password" label="Password" type="password" :rules="[required(), minLength(8)]" />
    <MTextField v-model="confirmVal" name="confirm" label="Confirm password" type="password" :rules="[required(), sameAs('password')]" />
    <MButton type="submit">Register</MButton>
  </MForm>
</template>
```
