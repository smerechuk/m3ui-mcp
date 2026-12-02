---
name: MIconButton
category: buttons
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Icon buttons"
  url: "https://m3.material.io/components/icon-buttons/overview"
  expressive: true
since: null
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MIconButton }
related: [MButton, MToggleButton, MCopyButton, MFab, MTooltip]
keywords: [icon button, toggle icon button, icon toggle, action icon, favorite, star, close, back, torch, flashlight, przycisk ikony, przycisk z ikoną, ikona akcji, przełącznik ikony, ulubione, latarka, zamknij]
sources:
  - "pkg:src/components/MIconButton.vue:13-65"
  - "pkg:src/components/MIconButton.vue:69-97"
  - "pkg:src/components/MIconButton.vue:108-155"
  - "pkg:src/components/MIconButton.vue:166-224"
  - "pkg:src/components/MIconButton.vue:228-246"
  - "pkg:src/components/MIcon.vue:31-38"
  - "pkg:src/components/MCopyButton.vue:68-77"
  - "pkg:src/__tests__/MIconButton.test.ts:6-25"
  - "pkg:src/__tests__/MIconButton.test.ts:34-59"
  - "pkg:src/__tests__/MIconButton.test.ts:61-92"
  - "pkg:src/__tests__/MCopyButton.test.ts:13-17"
  - "pkg:src/composables/_useSpring.ts:21-76"
  - "lib@5999b7c:CHANGELOG.md:417"
  - "lib@5999b7c:CHANGELOG.md:448"
  - "lib@5999b7c:CHANGELOG.md:502"
  - "lib@5999b7c:CHANGELOG.md:602"
  - "lib@5999b7c:CHANGELOG.md:661"
  - "lib@5999b7c:CHANGELOG.md:931"
  - "material-web@875a8b6:docs/components/icon-button.md:54-66"
  - "https://m3.material.io/components/icon-buttons/overview"
  - "https://m3.material.io/components/icon-buttons/guidelines"
  - "docs@b784151:src/pages/components/buttons/MIconButton.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MIconButton` is a button that shows only a Material Symbol icon, in four variants (standard, filled, tonal, outlined) and the same five Expressive size tiers as `MButton`. Give it `checked` and it becomes M3's icon toggle button with a shape morph and a filled icon (source: pkg:src/components/MIconButton.vue:13-65; lib@5999b7c:CHANGELOG.md:661).

## Usage

### When to use

- Compact, well-known actions where the icon says it all: close, back, search, settings, delete in a list row (source: https://m3.material.io/components/icon-buttons/guidelines).
- A two-state switch that needs no label: favorite, torch, mute, play and pause (`checked` + `checkedIcon`) (source: pkg:src/components/MIconButton.vue:49-54).
- Slots of app bars, list rows, cards and toolbars that reserve a square for an action.

### When not to use

- When the action is not obvious from the icon alone, or is the main action of a screen: use `MButton` with a label, or `MFab`.
- A group of mutually exclusive choices: `MButtonGroup` or `MSegmentedButton`; a labelled toggle: `MToggleButton`.
- Copy to clipboard: `MCopyButton` already wraps this component with feedback.

## Anatomy and variants

- Root: a square `<button>` (width = height = the tier size) with a state-layer overlay, ripple and one `MIcon` (source: pkg:src/components/MIconButton.vue:228-246).
- `variant`: `standard` (default, `on-surface-variant` icon), `filled` (`primary` container), `tonal` (`secondary-container`), `outlined` (border follows the icon color). Icon buttons have no elevation in any variant (source: pkg:src/components/MIconButton.vue:209-224).
- `size`: `xs` 32px, `sm` 40px (default), `md` 56px, `lg` 96px, `xl` 136px with icons of 20, 24, 24, 32 and 40px; or a **number** for a custom pixel box (icon = 55% of it unless `iconSize` is given) (source: pkg:src/components/MIconButton.vue:108-121; lib@5999b7c:CHANGELOG.md:417).
- `shape`: `rounded` (pill) or `squared` (radius 12px for xs and sm, 16px md, 28px lg and xl; a custom pixel size uses 12px) (source: pkg:src/components/MIconButton.vue:108-121; pkg:src/components/MIconButton.vue:189).
- Toggle (`checked` is a boolean): selected and unselected colors per variant. Unchecked filled is `surface-container`, checked filled `primary`; checked tonal is `secondary`; checked outlined is `inverse-surface` without a border; checked standard is `primary` (source: pkg:src/components/MIconButton.vue:194-207).
- `checkedIcon` swaps the glyph while checked; the icon is drawn filled while checked, or always with `iconFilled` (source: pkg:src/components/MIconButton.vue:245).

## Behavior

- Toggle mode starts when `checked` is defined (not `undefined`). A click then emits `update:checked` with the opposite boolean; it does not emit while `disabled`. Without `checked` a click emits nothing (source: pkg:src/components/MIconButton.vue:69; pkg:src/components/MIconButton.vue:153-155; pkg:src/__tests__/MIconButton.test.ts:6-25).
- A toggle is always a `<button>`, even when `to` is set; a plain icon button with `to` renders `RouterLink` (source: pkg:src/components/MIconButton.vue:97; pkg:src/__tests__/MIconButton.test.ts:47-50).
- Toggle shape morph: a round button squares off when checked (12px at sm), a squared one turns round, and any toggle shrinks while pressed (8px at sm). It runs on the DefaultEffects spring, driven from `pointerdown`, `pointerup`, `pointerleave` and `pointercancel` (source: pkg:src/components/MIconButton.vue:129-155; pkg:src/__tests__/MIconButton.test.ts:52-59).
- Plain icon buttons keep a static shape (no spring) (source: pkg:src/components/MIconButton.vue:123-126).
- Extra `@click` listeners work: `MIconButton` declares only `update:checked`, and `MCopyButton` relies on a click listener passed to it (inferred from source: pkg:src/components/MIconButton.vue:67; pkg:src/components/MCopyButton.vue:68-77; pkg:src/__tests__/MCopyButton.test.ts:13-17).

## Styling

- `color` accepts an M3 role (`primary`, `secondary`, `tertiary`, `error`) or any CSS color. Standard and outlined use it for the icon; filled for the container (white or the role's on-color on top); tonal for the role's container with its on-color, or for a CSS color a container at 20% with the color on it (source: pkg:src/components/MIconButton.vue:74-96; pkg:src/__tests__/MIconButton.test.ts:61-80).
- `contentColor` recolors only the icon over what `color` gives: an M3 role name (`on-surface`...) or a CSS color. Use it for contrast on custom filled colors (source: pkg:src/components/MIconButton.vue:74-79; pkg:src/__tests__/MIconButton.test.ts:82-86).
- `color` and `contentColor` are ignored while `disabled` and in toggle mode, where the selected and unselected token colors apply (source: pkg:src/components/MIconButton.vue:77-82; pkg:src/__tests__/MIconButton.test.ts:88-91).
- Disabled: icon at 38% on-surface, filled and tonal container at 10% (source: pkg:src/components/MIconButton.vue:166-187).
- Prefer the `size` prop (or a number) over resizing with classes; the icon size follows it (`iconSize` overrides).
- Layout contract: the root is `inline-flex shrink-0 overflow-hidden`, and width and height are written as an inline `style` (`width: Npx; height: Npx`). Utility classes such as `w-full`, `w-12` or `h-12` therefore lose to the inline style; change `size` (a number gives any pixel box) instead. `shrink-0` keeps it square in a flex row (source: pkg:src/components/MIconButton.vue:166-168; pkg:src/components/MIconButton.vue:237).
- Inline `style` on the root also carries the `color`/`contentColor` paint and, for a toggle, the spring-written `border-radius`. A `style` you pass from outside is merged by Vue and does not replace them (inferred from source: pkg:src/components/MIconButton.vue:126-144; pkg:src/components/MIconButton.vue:237).

## Accessibility

- `label` becomes `aria-label`. Always set it: the glyph is rendered by `MIcon`, which is `aria-hidden`, so a button without `label` has no accessible name (source: pkg:src/components/MIconButton.vue:233; pkg:src/components/MIcon.vue:31-38).
- `label` does not create a visible tooltip (it never sets `title`); wrap the button in `MTooltip` to show one (source: lib@5999b7c:CHANGELOG.md:602).
- A toggle exposes `aria-pressed` with the current boolean; a plain button has no `aria-pressed` (source: pkg:src/components/MIconButton.vue:234; pkg:src/__tests__/MIconButton.test.ts:6-19). One `label` serves both states: do not word it as an action that flips ("Włącz latarkę"), prefer a noun ("Latarka").
- Touch target: the box is exactly the tier size, no invisible padding. `sm` (40px) is below 48dp; use `size="md"`, or a number such as `:size="48"` for toolbar-dense layouts (inferred from source: pkg:src/components/MIconButton.vue:108-121; pkg:src/components/MIconButton.vue:237; https://m3.material.io/components/icon-buttons/guidelines).
- No focus classes: keyboard focus shows the browser's default outline unless you add `v-focus-ring` (inferred from source: pkg:src/components/MIconButton.vue:166-171).

## SSR / Nuxt

- Auto-imported as `<MIconButton>`.
- Plain buttons render identically on the server. A toggle's squared or pressed radius is applied by a spring on mount, so a checked toggle is first painted as a pill (a squared one with its class radius) and snaps to its checked radius on mount, without animating (inferred from source: pkg:src/components/MIconButton.vue:137-144; pkg:src/composables/_useSpring.ts:21-76; pkg:src/__tests__/MIconButton.test.ts:34-59).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MIconButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MIconButton icon="close" label="Close" />
</template>
```

### Typical: toggle, variants and sizes

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MIconButton } from '@m3ui-vue/m3ui-vue'

const favorite = ref(false)
const playing = ref(false)
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <MIconButton icon="favorite" label="Favorite" v-model:checked="favorite" />
    <MIconButton
      icon="play_arrow"
      checked-icon="pause"
      label="Playback"
      variant="filled"
      size="md"
      v-model:checked="playing"
    />
    <MIconButton icon="edit" label="Edit" variant="tonal" />
    <MIconButton icon="delete" label="Delete" variant="outlined" color="error" />
    <MIconButton icon="settings" label="Settings" shape="squared" size="lg" />
  </div>
</template>
```

### Advanced: custom color over an image, custom pixel size, router link

```vue
<script setup lang="ts">
import { MIconButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="relative h-48 w-80 overflow-hidden rounded-xl bg-surface-container-high">
    <div class="absolute right-2 top-2 flex gap-2">
      <!-- A scrim-like button on top of a photo: color is the container, contentColor the icon -->
      <MIconButton
        icon="share"
        label="Share"
        variant="filled"
        color="rgb(0 0 0 / 0.4)"
        content-color="#fff"
        :size="48"
        :icon-size="24"
      />
      <MIconButton icon="open_in_full" label="Open" to="/gallery/1" variant="standard" color="#fff" :size="48" />
    </div>
  </div>
</template>
```

### Scenario: torch toggle on the scan screen

```vue
<!-- nuxt -->
<script setup lang="ts">
const torch = defineModel<boolean>('torch', { default: false })
</script>

<template>
  <div class="flex items-center justify-between">
    <MIconButton icon="arrow_back" label="Wróć" size="md" to="/" />
    <MIconButton
      icon="flashlight_off"
      checked-icon="flashlight_on"
      label="Latarka"
      variant="tonal"
      size="md"
      v-model:checked="torch"
    />
  </div>
</template>
```

## Pitfalls

- A toggle needs a **boolean** `checked`. `:checked="undefined"` (for example an optional prop that is not set) keeps it a plain button with no `aria-pressed` and no emitted update (source: pkg:src/components/MIconButton.vue:64-69; pkg:src/__tests__/MIconButton.test.ts:6-12).
- In toggle mode `color` and `contentColor` are ignored, and `to` is ignored (it stays a button). Pick the variant for the look you want (source: pkg:src/components/MIconButton.vue:77-82; pkg:src/components/MIconButton.vue:97).
- No `label` means no accessible name; the ligature text of the icon is hidden from assistive technology (source: pkg:src/components/MIcon.vue:31-38).
- The button always renders the HTML attribute type=button, so it never submits a form and cannot be configured to (source: pkg:src/components/MIconButton.vue:232).
- The button is always square: M3's narrow and wide icon-button widths are not implemented (source: pkg:src/components/MIconButton.vue:99-107).
- The `size` tier values changed in the library once (md, lg and xl were 48, 56 and 64px before they were corrected to 56, 96 and 136px), so old screenshots or code that assumed the small values will look different (source: lib@5999b7c:CHANGELOG.md:931).
- The native button type is only set on the `<button>` root; with `to` (plain, non-toggle) the root is `RouterLink` and no `type` is rendered (source: pkg:src/components/MIconButton.vue:97; pkg:src/components/MIconButton.vue:231-232).
- `disabled` together with `to` sets `disabled` on the link, which an anchor ignores; the click handler and ripple are off but the navigation still works (inferred from source: pkg:src/components/MIconButton.vue:235-238).
- Class width overrides (`w-*`, `h-*`) have no effect: size is an inline style (source: pkg:src/components/MIconButton.vue:237).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/buttons/MIconButton.vue and https://m3ui.dev/components/buttons/miconbutton
- Used by almost every example app (automations, chat, circuits, dashboard, desktop, feed, files, flick, floor, forge, mail, maxflow, music, org, orvian, photo, recipes, roadmap, shifts, sketchbook, store, travel): https://m3ui.dev/examples
