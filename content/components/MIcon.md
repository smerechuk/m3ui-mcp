---
name: MIcon
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Icons"
  url: "https://m3.material.io/styles/icons/overview"
  expressive: false
since: null
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MIcon }
related: [MIconButton, MButton, MAvatar, MBadge, MListItem, MChip]
keywords: [icon, material symbol, glyph, ligature, filled icon, icon name, decorative icon, aria-label, ikona, symbol, glif, nazwa ikony, wypełniona ikona, etykieta ikony, ikonka]
sources:
  - "pkg:src/components/MIcon.vue"
  - "pkg:src/components/MListItem.vue"
  - "pkg:src/__tests__/MIcon.test.ts"
  - "pkg:src/styles/theme.css"
  - "pkg:README.md"
  - "pkg:dist/api.json"
  - "nuxt:README.md"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:539"
  - "lib@63e26b0:CHANGELOG.md:543"
  - "lib@63e26b0:CHANGELOG.md:667"
  - "docs@a6d865f:src/pages/components/data-display/MIcon.vue"
  - "docs@a6d865f:src/examples/registry.ts"
  - "https://m3.material.io/styles/icons/overview"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MIcon` renders a Material Symbols Outlined glyph by name as a text ligature. Its colour follows the text colour, it is decorative (hidden from assistive technology) by default, and with `label` it becomes a named image (source: pkg:src/components/MIcon.vue:2-10; pkg:src/components/MIcon.vue:30-39).

## Usage

### When to use

- An icon in your own markup: a status marker, a heading adornment, an icon beside text (source: pkg:src/components/MIcon.vue:11-23).
- Where a library component has no `icon` prop for the place you need (source: pkg:dist/api.json).

### When not to use

- A tappable icon: `MIconButton` (48 px target, label, states). Most components take an `icon` prop with a Material Symbol name and render `MIcon` themselves, so use that prop instead of putting an `MIcon` inside (source: pkg:src/components/MListItem.vue:471-514).
- A photo or logo: an `img`.
- Choosing a symbol: ask `search_icons` for the name, then pass it as `name` (the font has no fallback for a wrong name).

## Anatomy and variants

- A single `span.material-symbols-outlined.leading-none` whose text is the symbol name; the font turns it into the glyph (source: pkg:src/components/MIcon.vue:31-38; pkg:src/styles/theme.css:360-375).
- `size` is in px (default 24) and sets `font-size` inline (source: pkg:src/components/MIcon.vue:20-23; pkg:src/components/MIcon.vue:37).
- `filled` sets the variation `'FILL' 1` (the Material Symbols fill axis), as M3 draws a selected icon: toggle it for selected state (source: pkg:src/components/MIcon.vue:19; pkg:src/components/MIcon.vue:37; lib@63e26b0:CHANGELOG.md:667).
- `mirror` (since 1.9.0): in a right-to-left layout (`dir="rtl"` on the page or any ancestor) the glyph is flipped horizontally. When `mirror` is not set, only the names in the library's `MIRRORED_ICONS` set (icons that point along the reading direction: arrows, chevrons, `send`, `undo`...) are mirrored; `:mirror="true"` forces it for one icon, `:mirror="false"` turns it off (source: pkg:src/components/MIcon.vue:7-9; pkg:src/components/MIcon.vue:23-27; pkg:src/components/MIcon.vue:33; lib@63e26b0:CHANGELOG.md:61).
- Weight, grade and optical size are not exposed as props; the glyph uses the font's defaults for them (inferred from source: pkg:src/components/MIcon.vue:37).

## Behavior

- **Colour** is the current text colour (`currentColor`): set it with a `text-*` class on `MIcon` or a parent (source: pkg:src/components/MIcon.vue:2-4).
- **Decorative by default.** Without `label` the span has `aria-hidden="true"` and no role; with `label` it has `role="img"` and `aria-label`, and no `aria-hidden` (source: pkg:src/components/MIcon.vue:34-36; pkg:src/__tests__/MIcon.test.ts:7-18).
- No events, slots or state (source: pkg:dist/api.json).

## Styling

- Control size with the `size` prop, not with `text-*` classes: the inline `font-size` wins over a class (source: pkg:src/components/MIcon.vue:37).
- Control colour with `text-primary`, `text-on-surface-variant` and other role classes so the icon follows the theme (source: pkg:src/components/MIcon.vue:2-4).
- `leading-none` removes extra line height so the glyph sits tight in flex rows (source: pkg:src/components/MIcon.vue:32).
- The root is an inline `span` (`material-symbols-outlined leading-none`) with no `shrink-0`: inside a flex row it can shrink and clip, so add `class="shrink-0"` as the library's own components do. `class` and attrs fall through to it (source: pkg:src/components/MIcon.vue:31-38).
- Directional icons (those in `MIRRORED_ICONS`, e.g. `arrow_back`, `chevron_right`) get `-scale-x-100` under `dir="rtl"`; `mirror` forces it on or off (source: pkg:src/components/MIcon.vue:27; pkg:src/components/MIcon.vue:33).
- The ligature text is the `name`: the layout width before the font loads is that of the raw word, so a late-loading font makes the layout jump (source: pkg:src/components/MIcon.vue:38).
- Use `filled` for a selected or active state and outlined for the rest; do not mix fill randomly in one set (https://m3.material.io/styles/icons/overview).

## Accessibility

- The glyph's text is its ligature name ("arrow_drop_down"), which a screen reader would read aloud; therefore the library hides it by default (source: pkg:src/components/MIcon.vue:3-5; pkg:src/__tests__/MIcon.test.ts:6-11; lib@63e26b0:CHANGELOG.md:543).
- If the icon conveys something that no text next to it says (a warning, a status), give it `label` (translated) (source: pkg:src/components/MIcon.vue:21-22; lib@63e26b0:CHANGELOG.md:539).
- If text or a labelled parent says the same, leave the icon decorative.
- An icon beside text still needs its own contrast: use a role colour with at least 3:1 against the background (the WCAG 1.4.11 non-text contrast limit, not a statement from the M3 icons page).

## SSR / Nuxt

- Renders on the server as a span with the ligature name as text. The library ships the CSS rule but not the font file: until `Material Symbols Outlined` loads (or if it is missing), the page shows the raw name (for example `settings`) instead of a glyph. Load the font in `<head>` (link or self-hosted `material-symbols`) as the README says (source: pkg:README.md:35-56; nuxt:README.md:52; pkg:src/styles/theme.css:360-362).
- Auto-imported as `<MIcon>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MIcon } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MIcon name="inventory_2" />
</template>
```

### Typical: icon in text with colour and size

```vue
<script setup lang="ts">
import { MIcon } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <p class="flex items-center gap-2 text-body-large text-on-surface">
    <MIcon name="warning" :size="20" class="text-error" />
    Brakuje towaru na lokalizacji
  </p>
</template>
```

### Advanced: selected state with `filled` and an icon with a meaning of its own

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MIcon } from '@m3ui-vue/m3ui-vue'

const starred = ref(false)
</script>

<template>
  <div class="flex items-center gap-4">
    <button type="button" :aria-pressed="starred" aria-label="Oznacz jako ważne" @click="starred = !starred">
      <MIcon name="star" :filled="starred" :class="starred ? 'text-primary' : 'text-on-surface-variant'" />
    </button>
    <MIcon name="cloud_off" label="Brak połączenia z Base" class="text-error" />
  </div>
</template>
```

### Mirroring in right-to-left layouts

```vue
<script setup lang="ts">
import { MIcon } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex items-center gap-3">
    <!-- mirrored automatically on a dir="rtl" page: it points along the reading direction -->
    <MIcon name="arrow_forward" />
    <!-- a play triangle should keep its direction, a logo-like glyph should not flip -->
    <MIcon name="play_arrow" :mirror="false" />
    <!-- not in the default set, but this one is directional in our product -->
    <MIcon name="call_made" mirror />
  </div>
</template>
```

### Scenario: sync status icon beside a heading (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
defineProps<{ ok: boolean }>()
</script>

<template>
  <h2 class="flex items-center gap-2 text-title-large text-on-surface">
    <MIcon
      :name="ok ? 'cloud_done' : 'cloud_off'"
      :label="ok ? 'Synchronizacja działa' : 'Synchronizacja wstrzymana'"
      :class="ok ? 'text-primary' : 'text-error'"
    />
    Base
  </h2>
</template>
```

## Pitfalls

- Using `MIcon` as a button: it has no focus, no key handling, no label by default (source: pkg:src/components/MIcon.vue:31-38).
- A wrong or misspelled `name` renders as plain text, not an error (inferred from source: pkg:src/components/MIcon.vue:38).
- Without the font the layout shows long names such as `arrow_drop_down` and can break the row; load the font before first paint (source: pkg:README.md:35-56).
- Giving `label` to an icon that sits next to the same text makes screen readers say it twice (source: pkg:src/components/MIcon.vue:21-22).
- Before the change in the changelog every icon was announced by name; old code that adds `aria-hidden` by hand is now redundant (source: lib@63e26b0:CHANGELOG.md:543).
- A `text-*` size class (for example `text-2xl`) does not change the size: use `size` (source: pkg:src/components/MIcon.vue:37).
- Before 1.10.2 mirroring of directional icons followed the page's `lang`, not `dir`: Tailwind's lightningcss rewrote the `m3-rtl:` variant's `:dir(rtl)` into `:lang(ar)`, `:lang(he)`… checks, so a `dir="rtl"` page in another language was not mirrored. 1.10.2 matches the `dir` attribute; on an older version also set a right-to-left `lang` (source: pkg:src/styles/theme.css:6-11; lib@63e26b0:CHANGELOG.md:11; pkg:src/components/MIcon.vue:33).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MIcon.vue; site: https://m3ui.dev/components/data-display/micon.
- Example applications using `MIcon`: automations, chat, circuits, dashboard, desktop, feed, files, flick, floor, forge, mail, maxflow, music, org, orvian, photo, recipes, roadmap, shifts, sketchbook, store, travel (upstream `src/examples`).
