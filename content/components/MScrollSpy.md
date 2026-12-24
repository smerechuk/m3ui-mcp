---
name: MScrollSpy
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MScrollSpy }
related: []
keywords: [scroll, spy, navigation, page, table, contents, lists, sections, marks, being, read, scrolls]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MScrollSpy.vue"
  - "docs@e5c48b9:src/pages/components/navigation/MScrollSpy.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

An "on this page" table of contents: lists a page's sections, marks the one being read and scrolls to a section when its link is picked. Not an M3 component (a plus), built from M3 pieces: the `pill` variant is a navigation drawer item's secondary-container indicator, the `line` variant a tab indicator on the start edge, and the indicator slides between items on M3's DefaultSpatial spring. Takes `items`, or builds them from the headings inside `source` (giving an id to each heading that has none, never changing one). Horizontal, it's a scrollable row of chips (for narrow screens) that keeps the active one in view. It's a `<nav>` holding a list of ordinary `href="#id"` links (`aria-current="location"` on the active one), so the keyboard and assistive tech treat it as plain links. The spying itself is `useScrollSpy`, exported for custom markup.

## Examples

### Sticky table of contents

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MScrollSpy } from '@m3ui-vue/m3ui-vue'

const items = [
  { id: 'overview', label: 'Overview', level: 1 },
  { id: 'install', label: 'Installation', level: 1 },
  { id: 'npm', label: 'With npm', level: 2 },
  { id: 'cdn', label: 'From a CDN', level: 2 },
  { id: 'usage', label: 'Usage', level: 1 },
  { id: 'theming', label: 'Theming', level: 1 },
  { id: 'faq', label: 'FAQ', level: 1 },
]
const active = ref(null)
</script>

<template>
  <div class="flex h-96 overflow-y-auto rounded-xl bg-surface-container-low">
    <article class="min-w-0 flex-1 p-6">
      <section v-for="s in items" :key="s.id" :id="s.id" class="mb-10">
        <component :is="s.level === 1 ? 'h2' : 'h3'" class="mb-2 text-title-large">{{ s.label }}</component>
        <p v-for="n in 3" :key="n" class="mb-3 text-body-medium text-on-surface-variant">…</p>
      </section>
    </article>
    <aside class="sticky top-0 hidden w-56 shrink-0 self-start p-4 sm:block">
      <p class="mb-2 text-label-large text-on-surface-variant">On this page</p>
      <MScrollSpy v-model:active="active" :items="items" :offset="24" />
    </aside>
  </div>
</template>
```

### Pill variant

```vue
<script setup lang="ts">
import { MScrollSpy } from '@m3ui-vue/m3ui-vue'

// With icons on the top-level sections
const items = [
  { id: 'overview', label: 'Overview', icon: 'info' },
  { id: 'install', label: 'Installation', icon: 'download' },
  { id: 'npm', label: 'With npm', level: 2 },
  { id: 'cdn', label: 'From a CDN', level: 2 },
  { id: 'usage', label: 'Usage', icon: 'code' },
  { id: 'theming', label: 'Theming', icon: 'palette' },
  { id: 'faq', label: 'FAQ', icon: 'help' },
]
</script>

<template>
  <div class="flex h-96 overflow-y-auto rounded-xl bg-surface-container-low">
    <aside class="sticky top-0 w-60 shrink-0 self-start p-3">
      <MScrollSpy variant="pill" :items="items" :offset="24" />
    </aside>
    <article class="min-w-0 flex-1 p-6">
      <section v-for="s in items" :key="s.id" :id="s.id" class="mb-10">…</section>
    </article>
  </div>
</template>
```

### Horizontal chips on mobile

```vue
<script setup lang="ts">
import { MScrollSpy } from '@m3ui-vue/m3ui-vue'

const items = [
  { id: 'overview', label: 'Overview' },
  { id: 'install', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'theming', label: 'Theming' },
  { id: 'faq', label: 'FAQ' },
]
</script>

<template>
  <div class="mx-auto h-[28rem] w-80 overflow-y-auto rounded-[2rem] bg-surface-container-low">
    <div class="sticky top-0 z-10 bg-surface-container-low/95 px-3 backdrop-blur">
      <MScrollSpy orientation="horizontal" variant="pill" :items="items" :offset="64" />
    </div>
    <section v-for="s in items" :key="s.id" :id="s.id" class="px-5 pb-8">…</section>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/navigation/MScrollSpy.vue and https://m3ui.dev/components/navigation/mscrollspy
