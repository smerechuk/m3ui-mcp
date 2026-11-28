---
name: allEmojis
kind: constant
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: [emojiCategories, randomEmoji, withSkinTone, toneableEmojis, MEmojiButton, MEmojiSelector, MEmoji]
keywords: [all emojis, emoji list, flat emoji array, emoji pool, unicode emoji, random pool, emoji data, wszystkie emoji, lista emoji, płaska lista, zestaw emoji, losowe emoji, dane emoji]
sources:
  - "pkg:src/data/emojis.ts"
  - "pkg:src/components/MEmojiSelector.vue"
  - "pkg:src/components/MEmojiButton.vue"
  - "pkg:src/__tests__/MEmojiSelector.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/data-display/MEmojiSelector.vue"
verified: { by: "v03-domain-helpers", at: "2026-11-28", method: "source-read" }
---

## Summary

`allEmojis` is one flat array with every emoji of `emojiCategories`, in category order. It is the default pool of `randomEmoji` and of `MEmojiButton` (source: pkg:src/data/emojis.ts:41-46; pkg:src/components/MEmojiButton.vue:36-40).

## Usage

- Use it as a pool for random picks, for membership checks (`allEmojis.includes(x)`), or to count what the library ships. For per-category work use `emojiCategories`.
- It is derived (`emojiCategories.flatMap(c => c.emojis)`) when the module loads, so it is always in sync with the categories (source: pkg:src/data/emojis.ts:41).
- Read-only: do not mutate it; `randomEmoji()` and `MEmojiButton` read the same array (source: pkg:src/data/emojis.ts:41-46).

## Returns

`string[]`: 1870 emoji strings at 1.6.0 (counted by running the data; the number changes with the Unicode data). Skin-tone variants are not in it (source: pkg:src/data/emojis.ts:26-41).

## Lifecycle and SSR

Static, built once at import time; identical on the server and the client. Not auto-imported in Nuxt: import it from `@m3ui-vue/m3ui-vue` (source: pkg:src/index.ts:302; nuxt:dist/module.mjs:60-64).

## Behavior

- Order follows `emojiCategories`: smileys first, country flags last (source: pkg:src/data/emojis.ts:12-24; pkg:src/data/emojis.ts:41).
- The same emoji does not appear twice unless Unicode lists it in two categories (inferred from source: pkg:src/data/emojis.ts:12-24).
- Using a slice for a small pool: `allEmojis.slice(0, 50)` is only smileys; slice by category, not by position (inferred from source: pkg:src/data/emojis.ts:41).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { allEmojis } from '@m3ui-vue/m3ui-vue'

const count = allEmojis.length
</script>

<template>
  <p>{{ count }} emoji w bibliotece</p>
</template>
```

### Typical: check that a user-entered avatar is a known emoji

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { allEmojis, MEmoji } from '@m3ui-vue/m3ui-vue'

const model = defineModel<string>({ default: '🙂' })
const known = computed(() => allEmojis.includes(model.value))
</script>

<template>
  <MEmoji :emoji="known ? model : '🙂'" :size="40" />
  <p v-if="!known" class="text-error">To nie jest emoji z listy.</p>
</template>
```

### Advanced: a deterministic pick (no hydration mismatch)

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { allEmojis } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ seed: string }>()

// A random pick differs between server and browser; a hash of a stable id does not
const emoji = computed(() => {
  let h = 0
  for (const ch of props.seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return allEmojis[h % allEmojis.length]!
})
</script>

<template>
  <span>{{ emoji }}</span>
</template>
```

## Pitfalls

- A big array: do not render all of it at once in a plain list (inferred from source: pkg:src/data/emojis.ts:41).
- Modifier-toned forms are missing: `allEmojis.includes('👍🏽')` is `false`; use `toneableEmojis` and `withSkinTone` (source: pkg:src/data/emojis.ts:26-39).
- The array is created at import: tree-shaking cannot drop the emoji data if you import it, and it is a substantial part of a bundle that uses it (inferred from source: pkg:src/data/emojis.ts:12-24).
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:60-64).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/data-display/MEmojiSelector.vue (the component the data belongs to).
