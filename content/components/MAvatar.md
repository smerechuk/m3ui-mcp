---
name: MAvatar
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MAvatar }
related: [MListItem, MChip, MBadge, MIcon, MChatBubble]
keywords: [avatar, initials, user circle, profile picture, person badge, monogram, awatar, inicjały, użytkownik, osoba, profil, kółko z inicjałami, pracownik]
sources:
  - "pkg:src/components/MAvatar.vue"
  - "pkg:src/components/MListItem.vue"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:986"
  - "lib@63e26b0:CHANGELOG.md:1364"
  - "docs@a6d865f:src/pages/components/data-display/MAvatar.vue"
  - "docs@a6d865f:src/examples/registry.ts"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MAvatar` is a circle with up to two initials extracted from a name. It has no image source: it never shows a photo, only initials or a fallback text (source: pkg:src/components/MAvatar.vue:2-5; pkg:src/components/MAvatar.vue:28-35). It is a library component without an M3 counterpart.

## Usage

### When to use

- A compact identity mark for a person in a list row, a chip (the avatar slot of an input `MChip`) or a header (source: pkg:src/components/MAvatar.vue:8-15).
- A neutral placeholder with a custom short text (`fallback="AB"`) (source: pkg:src/components/MAvatar.vue:11-12).

### When not to use

- A real photo: use an `img` (or `MListItem`'s `image` prop in a list row); `MAvatar` cannot show one (source: pkg:src/components/MAvatar.vue:2-5).
- An icon in a circle: `MIcon` inside your own element, or `MIconButton` when it is a control.

## Anatomy and variants

- A single `div`, `inline-flex`, fully round, `primary-container` background and `on-primary-container` text, medium weight (source: pkg:src/components/MAvatar.vue:30).
- `size` (default 40) sets width and height in pixels; the font size is 40% of it, rounded (source: pkg:src/components/MAvatar.vue:13-14; pkg:src/components/MAvatar.vue:31).
- Initials rule: `name` is split on whitespace; the first letter of the first word plus the first letter of the last word, upper-cased. A one-word name gives one letter. If that is empty, `fallback` is used, and `?` when there is no `fallback` either. Without `name`, `fallback` or `?` is shown (source: pkg:src/components/MAvatar.vue:17-25).
- Colour is fixed: there is no `color` or `tone` prop (source: pkg:dist/api.json).

## Behavior

- Purely presentational: no events, no slots, no click handling (source: pkg:dist/api.json; pkg:src/components/MAvatar.vue:28-35).
- When it must be clickable, wrap it in a `button` of your own; the avatar itself is not focusable (inferred from source: pkg:src/components/MAvatar.vue:29-34).
- The initials use the first UTF-16 code unit of a word, so a name that starts with an emoji or another character outside the basic plane yields a broken half character (inferred from source: pkg:src/components/MAvatar.vue:20-21).
- Within `MListItem` the `avatarName` prop renders the same kind of initials circle in the leading position (source: pkg:src/components/MListItem.vue:506).

## Styling

- Colour comes from `primary-container` / `on-primary-container`, so it follows the theme and dark mode (source: pkg:src/components/MAvatar.vue:30).
- Pass `class` for margin or `-ml-2 ring-2 ring-surface` to stack avatars (inferred from source: pkg:src/components/MAvatar.vue:29).
- The root is `inline-flex shrink-0` with inline `width`, `height` and `font-size` from `size`; inline styles beat `w-*` / `h-*` / `text-*` classes, so size it only through `size` (source: pkg:src/components/MAvatar.vue:29-31).
- It has no `overflow-hidden`, no `truncate` and no image: initials are at most two letters (first and last word), or `fallback`, or `?` (source: pkg:src/components/MAvatar.vue:17-25).
- For a different colour per person use your own element; do not fight the fixed background with `bg-*` classes (they compete with the built-in `bg-primary-container`) (inferred from source: pkg:src/components/MAvatar.vue:30).

## Accessibility

- No role, no label: the initials are read as text ("A N"). When the avatar stands alone, wrap it with `aria-label` of the full name on a parent and hide the initials with `aria-hidden="true"` on the avatar; next to the visible name nothing is needed beyond `aria-hidden="true"` (inferred from source: pkg:src/components/MAvatar.vue:29-34).
- Contrast of `on-primary-container` on `primary-container` is defined by the theme roles (source: pkg:src/components/MAvatar.vue:30).
- At sizes below about 24 px the 40% font is under 10 px; keep avatars at 24 px or more (inferred from source: pkg:src/components/MAvatar.vue:31).

## SSR / Nuxt

- Pure template, identical on server and client (source: pkg:src/components/MAvatar.vue:6-35).
- Auto-imported as `<MAvatar>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MAvatar } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MAvatar name="Anna Nowak" />
</template>
```

### Typical: sizes and fallback

```vue
<script setup lang="ts">
import { MAvatar } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex items-center gap-3">
    <MAvatar name="Jan" :size="32" />
    <MAvatar name="Anna Maria Nowak-Kowalska" :size="48" />
    <MAvatar fallback="ZM" :size="56" />
    <MAvatar :size="40" />
  </div>
</template>
```

### Advanced: overlapping stack with a count

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MAvatar } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ names: string[]; max?: number }>()
const visible = computed(() => props.names.slice(0, props.max ?? 3))
const rest = computed(() => props.names.length - visible.value.length)
</script>

<template>
  <div class="flex items-center" role="group" :aria-label="`Osoby: ${names.join(', ')}`">
    <MAvatar
      v-for="n in visible"
      :key="n"
      :name="n"
      :size="32"
      aria-hidden="true"
      class="-ml-2 ring-2 ring-surface first:ml-0"
    />
    <MAvatar v-if="rest > 0" :fallback="`+${rest}`" :size="32" aria-hidden="true" class="-ml-2 ring-2 ring-surface" />
  </div>
</template>
```

### Scenario: who works on a collection (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
defineProps<{ picker: string }>()
</script>

<template>
  <div class="flex items-center gap-2">
    <MAvatar :name="picker" :size="32" aria-hidden="true" />
    <span class="text-body-medium text-on-surface">{{ picker }}</span>
  </div>
</template>
```

## Pitfalls

- Looking for an image prop: there is none. An old changelog entry mentions an image fallback, but the current source has no image at all, and a later entry confirms there is no image-source prop (source: lib@63e26b0:CHANGELOG.md:1364; lib@63e26b0:CHANGELOG.md:986; pkg:src/components/MAvatar.vue:2-5).
- `fallback` is used only when `name` is missing or gives no initials; it never shows next to initials (source: pkg:src/components/MAvatar.vue:17-25).
- `size` is a number of pixels, not a Tailwind class or a string like `"lg"` (source: pkg:src/components/MAvatar.vue:13-15).
- A name that is only whitespace falls through to `fallback` or `?` (source: pkg:src/components/MAvatar.vue:19-22).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MAvatar.vue; site: https://m3ui.dev/components/data-display/mavatar.
- Example applications using `MAvatar`: chat, dashboard, desktop, feed, flick, forge, mail, org, roadmap, shifts, store (upstream `src/examples`).
