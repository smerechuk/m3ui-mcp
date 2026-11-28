---
name: vStateLayer
directive: v-state-layer
entry: "@m3ui-vue/m3ui-vue"
globallyRegistered: true
ssr: ok
related: [vRipple, vFocusRing, MButton, MCard]
keywords: [state layer, hover state, pressed state, focus state, dragged state, hover tint, interaction states, clickable row, hover overlay, warstwa stanu, stan najechania, stan naciśnięcia, podświetlenie wiersza, klikalna karta, v-state-layer]
sources:
  - "pkg:src/directives/vStateLayer.ts:1-83"
  - "pkg:src/styles/theme.css:374-390"
  - "pkg:src/plugin.ts:129"
  - "pkg:src/__tests__/vStateLayer.test.ts:16-53"
  - "nuxt:dist/runtime/plugin.js:40"
  - "lib@9a05736:CHANGELOG.md:324"
  - "lib@9a05736:CHANGELOG.md:338"
  - "docs@51b7fdc:src/pages/directives/v-state-layer.vue"
  - "https://m3.material.io/foundations/interaction/states/state-layers"
verified: { by: "d01-directives", at: "2026-11-27", method: "test-read" }
---

## Summary

`v-state-layer` paints the M3 state layer on any element: a tint in the element's text colour that shows hover (8%), keyboard focus and press (10%) and dragged (16%) (source: pkg:src/styles/theme.css:374-389). It does not draw a ripple or a focus ring: pair it with `v-ripple` and `v-focus-ring`. Added in 1.2.0 (source: lib@9a05736:CHANGELOG.md:324).

## Usage

### When to use

- Custom tappable surfaces (rows, tiles, cards) that need M3 hover / press feedback.
- Admin table rows or list rows with a hover tint (Packio: see the `interaction-states` foundation).

### When not to use

- On M3UI buttons, FABs and other built-in interactive components: they have their own state layers.
- To show selection or an active state: use a container colour role, not a state layer (M3 treats them as different, source: https://m3.material.io/foundations/interaction/states/state-layers).

### Value

`v-state-layer` / `true` = on; `false` = off; a CSS colour string; `{ disabled?, color?, dragged? }`. `dragged: true` holds the 16% layer while you drag the element (source: pkg:src/directives/vStateLayer.ts:3-21).

## Behavior

- On mount it appends a `<span class="m3-state-layer" aria-hidden="true">` (absolute, `inset: 0`, `border-radius: inherit`, `background: currentColor`, `pointer-events: none`, `opacity: 0`) and sets `data-m3-state-layer` on the host to `''`, `'dragged'` or `'off'` (source: pkg:src/directives/vStateLayer.ts:32-35; pkg:src/directives/vStateLayer.ts:50-53; pkg:src/styles/theme.css:375-383).
- The opacities live in CSS keyed on that attribute: hover 8% (only in `@media (hover: hover)`, so a tap on a phone does not leave it on), `:focus-visible` and `:active` 10%, dragged 16%; fades with a 150 ms linear transition (source: pkg:src/styles/theme.css:375-389).
- Hosts that are `:disabled` or `[aria-disabled='true']` show no layer, whatever the value (source: pkg:src/styles/theme.css:390; pkg:src/directives/vStateLayer.ts:5).
- A host with `position: static` is made `position: relative`, on mount and again on the first `pointerenter` / `focusin` (the host might not have been in the document at mount) (source: pkg:src/directives/vStateLayer.ts:55-62; pkg:src/__tests__/vStateLayer.test.ts:16-24).
- `color` is set as the layer's inline `background`; with no colour the layer follows the text colour (source: pkg:src/directives/vStateLayer.ts:34).
- If a re-render replaced the host's children and dropped the layer, `updated` appends it again; unmount removes the layer and the attribute (source: pkg:src/directives/vStateLayer.ts:66-82; pkg:src/__tests__/vStateLayer.test.ts:42-53).

## Accessibility

- The layer is `aria-hidden` and non-interactive (source: pkg:src/directives/vStateLayer.ts:53).
- Focus tint appears only on keyboard focus (`:focus-visible`); a non-interactive element (`<div>`) needs `tabindex="0"` and a role to be focusable at all (source: docs@51b7fdc:src/pages/directives/v-state-layer.vue).
- The tint uses the text colour: keep text on its `on-*` role so the tint stays visible in light, dark and high-contrast themes (inferred from source: pkg:src/styles/theme.css:379).

## SSR / Nuxt

- `getSSRProps` renders only the `data-m3-state-layer` marker on the server; the layer span is added on the client after mount (source: pkg:src/directives/vStateLayer.ts:45-49; lib@9a05736:CHANGELOG.md:338).
- Registered globally by the Nuxt module's plugin, no import needed (source: nuxt:dist/runtime/plugin.js:40; pkg:src/plugin.ts:129).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { vStateLayer } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div v-state-layer tabindex="0" class="rounded-lg bg-surface-container px-4 py-3 text-on-surface">
    Najedź lub użyj klawisza Tab
  </div>
</template>
```

### Typical: interactive row, all three layers

```vue
<script setup lang="ts">
import { vFocusRing, vRipple, vStateLayer } from '@m3ui-vue/m3ui-vue'

defineProps<{ label: string, disabled?: boolean }>()
defineEmits<{ select: [] }>()
</script>

<template>
  <div
    v-ripple="{ disabled }"
    v-state-layer="{ disabled }"
    v-focus-ring
    role="button"
    tabindex="0"
    :aria-disabled="disabled || undefined"
    class="rounded-lg px-4 py-3 text-body-large text-on-surface"
    @click="!disabled && $emit('select')"
    @keydown.enter="!disabled && $emit('select')"
  >
    {{ label }}
  </div>
</template>
```

### Advanced: dragged state and custom tint

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { vStateLayer } from '@m3ui-vue/m3ui-vue'

const dragging = ref(false)
</script>

<template>
  <div
    v-state-layer="{ dragged: dragging, color: 'var(--color-primary)' }"
    draggable="true"
    class="cursor-grab rounded-xl bg-surface-container-high p-4 text-on-surface"
    @dragstart="dragging = true"
    @dragend="dragging = false"
  >
    Przeciągnij mnie
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <NuxtLink v-state-layer to="/admin/zamowienia" class="block rounded-lg px-4 py-3 text-on-surface">
    Zamówienia
  </NuxtLink>
</template>
```

### Packio: admin list row

```vue
<script setup lang="ts">
import { vFocusRing, vStateLayer } from '@m3ui-vue/m3ui-vue'

defineProps<{ orderNumber: string, status: string }>()
defineEmits<{ open: [] }>()
</script>

<template>
  <div
    v-state-layer
    v-focus-ring="{ inset: true }"
    role="button"
    tabindex="0"
    class="grid cursor-pointer grid-cols-[1fr_auto] gap-3 px-4 py-3 text-on-surface"
    @click="$emit('open')"
    @keydown.enter="$emit('open')"
  >
    <span class="truncate text-body-medium">{{ orderNumber }}</span>
    <span class="max-w-40 truncate text-body-medium text-on-surface-variant" :title="status">{{ status }}</span>
  </div>
</template>
```

## Pitfalls

- The layer is an extra child `<span>`; on elements that cannot hold children (`<input>`, `<img>`) it does not work (inferred from source: pkg:src/directives/vStateLayer.ts:50-53).
- Native table rows: the layer is a `<span>` appended to the host, which is not valid inside `<tr>`; put the directive on a `div` row (or `role="row"` grid) instead (inferred from source: pkg:src/directives/vStateLayer.ts:50-53).
- On a component the directive lands on the component's root element, and Vue ignores it when the component has more than one root (source: docs@51b7fdc:src/pages/directives/v-state-layer.vue).
- Hover tint never appears on touch-only devices by design (source: pkg:src/styles/theme.css:384-386).

## Demo

https://m3ui.dev/directives/v-state-layer (source: docs@51b7fdc:src/pages/directives/v-state-layer.vue)
