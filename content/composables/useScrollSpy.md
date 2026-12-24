---
name: useScrollSpy
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3ScrollSpy }
ssr: ok
since: "2.0.1"
related: []
keywords: [scroll, spy, set, sections, being, read, page, list, custom, markup]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useScrollSpy.ts"
  - "docs@e5c48b9:src/pages/composables/useScrollSpy.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Scroll spy: which of a set of sections is being read, for an "on this page" list or any custom markup. `const { activeId, scrollTo } = useScrollSpy({ targets: '#article h2', offset: 64 })`. The active section is the last one whose top has passed `offset` from the top of the scroll area; at the bottom of the scroll the last section wins even if it's too short to reach the line. Crossings are found with an IntersectionObserver watching a one-pixel line at the offset; a passive scroll listener covers what that can't see (reaching the bottom) and stands in for it where it doesn't exist. During `scrollTo()` the picked section stays active. Safe under SSR: nothing runs until mounted. Not an M3 API (a plus).

## Examples

### A chapter bar

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useScrollSpy } from '@m3ui-vue/m3ui-vue'

const box = ref<HTMLElement | null>(null)
const chapters = ['Prologue', 'The harbor', 'Night train', 'Snow line', 'Epilogue']
const { activeIndex, scrollTo } = useScrollSpy({
  targets: chapters.map((_, i) => `chapter-${i}`),
  root: box,
  offset: 56,
})
</script>

<template>
  <div ref="box" class="h-96 overflow-y-auto rounded-xl bg-surface-container-low">
    <div class="sticky top-0 z-10 flex h-14 items-center gap-1 bg-surface-container px-3">
      <button
        v-for="(name, i) in chapters"
        :key="name"
        type="button"
        class="h-8 rounded-full px-3 text-label-large"
        :class="activeIndex === i ? 'bg-primary text-on-primary' : 'text-on-surface-variant'"
        :aria-current="activeIndex === i ? 'location' : undefined"
        @click="scrollTo(i)"
      >{{ i + 1 }}</button>
      <span class="ms-auto text-title-small">{{ chapters[activeIndex] ?? 'Start' }}</span>
    </div>
    <section v-for="(name, i) in chapters" :id="`chapter-${i}`" :key="name" class="min-h-72 p-6">
      <h2 class="text-headline-small">{{ name }}</h2>
    </section>
  </div>
</template>
```

### useScrollSpy with your own markup

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useScrollSpy } from '@m3ui-vue/m3ui-vue'

const names = ['Morning', 'Noon', 'Evening', 'Night']
const box = ref<HTMLElement | null>(null)
const { activeIndex, scrollTo } = useScrollSpy({
  targets: () => (box.value ? [...box.value.querySelectorAll<HTMLElement>('[data-day]')] : []),
  root: box,
  offset: 8,
})
</script>

<template>
  <div class="relative">
    <div ref="box" class="h-80 overflow-y-auto rounded-xl bg-surface-container-low">
      <section v-for="name in names" :key="name" data-day class="flex h-64 items-end p-6">
        <h3 class="text-display-small">{{ name }}</h3>
      </section>
    </div>
    <div class="absolute end-3 top-1/2 flex -translate-y-1/2 flex-col gap-2">
      <button
        v-for="(name, i) in names"
        :key="name"
        :aria-label="name"
        type="button"
        :aria-current="activeIndex === i ? 'true' : undefined"
        class="w-3 rounded-full transition-all"
        :class="activeIndex === i ? 'h-8 bg-primary' : 'h-3 bg-outline-variant'"
        @click="scrollTo(i)"
      />
    </div>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/composables/useScrollSpy.vue and https://m3ui.dev/composables/usescrollspy
