---
name: MAvatarGroup
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.10.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MAvatarGroup }
related: [MAvatar, MBadge, MCommentThread, MChip]
keywords: [avatar group, avatar stack, presence, members, collaborators, grupa awatarów, obecność, uczestnicy, użytkownicy]
sources:
  - "pkg:src/components/MAvatarGroup.vue"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/backlogComponents.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:35"
  - "docs@a6d865f:src/pages/components/data-display/MAvatarGroup.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MAvatarGroup` shows a stack of overlapping avatars for the people on something (a document's editors, a chat's members, who is here now), with an optional presence dot on each and a "+N" for the rest. Hovering or focusing the stack spreads it out, and each avatar names its person in a tooltip. (source: pkg:src/components/MAvatarGroup.vue:2-10; lib@63e26b0:CHANGELOG.md:35)

## Usage

### When to use

- Members of a team, shift or conversation, and who is currently online. (source: pkg:src/components/MAvatarGroup.vue:3-4)
- When a "+N" button should open the full list: listen to `more`. (source: pkg:src/components/MAvatarGroup.vue:9; pkg:src/components/MAvatarGroup.vue:106-114)

### When not to use

- A single person: use `MAvatar`.

## Anatomy and variants

- **`AvatarGroupItem`**: `name` (tooltip, initials and alt text), optional `src` (photo), `status` (`online`, `away`, `busy`, `offline`) and `color` (`primary`, `secondary`, `tertiary` for the initials). Without `color` one is picked from the name. (source: pkg:src/components/MAvatarGroup.vue:15-24; pkg:src/components/MAvatarGroup.vue:50-55)
- **Props**: `items` (front of the stack first), `max` (default 4), `size` in px (default 40), `spread` (default `true`) and `ringColor` (the surface color behind overlapping avatars). (source: pkg:src/components/MAvatarGroup.vue:26-37)
- **Slot `#avatar`**: draws one avatar instead of the photo or initials, with `{ item, size }`. (source: pkg:src/components/MAvatarGroup.vue:8; pkg:src/components/MAvatarGroup.vue:88-97)

## Behavior

- **Collapsing**: when `items.length > max`, `max - 1` avatars show (at least one) and the "+N" button counts the rest. (source: pkg:src/components/MAvatarGroup.vue:42-43; pkg:src/components/MAvatarGroup.vue:106-114; pkg:src/__tests__/backlogComponents.test.ts:82-91)
- **Initials**: first letter of the first and last word of the name, uppercased. (source: pkg:src/components/MAvatarGroup.vue:56-59)
- **Spread**: the stack opens on hover (hover-capable devices) and on focus-within; reduced motion disables the transition. (source: pkg:src/components/MAvatarGroup.vue:137-149)

## Accessibility

- Each avatar is focusable (`tabindex="0"`) with `aria-label` set to the name; the container is `role="group"`. (source: pkg:src/components/MAvatarGroup.vue:76; pkg:src/components/MAvatarGroup.vue:85-86)
- The "+N" button has an `aria-label` from locale key `avatarGroupMore` (`{count} more`) and a tooltip listing the hidden names. (source: pkg:src/components/MAvatarGroup.vue:69; pkg:src/components/MAvatarGroup.vue:108-112; pkg:src/composables/useLocale.ts:373; pkg:src/composables/useLocale.ts:1228)
- Presence dots are `aria-hidden`; the status is visual only (inferred from source: pkg:src/components/MAvatarGroup.vue:98-104).

## SSR / Nuxt

- Auto-imported as `<MAvatarGroup>` in Nuxt. (source: nuxt:dist/module.mjs)
- Pure template with computed values, no browser globals (inferred from source: pkg:src/components/MAvatarGroup.vue:11-70).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MAvatarGroup } from '@m3ui-vue/m3ui-vue'

const team = [{ name: 'Anna Kowalska' }, { name: 'Marek Nowak' }, { name: 'Ewa Lis' }]
</script>

<template>
  <MAvatarGroup :items="team" />
</template>
```

### Typical: presence dots, a limit and a "+N" handler

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAvatarGroup } from '@m3ui-vue/m3ui-vue'
import type { AvatarGroupItem } from '@m3ui-vue/m3ui-vue'

const people: AvatarGroupItem[] = [
  { name: 'Anna Kowalska', status: 'online' },
  { name: 'Marek Nowak', status: 'away' },
  { name: 'Ewa Lis', status: 'busy' },
  { name: 'Piotr Zieliński', status: 'offline' },
  { name: 'Jan Wójcik' },
  { name: 'Ola Mazur' },
]
const hidden = ref<AvatarGroupItem[]>([])
</script>

<template>
  <MAvatarGroup :items="people" :max="4" :size="32" @more="hidden = $event" />
  <p v-if="hidden.length">Ukryci: {{ hidden.map((p) => p.name).join(', ') }}</p>
</template>
```

### Advanced: custom avatar slot on a colored surface

```vue
<script setup lang="ts">
import { MAvatarGroup } from '@m3ui-vue/m3ui-vue'

const people = [
  { name: 'Anna Kowalska', src: '/img/anna.jpg' },
  { name: 'Marek Nowak', color: 'tertiary' as const },
]
</script>

<template>
  <div class="rounded-xl bg-surface-container p-4">
    <MAvatarGroup :items="people" :spread="false" ring-color="var(--color-surface-container)">
      <template #avatar="{ item, size }">
        <span class="flex items-center justify-center rounded-full bg-primary text-on-primary" :style="{ width: `${size}px`, height: `${size}px` }">
          {{ item.name.charAt(0) }}
        </span>
      </template>
    </MAvatarGroup>
  </div>
</template>
```

## Pitfalls

- **`max` counts the "+N" button**: with 6 people and `max` 4, three avatars show plus "+3". (source: pkg:src/components/MAvatarGroup.vue:42; pkg:src/__tests__/backlogComponents.test.ts:82-91)
- **A broken `src` has no fallback**: an item with `src` always renders an `<img>`; if the photo fails to load the avatar shows a broken image, not the initials (source: pkg:src/components/MAvatarGroup.vue:89-96).
- **`aria-label` on a plain `span`**: each avatar is a focusable `span` (`tabindex="0"`) with `aria-label` but no `role`, so some screen readers ignore the name on a generic element; the visible name appears only as a tooltip. Give the group a label (`aria-label` on the component falls through to the root `role="group"`) if the list needs a title (source: pkg:src/components/MAvatarGroup.vue:73-87).
- **`size` is inline, `max=1`**: width, height and font size come from `size` as inline style, so size classes do nothing; with `max="1"` one avatar shows (`Math.max(1, max - 1)`) plus a "+N" button, i.e. two items (source: pkg:src/components/MAvatarGroup.vue:42; pkg:src/components/MAvatarGroup.vue:84).
- **Spread needs hover or focus**: on touch devices (`hover: none`) the stack opens only through the CSS focus-within rule, i.e. after tapping an avatar; the CSS rule for hover sits inside `@media (hover: hover)` (source: pkg:src/components/MAvatarGroup.vue:137-144).
- **Ring color**: on a surface other than `surface`, set `ringColor` or the ring cutting avatars apart looks like a different-colored outline. (source: pkg:src/components/MAvatarGroup.vue:35-36; pkg:src/components/MAvatarGroup.vue:77)

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MAvatarGroup.vue and https://m3ui.dev/components/data-display/mavatargroup
