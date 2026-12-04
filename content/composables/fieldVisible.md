---
name: fieldVisible
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.8.0"
covers: [isValueField, emptyValue, normalizeOptions]
related: [MFormRenderer, MFormBuilder, MForm]
keywords: [form schema, visiblewhen, conditional field, field visible, empty value, default value, normalize options, value field, json form, formularz ze schematu, pole warunkowe, widoczność pola, wartość pusta, opcje pola]
sources:
  - "pkg:src/components/MFormRenderer.vue:1-114"
  - "pkg:src/components/MFormRenderer.vue:185"
  - "pkg:src/components/MFormRenderer.vue:204"
  - "pkg:src/components/MFormRenderer.vue:239-241"
  - "pkg:src/components/MFormRenderer.vue:258"
  - "pkg:src/components/MFormBuilder.vue:12"
  - "pkg:src/index.ts:144"
  - "lib@63e26b0:CHANGELOG.md:83"
  - "nuxt:dist/module.mjs:63-70"
verified: { by: "loop-szukaj-dalej", at: "2026-12-04", method: "source-read" }
---

## Summary

The four helpers `MFormRenderer` uses on a `FormSchema`, exported for code that reads the same schema itself (a server that validates or stores the submitted values, a summary page, a custom renderer). `fieldVisible(field, values)` says whether a field shows for the current values (its `visibleWhen`); `isValueField(field)` whether it holds a value at all (headings and dividers don't); `emptyValue(field)` what it holds before anything is typed; `normalizeOptions(options)` turns a field's choices into `{ label, value }` objects (source: pkg:src/components/MFormRenderer.vue:82-114; pkg:src/index.ts:144). Added with `MFormRenderer` in 1.8.0 (source: lib@63e26b0:CHANGELOG.md:83).

## Usage

- `fieldVisible(f: FormFieldSchema, values: Record<string, unknown>): boolean` — `true` without `visibleWhen`; with one condition or an array, all must hold (source: pkg:src/components/MFormRenderer.vue:100-114).
- `isValueField(f: FormFieldSchema): boolean` — `false` only for `heading` and `divider` (source: pkg:src/components/MFormRenderer.vue:82-83).
- `emptyValue(f: FormFieldSchema): unknown` — the field's `default` when set, otherwise by type (source: pkg:src/components/MFormRenderer.vue:89-98).
- `normalizeOptions(options: FormFieldSchema['options']): FormFieldOption[]` — a plain string becomes `{ label: s, value: s }`; objects pass through; a missing list gives `[]` (source: pkg:src/components/MFormRenderer.vue:85-87).
- Rebuild what the form submits on the server: the values of fields that are value fields and visible, the way the renderer does (source: pkg:src/components/MFormRenderer.vue:258).

## Returns

- `fieldVisible`, `isValueField`: a `boolean`.
- `emptyValue`: `default` if it is not `undefined`; `false` for `checkbox` and `switch`; `min` (or `0`) for `slider`; `0` for `rating`; `null` for `number`, `select`, `autocomplete`, `radio`, `date` and `time`; `''` for the rest (source: pkg:src/components/MFormRenderer.vue:90-97).
- `normalizeOptions`: a new array of `FormFieldOption` (`{ label: string; value: string | number | boolean }`) (source: pkg:src/components/MFormRenderer.vue:11-15; pkg:src/components/MFormRenderer.vue:85-87).

## Lifecycle and SSR

Pure functions over plain JSON: no DOM, no reactivity, safe on the server and in workers. Not auto-imported in Nuxt (the module auto-imports only `use*` values): import them from `@m3ui-vue/m3ui-vue` (source: nuxt:dist/module.mjs:63-70).

## Behavior

- A condition holds when every key it sets holds: `filled` (empty means `null`, `undefined`, `''`, `false` or `[]`), `equals` and `notEquals` (strict `===`), `in` (`includes`) (source: pkg:src/components/MFormRenderer.vue:103-112).
- Conditions read `values[c.field]` only: a condition on a field that is itself hidden still sees that field's last value, because the renderer keeps it in `v-model` (inferred from source: pkg:src/components/MFormRenderer.vue:204; pkg:src/components/MFormRenderer.vue:258).
- `equals` with an object or array compares by reference, so it never matches a value from JSON; use `in` with primitives.
- The renderer fills a missing value with `emptyValue` on start, when `v-model` is replaced and when the schema's field names or types change; values already there are kept (source: pkg:src/components/MFormRenderer.vue:182-195).
- `MFormBuilder` uses `isValueField` and `normalizeOptions` for its editor, so the builder and renderer agree on which fields hold values and how choices look (source: pkg:src/components/MFormBuilder.vue:12; pkg:src/components/MFormBuilder.vue:163; pkg:src/components/MFormBuilder.vue:184; pkg:src/components/MFormBuilder.vue:196).

## Examples

### Minimal

```ts
import { emptyValue, fieldVisible, isValueField, normalizeOptions } from '@m3ui-vue/m3ui-vue'
import type { FormFieldSchema } from '@m3ui-vue/m3ui-vue'

const company: FormFieldSchema = { type: 'text', name: 'company', label: 'Firma', visibleWhen: { field: 'invoice', equals: true } }

fieldVisible(company, { invoice: false }) // false
isValueField({ type: 'divider' }) // false
emptyValue({ type: 'switch', name: 'invoice' }) // false
normalizeOptions(['A', { label: 'B', value: 2 }]) // [{ label: 'A', value: 'A' }, { label: 'B', value: 2 }]
```

### Typical: what the form submits, rebuilt on the server

```ts
import { fieldVisible, isValueField } from '@m3ui-vue/m3ui-vue'
import type { FormSchema } from '@m3ui-vue/m3ui-vue'

// The same rule as MFormRenderer: hidden fields and headings are not submitted
export function submittedValues(schema: FormSchema, values: Record<string, unknown>) {
  const out: Record<string, unknown> = {}
  for (const f of schema.fields) {
    if (f.name && isValueField(f) && fieldVisible(f, values)) out[f.name] = values[f.name]
  }
  return out
}
```

### Advanced: a read-only summary of a filled form

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MList, MListItem, fieldVisible, isValueField, normalizeOptions } from '@m3ui-vue/m3ui-vue'
import type { FormFieldSchema, FormSchema } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ schema: FormSchema; values: Record<string, unknown> }>()

function shown(f: FormFieldSchema) {
  const v = props.values[f.name!]
  // choices show their label, not the stored value
  const option = normalizeOptions(f.options).find((o) => o.value === v)
  return option?.label ?? (v == null || v === '' ? '—' : String(v))
}

const rows = computed(() => props.schema.fields.filter((f) => f.name && isValueField(f) && fieldVisible(f, props.values)))
</script>

<template>
  <MList>
    <MListItem v-for="f in rows" :key="f.name" :title="f.label ?? f.name" :subtitle="shown(f)" />
  </MList>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { emptyValue } from '@m3ui-vue/m3ui-vue'
import type { FormSchema } from '@m3ui-vue/m3ui-vue'

const { data: schema } = await useFetch<FormSchema>('/api/forms/contact')
// start values for a reset button of your own
const initial = computed(() => Object.fromEntries((schema.value?.fields ?? []).filter((f) => f.name).map((f) => [f.name!, emptyValue(f)])))
</script>

<template>
  <pre>{{ initial }}</pre>
</template>
```

## Pitfalls

- They are not filter helpers: `createFilter` and `filterRows` work on `MFilterBuilder`'s `FilterGroup`, these on `MFormRenderer`'s `FormSchema` (source: pkg:src/index.ts:144; pkg:src/index.ts:353).
- `fieldVisible` does not check that `c.field` exists: a typo in `visibleWhen.field` reads `undefined`, so `equals` never matches and the field stays hidden.
- `emptyValue` returns the schema's `default` object itself, not a copy: mutating the value you get changes the schema (source: pkg:src/components/MFormRenderer.vue:90).
- `normalizeOptions` keeps option objects as they are: `{ label: 'Tak', value: 'true' }` stores the string `'true'`, not `true`.

## Demo

- No page of its own; see https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MFormRenderer.vue ; site: https://m3ui.dev/components/inputs/mformrenderer.
