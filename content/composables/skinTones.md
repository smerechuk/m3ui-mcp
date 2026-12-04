---
name: skinTones
kind: constant
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "0.9.0"
related: [withSkinTone, toneableEmojis, emojiCategories, MEmojiSelector, MEmoji]
keywords: [skin tones, fitzpatrick modifiers, emoji modifiers, tone swatches, light to dark, five tones, odcienie skóry, modyfikatory fitzpatricka, próbki odcieni, pięć odcieni, od jasnego do ciemnego]
sources:
  - "pkg:src/data/emojis.ts"
  - "pkg:src/components/MEmojiSelector.vue"
  - "pkg:src/components/MEmojiButton.vue"
  - "pkg:src/__tests__/MEmojiSelector.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/data-display/MEmojiSelector.vue"
verified: { by: "v03-domain-helpers", at: "2026-11-28", method: "test-read" }
---

## Summary

`skinTones` is the readonly tuple of the five Fitzpatrick emoji modifiers, from light to dark: `🏻 🏼 🏽 🏾 🏿`. `withSkinTone(emoji, n)` uses `skinTones[n - 1]` (source: pkg:src/data/emojis.ts:29-30; pkg:src/data/emojis.ts:33-34).

## Usage

- Show them as swatches in a tone chooser, label them for screen readers (the glyph alone says nothing), and pair each with a number 1-5 that you pass to `withSkinTone` (source: pkg:src/data/emojis.ts:29-34).
- The index is zero-based, the tone number one-based: tone `n` is `skinTones[n - 1]`; tone 0 means "none" and has no entry (source: pkg:src/data/emojis.ts:33-34).
- Read-only (`as const`); do not push into it.

## Returns

`readonly ['🏻', '🏼', '🏽', '🏾', '🏿']`, code points U+1F3FB to U+1F3FF in that order (source: pkg:src/data/emojis.ts:29-30).

## Lifecycle and SSR

Static; same on the server and the client. Not auto-imported in Nuxt: import it from `@m3ui-vue/m3ui-vue` (source: pkg:src/index.ts:314; nuxt:dist/module.mjs:65-69).

## Behavior

- Five tones only; "default yellow" is represented by tone 0, not by an array entry (source: pkg:src/data/emojis.ts:29-34).
- Used on its own the modifier renders as a coloured square; its effect is only on a toneable emoji it follows (inferred from source: pkg:src/data/emojis.ts:36-38).
- `MEmojiSelector` shows a hand with the chosen tone on its tone button and in its tone picker, via `withSkinTone('✋', tone)` (source: pkg:src/components/MEmojiSelector.vue:504; pkg:src/components/MEmojiSelector.vue:535).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { skinTones } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <span v-for="t in skinTones" :key="t" class="text-2xl">{{ t }}</span>
</template>
```

### Typical: swatches that preview on a hand

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { skinTones, withSkinTone } from '@m3ui-vue/m3ui-vue'

const tone = ref(0)
</script>

<template>
  <div role="radiogroup" aria-label="Odcień skóry" class="flex gap-1">
    <button
      v-for="(_, i) in [0, ...skinTones]"
      :key="i"
      type="button"
      role="radio"
      :aria-checked="tone === i"
      :aria-label="i === 0 ? 'Domyślny' : `Odcień ${i}`"
      class="h-10 w-10 text-2xl"
      @click="tone = i"
    >
      {{ withSkinTone('✋', i) }}
    </button>
  </div>
</template>
```

### Advanced: names for the five tones, and the number back from a toned emoji

```ts
import { skinTones } from '@m3ui-vue/m3ui-vue'

export const TONE_NAMES_PL = ['jasny', 'średnio jasny', 'średni', 'średnio ciemny', 'ciemny'] as const

/** 0 when the emoji has no modifier, else 1-5. */
export function toneOf(emoji: string): number {
  const i = skinTones.findIndex((m) => emoji.includes(m))
  return i + 1
}
```

## Pitfalls

- Off-by-one: the array is zero-based, tone numbers start at 1 (source: pkg:src/data/emojis.ts:33-34).
- The library's own tone labels (`emojiSkinTone`, `emojiSkinTones`) are in `M3Locale`; use them instead of your own where you can (source: lib@63e26b0:CHANGELOG.md:731).
- Do not append a modifier by hand to an emoji: use `withSkinTone`, which also removes a variation selector (source: pkg:src/data/emojis.ts:36-38).
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:65-69).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MEmojiSelector.vue (the component the helper belongs to). Exported with the skin-tone feature in 0.9.0 (source: lib@63e26b0:CHANGELOG.md:731).
