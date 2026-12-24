---
name: MCoinFlip
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.12.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCoinFlip }
related: [MDice, MSpinWheel, MToggleButton]
keywords: [coin flip, coin toss, heads or tails, 3d coin, random choice, game]
sources:
  - "pkg:src/components/MCoinFlip.vue:1-182"
  - "pkg:src/__tests__/games.test.ts:220-229"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@cdd6293:CHANGELOG.md:661"
  - "lib@cdd6293:CHANGELOG.md:670"
  - "docs@e5c48b9:src/pages/components/games/MCoinFlip.vue"
verified: { by: "update-1.13.0", at: "2026-12-05", method: "source-read" }
---

## Summary

`MCoinFlip` is a coin tossed in 3D that lands heads or tails. `flip('tails')` lands on that side; `flip()` draws it with `crypto.getRandomValues`. The side showing is a `v-model`. The faces are an icon and a word by default, or anything through `#heads` / `#tails` (a logo, a crest, a photo) (source: pkg:src/components/MCoinFlip.vue:5-14; lib@cdd6293:CHANGELOG.md:670). Since 1.13.0 the coin has thickness: an edge shows while it turns (source: lib@cdd6293:CHANGELOG.md:661; pkg:src/components/MCoinFlip.vue:59-66). Not an M3 component.

## Usage

### When to use

- A two-way random choice shown with a bit of fun: who starts, which team picks first, a 50/50 bonus (with the side from your server when it matters).

### When not to use

- An on/off setting: `MSwitch` or `MToggleButton`.
- More than two outcomes: `MDice` or `MSpinWheel`.

## Anatomy and variants

- `modelValue` (v-model): `'heads'` (default) or `'tails'`; the type is `CoinSide` (source: pkg:src/components/MCoinFlip.vue:1-3; pkg:src/components/MCoinFlip.vue:25-26).
- `size` (default 96 px) and `color` (an M3 role or any CSS color, gold by default) (source: pkg:src/components/MCoinFlip.vue:27-30; pkg:src/components/MCoinFlip.vue:41).
- `headsIcon` (default `crown`) and `tailsIcon` (default `eco`) above the locale's side name; `#heads` and `#tails` slots replace a whole face (source: pkg:src/components/MCoinFlip.vue:31-34; pkg:src/components/MCoinFlip.vue:162-165).

## Behavior

- Exposed `flip(result?)` resolves with the side when the coin has landed; `flip-start(side)`, `update:modelValue(side)` and `end(side)` are emitted. A call during a toss returns the running toss; with `disabled` it resolves with the side showing (source: pkg:src/components/MCoinFlip.vue:81-125; pkg:src/components/MCoinFlip.vue:127).
- `duration` (default 1600 ms) in the air, five or six turns; reduced motion gives 300 ms without turns (source: pkg:src/components/MCoinFlip.vue:35-36; pkg:src/components/MCoinFlip.vue:86-99).
- Setting `v-model` from outside turns the coin to that side without a toss (ignored while it is in the air) (source: pkg:src/components/MCoinFlip.vue:71-76).
- `flipOnClick` (default `true`) makes the coin a button that tosses with a random result (source: pkg:src/components/MCoinFlip.vue:37-38; pkg:src/components/MCoinFlip.vue:131-140).

## Styling

- Faces are a radial gradient mixed from `color` with `color-mix`, text in the color's on-color (or black/white for a CSS color) (source: pkg:src/components/MCoinFlip.vue:151-160).

## Accessibility

- With `flipOnClick` the coin is a `<button>` named "Flip. Heads" from the locale (`coinFlip`, `coinHeads` / `coinTails`); without it, `role="img"` named by the side. A polite live region announces `coinFlipping` and then `gameResult` (source: pkg:src/components/MCoinFlip.vue:133-139; pkg:src/components/MCoinFlip.vue:103; pkg:src/components/MCoinFlip.vue:118; pkg:src/components/MCoinFlip.vue:169).

## SSR / Nuxt

- The side comes from `modelValue`, so server and client agree; the coin is turned to it in `onMounted` (before hydration it shows heads) (inferred from source: pkg:src/components/MCoinFlip.vue:68-70). Not part of the library's SSR test.
- Auto-imported in Nuxt as `<MCoinFlip>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCoinFlip, type CoinSide } from '@m3ui-vue/m3ui-vue'

const side = ref<CoinSide>('heads')
</script>

<template>
  <MCoinFlip v-model="side" />
</template>
```

### Typical: result from the server, no tap to toss

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MCoinFlip, type CoinSide } from '@m3ui-vue/m3ui-vue'

const coin = ref<InstanceType<typeof MCoinFlip> | null>(null)
const side = ref<CoinSide>('heads')

async function toss() {
  const result: CoinSide = await fetch('/api/coin', { method: 'POST' }).then((r) => r.json())
  await coin.value!.flip(result)
}
</script>

<template>
  <div class="flex flex-col items-center gap-3">
    <MCoinFlip ref="coin" v-model="side" :flip-on-click="false" color="secondary" />
    <MButton :disabled="coin?.flipping" @click="toss">Flip the coin</MButton>
  </div>
</template>
```

### Advanced: your own faces

```vue
<script setup lang="ts">
import { MCoinFlip } from '@m3ui-vue/m3ui-vue'

function onEnd(side: 'heads' | 'tails') {
  console.log(side === 'heads' ? 'Home team starts' : 'Away team starts')
}
</script>

<template>
  <MCoinFlip :size="120" @end="onEnd">
    <template #heads>
      <img src="/img/home-crest.svg" alt="" class="size-3/5" />
    </template>
    <template #tails>
      <img src="/img/away-crest.svg" alt="" class="size-3/5" />
    </template>
  </MCoinFlip>
</template>
```

## Pitfalls

- With `flipOnClick` (the default) a tap tosses a random side on the client; for a server-decided toss set `:flip-on-click="false"` and call `flip(side)` (source: pkg:src/components/MCoinFlip.vue:37-38; pkg:src/components/MCoinFlip.vue:140).
- Custom faces replace the side name too: the accessible name still comes from the locale (`coinHeads` / `coinTails`), so it may not match a crest; set the locale keys if the names matter (source: pkg:src/components/MCoinFlip.vue:57; pkg:src/components/MCoinFlip.vue:137).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/games/MCoinFlip.vue and https://m3ui.dev/components/games/mcoinflip ; the `casino` example uses it for a coin toss.
