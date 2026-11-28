---
name: withSkinTone
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "0.9.0"
related: [toneableEmojis, skinTones, emojiCategories, allEmojis, randomEmoji, MEmojiSelector, MEmoji]
keywords: [skin tone, fitzpatrick, emoji modifier, emoji tone, hand emoji, thumbs up, diversity, tone variant, odcień skóry, ton skóry, emoji z odcieniem, modyfikator emoji, kciuk w górę, różnorodność]
sources:
  - "pkg:src/data/emojis.ts"
  - "pkg:src/components/MEmojiSelector.vue"
  - "pkg:src/components/MEmojiButton.vue"
  - "pkg:src/__tests__/MEmojiSelector.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/data-display/MEmojiSelector.vue"
verified: { by: "v03-domain-helpers", at: "2026-11-28", method: "test-read" }
---

## Summary

`withSkinTone(emoji, tone)` returns the emoji with a Fitzpatrick skin tone applied (`tone` 1 to 5, light to dark), or the emoji unchanged when `tone` is 0 or out of range, or when the emoji does not take a tone. `MEmojiSelector` uses it for its tone picker and for showing every toneable emoji in the chosen tone (source: pkg:src/data/emojis.ts:32-39; pkg:src/components/MEmojiSelector.vue:108; pkg:src/__tests__/MEmojiSelector.test.ts:93-103).

## Usage

- Use it on the **base** (un-toned) emoji from `emojiCategories` or `allEmojis`, with the tone the user chose; remember the choice yourself (store only the number 0-5).
- `tone: 0` means no tone and is the way to "reset" (source: pkg:src/data/emojis.ts:32-34).
- Check `toneableEmojis.has(emoji)` to know whether to offer a tone control at all (source: pkg:src/data/emojis.ts:26-30).

## Returns

`string`: the toned emoji, or the input as it was (source: pkg:src/data/emojis.ts:33-39).

## Lifecycle and SSR

Pure and synchronous, no browser APIs; same result on the server and the client. Not auto-imported in Nuxt: import it from `@m3ui-vue/m3ui-vue` (source: pkg:src/index.ts:302; nuxt:dist/module.mjs:60-64).

## Behavior

- Looks up `skinTones[tone - 1]`; a missing modifier (tone 0, 6, negative, fractions) or an emoji not in `toneableEmojis` returns the emoji unchanged (source: pkg:src/data/emojis.ts:33-35).
- The modifier goes right after the first code point; a variation selector (`U+FE0F`) that followed it is dropped, and the rest of a sequence stays: `☝️` with tone 3 becomes `☝🏽`, and `🕵️‍♀️` with tone 1 becomes `🕵🏻‍♀️` (source: pkg:src/data/emojis.ts:36-38; pkg:src/__tests__/MEmojiSelector.test.ts:111-115).
- `🍕` is returned as is for any tone (source: pkg:src/__tests__/MEmojiSelector.test.ts:114).
- It is not idempotent on its own output: a toned emoji is not in `toneableEmojis`, so `withSkinTone('👍🏽', 2)` returns `'👍🏽'`, not a new tone; keep the base emoji and apply the tone to it (inferred from source: pkg:src/data/emojis.ts:34-35).
- Emoji whose people would need different tones or that carry a hair modifier (a couple with a heart `👩‍❤️‍👨`, families `👨‍👩‍👧`, hair-style variants `👨‍🦰`, `🧑‍🤝‍🧑`) are not in the toneable set and stay unchanged; `👫` and `🤝`, which have five one-tone variants, are in it (checked by running the data; source: pkg:src/data/emojis.ts:26-35).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { withSkinTone } from '@m3ui-vue/m3ui-vue'

const thumb = withSkinTone('👍', 3)   // '👍🏽'
</script>

<template>
  <span class="text-4xl">{{ thumb }}</span>
</template>
```

### Typical: a tone selector for one emoji

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MChip, withSkinTone } from '@m3ui-vue/m3ui-vue'

const base = '👋'
const tone = ref(0)   // 0 = no tone, 1-5 = light to dark
</script>

<template>
  <div class="flex items-center gap-2">
    <span class="text-4xl" aria-live="polite">{{ withSkinTone(base, tone) }}</span>
    <MChip
      v-for="t in 6"
      :key="t"
      :selected="tone === t - 1"
      :aria-label="t === 1 ? 'Bez odcienia' : `Odcień ${t - 1}`"
      @click="tone = t - 1"
    >
      {{ withSkinTone('✋', t - 1) }}
    </MChip>
  </div>
</template>
```

### Advanced: apply the user's tone to a whole list, only where it fits

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { emojiCategories, toneableEmojis, withSkinTone } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ tone: number }>()

const gestures = emojiCategories.find((c) => c.id === 'gestures')!.emojis
// withSkinTone already ignores emoji that do not take a tone, so no explicit check is needed
const shown = computed(() => gestures.map((e) => withSkinTone(e, props.tone)))
const toneable = gestures.filter((e) => toneableEmojis.has(e)).length
</script>

<template>
  <p>{{ toneable }} z {{ gestures.length }} gestów przyjmuje odcień</p>
  <span v-for="e in shown" :key="e">{{ e }}</span>
</template>
```

## Pitfalls

- Pass the base emoji; a toned one is returned unchanged (see Behavior).
- A tone does not apply to every emoji: ask `toneableEmojis` when you must show or hide a control (source: pkg:src/data/emojis.ts:26-35).
- The toned result has no variation selector (`'☝️'` with tone 3 is `'☝🏽'`), so compare toned strings produced by `withSkinTone`, not hand-typed ones (source: pkg:src/__tests__/MEmojiSelector.test.ts:111-112).
- `MEmojiSelector` already stores the chosen tone under `m3-emoji-tone` in `localStorage` (with the `storagePrefix` of `createM3UI` in front, if one is set); do not duplicate that unless you build your own picker (source: pkg:src/__tests__/MEmojiSelector.test.ts:102).
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:60-64).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/data-display/MEmojiSelector.vue (the component the helper belongs to). Exported with the skin-tone feature in 0.9.0 (source: lib@9a05736:CHANGELOG.md:588).
