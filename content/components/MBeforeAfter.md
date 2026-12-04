---
name: MBeforeAfter
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MBeforeAfter }
related: [MLightbox, MSlider, MImageCropper, MAspectRatio]
keywords: [before after, comparison, image compare, split view, slider, diff, divider, przed i po, porównanie zdjęć, suwak porównania]
sources:
  - "pkg:src/components/MBeforeAfter.vue"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/MBeforeAfter.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:244"
  - "docs@a6d865f:src/pages/components/data-display/MBeforeAfter.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MBeforeAfter` stacks two images (or arbitrary `#before` / `#after` slot content) and clips the "before" layer at a draggable split percentage (`0`–`100`), supporting horizontal or vertical orientation, optional mouse-hover tracking, and keyboard slider controls (source: pkg:src/components/MBeforeAfter.vue:2-15; lib@63e26b0:CHANGELOG.md:244).

## Usage

### When to use

- Comparing two aligned states visually: damaged vs repacked parcel, warehouse aisle before/after reorganization, or photo retouching (source: pkg:src/components/MBeforeAfter.vue:2-4).
- Side-by-side or top-to-bottom (`orientation="vertical"`) comparisons of custom components via `#before` and `#after` slots (source: pkg:src/components/MBeforeAfter.vue:10-11; pkg:src/components/MBeforeAfter.vue:163-174).

### When not to use

- Browsing separate unrelated photos: use `MCarousel`, `MSimpleCarousel`, or `MLightbox`.
- Selecting a numeric value in a form: use `MSlider`.

## Anatomy and variants

- **Root box**: `div.m3-before-after` (`overflow-hidden select-none`), `position: relative` in CSS `@layer base` so consumer positioning utilities can override it if needed (source: pkg:src/components/MBeforeAfter.vue:148-155; pkg:src/components/MBeforeAfter.vue:228-232; pkg:src/__tests__/MBeforeAfter.test.ts:74-78).
- **Layers**:
  - **After layer**: rendered underneath (sizes the box when `aspectRatio` is unset; `absolute inset-0` when `aspectRatio` is set) via `#after` slot or `after` image (`afterAlt`, defaulting to the resolved after label) (source: pkg:src/components/MBeforeAfter.vue:162-167).
  - **Before layer**: `absolute inset-0` above the after layer, clipped with CSS `clip-path: inset(...)` according to the split percentage, via `#before` slot or `before` image (`beforeAlt`, defaulting to the resolved before label) (source: pkg:src/components/MBeforeAfter.vue:141-144; pkg:src/components/MBeforeAfter.vue:169-174; pkg:src/__tests__/MBeforeAfter.test.ts:15-19).
- **Labels**: pill chips (`bg-inverse-surface/70 text-inverse-on-surface backdrop-blur-sm`) from `beforeLabel` / `afterLabel` (defaulting to locale keys `compareBefore` and `compareAfter`); pass `""` to hide a chip (source: pkg:src/components/MBeforeAfter.vue:70-71; pkg:src/components/MBeforeAfter.vue:176-187; pkg:src/__tests__/MBeforeAfter.test.ts:68-72).
- **Divider & handle**: a 2px white line and a `40×40` px circular white grip (hex #1d1b20 `code` icon, rotated 90° when vertical, hidden when `hideHandle` is `true`, or replaced via `#handle` with `{ position, dragging }`) (source: pkg:src/components/MBeforeAfter.vue:190-223; pkg:src/components/MBeforeAfter.vue:237-244).

## Behavior

- **Controlled or uncontrolled `v-model`**: without `modelValue`, the split starts at `50`%; with `modelValue`, internal state tracks the clamped `0`–`100` value. Positions are rounded to 2 decimal places (source: pkg:src/components/MBeforeAfter.vue:64-82).
- **Pointer drag & click**: pressing primary mouse/touch anywhere on the root captures the pointer, jumps the split immediately to that coordinate, focuses the handle without scrolling, and emits `update:modelValue` while moving; `change` is emitted once on `pointerup`/`pointercancel` (source: pkg:src/components/MBeforeAfter.vue:84-117; pkg:src/__tests__/MBeforeAfter.test.ts:21-36).
- **Hover mode (`hover`)**: moves the split when `pointerType === 'mouse'` hovers over the component without pressing; touch still requires dragging (source: pkg:src/components/MBeforeAfter.vue:40; pkg:src/components/MBeforeAfter.vue:106-110; pkg:src/__tests__/MBeforeAfter.test.ts:38-46).
- **Auto-hiding labels**: the "before" label fades to `opacity: 0` when `position < 12`, and the "after" label fades to `opacity: 0` when `position > 88`, preventing overlap with the divider near the edges (source: pkg:src/components/MBeforeAfter.vue:180; pkg:src/components/MBeforeAfter.vue:186).
- **Keyboard**: arrow keys move by `step` (default `1`%), `PageUp`/`PageDown` move by `step * 10`%, `Home` jumps to `0`, and `End` jumps to `100`, emitting both `update:modelValue` and `change` (source: pkg:src/components/MBeforeAfter.vue:121-137; pkg:src/__tests__/MBeforeAfter.test.ts:48-58).
- **`disabled`**: disables pointer and keyboard updates, resets cursor to default, and removes `tabindex` from the handle (source: pkg:src/components/MBeforeAfter.vue:49; pkg:src/components/MBeforeAfter.vue:96; pkg:src/components/MBeforeAfter.vue:107; pkg:src/components/MBeforeAfter.vue:122; pkg:src/components/MBeforeAfter.vue:202; pkg:src/__tests__/MBeforeAfter.test.ts:60-66).

## Styling

- **Box sizing**: the root has no intrinsic width or height; give it a width (e.g. `class="w-full max-w-xl"`) and either `aspectRatio="16 / 9"` or an explicit height class, or let the `after` image size it (source: pkg:src/components/MBeforeAfter.vue:7-8; pkg:src/components/MBeforeAfter.vue:155; pkg:src/components/MBeforeAfter.vue:163).
- **Divider & grip colors**: `.m3-before-after__line` (hex #fff) and `.m3-before-after__grip` (hex #fff / #1d1b20) stay fixed across light and dark themes so the divider remains visible over photos; customize via `#handle` or CSS overrides on those classes (source: pkg:src/components/MBeforeAfter.vue:237-244).
- **Root classes**: `.m3-before-after` lives in `@layer base`, so Tailwind utilities like `rounded-xl` or `shadow-elevation-2` apply cleanly on the root (source: pkg:src/components/MBeforeAfter.vue:228-232; pkg:src/__tests__/MBeforeAfter.test.ts:74-78).

## Accessibility

- **ARIA slider**: the handle element exposes `role="slider"`, `aria-label` from `locale.compareSlider` (`"Comparison position"`), `aria-orientation` (`horizontal` | `vertical`), `aria-valuemin="0"`, `aria-valuemax="100"`, `aria-valuenow` (rounded integer), `aria-disabled` when disabled, and `tabindex="0"` when enabled (source: pkg:src/components/MBeforeAfter.vue:199-208; pkg:src/composables/useLocale.ts:1093).
- **Focus ring**: `.m3-before-after__handle:focus-visible > *` draws a 3px `var(--color-secondary)` outline with `2px` offset around the grip (source: pkg:src/components/MBeforeAfter.vue:233-236).
- **Image alt text**: provide `beforeAlt` and `afterAlt` for informative images; otherwise they fall back to the label strings (source: pkg:src/components/MBeforeAfter.vue:165; pkg:src/components/MBeforeAfter.vue:172).

## SSR / Nuxt

- **SSR safe**: renders the clipped layers, labels, and ARIA slider purely from reactive state without touching `window` or `document` during setup or render; DOM rect measurement runs only in pointer handlers (source: pkg:src/components/MBeforeAfter.vue:64-145; pkg:src/components/MBeforeAfter.vue:147-225).
- **Nuxt**: auto-imported as `<MBeforeAfter>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MBeforeAfter } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MBeforeAfter
    before="/img/pallet-before.jpg"
    after="/img/pallet-after.jpg"
    aspect-ratio="16 / 9"
    class="w-full max-w-lg rounded-xl"
  />
</template>
```

### Typical: controlled split, custom Polish labels and aspect ratio

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MBeforeAfter } from '@m3ui-vue/m3ui-vue'

const split = ref(50)
</script>

<template>
  <div class="max-w-xl space-y-2">
    <MBeforeAfter
      v-model="split"
      before="/img/rack-old.jpg"
      after="/img/rack-new.jpg"
      before-alt="Regał przed reorganizacją"
      after-alt="Regał po reorganizacji"
      before-label="Przed"
      after-label="Po"
      aspect-ratio="4 / 3"
      :step="5"
      class="w-full rounded-xl"
    />
    <p class="text-body-small text-on-surface-variant">Pozycja podziału: {{ Math.round(split) }}%</p>
  </div>
</template>
```

### Advanced: vertical comparison with custom #before, #after, and #handle slots

```vue
<!-- nuxt -->
<script setup lang="ts">
const split = ref(45)
</script>

<template>
  <MBeforeAfter
    v-model="split"
    orientation="vertical"
    aspect-ratio="16 / 10"
    before-label=""
    after-label=""
    class="w-full max-w-xl rounded-2xl border border-outline-variant"
  >
    <template #before>
      <div class="flex size-full items-center justify-center bg-surface-container-low p-6">
        <p class="text-title-large text-on-surface">Wersja robocza etykiety</p>
      </div>
    </template>
    <template #after>
      <div class="flex size-full items-center justify-center bg-primary-container p-6">
        <p class="text-title-large text-on-primary-container">Wersja zatwierdzona</p>
      </div>
    </template>
    <template #handle="{ position, dragging }">
      <div
        class="rounded-full px-3 py-1 text-label-medium shadow-elevation-2 transition-transform"
        :class="dragging ? 'scale-105 bg-primary text-on-primary' : 'bg-surface text-on-surface'"
      >
        {{ Math.round(position) }}%
      </div>
    </template>
  </MBeforeAfter>
</template>
```

## Pitfalls

- **Collapsed box with custom slots and no `aspectRatio`**: when using `#before` and `#after` slots (or unloaded images) without `aspectRatio` or a CSS height class, the container has `0` height unless `#after` has intrinsic height (source: pkg:src/components/MBeforeAfter.vue:7-8; pkg:src/components/MBeforeAfter.vue:163).
- **`hideHandle` hides keyboard focus ring visually**: setting `hideHandle` removes the default grip child inside `.m3-before-after__handle`, leaving no element for `:focus-visible > *` to outline unless you render your own `#handle` slot (inferred from source: pkg:src/components/MBeforeAfter.vue:213-221; pkg:src/components/MBeforeAfter.vue:233-236).
- **`orientation="vertical"` traps vertical page scroll**: the root uses `touch-pan-x` when vertical (and `touch-pan-y` when horizontal), so a touch that starts on a vertical comparison cannot scroll the page up or down, only drag the split. On a phone keep a vertical comparison short or leave margin around it so users can start scrolling elsewhere (source: pkg:src/components/MBeforeAfter.vue:152).
- **Pointer-down is cancelled on the whole root**: `pointerdown` calls `preventDefault()` and the root is `select-none`, so text or links placed inside the `#before` / `#after` slots cannot be selected or clicked normally while the component is enabled; only the handle takes keyboard focus. Use `disabled` to hand pointer behaviour back (source: pkg:src/components/MBeforeAfter.vue:95-104; pkg:src/components/MBeforeAfter.vue:150).
- **`hover` does not emit `change`**: hovering with the mouse updates `v-model` (`update:modelValue`), whereas `change` is emitted only when a drag ends or a key is pressed (source: pkg:src/components/MBeforeAfter.vue:106-117; pkg:src/components/MBeforeAfter.vue:136).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MBeforeAfter.vue and https://m3ui.dev/components/data-display/mbeforeafter
- Used by example apps: none listed in the docs examples.
