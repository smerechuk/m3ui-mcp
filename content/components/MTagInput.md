---
name: MTagInput
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTagInput }
related: [MTextField, MMultiAutocomplete, MMultiSelect, MChip]
keywords: [tag input, tags, chips input, token field, free text tags, enter to add, comma separated, multi value, enter]
sources:
  - "pkg:src/components/MTagInput.vue:24-81"
  - "pkg:src/components/MTagInput.vue:85-168"
  - "pkg:src/components/MTagInput.vue:210-212"
  - "pkg:src/components/MTagInput.vue:215-283"
  - "pkg:dist/api.json"
  - "lib@cdd6293:CHANGELOG.md:878"
  - "lib@cdd6293:CHANGELOG.md:1133"
  - "lib@cdd6293:CHANGELOG.md:1258"
  - "docs@e5c48b9:src/pages/components/inputs/MTagInput.vue"
verified: { by: "c01-inputs-fields", at: "2026-11-26", method: "source-read" }
---

## Summary

A field in which the user types free-form tags and adds each with Enter or a comma; the tags show as removable chips
inside the field and the bound value is a `string[]`. Backspace on an empty input removes the last tag.

## Usage

### When to use

- A list of free values the app cannot enumerate: keywords, labels, e-mail recipients, a batch of codes to look up.
- Typing a list: each Enter or comma adds one tag. Do not rely on pasting a comma-separated list: it keeps only the last
  part (see Pitfalls) (source: pkg:src/components/MTagInput.vue:145-154).
- Scanner input: a scanner that sends Enter after each code adds one tag per scan (inferred from source:
  pkg:src/components/MTagInput.vue:116-120).

### When not to use

- Choosing from a known set of options: `MMultiSelect` or `MMultiAutocomplete`.
- A single value: `MTextField`.
- Displaying or filtering by tags without typing: `MChip`.
- It stores plain strings only; objects with ids need the multi-select family.

## Anatomy and variants

- A wrapping chip row plus a text input inside one filled or outlined field, at least 56px high; chips are
  `secondary-container` pills with a close button (source: pkg:src/components/MTagInput.vue:173-200; pkg:src/components/MTagInput.vue:224-247).
- The label floats when the field is focused or has tags; `leadingIcon`, `hint`, `errorLabel` and `required` behave
  as in `MTextField` (source: pkg:src/components/MTagInput.vue:202-210; pkg:src/components/MTagInput.vue:265-282).
- Long tags are cut with an ellipsis and the full text is in a tooltip when cut (source: pkg:src/components/MTagInput.vue:230;
  lib@cdd6293:CHANGELOG.md:878).
- `clearable` shows a clear-all button at the right when there are tags (source: pkg:src/components/MTagInput.vue:269-277).

## Behavior

- **Adding**: Enter or a comma adds the trimmed text as a tag and clears the input; empty text is ignored
  (source: pkg:src/components/MTagInput.vue:98-100; pkg:src/components/MTagInput.vue:116-120).
- **Commas typed**: the comma key is caught on keydown and adds the tag (see Adding). When the comma arrives only through
  the input event (for instance from an on-screen keyboard that reports no key), every part before a comma is added and
  the rest stays in the input (source: pkg:src/components/MTagInput.vue:117-120; pkg:src/components/MTagInput.vue:132-143).
- **Pasting text that contains a comma** is intercepted: the browser paste is cancelled and every part, including the last
  one, is passed to the tag add function in a loop, with nothing left in the input
  (source: pkg:src/components/MTagInput.vue:145-154). Each call builds its new array from `modelValue`, which the parent
  updates only after the next render, so in the loop every call starts from the same old array and only the last part
  survives (inferred from source: pkg:src/components/MTagInput.vue:98-106; pkg:src/components/MTagInput.vue:150-152;
  reproduced with a minimal Vue runtime-core parent and child using the same pattern, not with the component itself).
- **Leaving the field** (blur) adds the text still in the input as a tag, so nothing typed is lost
  (source: pkg:src/components/MTagInput.vue:156-162).
- **Duplicates** are ignored silently, compared case-sensitively, unless `duplicates` is true (source: pkg:src/components/MTagInput.vue:101).
- **Limit**: with `maxTags` reached, new tags are rejected and the input becomes read-only (source: pkg:src/components/MTagInput.vue:96;
  pkg:src/components/MTagInput.vue:102; pkg:src/components/MTagInput.vue:258).
- **Removing**: the chip's close button, or Backspace in an empty input removes the last tag (source: pkg:src/components/MTagInput.vue:108-129).
- **v-model** emits a new array (never mutates the prop) on every add or removal; `debounced` repeats it `debounce` ms
  later when `debounce` is above 0 (source: pkg:src/components/MTagInput.vue:103-105; pkg:src/components/MTagInput.vue:110-113).
- **Enter never submits a form** from this field: the key is always prevented (source: pkg:src/components/MTagInput.vue:117-118).
- Clicking anywhere in the field focuses the input; the field is not focusable when `disabled` (source: pkg:src/components/MTagInput.vue:164-168; pkg:src/components/MTagInput.vue:222).
- The input hints a mobile keyboard `done` key and turns browser autocomplete off (source: pkg:src/components/MTagInput.vue:253-254).
- **Exposed**: `inputEl`, `focus()`, `blur()`, `select()`, `setSelectionRange()` (source: pkg:src/components/MTagInput.vue:210-212; lib@cdd6293:CHANGELOG.md:1133).
- The placeholder shows only while there are no tags, and with a label only while focused (source: pkg:src/components/MTagInput.vue:258).
- Validation: `rules`, `required`, `validateOn` (default `blur`), `validateDebounce`, `name`, `error` (boolean or message), `errorLabel`, `validate()`, `resetValidation()`, payload-less `blur` (fires when focus leaves the root). `required` means a non-empty array; the rules receive the array of tags. `name` is not rendered to the DOM (source: pkg:src/components/MTagInput.vue:52-69; pkg:src/components/MTagInput.vue:100-120).
- `maxTags` makes the input `readonly` once reached (it stays focusable, there is no message), and `Backspace` on an empty input removes the last tag (source: pkg:src/components/MTagInput.vue:137; pkg:src/components/MTagInput.vue:162-164; pkg:src/components/MTagInput.vue:301).

## Styling

- M3 tokens inside the component, as for the other fields (`surface-container-highest`, `outline`, `primary`, `error`,
  `secondary-container` for chips) (source: pkg:src/components/MTagInput.vue:173-200; pkg:src/components/MTagInput.vue:227-229).
- `fieldBg` sets the outlined label cut-out color; otherwise it is detected from ancestors (source: pkg:src/components/MTagInput.vue:57-60; pkg:src/components/MTagInput.vue:91).
- A disabled field hides the chips' close buttons and dims them (source: pkg:src/components/MTagInput.vue:228; pkg:src/components/MTagInput.vue:233).
- `class`, `style` and `data-*` go to the root `<div>`; since 1.11.0 every other attribute (`id`, `aria-*`, `inputmode`, native listeners) goes to the text `<input>` (source: pkg:src/components/MTagInput.vue:122; pkg:src/components/MTagInput.vue:247; pkg:src/components/MTagInput.vue:285).
- Layout contract: root `div.flex.flex-col.gap-1` (receives `class`/`style`; fills a block parent), the field is `flex min-h-[56px] w-full min-w-0 flex-wrap gap-1.5`, so tags wrap and the field grows taller. Each tag chip is `max-w-full min-w-0` with a `truncate`d label; the inner `<input>` is `min-w-[60px] flex-1` and shares the last line with the tags (source: pkg:src/components/MTagInput.vue:209-210; pkg:src/components/MTagInput.vue:247-307).

## Accessibility

- Each chip's close button is named "Remove <tag>" from the locale key `remove`; the clear-all button uses `clear`
  (source: pkg:src/components/MTagInput.vue:232; pkg:src/components/MTagInput.vue:270; lib@cdd6293:CHANGELOG.md:1258).
- The `<label>` has no `for` tie to the input and the input has no `aria-label`, so the field may have no accessible
  name for assistive technology; give it a `placeholder` and visible text nearby, or set `aria-label` on `inputEl`
  after mount (inferred from source: pkg:src/components/MTagInput.vue:249-267).
- Tags are not announced when added; show the count in text if it matters (inferred from source: pkg:src/components/MTagInput.vue:98-106).
- Error text is a plain `<p>`, without `aria-invalid` (inferred from source: pkg:src/components/MTagInput.vue:280).

## SSR / Nuxt

Renders the same HTML on the server (source: pkg:src/components/MTagInput.vue:215-283). Auto-imported as `<MTagInput>`.
- `useId()` supplies the trigger `id` and the message id (stable in Nuxt); since 1.11.0 the `<label>` is tied to the input with `for` (your own `id` if you pass one, else the `useId()` one), which is the same on server and client. `placeholder` is only evaluated reactively and has no browser-dependent output (source: pkg:src/components/MTagInput.vue:122; pkg:src/components/MTagInput.vue:260; pkg:src/components/MTagInput.vue:311).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTagInput } from '@m3ui-vue/m3ui-vue'

const tags = ref<string[]>([])
</script>

<template>
  <MTagInput v-model="tags" label="Tags" />
</template>
```

### Typical: limits, hint and duplicate-aware list

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MTagInput } from '@m3ui-vue/m3ui-vue'

const keywords = ref<string[]>([])
const tooMany = computed(() => keywords.value.length >= 5)
</script>

<template>
  <MTagInput
    v-model="keywords"
    label="Keywords"
    placeholder="Type and press Enter"
    variant="outlined"
    leading-icon="sell"
    :max-tags="5"
    clearable
    :hint="tooMany ? 'The limit of five tags is reached' : 'Enter or a comma adds a tag'"
  />
</template>
```

### Advanced: validate each tag on the way in, emit a debounced list

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MTagInput } from '@m3ui-vue/m3ui-vue'

const emit = defineEmits<{ recipients: [list: string[]] }>()

const emails = ref<string[]>([])
const bad = computed(() => emails.value.filter((e) => !/^\S+@\S+\.\S+$/.test(e)))
</script>

<template>
  <MTagInput
    v-model="emails"
    label="Recipients"
    variant="outlined"
    leading-icon="group"
    :debounce="500"
    :error="bad.length > 0"
    :error-label="`Invalid addresses: ${bad.join(', ')}`"
    @debounced="emit('recipients', $event)"
  />
</template>
```

### Scenario: batch of codes from a scanner

```vue
<!-- nuxt -->
<script setup lang="ts">
const codes = defineModel<string[]>({ default: () => [] })
</script>

<template>
  <MTagInput
    v-model="codes"
    label="EAN or SKU codes"
    placeholder="Scan a code"
    variant="outlined"
    leading-icon="barcode_scanner"
    clearable
    hint="The scanner ends each code with Enter, so every code becomes its own tag"
  />
</template>
```

## Pitfalls

- A tag is added only on Enter, a comma or blur. A space does not separate tags, so a pasted list separated by spaces
  or newlines becomes one tag (source: pkg:src/components/MTagInput.vue:116-120; pkg:src/components/MTagInput.vue:145-154).
- Pasting text without a comma uses the browser's normal paste into the input; the tag appears on Enter or blur
  (source: pkg:src/components/MTagInput.vue:147-148).
- Pasting a comma-separated list (`a,b,c`) adds only the last part (`c`) next to the tags that were already there; the
  earlier parts are lost (inferred from source: pkg:src/components/MTagInput.vue:98-106; pkg:src/components/MTagInput.vue:149-152).
  When a pasted list is needed, take it in a separate `MTextField` (or `multiline`) and split it in your own code into
  one `v-model` update of the whole array.
- Duplicates are dropped with no event and no message; compare case-insensitively yourself if "Abc" and "abc" are the
  same to you (source: pkg:src/components/MTagInput.vue:101).
- There is no `add` or `remove` event, only `update:modelValue`; diff the arrays when you need to know which tag changed
  (source: pkg:dist/api.json).
- Do not mutate the array you pass: the component copies on change and treats the prop as the source of truth
  (source: pkg:src/components/MTagInput.vue:103; pkg:src/components/MTagInput.vue:109-110).
- Typing a tag that fails your validation still adds it; reject it by filtering the emitted array
  (inferred from source: pkg:src/components/MTagInput.vue:98-106).
- Changing `debounce` after setup has no effect (inferred from source: pkg:src/components/MTagInput.vue:93).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mtaginput
- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MTagInput.vue
- Used by example apps: travel.
