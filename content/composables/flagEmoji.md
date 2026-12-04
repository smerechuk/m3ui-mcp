---
name: flagEmoji
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.4.2"
related: [phoneCountries, parsePhone, formatPhone, MPhoneInput, MEmoji]
keywords: [flag emoji, country flag, iso2, regional indicator, flag, country code, emoji flag, language flag, flaga, flaga kraju, emoji flagi, kod kraju, kraj, wskaźnik regionalny]
sources:
  - "pkg:src/composables/phoneNumber.ts"
  - "pkg:src/components/MPhoneInput.vue"
  - "pkg:src/data/emojis.ts"
  - "pkg:src/index.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/inputs/MPhoneInput.vue"
verified: { by: "v03-domain-helpers", at: "2026-11-28", method: "source-read" }
---

## Summary

`flagEmoji(iso2)` returns the flag emoji of a two-letter country code by turning each letter into a Unicode regional-indicator symbol: `flagEmoji('PL')` is the Polish flag. `MPhoneInput` uses it for its country button and list (source: pkg:src/composables/phoneNumber.ts:134-137; pkg:src/components/MPhoneInput.vue:390; pkg:src/components/MPhoneInput.vue:468).

## Usage

- Use it for decoration next to a country name; mark it `aria-hidden="true"`, as `MPhoneInput` does, because the name carries the meaning (source: pkg:src/components/MPhoneInput.vue:390).
- Input is an ISO 3166-1 alpha-2 code in any case; it is upper-cased first (source: pkg:src/composables/phoneNumber.ts:136).
- It is not tied to phones: any alpha-2 code works, the function just builds the emoji (inferred from source: pkg:src/composables/phoneNumber.ts:135-137).
- For a full emoji picker with the flags category, see `MEmojiSelector` (flags are the last category of `emojiCategories`) (source: pkg:src/data/emojis.ts:12-24).

## Returns

`string`: two regional-indicator characters (a surrogate-pair string of length 4 in UTF-16) that platforms draw as a flag (source: pkg:src/composables/phoneNumber.ts:136).

## Lifecycle and SSR

Pure and synchronous, so server and client produce the same string. Whether it displays as a flag depends on the device's emoji font. Not auto-imported in Nuxt: import it from `@m3ui-vue/m3ui-vue` (source: pkg:src/index.ts:202; nuxt:dist/module.mjs:65-69).

## Behavior

- Each letter A-Z is mapped to code point `0x1F1E6 + (letter - 'A')` (source: pkg:src/composables/phoneNumber.ts:136).
- It does not validate the code: a pair that is not a real country (`'XX'`) produces two indicator symbols that a font may draw as letters or an empty box (inferred from source: pkg:src/composables/phoneNumber.ts:135-137).
- Input that is not two ASCII letters yields garbage symbols; there is no error (inferred from source: pkg:src/composables/phoneNumber.ts:136).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { flagEmoji } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <span aria-hidden="true">{{ flagEmoji('pl') }}</span> Polska
</template>
```

### Typical: a country chip with the flag as decoration

```vue
<script setup lang="ts">
import { MChip, flagEmoji } from '@m3ui-vue/m3ui-vue'

defineProps<{ iso2: string; name: string }>()
</script>

<template>
  <MChip>
    <span aria-hidden="true">{{ flagEmoji(iso2) }}</span>
    {{ name }}
  </MChip>
</template>
```

### Advanced: flags where the font may lack them

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { flagEmoji } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ iso2: string; name: string; showFlag?: boolean }>()

// Some systems draw the pair as two letters ("PL"): the code then still reads as a label
const flag = computed(() => (props.showFlag === false ? '' : flagEmoji(props.iso2)))
</script>

<template>
  <span class="inline-flex items-center gap-1">
    <span v-if="flag" aria-hidden="true">{{ flag }}</span>
    <span>{{ name }}</span>
  </span>
</template>
```

### Scenario: practical usage

Flags are decoration only; always keep the country name (or the code) as visible text alongside them, or disable flags when plain text is preferred. `MPhoneInput` has a `flags` prop to turn them off (source: pkg:src/components/MPhoneInput.vue:390).

## Pitfalls

- Platforms without flag glyphs (notably Windows) draw the pair as two letters (a platform behavior, not part of the library; inferred from source: pkg:src/composables/phoneNumber.ts:136). Never rely on the flag alone to convey the country.
- The result is two code points, not one: do not slice it as a character in an app that counts characters, use `[...flag]` (source: pkg:src/composables/phoneNumber.ts:136).
- Not every flag in the Unicode set is a two-letter code (England and Scotland are tag sequences, the pirate flag a ZWJ sequence); `flagEmoji` only builds regional-indicator flags (source: pkg:src/composables/phoneNumber.ts:134-137).
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:65-69).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MPhoneInput.vue (the component the helper belongs to). Exported since 1.4.2 (source: lib@63e26b0:CHANGELOG.md:210).
