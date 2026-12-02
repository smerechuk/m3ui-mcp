---
name: randomEmoji
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: caveats
since: null
related: [allEmojis, emojiCategories, withSkinTone, MEmojiButton, MEmoji, MEmojiSelector]
keywords: [random emoji, emoji pick, surprise, avatar placeholder, shuffle, emoji generator, losowe emoji, losuj emoji, awatar, niespodzianka, generator emoji, losowanie]
sources:
  - "pkg:src/data/emojis.ts"
  - "pkg:src/components/MEmojiSelector.vue"
  - "pkg:src/components/MEmojiButton.vue"
  - "pkg:src/__tests__/MEmojiSelector.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/components/data-display/MEmojiSelector.vue"
verified: { by: "v03-domain-helpers", at: "2026-11-28", method: "source-read" }
---

## Summary

`randomEmoji(from?)` returns one random emoji: from the given array, or from `allEmojis` when none is passed. `MEmojiButton` uses it to change its emoji on hover (source: pkg:src/data/emojis.ts:43-46; pkg:src/components/MEmojiButton.vue:44-46).

## Usage

- Call it from an event handler or after mount, never directly in a template or in setup code that also runs on the server (see Lifecycle and SSR).
- Pass a pool to limit the choice: `randomEmoji(emojiCategories.find((c) => c.id === 'animals')!.emojis)`, or your own short list (source: pkg:src/data/emojis.ts:43-46; pkg:src/components/MEmojiButton.vue:34-41).
- It picks uniformly with `Math.random()`: no seed, no "different from last time" guarantee (source: pkg:src/data/emojis.ts:44-45).

## Returns

`string`: the chosen emoji (an element of the pool) (source: pkg:src/data/emojis.ts:43-46).

## Lifecycle and SSR

- **Not deterministic**: the server and the browser would choose different emoji, so calling it during server render produces a hydration mismatch. Call it in `onMounted`, in an event handler, or use a seeded pick (see `allEmojis`, advanced example) (inferred from source: pkg:src/data/emojis.ts:44-45).
- No other side effects or browser APIs. Not auto-imported in Nuxt: import it from `@m3ui-vue/m3ui-vue` (source: pkg:src/index.ts:314; nuxt:dist/module.mjs:65-69).

## Behavior

- Picks `pool[Math.floor(Math.random() * pool.length)]` (source: pkg:src/data/emojis.ts:44-45).
- An empty array has no element: the result is `undefined` although the type says `string` (inferred from source: pkg:src/data/emojis.ts:43-46).
- The result is a plain base emoji; apply `withSkinTone` yourself if it should be toned (source: pkg:src/data/emojis.ts:32-39).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { randomEmoji } from '@m3ui-vue/m3ui-vue'

const emoji = ref('🙂')   // same on server and client
onMounted(() => { emoji.value = randomEmoji() })
</script>

<template>
  <span>{{ emoji }}</span>
</template>
```

### Typical: a "surprise me" button limited to one category

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, emojiCategories, randomEmoji } from '@m3ui-vue/m3ui-vue'

const animals = emojiCategories.find((c) => c.id === 'animals')!.emojis
const picked = ref('🐶')
</script>

<template>
  <span class="text-5xl" aria-live="polite">{{ picked }}</span>
  <MButton variant="tonal" icon="shuffle" @click="picked = randomEmoji(animals)">Losuj zwierzaka</MButton>
</template>
```

### Advanced: avoid repeating the same emoji

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, randomEmoji } from '@m3ui-vue/m3ui-vue'

const pool = ['🎉', '🚀', '✅', '📦', '🧠', '🙌']
const last = ref('')

function next() {
  let e = randomEmoji(pool)
  // A few retries are enough for a pool of more than one
  for (let i = 0; i < 5 && e === last.value; i++) e = randomEmoji(pool)
  last.value = e
}
</script>

<template>
  <MButton @click="next">Dalej {{ last }}</MButton>
</template>
```

### Scenario: practical usage

Do not use random emoji to signal status on warehouse screens; use `useToast` text and icons. Randomness fits at most a playful empty state.

## Pitfalls

- Hydration mismatch when used during server rendering (see above).
- `randomEmoji([])` returns `undefined` (inferred from source: pkg:src/data/emojis.ts:43-46).
- The pool may include glyphs a device cannot draw (Emoji 15 on old systems).
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:65-69).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/data-display/MEmojiSelector.vue (the component the data belongs to). `MEmojiButton` is the in-library use (source: pkg:src/components/MEmojiButton.vue:44-46).
