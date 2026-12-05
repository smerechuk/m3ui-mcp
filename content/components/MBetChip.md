---
name: MBetChip
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.12.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MBetChip }
related: [MRouletteTable, MPlayingCard, MChip]
keywords: [bet chip, casino chip, poker chip, token, chip rack, stake, denomination, game, żeton, żetony, stawka]
sources:
  - "pkg:src/components/MBetChip.vue:1-121"
  - "pkg:src/composables/_gameMotion.ts:83-91"
  - "pkg:src/components/MRouletteTable.vue:212-219"
  - "pkg:src/__tests__/games.test.ts:263-271"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@ed784d6:CHANGELOG.md:29"
  - "docs@a6729cf:src/pages/components/games/MBetChip.vue"
verified: { by: "update-1.13.0", at: "2026-12-05", method: "source-read" }
---

## Summary

`MBetChip` is a casino chip with its value, colored by denomination (1 white, 5 red, 25 green, 100 black, 500 purple, 1000 orange, 5000 gray-blue) or by `color`. `stack` draws a pile; `selected` lifts it with a primary ring, for a chip rack where the player picks the value to bet. Clickable chips are buttons (source: pkg:src/components/MBetChip.vue:2-8; lib@ed784d6:CHANGELOG.md:29). `MRouletteTable` uses it for the chips on the layout (source: pkg:src/components/MRouletteTable.vue:212-219). Not an M3 component, and not the M3 chip: for filters and tags use `MChip`.

## Usage

### When to use

- A chip rack to choose the bet value, a pile showing a stake or a pot, the balance shown as chips.

### When not to use

- Filter, input, assist or suggestion chips: `MChip`.

## Anatomy and variants

- `value` (required) and `text` (what is printed; by default the value in compact form, "1K", "2.5K", in the app's language) (source: pkg:src/components/MBetChip.vue:17-18; pkg:src/components/MBetChip.vue:30-31; pkg:src/components/MBetChip.vue:55).
- `color`: an M3 role or any CSS color; without it the denomination color of the highest step not above `value` (source: pkg:src/components/MBetChip.vue:19-20; pkg:src/components/MBetChip.vue:39-54).
- `size` (diameter, default 48 px) and `stack` (chips in the pile, 1–12) (source: pkg:src/components/MBetChip.vue:21-24; pkg:src/components/MBetChip.vue:57; pkg:src/components/MBetChip.vue:76).
- `selected` lifts the chip and draws a `primary` ring (source: pkg:src/components/MBetChip.vue:25-26; pkg:src/components/MBetChip.vue:72; pkg:src/components/MBetChip.vue:102-106).

## Behavior

- A `<button>` when `clickable` is set or a `click` listener is attached, with `aria-pressed` from `selected`; otherwise a `<span role="img">`. `disabled` dims it to 38% (source: pkg:src/components/MBetChip.vue:27-29; pkg:src/components/MBetChip.vue:56; pkg:src/components/MBetChip.vue:62-75).

## Styling

- Attributes, `class` included, go to the root element (attribute inheritance is turned off and they are bound on the root by hand) (source: pkg:src/components/MBetChip.vue:13; pkg:src/components/MBetChip.vue:64).
- With a role as `color` the print uses its on-color; with a CSS color black or white by contrast (source: pkg:src/composables/_gameMotion.ts:83-91).

## Accessibility

- The accessible name is the full value formatted in the app's language ("1 000"), not the compact print (source: pkg:src/components/MBetChip.vue:58; pkg:src/components/MBetChip.vue:68).
- For a rack of selectable chips wrap them in an element with `role="group"` and a name such as "Chip value".

## SSR / Nuxt

- Pure template; renders on the server. Not part of the library's SSR test.
- Auto-imported in Nuxt as `<MBetChip>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MBetChip } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex gap-2">
    <MBetChip :value="5" />
    <MBetChip :value="25" />
    <MBetChip :value="1000" :stack="4" />
  </div>
</template>
```

### Typical: a chip rack

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MBetChip } from '@m3ui-vue/m3ui-vue'

const values = [1, 5, 25, 100, 500]
const chip = ref(5)
const balance = ref(120)
</script>

<template>
  <div class="flex gap-2 pt-1" role="group" aria-label="Wartość żetonu">
    <MBetChip
      v-for="v in values"
      :key="v"
      :value="v"
      :selected="chip === v"
      :disabled="v > balance"
      @click="chip = v"
    />
  </div>
</template>
```

### Custom colors and text

```vue
<script setup lang="ts">
import { MBetChip } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex items-end gap-3">
    <MBetChip :value="10" color="tertiary" :size="56" />
    <MBetChip :value="250" color="#00838f" text="VIP" :size="56" />
    <MBetChip :value="2500" color="secondary-container" :stack="6" :size="56" />
  </div>
</template>
```

## Pitfalls

- `disabled` is applied only when the chip is a button; a non-clickable chip with `disabled` is only dimmed (source: pkg:src/components/MBetChip.vue:66; pkg:src/components/MBetChip.vue:74).
- `stack` is clamped to 12 and rounded (source: pkg:src/components/MBetChip.vue:57).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6729cff7fbc593f6aa7b004e353adb0e874ac86/src/pages/components/games/MBetChip.vue and https://m3ui.dev/components/games/mbetchip ; the `casino` example uses it for its chip rack.
