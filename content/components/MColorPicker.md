---
name: MColorPicker
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MColorPicker }
related: [MColorPickerModal, MTextField]
keywords: [color picker, hex, rgb, hsl, alpha, opacity, eyedropper, swatches, presets, recent colors, próbnik kolorów, wybór koloru, paleta, przezroczystość]
sources:
  - "pkg:src/components/MColorPicker.vue:17-50"
  - "pkg:src/components/MColorPicker.vue:53-132"
  - "pkg:src/components/MColorPicker.vue:135-222"
  - "pkg:src/components/MColorPickerModal.vue:1-8"
  - "pkg:src/components/_MColorPanel.vue:15-237"
  - "pkg:src/components/_MColorPanel.vue:240-402"
  - "pkg:src/composables/_colorUtils.ts:12-109"
  - "pkg:src/composables/useFieldBg.ts:57-96"
  - "pkg:src/composables/_fieldLayout.ts:78-80"
  - "pkg:src/composables/useLocale.ts:690-699"
  - "pkg:src/__tests__/MColorPicker.test.ts:40-109"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:27"
  - "lib@9a05736:CHANGELOG.md:545"
  - "lib@9a05736:CHANGELOG.md:560-572"
  - "docs@51b7fdc:src/pages/components/inputs/MColorPicker.vue"
verified: { by: "B1", at: "2026-11-27", method: "source-read" }
---

## Summary

An outlined 56px field with a color swatch preview that opens a teleported dropdown color picker featuring a 2D saturation/brightness area, hue and optional alpha sliders, browser `EyeDropper`, HEX/RGB/HSL inputs, shared recent colors in browser storage, and morphing preset swatches, updating `v-model` live while picking (source: pkg:src/components/MColorPicker.vue:1-8; pkg:src/components/MColorPicker.vue:135-204; pkg:src/components/_MColorPanel.vue:240-401).

## Usage

### When to use

- Form settings (brand accent, category tag color, label badge) where live updates while dragging or clicking a swatch are helpful and the hex value should stay visible in a field (source: pkg:src/components/MColorPicker.vue:1-8; pkg:src/components/MColorPicker.vue:155-166).
- Picking translucent colors (`alpha`), switching between HEX/RGB/HSL numeric channels, or sampling pixels from the screen (`eyedropper`) in Chromium browsers (source: pkg:src/components/MColorPicker.vue:24-31; pkg:src/components/_MColorPanel.vue:132-223).

### When not to use

- When dragging should preview a draft color next to the original and emit `update:modelValue` only on explicit confirmation: use `MColorPickerModal` (source: pkg:src/components/MColorPickerModal.vue:1-8).
- Choosing from a small fixed set of named palette presets without custom hex input: `MSelect` or `MChip`s.

## Anatomy and variants

- Outlined trigger `<button>` (`h-14 rounded-xs`) showing a `24×24` circular checkerboard-backed swatch, monospace `modelValue` (`v-overflow-title`), trailing `palette` `MIcon`, and floating `<label>`, plus `errorLabel` or `hint` below (source: pkg:src/components/MColorPicker.vue:138-177).
- Teleported dropdown (`role="dialog"`, `w-[312px] max-w-[calc(100vw-16px)] rounded-lg bg-surface-container p-4 shadow-elevation-2`):
  - `160px`-tall saturation/brightness canvas with circular thumb (`m3-cp-area-thumb`) (source: pkg:src/components/_MColorPanel.vue:242-264).
  - Thick `32px` hue slider (`0`–`360`) and optional opacity slider (`0`–`100` when `alpha` is true) with M3 Expressive vertical bar handles that narrow when pressed (source: pkg:src/components/_MColorPanel.vue:267-314; pkg:src/components/_MColorPanel.vue:439-454).
  - Preview pill splitting into an undo `original` half (when the current color differs from the color on open) and the live hex pill with WCAG-contrasted text, plus an optional `EyeDropper` button (`colorize` icon) (source: pkg:src/components/_MColorPanel.vue:317-337; pkg:src/composables/_colorUtils.ts:68-79).
  - Format cycler (`HEX` / `RGB` / `HSL`) with matching text/numeric fields (and `A` field when `alpha` is true and format is RGB/HSL) (source: pkg:src/components/_MColorPanel.vue:146-192; pkg:src/components/_MColorPanel.vue:340-378).
  - Recent and `presets` swatch grids (7 columns; default presets hold 21 swatches total: 18 Material 2014 500 tones plus grey/black/white) with rounded squares that morph to circles when selected (source: pkg:src/components/_MColorPanel.vue:381-422; pkg:src/composables/_colorUtils.ts:104-109).

## Behavior

- **Live updates**: dragging the area/sliders, typing valid hex (with or without `#`, 3/4/6/8 digits) or RGB/HSL numbers, or clicking a swatch emits canonical lowercase 6-digit hex (or 8-digit hex with alpha when `alpha` is true and opacity is under 1) immediately via `update:modelValue` (source: pkg:src/components/_MColorPanel.vue:34-65; pkg:src/composables/_colorUtils.ts:12-31; pkg:src/__tests__/MColorPicker.test.ts:53-96).
- **Hue preservation**: internal state keeps HSV so dragging to black (`v = 0`) or a gray (`s = 0`) preserves the last hue and saturation instead of jumping back to red (source: pkg:src/components/_MColorPanel.vue:38-45; pkg:src/__tests__/MColorPicker.test.ts:41-51).
- **Recent colors**: `recent` (default `true`) reads shared reactive recent colors from browser storage (`m3-color-recent`, prefixed by the app storage prefix); on dropdown close, if the normalized color changed since open, it is prepended and capped at `recentLimit` (default `7`) (source: pkg:src/components/MColorPicker.vue:121-125; pkg:src/composables/_colorUtils.ts:81-102; pkg:src/__tests__/MColorPicker.test.ts:98-108).
- **Positioning and dismissal**: measures panel height/width after open to stay within `8px` viewport margins and flips above the field if space below is smaller; closes on `Escape` (refocusing the trigger), focus leaving both trigger and panel (`focusout`), outside `mousedown`, or ancestor `scroll` (source: pkg:src/components/MColorPicker.vue:68-132).

## Styling

- Uses M3 outlined field roles (`border-outline`, `border-primary`, `border-error`, `bg-surface-container`, `shadow-elevation-2`), with `useFieldBg` / `fieldBg` driving `--field-bg` for the floating label cut-out (source: pkg:src/components/MColorPicker.vue:59; pkg:src/components/MColorPicker.vue:144-186; pkg:src/composables/useFieldBg.ts:57-96).
- Swatch hairlines, morph radius transitions, slider bar handles, and channel fields are scoped CSS inside the component and panel (source: pkg:src/components/MColorPicker.vue:207-222; pkg:src/components/_MColorPanel.vue:404-478).
- Attributes and `class` fall through to the outer wrapper `<div>` (inferred from source: pkg:src/components/MColorPicker.vue:136).

## Accessibility

- Trigger `<button>` uses native `disabled`, `aria-haspopup="dialog"`, and `aria-expanded` attributes; the panel uses `role="dialog"` with `aria-label` from `label || selectColor`, focuses the saturation/brightness slider on open, and returns focus to the trigger on `Escape` (source: pkg:src/components/MColorPicker.vue:81-85; pkg:src/components/MColorPicker.vue:119; pkg:src/components/MColorPicker.vue:138-186).
- Saturation/brightness, hue, and alpha controls expose `role="slider"`, `aria-valuenow`/`min`/`max`/`valuetext`, and keyboard navigation (`Arrow*` by 1, `Shift+Arrow*` by 10, `Home`/`End` on hue and alpha) (source: pkg:src/components/_MColorPanel.vue:109-130; pkg:src/components/_MColorPanel.vue:242-314).
- Preset and recent swatches expose `aria-label`, `aria-pressed`, and contrast-checked checkmark ink (source: pkg:src/components/_MColorPanel.vue:385-397; pkg:src/__tests__/MColorPicker.test.ts:63-68).
- Numeric channel inputs support `ArrowUp`/`ArrowDown` (`Shift` for step 10) and carry `aria-label` (`R`/`G`/`B`/`H`/`S`/`L`/`A` or `HEX`) (source: pkg:src/components/_MColorPanel.vue:215-223; pkg:src/components/_MColorPanel.vue:350-377).

## SSR / Nuxt

- Auto-imported as `<MColorPicker>` in Nuxt. Passes SSR rendering without a DOM; `EyeDropper` detection runs after mount and browser storage access is wrapped in `try/catch` (source: pkg:src/__tests__/ssr.test.ts:6-18; pkg:src/__tests__/ssr.test.ts:65-77; pkg:src/components/_MColorPanel.vue:133-134; pkg:src/composables/_colorUtils.ts:85-92).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MColorPicker } from '@m3ui-vue/m3ui-vue'

const color = ref('#6750a4')
</script>

<template>
  <MColorPicker v-model="color" label="Kolor" />
</template>
```

### Typical: opacity slider, custom presets, and validation

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MColorPicker } from '@m3ui-vue/m3ui-vue'

const badgeColor = ref('#1976d2cc')
const zonePresets = ['#1976d2', '#2e7d32', '#ed6c02', '#d32f2f', '#6a1b9a', '#455a64', '#00838f']
</script>

<template>
  <div class="w-72">
    <MColorPicker
      v-model="badgeColor"
      label="Kolor etykiety strefy"
      alpha
      :presets="zonePresets"
      hint="Obsługuje kanał alfa (#rrggbbaa)"
    />
  </div>
</template>
```

### Advanced: live theme seed preview without polluting recent colors

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCard, MColorPicker } from '@m3ui-vue/m3ui-vue'

const accent = ref('#00897b')
</script>

<template>
  <MCard variant="filled" class="max-w-sm space-y-4 p-5">
    <MColorPicker
      v-model="accent"
      label="Kolor wiodący"
      :recent="false"
      :eyedropper="false"
      field-bg="var(--color-surface-container-highest)"
    />
    <div
      class="flex h-12 items-center justify-center rounded-md text-label-large text-white"
      :style="{ backgroundColor: accent }"
    >
      Podgląd etykiety ({{ accent }})
    </div>
  </MCard>
</template>
```

### Scenario: courier tag color in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const tagColor = ref('#3f51b5')
</script>

<template>
  <MColorPicker
    v-model="tagColor"
    label="Kolor znacznika kuriera"
    class="w-64"
  />
</template>
```

## Pitfalls

- `modelValue` is a required `string`; there is no clear button or `null` support, and non-hex strings leave the panel at its initial red ("#ff0000") until a valid color is picked (source: pkg:src/components/MColorPicker.vue:19; pkg:src/components/_MColorPanel.vue:29-58).
- Recent colors are stored globally in browser storage (`m3-color-recent`) and shared across every `MColorPicker` and `MColorPickerModal` on the page; set `:recent="false"` when pickers should stay isolated (source: pkg:src/composables/_colorUtils.ts:81-102).
- `eyedropper` only renders the dropper button in browsers that expose `window.EyeDropper` (Chromium-based browsers such as Chrome and Edge); on Firefox and Safari the button is omitted automatically (source: pkg:src/components/_MColorPanel.vue:132-134; pkg:src/components/_MColorPanel.vue:336).
- With `alpha` enabled, opaque colors (`a === 1`) emit 6-digit "#rrggbb" hex, while translucent colors emit 8-digit "#rrggbbaa" hex; consumers expecting fixed 8-digit hex must pad `ff` themselves (source: pkg:src/components/MColorPicker.vue:19; pkg:src/composables/_colorUtils.ts:21-25).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MColorPicker.vue; site: https://m3ui.dev/components/inputs/mcolorpicker.
