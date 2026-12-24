---
name: floorDecorName
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: [useFloorPlan, MFloorPlan, MFloorPlanToolbar, MFloorPlanInspector, useLocale]
keywords: [floor plan, decor name, decor kind, localized name, door, window, plant, restroom, stairs, legend]
sources:
  - "pkg:src/composables/useFloorPlan.ts"
  - "pkg:src/components/MFloorPlan.vue"
  - "pkg:src/components/MFloorPlanToolbar.vue"
  - "pkg:src/components/MFloorPlanInspector.vue"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/index.ts"
  - "nuxt:dist/module.mjs"
verified: { by: "v03-domain-helpers", at: "2026-11-28", method: "source-read" }
---

## Summary

`floorDecorName(kind, kinds, locale)` returns the display name of a floor plan decor kind: for the nine built-in kinds it is the translation from the app's locale, unless you renamed the kind; for kinds of your own it is their `label`, or the key when there is none. `MFloorPlanToolbar` and `MFloorPlanInspector` use it, and so can your own pickers and lists (source: pkg:src/composables/useFloorPlan.ts:129-134; pkg:src/components/MFloorPlanToolbar.vue:55-60; pkg:src/components/MFloorPlanInspector.vue:327).

## Usage

- Use it when you list or announce decor kinds yourself (a legend, an add menu, an accessible label) so the names follow the app language the same way the library's own controls do.
- Arguments: the kind key (`'door'`), the map of kinds (`useFloorPlan().kinds.value`, which already merges built-ins and your `decorKinds`), and the locale object from `useLocale()` (source: pkg:src/composables/useFloorPlan.ts:130; pkg:src/composables/useLocale.ts:3658-3667).
- It is a plain function, not a composable: it does no injection, so it also works outside `MFloorPlan` as long as you pass the three arguments.

## Behavior

- Built-in keys are `door`, `window`, `plant`, `column`, `restroom`, `kitchen`, `register`, `stairs`, `label`; each maps to an `M3Locale` key `floorDecor<Name>` (`floorDecorDoor`... `floorDecorLabel`) (source: pkg:src/composables/useFloorPlan.ts:124-127; pkg:src/composables/useLocale.ts:1005-1013).
- A built-in key is translated when the kind has no `label`, or its `label` is still the default English one (`Door`, `Window`, `Plant`, `Column`, `Restroom`, `Kitchen`, `Register`, `Stairs`, `Label`). A custom label (for example `Entrance`) wins over the translation (source: pkg:src/composables/useFloorPlan.ts:128-133).
- Any other key returns `kinds[kind].label`, and the raw key when the kind is unknown or has no label (source: pkg:src/composables/useFloorPlan.ts:133).
- The English defaults live in `defaultLocale` (`Door`, `Window`, `Plant`, `Column`, `Restroom`, `Kitchen`, `Register`, `Stairs`, `Text`); note that the locale's name for `label` is `Text`, while the built-in kind's own label is `Label` (source: pkg:src/composables/useLocale.ts:2787-2795; pkg:src/components/MFloorPlan.vue:1411-1420).
- Pure and synchronous; reading `locale` inside a template or computed keeps it reactive because `useLocale()` returns a reactive object (inferred from source: pkg:src/composables/useLocale.ts:3658-3667).

## Examples

### Minimal: the name of a built-in kind

```vue
<script setup lang="ts">
import { floorDecorName, useLocale } from '@m3ui-vue/m3ui-vue'

const locale = useLocale()
// An empty map: built-ins fall back to the locale
const name = floorDecorName('door', {}, locale)   // 'Door' in English, 'Tür' with the German locale
</script>

<template>
  <p>{{ name }}</p>
</template>
```

### Typical: a legend inside the plan

```vue
<!-- FloorLegend.vue: render it in <MFloorPlan>'s #overlay slot -->
<script setup lang="ts">
import { computed } from 'vue'
import { floorDecorName, useFloorPlan, useLocale } from '@m3ui-vue/m3ui-vue'

const plan = useFloorPlan()
const locale = useLocale()

const used = computed(() => {
  const keys = new Set(plan.decor.value.map((d) => d.kind))
  return [...keys].map((kind) => ({
    kind,
    name: floorDecorName(kind, plan.kinds.value, locale),
    icon: plan.kinds.value[kind]?.icon ?? 'category',
    count: plan.decor.value.filter((d) => d.kind === kind).length,
  }))
})
</script>

<template>
  <ul class="absolute right-2 bottom-2 rounded-xl bg-surface-container-high p-2 text-label-medium">
    <li v-for="u in used" :key="u.kind">{{ u.name }}: {{ u.count }}</li>
  </ul>
</template>
```

### Advanced: renamed and custom kinds

```vue
<script setup lang="ts">
import { floorDecorName, useLocale } from '@m3ui-vue/m3ui-vue'

const locale = useLocale()
const kinds = {
  door: { label: 'Entrance', width: 60, height: 14, shape: 'door' as const },   // renamed: its label wins
  window: { label: 'Window', width: 80, height: 10, shape: 'window' as const }, // default label: translated
  dock: { label: 'Dock', icon: 'local_shipping', width: 90, height: 30 },
  pallet: { width: 40, height: 40 },                                   // no label: the key
}

const names = Object.keys(kinds).map((k) => floorDecorName(k, kinds, locale))
// ['Entrance', locale.floorDecorWindow, 'Dock', 'pallet']
</script>

<template>
  <ul><li v-for="n in names" :key="n">{{ n }}</li></ul>
</template>
```

### Scenario: translated names for floor plan decor

In an app in another language, `M3Locale` must define the nine `floorDecor*` keys, otherwise built-in kinds fall back to the English default; custom kinds with translated `label`s need no locale keys (source: pkg:src/composables/useLocale.ts:3658-3667; pkg:src/composables/useFloorPlan.ts:130-133).

## Pitfalls

- The `kinds` argument must contain the kinds you name. Prefer the merged map (`useFloorPlan().kinds.value`); your own `decorKinds` object gives the same names, but an empty or partial map hides a rename of a built-in and its translation is used instead (inferred from source: pkg:src/composables/useFloorPlan.ts:131-132; pkg:src/components/MFloorPlan.vue:1422-1426).
- Renaming a built-in to exactly its default English label (`Door`) keeps it translatable; there is no way to force an English name through `label` (source: pkg:src/composables/useFloorPlan.ts:128-132).
- Not auto-imported in Nuxt (only `use[A-Z]` names are): import it from `@m3ui-vue/m3ui-vue` (source: nuxt:dist/module.mjs:81-82).
- The name for the `label` kind is the locale's `Text`, not `Label` (source: pkg:src/composables/useLocale.ts:2795).

## Demo

- No dedicated demo page. It is used by the toolbar and inspector shown on https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/floorplan/MFloorPlanToolbar.vue.
