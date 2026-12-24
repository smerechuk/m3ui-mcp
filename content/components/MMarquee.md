---
name: MMarquee
category: devtools
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MMarquee }
related: [MIcon]
keywords: [marquee, devtools, endless, ticker, logos, headlines, prices, cards, scrolling, past, seam]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MMarquee.vue"
  - "docs@e5c48b9:src/pages/components/devtools/MMarquee.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

An endless ticker: logos, headlines, prices or cards scrolling past without a seam. The content is repeated as many times as it takes to fill the box (plus one), and the strip moves by exactly one copy per loop, so the end meets the start. Played as a Web Animation, which the compositor runs (no frame loop on the main thread); horizontal (toward the reading direction's start or end, mirrored right to left) or vertical (give the box a height). It pauses while hovered or focused, can show its own pause button, fades its edges, and with "reduce motion" on it stops and becomes a plain scrollable strip. Not an M3 component.

## Examples

### Logo wall

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MIcon, MMarquee } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MMarquee :speed="speed" :gap="48">
    <div v-for="l in logos" :key="l.name" class="flex items-center gap-2 text-title-large text-on-surface-variant">
      <MIcon :name="l.icon" :size="28" />{{ l.name }}
    </div>
  </MMarquee>
</template>
```

### Stock ticker

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MMarquee } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MMarquee v-model:paused="paused" direction="end" :speed="60" :gap="24" pause-button fade="24px">
    <span v-for="t in tickers" :key="t.sym" class="flex items-center gap-2 font-mono text-label-large">
      <b>{{ t.sym }}</b> {{ t.price.toFixed(2) }}
      <span :class="t.change >= 0 ? 'text-success' : 'text-error'">{{ t.change >= 0 ? '▲' : '▼' }} {{ Math.abs(t.change).toFixed(2) }}%</span>
    </span>
  </MMarquee>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/devtools/MMarquee.vue and https://m3ui.dev/components/devtools/mmarquee
