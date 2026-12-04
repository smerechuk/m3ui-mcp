---
name: toneableEmojis
kind: constant
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "0.9.0"
related: [withSkinTone, skinTones, emojiCategories, allEmojis, MEmojiSelector]
keywords: [skin tone, toneable emoji, emoji set, fitzpatrick, which emoji take a tone, hands, gestures, modifier support, emoji z odcieniem, zestaw emoji, odcień skóry, które emoji, dłonie, gesty]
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

`toneableEmojis` is a `Set<string>` of the base emoji that take a skin tone, where all five single-tone variants exist. Use it to decide whether to offer tones for an emoji; `withSkinTone` consults it (source: pkg:src/data/emojis.ts:26-27; pkg:src/data/emojis.ts:34).

## Usage

- `toneableEmojis.has(emoji)` before showing a tone control, a small corner mark (as `MEmojiSelector` does) or building variants (source: pkg:src/components/MEmojiSelector.vue:280; pkg:src/components/MEmojiSelector.vue:476).
- Iterate it to build a table of all toned variants, as `MEmojiSelector` does to map a toned emoji back to its base (source: pkg:src/components/MEmojiSelector.vue:111-114).
- Read-only: do not `add` or `delete`; `withSkinTone` reads the same set.

## Returns

`Set<string>` with 280 entries at 1.6.0 (counted by running the data). Members are base forms as they appear in the categories (some with a variation selector like `☝️`), mostly in `gestures` and `people` (source: pkg:src/data/emojis.ts:26-27).

## Lifecycle and SSR

Static, built when the module loads; identical on the server and the client. Not auto-imported in Nuxt: import it from `@m3ui-vue/m3ui-vue` (source: pkg:src/index.ts:314; nuxt:dist/module.mjs:65-69).

## Behavior

- Membership is by exact string: `'👍'` is in, `'👍🏽'` is not (source: pkg:src/data/emojis.ts:26-35).
- Only emoji where five one-tone variants exist are members: `👫` and `🤝` are in, but a couple with a heart `👩‍❤️‍👨`, families `👨‍👩‍👧` and hair variants such as `👨‍🦰` are not (checked by running the data; source: pkg:src/data/emojis.ts:26).
- `MEmojiSelector` converts a toned recent emoji back to its base with a map built from this set (source: pkg:src/components/MEmojiSelector.vue:111-114).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { toneableEmojis } from '@m3ui-vue/m3ui-vue'

const canTone = toneableEmojis.has('👍')   // true
const cannot = toneableEmojis.has('🍕')    // false
</script>

<template>
  <p>{{ canTone }} {{ cannot }}</p>
</template>
```

### Typical: show a tone control only when it helps

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MChip, toneableEmojis, withSkinTone } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ emoji: string }>()
const tone = defineModel<number>('tone', { default: 0 })

const hasTones = computed(() => toneableEmojis.has(props.emoji))
</script>

<template>
  <span class="text-4xl">{{ withSkinTone(emoji, tone) }}</span>
  <template v-if="hasTones">
    <MChip v-for="t in 6" :key="t" :selected="tone === t - 1" @click="tone = t - 1">{{ t - 1 }}</MChip>
  </template>
</template>
```

### Advanced: a reverse map from toned variants to base emoji

```ts
import { toneableEmojis, withSkinTone } from '@m3ui-vue/m3ui-vue'

/** '👍🏽' becomes '👍'; anything else maps to itself. Built once. */
const baseOfToned = new Map<string, string>()
for (const base of toneableEmojis) {
  for (let tone = 1; tone <= 5; tone++) baseOfToned.set(withSkinTone(base, tone), base)
}

export const baseOf = (emoji: string) => baseOfToned.get(emoji) ?? emoji
```

## Pitfalls

- A toned emoji is not a member; look up its base (see the reverse map above).
- 280 members times five tones is 1400 variants: build lookups once, not per render (inferred from source: pkg:src/components/MEmojiSelector.vue:111-114).
- A member can still render without a tone on a very old system that lacks modifier glyphs.
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:65-69).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MEmojiSelector.vue (the component the helper belongs to). Exported with the skin-tone feature in 0.9.0 (source: lib@63e26b0:CHANGELOG.md:731).
