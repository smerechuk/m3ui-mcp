---
name: MCollapse
category: undocumented
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCollapse }
related: [MExpansionPanel, MTransition]
keywords: [collapse, expand, animate, height, accordion, show more, show hide, animacja, zwijanie, rozwijanie, wysuwanie, animacja wysokości]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

`MCollapse` shows and hides its content with a smooth height animation (grid-rows 0fr → 1fr, M3's emphasized easing curve). While closed the content is `inert`: no Tab stop, invisible to screen readers. `MExpansionPanel` uses it internally; reach for it in your own "show more" or accordion patterns (source: pkg:dist/api.json).

## Usage

### When to use

- Animate revealing more content below a trigger (a "Show details" button, a custom accordion).
- Anywhere you need `v-if`-style visibility with a smooth height transition instead of an abrupt appear/disappear.

### When not to use

- Full-featured collapsible sections with a header row: use `MExpansionPanel`.
- Side drawers or modals: use `MNavigationDrawer` or `MDialog`.

## Behavior
**`open`** (required `boolean`): whether the content is visible. Animate to this value.

**`unmountOnClose`** (`boolean`, default `false`): when `true`, the content is removed from the DOM once closed and re-mounted on open. Useful for heavy content or when you want to reset its state; the content keeps its state otherwise.

**`duration`** (`number`, default `300`): the animation length in ms. With `prefers-reduced-motion` the transition is instant regardless.

**Events**: `after-open` fires when the open animation finishes; `after-close` fires when the close animation finishes (and the content is unmounted, when `unmountOnClose` is `true`).

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCollapse } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
</script>

<template>
  <button @click="open = !open">{{ open ? 'Hide' : 'Show' }} details</button>
  <MCollapse :open="open">
    <div class="p-4">
      Additional content that animates in and out.
    </div>
  </MCollapse>
</template>
```


### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = ref(false)
</script>
<template>
  <MButton @click="open = !open">{{ open ? 'Hide' : 'Show' }} details</MButton>
  <MCollapse :open="open">
    <div class="p-4">Hidden content revealed with animation.</div>
  </MCollapse>
</template>
```


### Unmount on close to reset state

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCollapse, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
</script>
<template>
  <MButton @click="open = !open">Toggle</MButton>
  <MCollapse :open="open" :unmount-on-close="true">
    <input placeholder="State resets when closed" class="border p-2" />
  </MCollapse>
</template>
```

## Pitfalls
- Keyboard focus is trapped outside the collapsed content (it is `inert`), so Tab never lands inside a closed collapse. This is correct accessibility behaviour.
- `MExpansionPanel` wraps `MCollapse`; prefer `MExpansionPanel` when a header row is needed.
- Use `after-close` to know when the animation has ended and it is safe to unmount parent state.

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
