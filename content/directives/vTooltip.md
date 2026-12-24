---
name: vTooltip
directive: v-tooltip
entry: "@m3ui-vue/m3ui-vue"
globallyRegistered: true
ssr: ok
related: [MTooltip, MIconButton, MFab, vLongPress]
keywords: [tooltip, hint, label on hover, plain tooltip, icon button label, long press tooltip, hover label, v-tooltip]
sources:
  - "pkg:src/directives/vTooltip.ts:1-149"
  - "pkg:src/composables/_tooltipTrigger.ts:1-304"
  - "pkg:src/plugin.ts:224"
  - "pkg:src/__tests__/vTooltip.test.ts:28-187"
  - "nuxt:dist/runtime/plugin.js:44"
  - "lib@cdd6293:CHANGELOG.md:1180"
  - "docs@e5c48b9:src/pages/directives/v-tooltip.vue"
  - "https://m3.material.io/components/tooltips/overview"
  - "pkg:src/directives/vLongPress.ts"
verified: { by: "d01-directives", at: "2026-11-27", method: "test-read" }
---

## Summary

`v-tooltip` shows `MTooltip`'s plain tooltip for any element without wrapping it in a component. Input handling is shared with `MTooltip` through the internal trigger (source: pkg:src/directives/vTooltip.ts:3; pkg:src/directives/vTooltip.ts:32; pkg:src/composables/_tooltipTrigger.ts:1-13). Added in 1.2.0 (source: lib@cdd6293:CHANGELOG.md:1180).

## Usage

### When to use

- A short text label for an icon-only button, chip or custom control.
- Text only, one or two words to a short sentence.

### When not to use

- Rich tooltips (title, body, actions): use `MTooltip` with `rich` (source: docs@e5c48b9:src/pages/directives/v-tooltip.vue).
- As the only accessible name of an icon-only control: the tooltip is a description (`aria-describedby`), not a name; keep an accessible name (`MIconButton` takes it as `label`, which becomes its `aria-label`; source: pkg:src/components/MIconButton.vue:24-25; pkg:src/components/MIconButton.vue:329) (inferred from source: pkg:src/directives/vTooltip.ts:78; pkg:src/directives/vTooltip.ts:95-99).
- Essential information on touch devices: it needs a 500 ms long press there.

### Value

A string (the text), or `{ text?, placement?, delay?, disabled? }`; `placement` is `'top'` (default) | `'bottom'` | `'left'` | `'right'`, `delay` is ms (default 600). Nothing shows while `text` is empty or `disabled` is true (source: pkg:src/directives/vTooltip.ts:6-30; pkg:src/directives/vTooltip.ts:49-50).

## Behavior

- Mouse: shows after `delay` on `pointerenter`, hides on `pointerleave` (source: pkg:src/composables/_tooltipTrigger.ts:149-179; pkg:src/__tests__/vTooltip.test.ts:28-39).
- Keyboard: shows on focus only when it is keyboard focus (`:focus-visible`), hides on `focusout` (source: pkg:src/composables/_tooltipTrigger.ts:241-255; pkg:src/composables/_tooltipTrigger.ts:276).
- Touch and pen: a 500 ms long press shows it, swallows the click the press ends in and the context menu, and hides 1.5 s after the finger lifts; moving more than 10 px cancels the press; a plain tap clicks normally (source: pkg:src/composables/_tooltipTrigger.ts:39-40; pkg:src/composables/_tooltipTrigger.ts:188-216; pkg:src/composables/_tooltipTrigger.ts:230-239; pkg:src/__tests__/vTooltip.test.ts:53-69).
- Escape hides it and stops propagation, so a dialog around it stays open; any scroll (capture phase on `window`) hides it too (source: pkg:src/composables/_tooltipTrigger.ts:256-267; pkg:src/composables/_tooltipTrigger.ts:278).
- The tooltip is a `div role="tooltip"` appended to `<body>` (so no parent clips it), `position: fixed`, `pointer-events: none`, with `text-body-small` on `inverse-surface` / `inverse-on-surface`, max width 200 px; fades in 150 ms and out 100 ms (source: pkg:src/directives/vTooltip.ts:33; pkg:src/directives/vTooltip.ts:52-61; pkg:src/directives/vTooltip.ts:86).
- Placement is computed against the element's rectangle with a 4 px gap and kept 6 px inside the window (source: pkg:src/composables/_tooltipTrigger.ts:41-75).
- While shown, the element gets `aria-describedby` pointing at the tooltip id (`m3-tooltip-N`), added to any ids already there and removed on hide (source: pkg:src/directives/vTooltip.ts:78; pkg:src/directives/vTooltip.ts:95-104; pkg:src/__tests__/vTooltip.test.ts:35-39).
- A new text while shown updates it in place; empty or `disabled` hides it; unmount removes the tooltip and cleans up listeners (source: pkg:src/directives/vTooltip.ts:130-148; pkg:src/__tests__/vTooltip.test.ts:71-86).
- The text is set with `textContent`, so HTML is never interpreted (source: pkg:src/directives/vTooltip.ts:63).

## Accessibility

- Description, not name: `aria-describedby` is set only while the tooltip is visible (source: pkg:src/directives/vTooltip.ts:78; pkg:src/directives/vTooltip.ts:81-85).
- Keyboard users get it on focus, dismissible with Escape (source: pkg:src/composables/_tooltipTrigger.ts:241-262).
- Touch users get it through a long press; do not hide the only copy of important information in it (inferred from source: pkg:src/composables/_tooltipTrigger.ts:188-216).

## SSR / Nuxt

- Everything happens in `mounted`; nothing is rendered on the server (source: pkg:src/directives/vTooltip.ts:114-129).
- Registered globally by the Nuxt module's plugin; no import (source: nuxt:dist/runtime/plugin.js:44; pkg:src/plugin.ts:224).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MIconButton, vTooltip } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MIconButton v-tooltip="'Save'" icon="save" label="Save" />
</template>
```

### Typical: placement and delay, reactive text

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MIconButton, vTooltip } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ locked: boolean }>()

const tip = computed(() => ({
  text: props.locked ? 'Unlock editing' : 'Lock editing',
  placement: 'bottom' as const,
  delay: 300,
}))
</script>

<template>
  <MIconButton v-tooltip="tip" :icon="locked ? 'lock' : 'lock_open'" :label="tip.text" />
</template>
```

### Advanced: only when the label is truncated

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { vTooltip } from '@m3ui-vue/m3ui-vue'

defineProps<{ name: string }>()

const el = ref<HTMLElement>()
// Re-evaluated on every render of this component.
const truncated = () => !!el.value && el.value.scrollWidth > el.value.clientWidth
</script>

<template>
  <span ref="el" v-tooltip="{ text: name, disabled: !truncated() }" class="block max-w-48 truncate text-body-medium text-on-surface">
    {{ name }}
  </span>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <button v-tooltip="{ text: 'Print label', placement: 'left' }" type="button" aria-label="Print label" class="rounded-full p-2 text-on-surface-variant">
    <MIcon name="print" />
  </button>
</template>
```

### Scenario: truncated product name in a list (phone and admin)

Show truncated labels cleanly with an ellipsis plus the full text in the tooltip.

```vue
<script setup lang="ts">
import { vTooltip } from '@m3ui-vue/m3ui-vue'

defineProps<{ name: string }>()
</script>

<template>
  <p v-tooltip="name" class="truncate text-body-large text-on-surface">{{ name }}</p>
</template>
```

## Pitfalls

- Text only: there is no slot or HTML; for anything richer use `MTooltip` (source: pkg:src/directives/vTooltip.ts:63; docs@e5c48b9:src/pages/directives/v-tooltip.vue).
- Combining with `v-long-press` on the same element: both listen to the same touch long press, and each swallows the click that follows it (inferred from source: pkg:src/composables/_tooltipTrigger.ts:230-236; pkg:src/directives/vLongPress.ts:101-107).
- On a component the directive lands on the component's root element, and Vue ignores it when the component has more than one root (source: docs@e5c48b9:src/pages/directives/v-tooltip.vue).
- Tooltip `z-index` is `z-400` (class on the tooltip); a layer above that covers it (source: pkg:src/directives/vTooltip.ts:33).

## Demo

https://m3ui.dev/directives/v-tooltip (source: docs@e5c48b9:src/pages/directives/v-tooltip.vue)
