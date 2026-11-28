---
name: emojiCategories
kind: constant
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: [allEmojis, randomEmoji, withSkinTone, toneableEmojis, skinTones, MEmojiSelector, MEmojiButton, MEmoji]
keywords: [emoji, emoji categories, emoji list, unicode emoji, emoji data, smileys, gestures, flags, emoji picker, categories, emotikony, kategorie emoji, lista emoji, uśmiechy, gesty, flagi, dane emoji, wybór emoji]
sources:
  - "pkg:src/data/emojis.ts"
  - "pkg:src/components/MEmojiSelector.vue"
  - "pkg:src/components/MEmojiButton.vue"
  - "pkg:src/__tests__/MEmojiSelector.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/data-display/MEmojiSelector.vue"
  - "packio:CLAUDE.md"
verified: { by: "v03-domain-helpers", at: "2026-11-28", method: "test-read" }
---

## Summary

`emojiCategories` is the library's Unicode emoji data: an array of eleven categories, each with an `id`, an English `label`, a Material Symbols `icon` and the list of `emojis`. It feeds `MEmojiSelector` and `MEmojiButton` and is exported so you can build your own emoji grids, filters and pools (source: pkg:src/data/emojis.ts:1-24; pkg:src/components/MEmojiSelector.vue:133).

## Usage

- Read it to build a custom picker, a reaction bar from one category, or to look up which category an emoji belongs to.
- Category ids, in order: `smileys`, `gestures`, `people`, `animals`, `nature`, `food`, `activities`, `travel`, `objects`, `symbols`, `flags`. `MEmojiSelector`'s `categories` prop and `MEmojiButton`'s `category` prop take these ids (source: pkg:src/data/emojis.ts:12-24; pkg:src/components/MEmojiSelector.vue:26-27; pkg:src/components/MEmojiButton.vue:23-37).
- `label` is English only; `MEmojiSelector` shows the locale's translated headings (`emojiCategory*` keys), so use `useLocale()` for names in your own UI (source: pkg:src/data/emojis.ts:4-10; lib@9a05736:CHANGELOG.md:588).
- Treat it as read-only data: do not push into the arrays.

## Returns

`EmojiCategory[]`, each `{ id: string, label: string, icon: string, emojis: string[] }`. The `icon` is a Material Symbols name (for a category tab) (source: pkg:src/data/emojis.ts:4-10).

At 1.6.0 (counted by running the data): smileys 166, gestures 61, people 302, animals 124, nature 75, food 133, activities 85, travel 171, objects 261, symbols 223, flags 269 emoji, 1870 in all (inferred from source: pkg:src/data/emojis.ts:12-24).

## Lifecycle and SSR

A static module-level constant, identical on the server and the client, so rendering it causes no hydration mismatch. The data was generated from Unicode's `emoji-test.txt` (Emoji 15) by `scripts/generate-emoji-data.mjs`; do not edit by hand. Emoji data is © Unicode, Inc. under the Unicode License v3 (included in the package's `dist/THIRD_PARTY_LICENSES.md`) (source: pkg:src/data/emojis.ts:1-2; lib@9a05736:CHANGELOG.md:589). Not auto-imported in Nuxt; import it from `@m3ui-vue/m3ui-vue` (source: nuxt:dist/module.mjs:60-64).

## Behavior

- Entries are final glyph strings, some with a variation selector (`☝️`) or several code points (ZWJ sequences, flags): treat them as strings, not characters (source: pkg:src/data/emojis.ts:12-24).
- Emoji appear in the data in their **un-toned** form; skin-tone variants are built with `withSkinTone` (source: pkg:src/data/emojis.ts:26-39).
- The `flags` category holds the plain flags first (chequered, triangular, rainbow, pirate...) and then the country flags (source: pkg:src/data/emojis.ts:23).
- `MEmojiSelector` filters the array by its `categories` ids; with none given it shows all, plus a "Recently used" section when `recent` is on (source: pkg:src/components/MEmojiSelector.vue:132-134; pkg:src/__tests__/MEmojiSelector.test.ts:35-39).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { emojiCategories } from '@m3ui-vue/m3ui-vue'

const food = emojiCategories.find((c) => c.id === 'food')!
</script>

<template>
  <span v-for="e in food.emojis.slice(0, 10)" :key="e">{{ e }}</span>
</template>
```

### Typical: a tiny picker from two categories

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { MIconButton, emojiCategories } from '@m3ui-vue/m3ui-vue'

const emit = defineEmits<{ pick: [emoji: string] }>()

const wanted = ['smileys', 'gestures']
const categories = emojiCategories.filter((c) => wanted.includes(c.id))
const activeId = ref(categories[0]!.id)
const active = computed(() => categories.find((c) => c.id === activeId.value)!)
</script>

<template>
  <div role="group" aria-label="Wybór emoji">
    <MIconButton
      v-for="c in categories"
      :key="c.id"
      :icon="c.icon"
      :label="c.label"
      :variant="c.id === activeId ? 'tonal' : 'standard'"
      @click="activeId = c.id"
    />
    <div class="grid grid-cols-8 gap-1">
      <button v-for="e in active.emojis" :key="e" type="button" class="h-10 text-2xl" @click="emit('pick', e)">{{ e }}</button>
    </div>
  </div>
</template>
```

### Advanced: find the category of an emoji

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { emojiCategories } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ emoji: string }>()

// A lookup built once: emoji string to category id
const index = new Map(emojiCategories.flatMap((c) => c.emojis.map((e) => [e, c.id] as const)))
const category = computed(() => index.get(props.emoji) ?? null)
</script>

<template>
  <span>{{ emoji }} · {{ category ?? 'spoza listy' }}</span>
</template>
```

### Packio

`MEmojiSelector` keeps "recently used" emoji and the skin tone in the browser's `localStorage` by default (`recent` and `skinTones` props). Packio's rule is that device state goes through `usePersistentState`; if an emoji picker is ever used on a screen, set `:recent="false"` and `:skin-tones="false"` or accept this library exception explicitly (source: pkg:src/components/MEmojiSelector.vue:90-106; packio:CLAUDE.md).

## Pitfalls

- Toned emoji are not in the array: `'👍🏽'` is not found by `includes`; look up the base form first (source: pkg:src/data/emojis.ts:26-39; pkg:src/components/MEmojiSelector.vue:109-112).
- The array is large (1870 entries): do not render it all in one go in a list without virtualization; `MEmojiSelector` is built for that (inferred from source: pkg:src/data/emojis.ts:12-24).
- Glyph support varies by device: Emoji 15 entries may show as a box on older systems.
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:60-64).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/data-display/MEmojiSelector.vue ; site: https://m3ui.dev/components/memojiselector. Emoji components since 0.1.10 (source: lib@9a05736:CHANGELOG.md:1278).
