---
name: MBadge
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Badges"
  url: "https://m3.material.io/components/badges"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MBadge }
related: [MIconButton, MAvatar, MNavigationBar, MNavigationRail, MChip, MListItem]
keywords: [badge, notification count, dot indicator, unread, counter, overlay indicator, max 99+, plakietka, licznik, powiadomienie, kropka, nieprzeczytane, wskaźnik, liczba, nakładka]
sources:
  - "pkg:src/components/MBadge.vue"
  - "pkg:src/components/MNavigationBar.vue"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md:800"
  - "docs@51b7fdc:src/pages/components/data-display/MBadge.vue"
  - "docs@51b7fdc:src/examples/registry.ts"
  - "https://m3.material.io/components/badges"
verified: { by: "c04-data-lists-cards", at: "2026-11-27", method: "source-read" }
---

## Summary

`MBadge` wraps an element (the default slot) and overlays a small count or dot on one of its corners. It is the M3 badge: a 6 px dot or a 16 px pill with a number, in `error` colour by default (source: pkg:src/components/MBadge.vue:2-6; pkg:src/components/MBadge.vue:68-83; https://m3.material.io/components/badges).

## Usage

### When to use

- An unread or pending count on an icon button, avatar or navigation item: `count` (source: pkg:src/components/MBadge.vue:14-15).
- A silent "something new" marker: `dot` (source: pkg:src/components/MBadge.vue:16-17).

### When not to use

- A text status next to a record ("Spakowane"): `MChip`.
- The count shown on a navigation destination: `MNavigationBar` items take their own `badge` (count) and `badgeDot` fields and render this component themselves, so do not wrap them (source: pkg:src/components/MNavigationBar.vue:14-15; pkg:src/components/MNavigationBar.vue:46).
- Counts that are not attention markers (stock levels, quantities): plain text or `MStatCard`.

## Anatomy and variants

- A wrapper `span.relative.inline-flex` around the slot, plus an absolutely positioned round badge (source: pkg:src/components/MBadge.vue:69-82).
- Size: with `dot`, or no label, 6 px (`h-1.5 w-1.5`); a label of one or two characters 16 px square; three or more characters (`99+`) a 16 px tall pill with `min-w-4 px-1`; text is `label-small` (source: pkg:src/components/MBadge.vue:76; lib@9a05736:CHANGELOG.md:800).
- `color`: `error` (default), `primary`, `secondary`, `tertiary`, each with its `on-*` text colour. There is no `success` (source: pkg:src/components/MBadge.vue:19; pkg:src/components/MBadge.vue:42-47).
- `position`: `top-right` (default), `top-left`, `bottom-right`, `bottom-left`. `overlap`: `edge` (default: the badge centre sits on the corner), `inside` (25% in), `outside` (25% out) (source: pkg:src/components/MBadge.vue:9-10; pkg:src/components/MBadge.vue:49-65).

## Behavior

- **Visibility.** Shown when `dot` is set, or when `count` is a number greater than 0. `count` of 0, a negative number or `undefined` hides the badge entirely (source: pkg:src/components/MBadge.vue:35).
- **Label.** `count` above `max` (default 99) shows `"{max}+"`, otherwise the number. With `dot` there is no label, even if `count` is set (source: pkg:src/components/MBadge.vue:37-40).
- **Position maths.** The badge is anchored by `top/right/bottom/left` equal to the overlap offset and shifted by `translate` of ±50% (source: pkg:src/components/MBadge.vue:49-65).
- Purely visual: no events, no state (source: pkg:dist/api.json).

## Styling

- Colours are theme roles (`error` / `on-error` etc.), so dark mode and palette changes apply (source: pkg:src/components/MBadge.vue:42-47).
- `class` goes to the wrapper `span`; use it for layout of the wrapped element (inferred from source: pkg:src/components/MBadge.vue:69).
- The size, shape and text style follow the M3 badge tokens; do not override them (source: lib@9a05736:CHANGELOG.md:800).

## Accessibility

- The badge has no role, label or live region. A number is read after the wrapped element's text as a bare digit; a dot is not announced at all (inferred from source: pkg:src/components/MBadge.vue:71-81).
- Put the meaning on the control: `MIconButton label="Powiadomienia, 5 nowych"` (the count in the accessible name), and keep it in sync with `count` (source: pkg:src/components/MBadge.vue:71-81).
- Colour alone (`error` red) is not the only cue: the number or the dot's presence also conveys it.
- The 6 px dot and 16 px pill are not tap targets: the wrapped control keeps its own 48 px target (source: pkg:src/components/MBadge.vue:76).

## SSR / Nuxt

- Pure template; same on server and client (source: pkg:src/components/MBadge.vue:7-83).
- Auto-imported as `<MBadge>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MBadge, MIconButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MBadge :count="5">
    <MIconButton icon="notifications" label="Powiadomienia, 5 nowych" variant="tonal" />
  </MBadge>
</template>
```

### Typical: max, dot and colour

```vue
<script setup lang="ts">
import { MBadge, MIconButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex items-center gap-6">
    <MBadge :count="128" :max="99" color="primary">
      <MIconButton icon="mail" label="Poczta, ponad 99 wiadomości" />
    </MBadge>
    <MBadge dot color="tertiary">
      <MIconButton icon="chat" label="Czat, są nowe wiadomości" />
    </MBadge>
  </div>
</template>
```

### Advanced: dynamic count, position and overlap on an avatar

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MAvatar, MBadge } from '@m3ui-vue/m3ui-vue'

const unread = ref(0)
const label = computed(() => (unread.value > 0 ? `Konto, ${unread.value} nowych` : 'Konto'))
</script>

<template>
  <MBadge :count="unread" position="bottom-right" overlap="inside" color="secondary" role="img" :aria-label="label">
    <MAvatar name="Anna Nowak" :size="48" aria-hidden="true" />
  </MBadge>
  <button type="button" @click="unread++">Dodaj</button>
</template>
```

### Scenario: pending issues on the manager's toolbar (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{ problems: number }>()
const emit = defineEmits<{ open: [] }>()
const label = computed(() => (props.problems ? `Problemy z zamówieniami: ${props.problems}` : 'Problemy z zamówieniami'))
</script>

<template>
  <MBadge :count="problems">
    <MIconButton icon="report" :label="label" @click="emit('open')" />
  </MBadge>
</template>
```

## Pitfalls

- `count="0"` hides the badge; to show a zero use `dot` or text (source: pkg:src/components/MBadge.vue:35).
- `dot` wins over `count`: the number disappears (source: pkg:src/components/MBadge.vue:38).
- A colour outside `error`, `primary`, `secondary`, `tertiary` (for example a success tone) is not in the union and renders without a background class (inferred from source: pkg:src/components/MBadge.vue:42-47; pkg:src/components/MBadge.vue:74-75).
- The badge sits over the corner of the wrapped content and is not `pointer-events-none`: on a very small control the badge area may capture taps meant for the control (inferred from source: pkg:src/components/MBadge.vue:71-79).
- The wrapper is `inline-flex`; wrapping a block-level element changes its width to its content (inferred from source: pkg:src/components/MBadge.vue:69).
- `aria-label` on `MBadge` labels the wrapper span, which has no role; label the wrapped control instead (inferred from source: pkg:src/components/MBadge.vue:69).
- Earlier versions drew a 10 px dot and a 20 px pill; ignore workarounds sized for those (source: lib@9a05736:CHANGELOG.md:800).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/data-display/MBadge.vue; site: https://m3ui.dev/components/data-display/mbadge.
- Example application using `MBadge`: store (upstream `src/examples/store`).
