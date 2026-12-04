---
name: MAbsolute
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MAbsolute }
related: [MRelative, MFixed, MSticky, MOverlay, MBadge, MBox, MAspectRatio]
keywords: [absolute, position, positioning, offset, placement, inset, overlay, corner, badge, pozycjonowanie, absolutne, narożnik, przesunięcie, nakładka, etykieta]
sources:
  - "pkg:src/components/MAbsolute.vue"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/layout/MAbsolute.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MAbsolute` wraps content in a `<div>` with inline `position: absolute` styles, supporting preset 9-point `placement` shortcuts, per-axis offsets (`offsetX`, `offsetY`), manual edge coordinates (`top`, `right`, `bottom`, `left`), full-bleed `inset`, and `zIndex` (source: pkg:src/components/MAbsolute.vue:15-89).

## Usage

### When to use

- Pinning a status badge, action button, or corner tag over a card, image, or tile inside `MRelative` (source: pkg:src/components/MAbsolute.vue:3-4).
- Filling a positioned parent edge-to-edge with `inset` for a gradient scrim or image caption overlay (source: pkg:src/components/MAbsolute.vue:49-51).
- Centering or anchoring an overlay control at an edge (`top-center`, `center`, `bottom-right`) without writing manual `translate` classes (source: pkg:src/components/MAbsolute.vue:53-72).

### When not to use

- Viewport-anchored elements that stay fixed during page scroll: use `MFixed`.
- Headers or toolbars that stick inside a scroll container: use `MSticky`.
- Full-screen modal backdrops with Escape handling and scroll locking: use `MOverlay`.
- Notification counters or dots directly on a button or icon: `MBadge` already handles badge positioning.

## Anatomy and variants

- Root element: a single `<div>` receiving a computed inline style object and the default slot (source: pkg:src/components/MAbsolute.vue:86-90).
- Three mutually exclusive positioning modes evaluated in priority order: `inset`, `placement`, and manual edge offsets (source: pkg:src/components/MAbsolute.vue:48-83).
- `placement` accepts nine `Placement` values: `top-left`, `top-center`, `top-right`, `center-left`, `center`, `center-right`, `bottom-left`, `bottom-center`, and `bottom-right` (source: pkg:src/components/MAbsolute.vue:10-13).
- When using `placement`, `offset` (default `0`) sets the edge distance on both axes, while `offsetX` and `offsetY` override the horizontal and vertical axis individually (source: pkg:src/components/MAbsolute.vue:20-24; pkg:src/components/MAbsolute.vue:40; pkg:src/components/MAbsolute.vue:54-55).

## Behavior

- Numeric values for `offset`, `offsetX`, `offsetY`, `top`, `right`, `bottom`, and `left` are converted to pixel strings (`${v}px`), while strings pass through verbatim as CSS lengths (source: pkg:src/components/MAbsolute.vue:43-46).
- With `inset` enabled, `MAbsolute` outputs `{ position: 'absolute', inset: '0', zIndex }`, ignoring `placement` and individual edge props (source: pkg:src/components/MAbsolute.vue:49-51).
- With `placement`, `center` axes are centered by setting `top: '50%'` and/or `left: '50%'` combined with inline `transform: translateY(-50%)`, `translateX(-50%)`, or `translate(-50%, -50%)` (source: pkg:src/components/MAbsolute.vue:61-70).
- When neither `inset`, `placement`, nor any of `top`, `right`, `bottom`, or `left` is set, both `top` and `left` default to `'8px'` (source: pkg:src/components/MAbsolute.vue:74-82; lib@63e26b0:CHANGELOG.md:1203).
- `zIndex` has no default (`undefined`), so the element gets `z-index: auto`: it still paints above non-positioned in-flow siblings (it is positioned), and several `MAbsolute` siblings stack in DOM order unless `zIndex` is provided (source: pkg:src/components/MAbsolute.vue:38-40; pkg:src/components/MAbsolute.vue:81).
- In `placement` mode the `top`, `right`, `bottom` and `left` props are ignored, and in manual mode `placement`, `offset`, `offsetX` and `offsetY` are ignored (the three modes do not combine). With `placement` only the axes the name implies are set: `top-right` sets `top` and `right`, never `bottom` or `left` (source: pkg:src/components/MAbsolute.vue:53-83).
- The element has no width or height of its own, so it shrinks to its content; `center` placements translate by the element's own size (source: pkg:src/components/MAbsolute.vue:63-69; pkg:src/components/MAbsolute.vue:86-88).

## Styling

- Because `MAbsolute` applies `position` and coordinates as inline `:style`, utility classes for `top-*`, `left-*`, or `inset-*` on the component will lose to the inline styles (inferred from source: pkg:src/components/MAbsolute.vue:48-87).
- Single-root component: `class`, `data-*`, `aria-*`, and DOM listeners fall through to the `<div>` (inferred from source: pkg:src/components/MAbsolute.vue:86-90).
- When `placement` contains a `center` axis, the inline `transform` property overrides any Tailwind `scale-*` or `rotate-*` transform utility on the `MAbsolute` element itself; put transforms on a child element instead (inferred from source: pkg:src/components/MAbsolute.vue:63-70).

## Accessibility

- Renders a generic `<div>` with no ARIA roles or attributes; any semantic landmark, label, or `aria-hidden` attribute must be supplied on the component or its slotted content (source: pkg:src/components/MAbsolute.vue:86-90).

## SSR / Nuxt

- Pure computed inline styles with no browser globals; renders identically during SSR (source: pkg:src/components/MAbsolute.vue:48-90).
- Auto-imported in Nuxt as `<MAbsolute>` (source: pkg:dist/api.json).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MAbsolute, MBox, MRelative } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MRelative>
    <MBox surface="container" padding="lg" rounded="lg" class="h-32">
      Zone A-14
    </MBox>
    <MAbsolute>
      <span class="rounded bg-primary px-2 py-0.5 text-label-small text-on-primary">NEW</span>
    </MAbsolute>
  </MRelative>
</template>
```

### Typical: placement shortcuts and inset scrim

```vue
<script setup lang="ts">
import { MAbsolute, MIconButton, MRelative, MText } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MRelative class="h-44 w-72 overflow-hidden rounded-xl bg-surface-container-high">
    <MAbsolute inset class="flex items-end bg-linear-to-t from-scrim/60 to-transparent p-4">
      <MText variant="title-medium" class="text-white">Paleta #402</MText>
    </MAbsolute>
    <MAbsolute placement="top-right" :offset="8" :z-index="10">
      <MIconButton icon="zoom_in" variant="filled" label="Powiększ" />
    </MAbsolute>
  </MRelative>
</template>
```

### Advanced: per-axis offsets and camera overlay

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  scannedCount: number
  lastBarcode: string
}>()
</script>

<template>
  <MRelative class="h-64 w-full overflow-hidden rounded-xl bg-inverse-surface">
    <MCenter class="h-full text-inverse-on-surface">
      <span class="text-body-medium">Podgląd skanera</span>
    </MCenter>

    <MAbsolute placement="top-center" :offset-y="12" :z-index="10">
      <MBox surface="inverse" padding="xs" rounded="full" class="px-3 text-label-medium">
        Zeskanowano: {{ props.scannedCount }}
      </MBox>
    </MAbsolute>

    <MAbsolute placement="bottom-right" :offset-x="16" :offset-y="20" :z-index="10">
      <MBox surface="primary-container" padding="sm" rounded="md">
        <MText variant="label-small">{{ props.lastBarcode }}</MText>
      </MBox>
    </MAbsolute>
  </MRelative>
</template>
```

## Pitfalls

- Without a positioned ancestor (`MRelative`, `MAspectRatio`, or a CSS `relative` container), `MAbsolute` positions itself against the nearest ancestor with non-static positioning or the initial containing block (source: pkg:src/components/MAbsolute.vue:3-4).
- Omitting both `placement` and all edge props does not place the element at `(0, 0)` — it falls back to `top: 8px; left: 8px` (source: pkg:src/components/MAbsolute.vue:74-82; lib@63e26b0:CHANGELOG.md:1203).
- `placement="center"` sets inline `transform: translate(-50%, -50%)`, so passing a CSS transform utility class directly on `MAbsolute` is overwritten by the inline style (inferred from source: pkg:src/components/MAbsolute.vue:63-70).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/layout/MAbsolute.vue; site: https://m3ui.dev/components/layout/mabsolute.
- Example apps: none in `m3ui-vue-docs`.
