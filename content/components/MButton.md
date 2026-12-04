---
name: MButton
category: buttons
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Buttons"
  url: "https://m3.material.io/components/buttons/overview"
  expressive: true
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MButton }
related: [MIconButton, MToggleButton, MSplitButton, MButtonGroup, MFab, MExportButton]
keywords: [button, cta, action, submit, filled button, tonal button, outlined button, text button, elevated button, loading button, przycisk, akcja, zatwierdź, wyślij, zapisz, główne działanie, przycisk ładowania]
sources:
  - "pkg:src/components/MButton.vue:15-71"
  - "pkg:src/components/MButton.vue:73-97"
  - "pkg:src/components/MButton.vue:99-186"
  - "pkg:src/components/MButton.vue:189-209"
  - "pkg:src/__tests__/MButton.test.ts:7-22"
  - "pkg:src/directives/vRipple.ts:41-78"
  - "pkg:src/components/MSpinner.vue:72-73"
  - "pkg:src/components/MIcon.vue:31-38"
  - "pkg:src/components/MExportButton.vue:85"
  - "pkg:src/directives/vFocusRing.ts:35-40"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:456"
  - "lib@63e26b0:CHANGELOG.md:910"
  - "lib@63e26b0:CHANGELOG.md:933-935"
  - "material-web@875a8b6:docs/components/button.md:65-260"
  - "https://m3.material.io/components/buttons/overview"
  - "https://m3.material.io/components/buttons/guidelines"
  - "docs@a6d865f:src/pages/components/buttons/MButton.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MButton` is the standard M3 text button: five variants (filled, tonal, outlined, text, elevated), five Expressive size tiers (xs to xl), a pill or squared shape, an optional leading or trailing icon, a loading state and optional router-link rendering (source: pkg:src/components/MButton.vue:15-71).

## Usage

### When to use

- The visible, labelled action of a form, dialog, card or screen: "Zapisz", "Potwierdź", "Anuluj" (source: https://m3.material.io/components/buttons/guidelines).
- Emphasis comes from the variant: `filled` for the one primary action, `tonal` for a secondary one, `outlined` and `text` for lower-priority ones, `elevated` when a button must stand out from a patterned surface (source: https://m3.material.io/components/buttons/guidelines).
- Navigation that should look like a button: pass `to` and it renders a `RouterLink` (source: pkg:src/components/MButton.vue:73).

### When not to use

- Icon only, no label: use `MIconButton` (it needs a `label` for its accessible name).
- A single on/off choice: use `MToggleButton`; a choice among a few options: `MButtonGroup` or `MSegmentedButton`.
- A main action with alternatives: `MSplitButton`. The screen's floating primary action: `MFab`.
- Several equally weighted `filled` buttons next to each other: M3 wants one clear primary action per area.

## Anatomy and variants

- Root element: `<button>` (or `RouterLink` when `to` is set) with a state-layer overlay (`before:`), the ripple, an optional `MIcon` or `MSpinner`, and the default slot as label (source: pkg:src/components/MButton.vue:189-209).
- `variant`: `filled` (default), `tonal`, `outlined`, `text`, `elevated`. Mapping: filled `bg-primary`, tonal `bg-secondary-container`, elevated `bg-surface-container-low` with elevation 1, outlined `border-outline-variant`, text has no container (source: pkg:src/components/MButton.vue:159-186).
- `size`: `xs` 32px, `sm` 40px (default), `md` 56px, `lg` 96px, `xl` 136px, each with its own label typescale, icon size, icon-label gap and padding. M3 describes `lg` and `xl` as hero buttons, not everyday UI (source: pkg:src/components/MButton.vue:138-144; pkg:dist/api.json).
- `shape`: `rounded` is always a pill; `squared` radius is 12px for xs and sm, 16px for md and 28px for lg and xl (source: pkg:src/components/MButton.vue:157).
- `color`: `primary` (default), `error`, or any CSS color string; see Styling for what a CSS color does (source: pkg:src/components/MButton.vue:75-89).
- `icon` and `iconPos` (`leading` default, `trailing`); `iconFilled` draws the icon with the FILL axis. Padding is the same on either side (source: pkg:src/components/MButton.vue:199-207; lib@63e26b0:CHANGELOG.md:910).
- A text button has narrower horizontal padding than the other variants (source: pkg:src/components/MButton.vue:138-151).

## Behavior

- Plain `<button type="button">` by default. It does **not** submit a form unless you pass `type="submit"` (source: pkg:src/components/MButton.vue:64; pkg:src/components/MButton.vue:194).
- `loading` replaces the icon with an `MSpinner` (on the `iconPos` side, even when there is no `icon`) and sets the native `disabled` attribute, so clicks are not emitted while it is true (source: pkg:src/components/MButton.vue:194; pkg:src/components/MButton.vue:199-207).
- `disabled` sets the native `disabled` attribute and turns the ripple off (source: pkg:src/components/MButton.vue:194; pkg:src/components/MButton.vue:197).
- `MButton` declares no emits: `@click` and other DOM listeners fall through to the root element (inferred from source: pkg:src/components/MButton.vue:15-71; pkg:dist/api.json).
- Hover and press use a `before:` overlay in the content color at 8% (hover) and 10% (keyboard focus and press; 12% pressed before 1.10.0) opacity, only while enabled (source: pkg:src/components/MButton.vue:99-105).
- The press ripple is the `v-ripple` directive: it starts on the primary-button `pointerdown` and is drawn in its own clipping layer (source: pkg:src/components/MButton.vue:197; pkg:src/directives/vRipple.ts:41-78). `rippleColor` overrides its color.
- Disabled look follows M3: content at 38% on-surface, container (or the outlined border) at 10% (source: pkg:src/components/MButton.vue:107-124; lib@63e26b0:CHANGELOG.md:934-935).

## Styling

- Variant, size and shape are props; do not restyle through classes. Roles come from theme tokens (`bg-primary`, `bg-secondary-container`, `text-on-primary`...), so a different palette or dark mode recolors every button (source: pkg:src/components/MButton.vue:159-186).
- `contentColor` recolors label and icon over the variant: an M3 role (`on-surface`, `on-primary-container`...) becomes `var(--color-<role>)`, anything else is used as a CSS color. It is ignored while `disabled` or `loading` (source: pkg:src/components/MButton.vue:91-97; pkg:src/__tests__/MButton.test.ts:7-22).
- A CSS `color` (anything other than `primary` or `error`) overrides `--color-primary`, `--color-primary-container`, `--color-on-primary` (always white) and `--color-on-primary-container` on that button only. The container variable is the color with `33` appended, so it is valid only for hex colors (source: pkg:src/components/MButton.vue:75-87).
- Because only the `primary-*` variables are overridden, a CSS `color` changes `filled`, `text` and `elevated`, and the label of `outlined` (its border stays `outline-variant`), but not `tonal`, which paints with the secondary-container role (inferred from source: pkg:src/components/MButton.vue:79-87; pkg:src/components/MButton.vue:166-178).
- Do not add `rounded-*`, `h-*` or `px-*` classes to resize or reshape; use `size` and `shape` (they carry matching padding and icon sizes).
- `class` and other attributes fall through to the root element (single-root component), which is how you add `w-full` (inferred from source: pkg:src/components/MButton.vue:189-209).
- Layout contract: the root is `inline-flex` with `items-center justify-center`, a fixed tier height (`h-8`, `h-10`, `h-14`, `h-24`, `h-[136px]`), `whitespace-nowrap` and `overflow-hidden`. It is content-wide (not full-width) and has no `shrink-0`, `min-w-0` or `truncate`: a long label (for example Polish "Potwierdź zebranie wszystkich pozycji") never wraps, so inside a narrow flex or grid cell it is clipped at the pill edge without an ellipsis. Shorten the label or give the button `w-full` and a smaller `size` (source: pkg:src/components/MButton.vue:99-101; pkg:src/components/MButton.vue:138-147).

## Accessibility

- The accessible name is the slot text. A button with only an icon (no slot) has no name, because `MIcon` is `aria-hidden` unless given a `label`: use `MIconButton` instead (source: pkg:src/components/MButton.vue:201-206; pkg:src/components/MIcon.vue:31-38).
- While `loading`, the `MSpinner` has `role="status"` with the locale's "Loading" text (source: pkg:src/components/MSpinner.vue:72-73).
- Sizes `xs` (32px) and `sm` (40px) are below the 48dp touch target M3 recommends, and the component adds no invisible padding. For primary actions on a phone or a glove-worn tablet use `md` (56px) or larger (inferred from source: pkg:src/components/MButton.vue:138-144; https://m3.material.io/components/buttons/guidelines).
- MButton adds no focus classes of its own and no `outline-none`, so keyboard users get the browser's default focus outline. To get the M3 focus ring (3px, `secondary`) add the `v-focus-ring` directive (inferred from source: pkg:src/components/MButton.vue:99-105; pkg:src/directives/vFocusRing.ts:35-40).
- Disabled uses the native attribute, so the button leaves the tab order (source: pkg:src/components/MButton.vue:194). Material Web's focusable "soft disabled" has no equivalent here.

## SSR / Nuxt

- Renders the same on the server: state, ripple and classes are static; the ripple directive only attaches on the client (`mounted` hook) (source: pkg:src/directives/vRipple.ts:41-78).
- Nuxt: auto-imported as `<MButton>`; a `to` value renders `RouterLink`, which Nuxt's router provides (inferred from source: pkg:src/components/MButton.vue:73).
- Without Vue Router installed, `to` renders an unresolved `<routerlink>` element: use `to` only in apps with a router (inferred from source: pkg:src/components/MButton.vue:73; pkg:src/components/MButton.vue:190).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MButton>Save</MButton>
</template>
```

### Typical: variants, icon, submit and loading

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'

const saving = ref(false)

async function save() {
  saving.value = true
  try {
    await new Promise((resolve) => setTimeout(resolve, 800))
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <form class="flex flex-wrap items-center gap-2" @submit.prevent="save">
    <MButton type="submit" icon="save" :loading="saving">Save</MButton>
    <MButton variant="tonal">Save draft</MButton>
    <MButton variant="outlined" :disabled="saving">Preview</MButton>
    <MButton variant="text" color="error">Discard</MButton>
    <MButton variant="text" icon="arrow_forward" icon-pos="trailing">Next</MButton>
  </form>
</template>
```

### Advanced: sizes, shape, router link and custom color

```vue
<script setup lang="ts">
import { MButton } from '@m3ui-vue/m3ui-vue'

const sizes = ['xs', 'sm', 'md', 'lg'] as const
</script>

<template>
  <div class="flex flex-col items-start gap-4">
    <div class="flex flex-wrap items-center gap-3">
      <MButton v-for="size in sizes" :key="size" :size="size" shape="squared" variant="filled">
        {{ size }}
      </MButton>
    </div>

    <!-- A router link that looks like a button (needs Vue Router) -->
    <MButton to="/orders" variant="elevated" icon="list_alt">Orders</MButton>

    <!-- Any CSS color: filled follows it, outlined only recolors the label; give light colors a dark label -->
    <MButton color="#ffd54f" content-color="#1d1b20">Highlighted</MButton>
    <MButton color="#00897b" variant="outlined">Brand outline</MButton>

    <MButton variant="text" content-color="on-surface-variant" ripple-color="#00897b">
      Neutral text button
    </MButton>
  </div>
</template>
```

### Scenario: confirm button on the warehouse phone

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{ onConfirm: () => Promise<void> }>()

const busy = ref(false)

async function confirm() {
  busy.value = true
  try {
    await props.onConfirm()
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <MButton size="md" class="w-full" icon="check" :loading="busy" @click="confirm">
      Potwierdź zebranie
    </MButton>
    <MButton size="md" class="w-full" variant="outlined" :disabled="busy">
      Pomiń pozycję
    </MButton>
  </div>
</template>
```

## Pitfalls

- `type` defaults to `button`, not `submit` as in Material Web: a submit button inside a `<form>` needs `type="submit"` (source: pkg:src/components/MButton.vue:64).
- A CSS `color` has no effect on `variant="tonal"`, and a non-hex value makes the container color invalid (the library appends `33` to it). The label on a filled custom-colored button is always white: pass `contentColor` for light colors (inferred from source: pkg:src/components/MButton.vue:79-87; pkg:src/components/MButton.vue:166-169).
- `disabled` together with `to` sets a `disabled` attribute on the rendered link, which a link ignores: guard navigation yourself (inferred from source: pkg:src/components/MButton.vue:192-194).
- `loading` shows the spinner even without an `icon` and the spinner is narrower than a typical label, so width can jump; set a minimum width when that matters (inferred from source: pkg:src/components/MButton.vue:199-207).
- `MButton` has no `href`, `target` or `download` props, only `to` (source: pkg:dist/api.json). For an external URL render a plain anchor yourself.
- There is no pressed shape morph on `MButton`, unlike `MToggleButton`, `MIconButton` toggles and `MButtonGroup` (inferred from source: pkg:src/components/MButton.vue:159-186).
- `MExportButton` wraps `MButton` and forwards only `variant`, `size`, `icon` and `disabled`: `loading`, `color` and `to` are not available there (source: pkg:src/components/MExportButton.vue:85).
- Long labels are clipped, not wrapped: `whitespace-nowrap overflow-hidden` on the root and a fixed height mean overflow is cut off silently; there is no multi-line mode (source: pkg:src/components/MButton.vue:99-101).
- The rendered root for `to` is `<component :is="'RouterLink'">` (a string resolved at render time), not an imported component. It works in Nuxt and with a registered Vue Router, and SSR renders the same `<a>` on both sides (inferred from source: pkg:src/components/MButton.vue:73; pkg:src/components/MButton.vue:190-195).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/buttons/MButton.vue and https://m3ui.dev/components/buttons/mbutton
- Used by example apps: automations, circuits, clock, dashboard, desktop, feed, files, flick, floor, forge, mail, maxflow, music, photo, recipes, roadmap, shifts, sketchbook, store, travel (https://m3ui.dev/examples).
