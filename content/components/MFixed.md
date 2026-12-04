---
name: MFixed
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFixed }
related: [MAbsolute, MSticky, MOverlay, MFab, MBottomAppBar]
keywords: [fixed, viewport, pinned, floating, placement, offset, inset, z-index, przypięty, okno przeglądarki, pływający, pozycjonowanie]
sources:
  - "pkg:src/components/MFixed.vue"
  - "pkg:src/components/MAbsolute.vue"
  - "pkg:src/components/MOverlay.vue"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/layout/MFixed.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MFixed` pins its default slot to the browser viewport using `position: fixed` and shares the same `placement`, `offset`, `offsetX`, `offsetY`, edge, `inset`, and `zIndex` props as `MAbsolute`, defaulting `zIndex` to `50` (source: pkg:src/components/MFixed.vue:2-35).

## Usage

### When to use

- Pinning a floating `MFab`, connection status pill, or bottom action bar to a viewport corner regardless of scroll position (source: pkg:src/components/MFixed.vue:3-4).
- Anchoring a fixed top banner or offline alert centered horizontally with `placement="top-center"` and `offsetY` (source: docs@a6d865f:src/pages/components/layout/MFixed.vue:37-39).

### When not to use

- Positioning relative to a card or container rather than the viewport: use `MAbsolute` inside `MRelative`.
- Headers that only stick while scrolling through a specific section: use `MSticky`.
- Modal overlays that need a scrim, Escape dismissal, body scroll lock, or teleportation to `<body>`: use `MOverlay`.

## Anatomy and variants

- Root element: a single `<div>` with computed inline `position: fixed` styles and the default slot (source: pkg:src/components/MFixed.vue:42-83).
- Shares the `Placement` type (`top-left`, `top-center`, `top-right`, `center-left`, `center`, `center-right`, `bottom-left`, `bottom-center`, `bottom-right`) from `MAbsolute` (source: pkg:src/components/MFixed.vue:9; pkg:src/components/MAbsolute.vue:10-13).
- Supports `inset`, `placement` with `offset`/`offsetX`/`offsetY`, and manual `top`/`right`/`bottom`/`left` coordinates (source: pkg:src/components/MFixed.vue:13-33).

## Behavior

- Evaluates `inset` first (`{ position: 'fixed', inset: '0', zIndex }`), then `placement` (with `translate` centering for `center` axes), and otherwise maps `top`, `right`, `bottom`, and `left` directly (source: pkg:src/components/MFixed.vue:42-76).
- Unlike `MAbsolute`, omitting all placement and edge props leaves `top`, `right`, `bottom`, and `left` all `undefined` rather than defaulting to `8px` (source: pkg:src/components/MFixed.vue:68-75; pkg:src/components/MAbsolute.vue:74-82).
- `zIndex` defaults to `50` (`offset` defaults to `0`, `inset` defaults to `false`) (source: pkg:src/components/MFixed.vue:34).
- Numeric offsets convert to `${v}px`; string values pass through as CSS lengths (source: pkg:src/components/MFixed.vue:37-40).

## Styling

- `MFixed` does not teleport to `<body>`: it stays in place in the DOM tree with inline `position: fixed` and `zIndex` (source: pkg:src/components/MFixed.vue:79-82).
- Because default `zIndex` is `50`, `MFixed` shares the same z-index tier as `MOverlay` (`zIndex: 50`) and `MDialog`; adjust `zIndex` when a fixed bar must stay below or above modal surfaces (source: pkg:src/components/MFixed.vue:34; pkg:src/components/MOverlay.vue:35).
- Single-root component: `class`, `style`, and attributes fall through to the `<div>` (inferred from source: pkg:src/components/MFixed.vue:79-83).

## Accessibility

- Renders a plain `<div>` with no ARIA role; add `role="region"` or `role="status"` / `aria-label` when pinning banners or floating toolbars (inferred from source: pkg:src/components/MFixed.vue:79-83).
- Keep fixed bars from obscuring interactive controls or focused elements under them by reserving matching bottom/top padding on the page layout.

## SSR / Nuxt

- Pure computed inline styles with no `window` or `document` access; renders cleanly on the server (source: pkg:src/components/MFixed.vue:42-83).
- Auto-imported in Nuxt as `<MFixed>` (source: pkg:dist/api.json).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MFab, MFixed } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MFixed placement="bottom-right" :offset="24">
    <MFab icon="add" label="Dodaj pozycję" />
  </MFixed>
</template>
```

### Typical: top banner and corner action with per-axis offsets

```vue
<script setup lang="ts">
import { MAlert, MFab, MFixed } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ offline: boolean }>()
</script>

<template>
  <MFixed v-if="props.offline" placement="top-center" :offset-y="16" :z-index="60">
    <MAlert type="warning" title="Tryb offline">
      Zmiany zostaną wysłane po odzyskaniu połączenia.
    </MAlert>
  </MFixed>

  <MFixed placement="bottom-right" :offset-x="16" :offset-y="80" :z-index="40">
    <MFab icon="qr_code_scanner" label="Skanuj" />
  </MFixed>
</template>
```

### Advanced: Mobile picking sticky footer bar

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  picked: number
  total: number
  canComplete: boolean
}>()
const emit = defineEmits<{ complete: [] }>()
</script>

<template>
  <MFixed :bottom="0" :left="0" :right="0" :z-index="40">
    <MBox surface="container-high" padding="md" border class="flex items-center justify-between gap-3">
      <MText variant="title-small">
        Zebrano {{ props.picked }} / {{ props.total }}
      </MText>
      <MButton icon="check" :disabled="!props.canComplete" @click="emit('complete')">
        Zakończ zlecenie
      </MButton>
    </MBox>
  </MFixed>
</template>
```

## Pitfalls

- If any ancestor has a CSS `transform`, `filter`, `perspective`, or `contain: paint`, the browser anchors `position: fixed` to that ancestor instead of the viewport; unlike `MOverlay`, `MFixed` does not `<Teleport to="body">` (source: pkg:src/components/MFixed.vue:79-82).
- Leaving `placement` and all edge props unset produces `position: fixed` with no offsets, which keeps the element at its static layout coordinates while scrolled; always pass `placement`, `inset`, or at least one edge prop (source: pkg:src/components/MFixed.vue:68-75).
- Default `zIndex: 50` puts `MFixed` at the same z-index as `MOverlay` and `MDialog`; lower `zIndex` (for example `:z-index="30"`) on persistent page chrome so modals stay above it (source: pkg:src/components/MFixed.vue:34; pkg:src/components/MOverlay.vue:35).
- Precedence is `inset`, then `placement`, then manual `top`/`right`/`bottom`/`left`: when `placement` is set the manual edges are ignored, and when `inset` is true everything else except `zIndex` is ignored. A `placement` with a centred axis writes an inline `transform` (`translate(-50%, -50%)`, `translateX(-50%)` or `translateY(-50%)`), so a `-translate-*`, `scale-*` or `rotate-*` class on the same element is overridden, and an ancestor with `transform`/`filter` makes `fixed` relative to that ancestor instead of the viewport (source: pkg:src/components/MFixed.vue:42-76).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/layout/MFixed.vue; site: https://m3ui.dev/components/layout/mfixed.
- Example apps: none in `m3ui-vue-docs`.
