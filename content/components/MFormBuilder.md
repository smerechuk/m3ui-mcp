---
name: MFormBuilder
category: undocumented
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.8.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFormBuilder }
related: [MFormRenderer, MForm]
keywords: [form builder, form designer, drag and drop, no code, low code, schema, visual editor, kreator formularzy, projektant formularzy, przeciągnij i upuść, bez kodu, edytor wizualny]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

`MFormBuilder` is a visual drag-and-drop form designer. Add fields from a palette (after the currently selected one), drag them into order, and edit each field's label, name, required flag, placeholder, help text, choices, width (`full`, `half`, `third`, `two-thirds`), length and pattern rules, and `visibleWhen` conditions. The Preview tab renders the form with `MFormRenderer` and shows what it would submit. The `v-model` is a `FormSchema` (plain JSON), the same type `MFormRenderer` uses: store it in a database, send it to a backend, or render it anywhere. Not an M3 spec component.

## Usage

### When to use

- Giving end-users or admins the ability to design their own forms without writing code.
- Building a form template library in a CMS or no-code platform.

### When not to use

- Forms built by developers at compile time: write them with `MForm` + individual fields for full control.

## Behavior
`modelValue`: `FormSchema` (default `{ fields: [] }`) — the form being designed. Emits `update:modelValue` on every change. `types`: `FormFieldType[]` — which field types appear in the palette and in what order; all are shown by default.

Exposed: `add(type)` to append a field of the given type programmatically; `select(index)` to focus a field in the editor.

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFormBuilder, MFormRenderer } from '@m3ui-vue/m3ui-vue'
import type { FormSchema } from '@m3ui-vue/m3ui-vue'

const schema = ref<FormSchema>({ fields: [] })
</script>

<template>
  <div class="flex gap-6">
    <MFormBuilder v-model="schema" class="w-1/2" />
    <MFormRenderer :schema="schema" class="w-1/2" />
  </div>
</template>
```


### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
import type { FormSchema } from '@m3ui-vue/m3ui-vue'
const schema = ref<FormSchema>({ fields: [] })
function onSave(s: unknown) { console.log('Schema saved', s) }
</script>
<template>
  <MFormBuilder v-model="schema" />
</template>
```


### Pre-loading an existing schema

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFormBuilder } from '@m3ui-vue/m3ui-vue'
import type { FormSchema } from '@m3ui-vue/m3ui-vue'

const schema = ref<FormSchema>({
  fields: [
    { name: 'firstName', label: 'Full name', type: 'text', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true },
  ],
})
</script>
<template>
  <MFormBuilder v-model="schema" />
</template>
```

## Pitfalls
- `MFormBuilder` and `MFormRenderer` share the `FormSchema` type: design with the builder, store the JSON, render it anywhere with the renderer.
- `types` lets you restrict the palette to the field types your platform supports (e.g. remove `phone` or `rating` if they're not relevant).
- The Preview tab inside the builder already shows a live `MFormRenderer`, so users can test the form before saving it.

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
