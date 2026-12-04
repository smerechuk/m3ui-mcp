---
name: MFormBuilder
category: inputs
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
  - "pkg:src/components/MFormBuilder.vue:63-130"
verified:
  by: "R2"
  at: "2026-12-02"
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

Exposed: `add(type)` to add a field of the given type programmatically (inserted after the selected field, at the end when none is selected); `select(index)` to focus a field in the editor.

- The schema is rebuilt from `modelValue` only when it is not the object the builder emitted last; every edit emits a new `FormSchema` and drops a property that became empty. Changing a label renames `name` automatically while the name still equals the slug of the old label; names stay unique with a numeric suffix (source: pkg:src/components/MFormBuilder.vue:63-130).
- Options of `select`, `radio` and `autocomplete` are edited as text, one per line; `label=value` sets a separate value (numeric values become numbers). Only the first `visibleWhen` condition (with `equals`) is editable (source: pkg:src/components/MFormBuilder.vue:160-208).
- The settings pane edits label, description (headings), name, required, placeholder, hint, options, min/max/step, `minLength`/`maxLength`, `pattern` with `patternMessage`, rows, width and one `visibleWhen` condition. `default`, `icon`, `disabled` and custom `rules` have no UI; keys in a stored schema are preserved (the edit merges the patch) but cannot be changed there (source: pkg:src/components/MFormBuilder.vue:115-130; pkg:src/components/MFormBuilder.vue:317-360).

## Styling

- Layout contract: the root is `div.m3-form-builder` with a container-query class, `rounded-xl border border-outline-variant bg-surface`, and an unscoped base-layer rule makes it `display: flex; flex-direction: column; overflow: hidden`. The panes are `min-h-0 flex-1`, so they scroll internally only when the parent gives the builder a definite height (for example `h-[640px]`); in an auto-height parent it grows with its content. `class`/`style` fall through to that root (source: pkg:src/components/MFormBuilder.vue:246-256; pkg:src/components/MFormBuilder.vue:274-276; pkg:src/components/MFormBuilder.vue:405-416).
- The three editor columns (palette 13rem, field list, settings 19rem) appear only when the builder's own width reaches the 3xl container size (48rem); narrower, the panes stack. It is a container query, not a viewport breakpoint (source: pkg:src/components/MFormBuilder.vue:256-259; pkg:src/components/MFormBuilder.vue:311).

## SSR / Nuxt

- No browser API runs in setup or render; the clipboard is used only in the JSON-tab copy handler (inside try/catch). Field ids come from a per-instance counter starting at 0, the same on server and client (source: pkg:src/components/MFormBuilder.vue:63-71; pkg:src/components/MFormBuilder.vue:219-225).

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

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MFormBuilder.vue and https://m3ui.dev/components/inputs/mformbuilder