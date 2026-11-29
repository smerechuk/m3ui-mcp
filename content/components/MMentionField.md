---
name: MMentionField
category: undocumented
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MMentionField }
related: [MTextField, MRichTextEditor, MForm]
keywords: [mention, tag, at mention, hashtag, autocomplete, composer, chat, comment, wzmianki, tagi, komentarz, czat, automatyczne uzupełnianie, wyzwalacz]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

`MMentionField` is a text field that opens a pick list when you type a trigger character (`@`, `#`, or any character configured in `sources`). Items come from a static array or an async `search(query, signal)` function (debounced, aborted on change). Arrow keys navigate, Enter or Tab picks (Escape closes). The raw text is `v-model`; the picked items still present in the text are `v-model:mentions` with their ids. Multi-line by default. Built on `MTextField` (source: pkg:dist/api.json).

## Usage

### When to use

- Chat composer or comment box with @user mentions or #tag lookup.
- Rich-text-lite fields where links to entities (users, issues, tasks) are embedded as plain text.

### When not to use

- Full rich text with formatting (bold, links, images): use `MRichTextEditor`.
- Plain autocomplete without trigger characters: use `MAutocomplete`.

## Behavior
**`modelValue`** (required `string`): the plain text value.

**`mentions`** (`MentionRef[]`): the picked items still in the text (`v-model:mentions`): `[{ trigger, id, label }]`.

**`sources`** (required `MentionSource[]`): trigger definitions — `{ trigger: '@', items: [...] }` for static or `{ trigger: '@', search: async (q, signal) => [...] }` for async.

**`multiline`** (`boolean`, default `true`): textarea mode. Set to `false` for a single-line field.

**`autoGrow`** / **`maxRows`**: auto-grow with content.

**`debounce`** (`number`, default `200`): delay before calling `search`.

Supports `MForm` integration via `name`, `rules`, `validateOn`, `validateDebounce`, `required`.

**`#item` slot**: `{ item, source, active }` — customise how each suggestion looks.

Exposed: `focus()`, `insert(text)`.

**Important**: keys used while the list is open (arrows, Enter, Tab) are `preventDefault`ed before your `@keydown` sees them. A composer that sends on Enter should check `e.defaultPrevented` first.

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMentionField } from '@m3ui-vue/m3ui-vue'

const text = ref('')
const mentions = ref([])

const sources = [
  {
    trigger: '@',
    items: [
      { id: '1', label: 'Alice' },
      { id: '2', label: 'Bob' },
    ],
  },
]
</script>

<template>
  <MMentionField
    v-model="text"
    v-model:mentions="mentions"
    :sources="sources"
    label="Comment"
  />
</template>
```


### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
const text = ref('')
const users = [
  { id: '1', label: 'Alice' },
  { id: '2', label: 'Bob' },
]
</script>
<template>
  <MMentionField v-model="text" :sources="[{ trigger: '@', items: users }]" label="Comment" />
</template>
```


### Multi-trigger with users and tags

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMentionField } from '@m3ui-vue/m3ui-vue'

const text = ref('')
const sources = [
  { trigger: '@', items: [{ id: '1', label: 'Alice' }, { id: '2', label: 'Bob' }] },
  { trigger: '#', items: [{ id: 'bug', label: 'bug' }, { id: 'feature', label: 'feature' }] },
]
</script>
<template>
  <MMentionField v-model="text" :sources="sources" label="Write a comment" />
</template>
```

## Pitfalls
- The trigger character must appear at the start of a word (after a space or at the start of the text); mid-word triggers are ignored.
- Items still in the text are tracked automatically as text changes (deletions remove them from `mentions`).
- For async sources, the request is aborted when the query changes, preventing stale results.

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
