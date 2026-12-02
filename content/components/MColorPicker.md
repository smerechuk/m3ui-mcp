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
  - "pkg:src/components/_MColorPanel.vue:16-238"
  - "pkg:src/components/_MColorPanel.vue:241-403"
  - "pkg:src/composables/_colorUtils.ts:12-109"
  - "pkg:src/composables/useFieldBg.ts:57-96"
  - "pkg:src/composables/_fieldLayout.ts:78-80"
  - "pkg:src/composables/useLocale.ts:716-725"
  - "pkg:src/__tests__/MColorPicker.test.ts:40-109"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:165"
  - "lib@5999b7c:CHANGELOG.md:683"
  - "lib@5999b7c:CHANGELOG.md:698-710"
  - "docs@b784151:src/pages/components/inputs/MColorPicker.vue"
verified: { by: "B1", at: "2026-11-27", method: "source-read" }
---

## Summary

An outlined 56px field with a color swatch preview that opens a teleported dropdown color picker featuring a 2D saturation/brightness area, hue and optional alpha sliders, browser `EyeDropper`, HEX/RGB/HSL inputs, shared recent colors in browser storage, and morphing preset swatches, updating `v-model` live while picking (source: pkg:src/components/MColorPicker.vue:1-8; pkg:src/components/MColorPicker.vue:135-204; pkg:src/components/_MColorPanel.vue:241-402).

## Usage

### When to use

- Form settings (brand accent, category tag color, label badge) where live updates while dragging or clicking a swatch are helpful and the hex value should stay visible in a field (source: pkg:src/components/MColorPicker.vue:1-8; pkg:src/components/MColorPicker.vue:155-166).
- Picking translucent colors (`alpha`), switching between HEX/RGB/HSL numeric channels, or sampling pixels from the screen (`eyedropper`) in Chromium browsers (source: pkg:src/components/MColorPicker.vue:24-31; pkg:src/components/_MColorPanel.vue:133-224).

### When not to use

- When dragging should preview a draft color next to the original and emit `update:modelValue` only on explicit confirmation: use `MColorPickerModal` (source: pkg:src/components/MColorPickerModal.vue:1-8).
- Choosing from a small fixed set of named palette presets without custom hex input: `MSelect` or `MChip`s.

## Anatomy and variants

- Outlined trigger `<button>` (`h-14 rounded-xs`) showing a `24×24` circular checkerboard-backed swatch, monospace `modelValue` (`v-overflow-title`), trailing `palette` `MIcon`, and floating `<label>`, plus `errorLabel` or `hint` below (source: pkg:src/components/MColorPicker.vue:138-177).
- Teleported dropdown (`role="dialog"`, `w-[312px] max-w-[calc(100vw-16px)] rounded-lg bg-surface-container p-4 shadow-elevation-2`):
  - `160px`-tall saturation/brightness canvas with circular thumb (`m3-cp-area-thumb`) (source: pkg:src/components/_MColorPanel.vue:243-265).
  - Thick `32px` hue slider (`0`–`360`) and optional opacity slider (`0`–`100` when `alpha` is true) with M3 Expressive vertical bar handles that narrow when pressed (source: pkg:src/components/_MColorPanel.vue:268-315; pkg:src/components/_MColorPanel.vue:440-455).
  - Preview pill splitting into an undo `original` half (when the current color differs from the color on open) and the live hex pill with WCAG-contrasted text, plus an optional `EyeDropper` button (`colorize` icon) (source: pkg:src/components/_MColorPanel.vue:318-338; pkg:src/composables/_colorUtils.ts:68-79).
  - Format cycler (`HEX` / `RGB` / `HSL`) with matching text/numeric fields (and `A` field when `alpha` is true and format is RGB/HSL) (source: pkg:src/components/_MColorPanel.vue:147-193; pkg:src/components/_MColorPanel.vue:341-379).
  - Recent and `presets` swatch grids (7 columns; default presets hold 21 swatches total: 18 Material 2014 500 tones plus grey/black/white) with rounded squares that morph to circles when selected (source: pkg:src/components/_MColorPanel.vue:382-423; pkg:src/composables/_colorUtils.ts:104-109).

## Behavior

- **Live updates**: dragging the area/sliders, typing valid hex (with or without `#`, 3/4/6/8 digits) or RGB/HSL numbers, or clicking a swatch emits canonical lowercase 6-digit hex (or 8-digit hex with alpha when `alpha` is true and opacity is under 1) immediately via `update:modelValue` (source: pkg:src/components/_MColorPanel.vue:35-66; pkg:src/composables/_colorUtils.ts:12-31; pkg:src/__tests__/MColorPicker.test.ts:53-96).
- **Hue preservation**: internal state keeps HSV so dragging to black (`v = 0`) or a gray (`s = 0`) preserves the last hue and saturation instead of jumping back to red (source: pkg:src/components/_MColorPanel.vue:39-46; pkg:src/__tests__/MColorPicker.test.ts:41-51).
- **Recent colors**: `recent` (default `true`) reads shared reactive recent colors from browser storage (`m3-color-recent`, prefixed by the app storage prefix); on dropdown close, if the normalized color changed since open, it is prepended and capped at `recentLimit` (default `7`) (source: pkg:src/components/MColorPicker.vue:121-125; pkg:src/composables/_colorUtils.ts:81-102; pkg:src/__tests__/MColorPicker.test.ts:98-108).
- **Positioning and dismissal**: measures panel height/width after open to stay within `8px` viewport margins and flips above the field if space below is smaller; closes on `Escape` (refocusing the trigger), focus leaving both trigger and panel (`focusout`), outside `mousedown`, or when the field scrolls out of the visible area of its scroll container (the panel follows the field on scroll and resize via `useFollowAnchor`; page scroll alone does not close it) (source: pkg:src/components/MColorPicker.vue:68-132).
- Validation: `rules`, `required`, `validateOn` (default `blur`), `validateDebounce`, `name`, `error` (boolean or message), `errorLabel`, `validate()`, `resetValidation()`. `modelValue` is a required string (a hex color; any CSS color string is written straight into the swatch gradient and the label text). The trigger is a native `<button>` that gets the `disabled` attribute; `blur` has no payload and is emitted when focus leaves both trigger and panel (source: pkg:src/components/MColorPicker.vue:20-57; pkg:src/components/MColorPicker.vue:69-85; pkg:src/components/MColorPicker.vue:172-175; pkg:src/components/MColorPicker.vue:181-205).
- `name` is not rendered in the DOM (no hidden input); it only registers the field in `MForm` (source: pkg:src/components/MColorPicker.vue:75; pkg:src/components/MColorPicker.vue:181-212).

## Styling

- Uses M3 outlined field roles (`border-outline`, `border-primary`, `border-error`, `bg-surface-container`, `shadow-elevation-2`), with `useFieldBg` / `fieldBg` driving `--field-bg` for the floating label cut-out (source: pkg:src/components/MColorPicker.vue:59; pkg:src/components/MColorPicker.vue:144-186; pkg:src/composables/useFieldBg.ts:57-96).
- Swatch hairlines, morph radius transitions, slider bar handles, and channel fields are scoped CSS inside the component and panel (source: pkg:src/components/MColorPicker.vue:207-222; pkg:src/components/_MColorPanel.vue:405-479).
- Attributes and `class` fall through to the outer wrapper `<div>` (inferred from source: pkg:src/components/MColorPicker.vue:136).
- Layout contract: root `div.flex.flex-col.gap-1` (gets `class`/`style`, fills a block parent), trigger `h-14 w-full` with a 24px swatch (checkerboard behind translucent colors), `truncate`d monospace value; panel `fixed z-500 w-[312px] max-w-[calc(100vw-16px)]`, positioned by measuring its real size after the first frame (it is placed twice: before and after `nextTick`) and clamped to 8px viewport margins (source: pkg:src/components/MColorPicker.vue:103-114; pkg:src/components/MColorPicker.vue:145-152; pkg:src/components/MColorPicker.vue:179-231).

## Accessibility

- Trigger `<button>` uses native `disabled`, `aria-haspopup="dialog"`, and `aria-expanded` attributes; the panel uses `role="dialog"` with `aria-label` from `label || selectColor`, focuses the saturation/brightness slider on open, and returns focus to the trigger on `Escape` (source: pkg:src/components/MColorPicker.vue:81-85; pkg:src/components/MColorPicker.vue:119; pkg:src/components/MColorPicker.vue:138-186).
- Saturation/brightness, hue, and alpha controls expose `role="slider"`, `aria-valuenow`/`min`/`max`/`valuetext`, and keyboard navigation (`Arrow*` by 1, `Shift+Arrow*` by 10, `Home`/`End` on hue and alpha) (source: pkg:src/components/_MColorPanel.vue:110-131; pkg:src/components/_MColorPanel.vue:243-315).
- Preset and recent swatches expose `aria-label`, `aria-pressed`, and contrast-checked checkmark ink (source: pkg:src/components/_MColorPanel.vue:386-398; pkg:src/__tests__/MColorPicker.test.ts:63-68).
- Numeric channel inputs support `ArrowUp`/`ArrowDown` (`Shift` for step 10) and carry `aria-label` (`R`/`G`/`B`/`H`/`S`/`L`/`A` or `HEX`) (source: pkg:src/components/_MColorPanel.vue:216-224; pkg:src/components/_MColorPanel.vue:351-378).

## SSR / Nuxt

- Auto-imported as `<MColorPicker>` in Nuxt. Passes SSR rendering without a DOM; `EyeDropper` detection runs after mount and browser storage access is wrapped in `try/catch` (source: pkg:src/__tests__/ssr.test.ts:6-18; pkg:src/__tests__/ssr.test.ts:65-77; pkg:src/components/_MColorPanel.vue:134-135; pkg:src/composables/_colorUtils.ts:85-92).
- The recent-colors store is a module-level `ref` initialised from `localStorage` when `_colorUtils` is imported (guarded by `try/catch`, so on the server it is `[]`). The panel (and so the recents grid) renders only after opening on the client, so there is no hydration difference, but the list is shared by every picker on the page and, on the server, by all requests (nothing is written there) (source: pkg:src/composables/_colorUtils.ts:81-102; pkg:src/components/_MColorPanel.vue:135).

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

- `modelValue` is a required `string`; there is no clear button or `null` support, and non-hex strings leave the panel at its initial red ("#ff0000") until a valid color is picked (source: pkg:src/components/MColorPicker.vue:19; pkg:src/components/_MColorPanel.vue:30-59).
- Recent colors are stored globally in browser storage (`m3-color-recent`) and shared across every `MColorPicker` and `MColorPickerModal` on the page; set `:recent="false"` when pickers should stay isolated (source: pkg:src/composables/_colorUtils.ts:81-102).
- `eyedropper` only renders the dropper button in browsers that expose `window.EyeDropper` (Chromium-based browsers such as Chrome and Edge); on Firefox and Safari the button is omitted automatically (source: pkg:src/components/_MColorPanel.vue:133-135; pkg:src/components/_MColorPanel.vue:337).
- With `alpha` enabled, opaque colors (`a === 1`) emit 6-digit "#rrggbb" hex, while translucent colors emit 8-digit "#rrggbbaa" hex; consumers expecting fixed 8-digit hex must pad `ff` themselves (source: pkg:src/components/MColorPicker.vue:19; pkg:src/composables/_colorUtils.ts:21-25).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/inputs/MColorPicker.vue; site: https://m3ui.dev/components/inputs/mcolorpicker.
