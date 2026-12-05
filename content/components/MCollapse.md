---
name: MCollapse
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCollapse }
related: [MExpansionPanel, MTransition]
keywords: [collapse, expand, animate, height, accordion, show more, show hide]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MCollapse.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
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

## Styling

- Root: `div.m3-collapse` is `display: grid` with `grid-template-rows: 0fr` (closed) or `1fr` (class `m3-collapse--open`), animating `grid-template-rows`. Its only child is `div.m3-collapse__body` with `min-height: 0` and `overflow: hidden`, which holds the slot. `class` and attrs fall through to the root grid (source: pkg:src/components/MCollapse.vue:59-69; pkg:src/components/MCollapse.vue:72-86).
- Because the body clips overflow, popovers, focus rings and shadows of children that extend past the content box are cut off, and child margins collapse into the body: use padding on an inner element (as the example does) rather than margin (inferred from source: pkg:src/components/MCollapse.vue:83-86).
- `duration` is written as an inline `transition-duration`; the easing is `cubic-bezier(0.2, 0, 0, 1)` (source: pkg:src/components/MCollapse.vue:63; pkg:src/components/MCollapse.vue:78).
- Slot content is not wrapped in any padding.

## Accessibility

- The body has the `inert` attribute while `open` is false, so closed content is not focusable and not exposed to assistive technology; the root itself has no role, `aria-expanded` or `id` of its own. The trigger must carry `aria-expanded` and `aria-controls` (give the collapse an `id`, which falls through to the root) (source: pkg:src/components/MCollapse.vue:60-67).

## SSR / Nuxt

- Renders the same on server and client: `open` and `unmountOnClose` decide the first render, and reduced motion is read only inside the `open` watcher, through `shouldReduceMotion()` (false on the server; since 1.11.0 it also honours the app's `reducedMotion: 'always'`) (source: pkg:src/components/MCollapse.vue:29; pkg:src/components/MCollapse.vue:32; pkg:src/components/MCollapse.vue:44-50).
- With `unmountOnClose` and `open` false the slot is not rendered on the server and not mounted on the client until opened (source: pkg:src/components/MCollapse.vue:29; pkg:src/components/MCollapse.vue:67).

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
- `after-open` / `after-close` fire from `transitionend` of `grid-template-rows` on the root, or from a `duration + 50` ms fallback timer. With reduced motion or `duration <= 0` they fire immediately from the `open` watcher, with no animation (source: pkg:src/components/MCollapse.vue:34-54).
- Keyboard focus is trapped outside the collapsed content (it is `inert`), so Tab never lands inside a closed collapse. This is correct accessibility behaviour.
- `MExpansionPanel` wraps `MCollapse`; prefer `MExpansionPanel` when a header row is needed.
- Use `after-close` to know when the animation has ended and it is safe to unmount parent state.

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/feedback/MCollapse.vue and https://m3ui.dev/components/feedback/mcollapse
- Used by example apps: clock (https://m3ui.dev/examples).