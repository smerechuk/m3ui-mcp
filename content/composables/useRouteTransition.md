---
name: useRouteTransition
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3RouteTransition }
ssr: ok
since: "2.3.0"
related: []
keywords: [route, transition, page, shared, every, mroutetransition, preset, switch, runtime]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useRouteTransition.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The page transition shared by every `MRouteTransition`: `preset` (switch it at runtime, e.g. from a settings screen), the last navigation's `direction`, and the names of the registered `presets`. Pass the app's vue-router once and it tells forward from back by the history position, and honors a route's `meta.transition` (entering that route; going back from it plays the same preset in reverse). ```ts const { preset } = useRouteTransition(router) preset.value = 'cube' ```.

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
