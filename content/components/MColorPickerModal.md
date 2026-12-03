---
name: MColorPickerModal
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MColorPickerModal }
related: [MColorPicker, MDialog]
keywords: [color picker modal, modal color, dialog color picker, swatches, alpha, eyedropper, próbnik kolorów modalny, okno wyboru koloru, paleta]
sources:
  - "pkg:src/components/MColorPickerModal.vue:18-42"
  - "pkg:src/components/MColorPickerModal.vue:50-88"
  - "pkg:src/components/MColorPicker.vue:123-124"
  - "pkg:src/components/MDatePickerModal.vue:269"
  - "pkg:src/components/_MColorPanel.vue:16-238"
  - "pkg:src/components/_MColorPanel.vue:241-403"
  - "pkg:src/components/MDialog.vue:50-67"
  - "pkg:src/composables/_colorUtils.ts:12-109"
  - "pkg:src/composables/useLocale.ts:658-659"
  - "pkg:src/composables/useLocale.ts:716-725"
  - "pkg:src/__tests__/MColorPicker.test.ts:111-141"
  - "pkg:src/__tests__/ssr.test.ts:54-82"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:683"
  - "lib@5999b7c:CHANGELOG.md:698-710"
  - "lib@5999b7c:CHANGELOG.md:1291"
  - "docs@b784151:src/pages/components/inputs/MColorPickerModal.vue"
  - "https://nuxt.com/docs/4.x/api/components/teleports"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A modal color picker built on `MDialog` (max width 328px, with `MDialog.closable` set to false), holding the user's changes in a local draft next to an original-color preview until confirmed with Confirm, while Cancel, Escape, or scrim click discards the draft (source: pkg:src/components/MColorPickerModal.vue:1-10; pkg:src/components/MColorPickerModal.vue:50-88; pkg:src/__tests__/MColorPicker.test.ts:111-141).

## Usage

### When to use

- Picking or editing a color from a toolbar button, swatch chip, or canvas inspector where changing `modelValue` mid-drag would trigger expensive re-renders or pollute undo history (source: pkg:src/components/MColorPickerModal.vue:4-9; pkg:src/components/MColorPickerModal.vue:50-64).
- Comparing the candidate color side-by-side against the original `modelValue` with one-click undo in the preview pill (source: pkg:src/components/_MColorPanel.vue:318-336; pkg:src/__tests__/MColorPicker.test.ts:122-123).

### When not to use

- Inline form fields that should display the hex value directly and emit live while dragging: use `MColorPicker`.

## Anatomy and variants

- Built on `MDialog` (max width 328px, `MDialog.closable` false, `title` defaulting to `selectColor`) with `MDialog.actions` holding `Cancel` (`cancel`) and `Confirm` (`confirm`) text `MButton`s (source: pkg:src/components/MColorPickerModal.vue:68-87; pkg:src/composables/useLocale.ts:658-659; pkg:src/composables/useLocale.ts:716).
- Body embeds the shared color panel: 2D saturation/brightness area, hue and optional `alpha` opacity sliders, split original/draft preview pill with undo button, Chromium `EyeDropper` button (`eyedropper`), `HEX`/`RGB`/`HSL` format cycler and inputs, and morphing recent/`presets` swatch grids (source: pkg:src/components/MColorPickerModal.vue:75-82; pkg:src/components/_MColorPanel.vue:241-402).

## Behavior

- **Draft isolation**: `draft` initializes from `modelValue` immediately and resets whenever `show` opens (`{ immediate: true }`); dragging, typing, or clicking swatches updates only `draft` (source: pkg:src/components/MColorPickerModal.vue:50-55; pkg:src/__tests__/MColorPicker.test.ts:112-128).
- **Confirm and recent colors**: clicking `Confirm` normalizes the draft hex (falling back to the raw draft string if invalid), records it in shared browser storage recents when `recent` is true (up to `recentLimit`, default `7`), emits `update:modelValue`, and emits `update:show` with `false` (source: pkg:src/components/MColorPickerModal.vue:59-64; pkg:src/composables/_colorUtils.ts:97-102).
- **Cancel**: clicking `Cancel`, clicking the dialog scrim, or pressing `Escape` emits `update:show` with `false` without emitting `update:modelValue` or saving to recents (source: pkg:src/components/MColorPickerModal.vue:57; pkg:src/components/MColorPickerModal.vue:73; pkg:src/__tests__/MColorPicker.test.ts:130-140).

- **Not a bare dialog**: unlike the date and time modals it uses the full `MDialog` layout, so it has a `<h2>` title row (`title` or the locale `selectColor`), padding of `px-6`, a scrolling body (`overflow-y-auto`, `max-h-[90vh]` by default) and an actions row (`flex-wrap justify-end`). The box is `w-full min-w-[280px]` with an inline `max-width: 328px`; there is no close `×` because `closable` is false (source: pkg:src/components/MColorPickerModal.vue:68-87; pkg:src/components/MDialog.vue:141-224).
- **`draft` is copied from `modelValue` when `show` becomes `true`** (and once at setup); a `modelValue` change while the dialog is open does not update the draft, and the left half of the preview (`original`) follows the live `modelValue` (source: pkg:src/components/MColorPickerModal.vue:50-55; pkg:src/components/MColorPickerModal.vue:81).
- **Value format**: `modelValue` is #rrggbb, or #rrggbbaa when `alpha` is on and the colour is not opaque; with `alpha` off a stored #rrggbbaa is edited as opaque and confirmed as #rrggbb (source: pkg:src/components/MColorPickerModal.vue:18-20; pkg:src/components/_MColorPanel.vue:35-36; pkg:src/components/_MColorPanel.vue:45).
- **Keyboard**: the area and the hue and opacity sliders move by 1 with the arrow keys and by 10 with Shift; Home and End jump to the slider ends (hue and opacity only) (source: pkg:src/components/_MColorPanel.vue:110-131).
- `recent` is stored in `localStorage` for the whole page (key `m3-color-recent`, shared with `MColorPicker`), so recents are per browser and not per `MColorPickerModal` instance (source: pkg:src/composables/_colorUtils.ts:83-101).

## Styling

- Uses `MDialog`'s centered `surface-container-high` dialog box (max width 328px) and the scoped styles of the color panel (swatch hairlines, morphing border-radius, M3 Expressive bar slider handles) (source: pkg:src/components/MColorPickerModal.vue:68-74; pkg:src/components/_MColorPanel.vue:405-479).
- Fallthrough attributes and `class` forward to the `MDialog` surface (inferred from source: pkg:src/components/MColorPickerModal.vue:68; pkg:src/components/MDialog.vue:70-71).

## Accessibility

- Inherits `role="dialog"`, `aria-modal="true"`, Escape handling, and body scroll lock from `MDialog` (source: pkg:src/components/MColorPickerModal.vue:68-73; pkg:src/components/MDialog.vue:106-108).
- Sliders (`role="slider"` with `aria-valuetext` and `Shift+Arrow` stepping), numeric channel inputs, contrast-checked swatch checkmarks, and the undo-original button (`aria-label` from `locale.colorOriginal`) match `MColorPicker` (source: pkg:src/components/_MColorPanel.vue:243-398).

## SSR / Nuxt

- Auto-imported as `<MColorPickerModal>` in Nuxt. Passes SSR rendering both closed and open (`show: true`) without touching browser globals before mount (source: pkg:src/__tests__/ssr.test.ts:54-82).
- **Hydration risk checked: safe while closed, one catch when open.** `MDialog` renders its content only with v-if="modelValue" inside `<Teleport to="body">`, so a closed picker adds no markup to hydrate. The recent-colors list is a module-level `ref(readRecents())` that reads `localStorage` when the module is imported: it is `[]` on the server (the read is wrapped in `try`) and the stored colors in the browser. If `show` is already `true` during SSR the swatch grid would differ between server and client; open the dialog from a click or `onMounted`, or pass `:recent="false"` (source: pkg:src/composables/_colorUtils.ts:81-95; pkg:src/components/_MColorPanel.vue:227; pkg:src/components/MDialog.vue:142-147).
- The eyedropper button needs `'EyeDropper' in window`, checked in `onMounted`, so it never appears in server HTML and appears after the dialog mounts in Chromium browsers only (source: pkg:src/components/_MColorPanel.vue:133-135).

- **Nuxt and `Teleport to="body"`**: Nuxt documents SSR support for teleports to the #teleports target only, and expects `<ClientOnly>` for other targets such as `body` (source: https://nuxt.com/docs/4.x/api/components/teleports). While the teleported part is closed (v-if) there is nothing to hydrate, but if a hydration warning ever names the teleport (for example after opening it before hydration finishes), wrap the component in `<ClientOnly>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MColorPickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const color = ref('#6750a4')
</script>

<template>
  <MButton @click="show = true">Kolor: {{ color }}</MButton>
  <MColorPickerModal v-model="color" v-model:show="show" />
</template>
```

### Typical: swatch button opening modal with alpha support

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MColorPickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const overlayTint = ref('#006874b3')
</script>

<template>
  <button
    type="button"
    class="flex items-center gap-2 rounded-full border border-outline-variant px-3 py-1.5 text-label-large"
    @click="show = true"
  >
    <span class="h-4 w-4 rounded-full" :style="{ backgroundColor: overlayTint }" />
    Kolor nakładki ({{ overlayTint }})
  </button>
  <MColorPickerModal
    v-model="overlayTint"
    v-model:show="show"
    title="Kolor nakładki"
    alpha
  />
</template>
```

### Advanced: palette swatches with isolated recents and live contrast check

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MChip, MColorPickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const zoneColor = ref('#2e7d32')
const warehouseSwatches = ['#2e7d32', '#1565c0', '#ef6c00', '#c62828', '#6a1b9a', '#37474f', '#00838f']
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <MButton variant="tonal" icon="palette" @click="show = true">
      Zmień kolor strefy
    </MButton>
    <MChip
      v-for="swatch in warehouseSwatches.slice(0, 4)"
      :key="swatch"
      clickable
      :selected="zoneColor === swatch"
      @click="zoneColor = swatch"
    >
      {{ swatch }}
    </MChip>
  </div>
  <MColorPickerModal
    v-model="zoneColor"
    v-model:show="show"
    title="Kolor strefy magazynu"
    :presets="warehouseSwatches"
    :recent="false"
    :eyedropper="false"
  />
</template>
```

### Scenario: shelf label color editor in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = ref(false)
const labelColor = ref('#1976d2')
</script>

<template>
  <MButton size="md" variant="outlined" icon="color_lens" @click="open = true">
    Kolor regału ({{ labelColor }})
  </MButton>
  <MColorPickerModal
    v-model="labelColor"
    v-model:show="open"
    title="Kolor etykiety regału"
  />
</template>
```

## Pitfalls

- The primary action button uses `confirm` ("Confirm"), unlike `MDatePickerModal`, `MDateRangePickerModal`, and `MTimePickerModal` which use `ok` ("OK") (source: pkg:src/components/MColorPickerModal.vue:85; pkg:src/components/MDatePickerModal.vue:269; pkg:src/__tests__/MColorPicker.test.ts:124).
- Confirming always pushes the confirmed color to shared browser storage recents when `recent` is true — even if the user opened the dialog and clicked Confirm without changing `modelValue` (unlike `MColorPicker`, which skips unchanged values) (source: pkg:src/components/MColorPickerModal.vue:59-64; pkg:src/components/MColorPicker.vue:123-124).
- `MDialog.closable` is set to false, hiding the dialog header `×` button so users close via `Cancel`, `Escape`, or clicking the scrim (source: pkg:src/components/MColorPickerModal.vue:72-73).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/inputs/MColorPickerModal.vue; site: https://m3ui.dev/components/inputs/mcolorpickermodal.
- Used by example apps: `photo` (https://m3ui.dev/examples).
