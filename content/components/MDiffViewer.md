---
name: MDiffViewer
category: editors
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
  - "pkg:src/components/MDiffViewer.vue:1-234"
  - "pkg:src/composables/textDiff.ts:1-106"
  - "pkg:src/index.ts:1-382"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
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

## Styling

- **Layout**: the single root is `<div dir="ltr" class="m3-diff overflow-hidden rounded-md border ...">` (class/style fall through); it has no height of its own. The diff body is `overflow-auto font-mono text-[13px] leading-5` with an inline `max-height` from the `maxHeight` prop, so it only scrolls internally when `maxHeight` is set; otherwise it grows with the content (source: pkg:src/components/MDiffViewer.vue:42; pkg:src/components/MDiffViewer.vue:148; pkg:src/components/MDiffViewer.vue:171).

## SSR / Nuxt

- No `<ClientOnly>` needed and no hydration mismatch: `width` starts at `0`, so the server and the first client render both show the `mode` view and no split/unified toggle (`toggle` needs `width >= breakpoint`); after mount a `ResizeObserver` measures the root and a narrow container then switches `split` to `unified` and the toggle appears (a one-frame layout change) (source: pkg:src/components/MDiffViewer.vue:51; pkg:src/components/MDiffViewer.vue:54; pkg:src/components/MDiffViewer.vue:131-138; pkg:src/components/MDiffViewer.vue:162-163).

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
- `diffLines(a, b)`, `diffWords(a, b)` and `diffStats(diff)` are pure functions exported from the main entry (not a sub-entry), usable on the server or in workers without the component. `diffStats` takes the `DiffLine[]` returned by `diffLines`, not two strings (source: pkg:src/composables/textDiff.ts:65; pkg:src/composables/textDiff.ts:86; pkg:src/composables/textDiff.ts:104; pkg:src/index.ts:200-201).
- The diff algorithm is Myers (standard line diff), with word-level highlighting as a secondary pass.
- The diff is computed synchronously in a `computed` over `original`/`modified` (a simple Myers O(ND) implementation), so very large or very different texts block the main thread on every change; use `maxHeight` to scroll inside the viewer, and precompute with `diffLines` in a worker if needed (source: pkg:src/components/MDiffViewer.vue:60-61; pkg:src/components/MDiffViewer.vue:171; pkg:src/composables/textDiff.ts:25-32).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/editors/MDiffViewer.vue and https://m3ui.dev/components/editors/mdiffviewer