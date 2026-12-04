---
name: MAvatar
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MAvatar }
related: [MListItem, MAvatarGroup, MChip, MBadge, MIcon, MChatBubble]
keywords: [avatar, initials, user circle, profile picture, profile photo, avatar image, person badge, monogram, avatar icon]
sources:
  - "pkg:src/components/MAvatar.vue"
  - "pkg:src/components/MListItem.vue"
  - "pkg:src/components/MChatBubble.vue"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@79fce0d:CHANGELOG.md"
  - "docs@6fd42e9:src/pages/components/data-display/MAvatar.vue"
  - "docs@6fd42e9:src/examples/registry.ts"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "source-read" }
---

## Summary

`MAvatar` is a circle showing a photo (`src`), an icon (`icon`) or up to two initials of a name. A photo that fails to load falls back to the icon or the initials, so a broken URL never shows a broken image; the default slot replaces the content entirely (source: pkg:src/components/MAvatar.vue:1-24; pkg:src/components/MAvatar.vue:35-60; lib@79fce0d:CHANGELOG.md:15). It is a library component without an M3 counterpart.

## Usage

### When to use

- A compact identity mark for a person in a list row, a chip (the avatar slot of an input `MChip`) or a header; with a profile photo when there is one (source: pkg:src/components/MAvatar.vue:11-24).
- A neutral placeholder: a custom short text (`fallback="AB"`) or an icon (`icon="group"`) (source: pkg:src/components/MAvatar.vue:13-23).
- In list rows prefer `MListItem` with `avatarName` and `avatarSrc`; in chat `MChatBubble` with `avatarSrc` (source: pkg:src/components/MListItem.vue:48-50; pkg:src/components/MChatBubble.vue:27).

### When not to use

- A large photo or a non-circular image: a plain `img` or `MListItem`'s `image` prop.
- An icon button in a circle: `MIconButton`, since `MAvatar` is not a control.
- Several overlapping avatars with a "+N": `MAvatarGroup`.

## Anatomy and variants

- A single `div`, `inline-flex`, fully round, `overflow-hidden`, `primary-container` background and `on-primary-container` text, medium weight (source: pkg:src/components/MAvatar.vue:43-44).
- `size` (default 40) sets width and height in pixels; the font size is 40% of it, rounded, and an icon is 60% (source: pkg:src/components/MAvatar.vue:16-17; pkg:src/components/MAvatar.vue:45; pkg:src/components/MAvatar.vue:58).
- Content, first match wins: the default slot; the photo (`src`, `object-cover`, not draggable) while it loads fine; `icon` (a Material Symbol); the initials (source: pkg:src/components/MAvatar.vue:48-60).
- Initials rule: `name` is split on whitespace; the first letter of the first word plus the first letter of the last word, upper-cased. A one-word name gives one letter. If that is empty, `fallback` is used, and `?` when there is no `fallback` either (source: pkg:src/components/MAvatar.vue:25-33).
- Colour is fixed: there is no `color` or `tone` prop (source: pkg:dist/api.json).

## Behavior

- A failed image load sets an internal flag and the icon or initials show instead; changing `src` resets it, so a new URL is tried again (source: pkg:src/components/MAvatar.vue:35-37; pkg:src/components/MAvatar.vue:55).
- No events and no click handling. When it must be clickable, wrap it in a `button` of your own; the avatar itself is not focusable (inferred from source: pkg:src/components/MAvatar.vue:42-61).
- The initials use the first UTF-16 code unit of a word, so a name that starts with an emoji yields a broken half character (inferred from source: pkg:src/components/MAvatar.vue:27-29).

## Styling

- Colour comes from `primary-container` / `on-primary-container`, so it follows the theme and dark mode; a photo covers it (source: pkg:src/components/MAvatar.vue:44).
- Pass `class` for margin or `-ml-2 ring-2 ring-surface` to stack avatars (inferred from source: pkg:src/components/MAvatar.vue:43).
- Inline `width`, `height` and `font-size` come from `size` and beat `w-*` / `h-*` / `text-*` classes, so size it only through `size` (source: pkg:src/components/MAvatar.vue:45).
- For a different colour per person use the default slot or your own element; `bg-*` classes compete with the built-in `bg-primary-container` (inferred from source: pkg:src/components/MAvatar.vue:44).

## Accessibility

- The label is `alt`, else `name`. With a photo the `<img>` gets that `alt`; with initials or an icon the root gets `role="img"` and `aria-label`, and the letters are hidden from screen readers. Without `alt` and `name` the avatar is decoration (empty `alt`, no role) (source: pkg:src/components/MAvatar.vue:38-59).
- Next to a visible name the label is read twice: pass `alt=""` (and leave the initials case decorative with `aria-hidden="true"` on the avatar) (inferred from source: pkg:src/components/MAvatar.vue:38-47).
- At sizes below about 24 px the 40% font is under 10 px; keep avatars at 24 px or more (inferred from source: pkg:src/components/MAvatar.vue:45).

## SSR / Nuxt

- The server renders the photo `<img>`; a load failure is known only in the browser, where it switches to the fallback after hydration (inferred from source: pkg:src/components/MAvatar.vue:35-55).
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

### Typical: photo, icon and initials

```vue
<script setup lang="ts">
import { MAvatar } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex items-center gap-3">
    <MAvatar src="/avatars/anna.jpg" name="Anna Nowak" :size="48" />
    <MAvatar src="/avatars/missing.jpg" name="Jan Kowalski" :size="48" />
    <MAvatar icon="group" alt="Zespół pakowania" :size="48" />
    <MAvatar fallback="ZM" :size="48" />
  </div>
</template>
```

### Advanced: overlapping stack with a count

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MAvatar } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ people: { name: string; photo?: string }[]; max?: number }>()
const visible = computed(() => props.people.slice(0, props.max ?? 3))
const rest = computed(() => props.people.length - visible.value.length)
</script>

<template>
  <div class="flex items-center" role="group" :aria-label="`Osoby: ${people.map((p) => p.name).join(', ')}`">
    <MAvatar
      v-for="p in visible"
      :key="p.name"
      :src="p.photo"
      :name="p.name"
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
defineProps<{ picker: string; photo?: string }>()
</script>

<template>
  <div class="flex items-center gap-2">
    <MAvatar :src="photo" :name="picker" alt="" :size="32" />
    <span class="text-body-medium text-on-surface">{{ picker }}</span>
  </div>
</template>
```

## Pitfalls

- Older notes (and models trained on them) say there is no image prop; since 1.11.0 there is `src` (source: lib@79fce0d:CHANGELOG.md:15; lib@79fce0d:CHANGELOG.md:1026).
- `fallback` is used only when `name` is missing or gives no initials; it never shows next to initials, and `icon` wins over both (source: pkg:src/components/MAvatar.vue:25-33; pkg:src/components/MAvatar.vue:58-59).
- `size` is a number of pixels, not a Tailwind class or a string like `"lg"` (source: pkg:src/components/MAvatar.vue:16-24).
- A broken `src` fails silently into the initials: if a missing photo is an error for you (an upload), report it yourself (source: pkg:src/components/MAvatar.vue:35-37).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/6fd42e958c0616c51b62f3bde66eb9bc8319a5ed/src/pages/components/data-display/MAvatar.vue; site: https://m3ui.dev/components/data-display/mavatar.
- Example applications using `MAvatar`: chat, dashboard, desktop, feed, flick, forge, mail, org, roadmap, shifts, store (upstream `src/examples`).
