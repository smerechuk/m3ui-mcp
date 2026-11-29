---
name: MDiffViewer
category: undocumented
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDiffViewer }
related: [MCodeEditor, MRichTextEditor]
keywords: [diff, compare, text diff, side by side, unified, changes, code review, diff viewer, porównanie tekstu, zmiany, podgląd różnic, recenzja kodu, diff kodu]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

`MDiffViewer` shows what changed between two texts: side by side or unified, with changed words highlighted inside changed lines, line numbers, added/removed counts, and long unchanged stretches folded behind "Show N unchanged lines". No dependencies — uses its own Myers line and word diff algorithm. Below `breakpoint` (its own width) the split view switches to unified (source: pkg:dist/api.json).

Covered helpers: `diffLines(a, b)`, `diffWords(a, b)`, `diffStats(a, b)` — importable standalone for server-side use.

## Usage

### When to use

- Code review or PR diff displays.
- Showing configuration or document changes in an audit log.
- Before/after comparison of any text content.

### When not to use

- Interactive editing with tracked changes: use `MRichTextEditor`.
- Large binary files or image diffs: not supported.

## Behavior
**`original`** (required `string`): the text before the change.

**`modified`** (required `string`): the text after the change.

**`mode`** (`'split' | 'unified'`, default `'split'`): view mode; `v-model:mode` to control it.

**`toggle`** (`boolean`, default `true`): show the split/unified toggle button in the header.

**`context`** (`number`, default `3`): unchanged lines kept around each change. `-1` never folds.

**`wordDiff`** (`boolean`, default `true`): highlight changed words inside changed lines.

**`lineNumbers`** (`boolean`, default `true`): show line numbers.

**`originalLabel`** / **`modifiedLabel`** (`string`): labels in the header (file names, version tags).

**`maxHeight`** (`string`): CSS max-height with internal scrolling.

**`#header` slot**: `{ added, removed }` — custom header with counts.

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDiffViewer } from '@m3ui-vue/m3ui-vue'

const original = ref('Hello\nWorld')
const modified = ref('Hello\nVue World')
const mode = ref<'split' | 'unified'>('split')
</script>

<template>
  <MDiffViewer
    :original="original"
    :modified="modified"
    v-model:mode="mode"
    original-label="v1.0"
    modified-label="v2.0"
  />
</template>
```


### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
const oldText = ref('Hello world')
const newText = ref('Hello Vue world')
</script>
<template>
  <MDiffViewer :original="oldText" :modified="newText" />
</template>
```


### Word-level diff in unified mode

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDiffViewer } from '@m3ui-vue/m3ui-vue'

const v1 = ref('const x = 1\nconst y = 2')
const v2 = ref('const x = 10\nconst z = 3')
const mode = ref<'split' | 'unified'>('unified')
</script>
<template>
  <MDiffViewer :original="v1" :modified="v2" v-model:mode="mode" :word-diff="true" />
</template>
```

## Pitfalls
- `diffLines`, `diffWords` and `diffStats` are pure functions — use them on the server or in workers without the component.
- The diff algorithm is Myers (standard line diff), with word-level highlighting as a secondary pass.
- For very large texts (> 10k lines), consider splitting the content or using `maxHeight` to avoid layout issues.

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
