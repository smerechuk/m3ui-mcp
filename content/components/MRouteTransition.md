---
name: MRouteTransition
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.3.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MRouteTransition }
related: [MIconButton]
keywords: [route, transition, utility, page, transitions, between, routes, keyed, content, presets, switchable, runtime]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MRouteTransition.vue"
  - "docs@e5c48b9:src/pages/components/utility/MRouteTransition.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Page transitions between routes (or any keyed content), with presets switchable at runtime: M3's own (`fade`, `fade-through`, `shared-axis-x`/`-y`/`-z`, `container-transform`) and showier ones (`ink`, `bloom`, `stack`, `cube`, `doors`, `page-turn`, `portal`, `blinds`) and expressive ones (`spring`, `swing`, `flip`, `morph`, `liquid`, `shatter`, `fold`, `curtain`, `slash`). Navigating back before one ends plays it backward from where it is. Wrap a `<RouterView>` slot's component with a `key` that changes per route. Which preset plays: a route's `meta.transition`, then `preset`, then the app-wide choice of `useRouteTransition()`; with the router passed to `useRouteTransition(router)` going back plays it in reverse. Presets that grow out of something (`container-transform`, `ink`, `bloom`) start at the last link or button pressed. With reduced motion every preset becomes a short fade. Add your own with `defineTransitionPreset()`. ```vue <RouterView v-slot="{ Component, route }"> <MRouteTransition> <component :is="Component" :key="route.path" /> </MRouteTransition> </RouterView> ```.

## Examples

### Presets

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MRouteTransition, MIconButton, useRouteTransition } from '@m3ui-vue/m3ui-vue'

const { preset, presets } = useRouteTransition()
preset.value = 'bloom'

// Without a router: the direction by hand
const stack = ref(['home'])
const direction = ref<'forward' | 'back'>('forward')
const page = computed(() => stack.value.at(-1))
function open(id: string) { direction.value = 'forward'; stack.value = [...stack.value, id] }
function goBack() { direction.value = 'back'; stack.value = stack.value.slice(0, -1) }
</script>

<template>
  <MRouteTransition :preset="preset" :direction="direction" class="h-[440px]">
    <section v-if="page === 'home'" key="home">
      <button v-for="p in places" :key="p.id" @click="open(p.id)">{{ p.name }}</button>
    </section>
    <section v-else :key="page">
      <MIconButton icon="arrow_back" label="Back" @click="goBack" />
      …
    </section>
  </MRouteTransition>
</template>
```

### Many levels deep

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MRouteTransition } from '@m3ui-vue/m3ui-vue'
const trail = ref([root])
const direction = ref<'forward' | 'back'>('forward')
const page = computed(() => trail.value.at(-1))
function open(node) { direction.value = 'forward'; trail.value = [...trail.value, node] }
// From a breadcrumb: back several levels in one go
function back(to = trail.value.length - 2) { direction.value = 'back'; trail.value = trail.value.slice(0, to + 1) }
</script>

<template>
  <MRouteTransition :preset="preset" :direction="direction" class="h-[520px]">
    <section :key="page.id" class="h-full overflow-y-auto">
      <nav>
        <button v-for="(n, i) in trail" :key="n.id" @click="back(i)">{{ n.title }}</button>
      </nav>
      <button v-for="item in page.children" :key="item.id" @click="open(item)">{{ item.title }}</button>
    </section>
  </MRouteTransition>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/utility/MRouteTransition.vue and https://m3ui.dev/components/utility/mroutetransition
