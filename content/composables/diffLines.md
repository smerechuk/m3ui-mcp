---
name: diffLines
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.6.1"
covers: [diffWords, diffStats]
related: [MDiffViewer]
keywords: [diff, difflines, diffwords, diffstats, text diff, line diff, word diff, comparison, compare, porównanie tekstu, różnice, zmiany]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

Text diff utilities exported from `MDiffViewer`. Use these when you need the diff data without the visual component.

- `diffLines(oldText, newText)` — Myers line diff; returns `DiffLine[]` with `type` (`'equal'|'added'|'removed'`), `oldLine`, `newLine`, and `text`.
- `diffWords(oldLine, newLine)` — word-level diff of two strings; returns `DiffToken[]` with `type` and `text`.
- `diffStats(lines)` — counts `{ added, removed }` from a `diffLines` result.

No dependencies: these are plain functions, no editor required.

## Examples

### Example 1

```ts
import { diffLines, diffWords, diffStats } from '@m3ui-vue/m3ui-vue'

const lines = diffLines('hello world\nfoo', 'hello earth\nfoo\nbar')
const stats = diffStats(lines) // { added: 2, removed: 1 }

// Word-level diff of a changed line:
const changed = lines.find(l => l.type !== 'equal')
if (changed) {
  const tokens = diffWords(changed.text ?? '', changed.text ?? '')
}
```

### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
import { diffLines } from '@m3ui-vue/m3ui-vue'

const diff = diffLines('hello\nworld', 'hello\nVue')
</script>
<template>
  <MDiffViewer :original="'hello\\nworld'" :modified="'hello\\nVue'" />
</template>
```

### Word-level diff and stats

```ts
<script setup lang="ts">
import { diffWords, diffStats } from '@m3ui-vue/m3ui-vue'

const oldText = 'The quick brown fox'
const newText = 'The slow green fox'
const wordDiff = diffWords(oldText, newText)
const stats = diffStats(wordDiff)
// { added: 2, removed: 2, unchanged: 2 }
console.log(stats)
</script>
```
