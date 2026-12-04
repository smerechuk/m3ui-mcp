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
  - "lib@63e26b0:CHANGELOG.md:943"
  - "docs@a6d865f:src/pages/components/data-display/MBadge.vue"
  - "docs@a6d865f:src/examples/registry.ts"
  - "https://m3.material.io/components/badges"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MBadge` wraps an element (the default slot) and overlays a small count or dot on one of its corners. It is the M3 badge: a 6 px dot or a 16 px pill with a number, in `error` colour by default (source: pkg:src/components/MBadge.vue:2-6; pkg:src/components/MBadge.vue:77-92; https://m3.material.io/components/badges).

## Usage

### When to use

- An unread or pending count on an icon button, avatar or navigation item: `count` (source: pkg:src/components/MBadge.vue:16-17).
- A silent "something new" marker: `dot` (source: pkg:src/components/MBadge.vue:18-19).

### When not to use

- A text status next to a record ("Spakowane"): `MChip`.
- The count shown on a navigation destination: `MNavigationBar` items take their own `badge` (count) and `badgeDot` fields and render this component themselves, so do not wrap them (source: pkg:src/components/MNavigationBar.vue:14-15; pkg:src/components/MNavigationBar.vue:46).
- Counts that are not attention markers (stock levels, quantities): plain text or `MStatCard`.

## Anatomy and variants

- A wrapper `span.relative.inline-flex` around the slot, plus an absolutely positioned round badge (source: pkg:src/components/MBadge.vue:78-91).
- Size: with `dot`, or no label, 6 px (`h-1.5 w-1.5`); a label of one or two characters 16 px square; three or more characters (`99+`) a 16 px tall pill with `min-w-4 px-1`; text is `label-small` (source: pkg:src/components/MBadge.vue:85; lib@63e26b0:CHANGELOG.md:943).
- `color`: `error` (default), `primary`, `secondary`, `tertiary`, each with its `on-*` text colour. There is no `success` (source: pkg:src/components/MBadge.vue:21; pkg:src/components/MBadge.vue:44-49).
- `position`: `top-end` (default), `top-start`, `bottom-end`, `bottom-start` follow the reading direction (they swap sides on a `dir="rtl"` page); `top-right`, `top-left`, `bottom-right`, `bottom-left` stay physical. `overlap`: `edge` (default: the badge centre sits on the corner), `inside` (25% in), `outside` (25% out) (source: pkg:src/components/MBadge.vue:9-12; pkg:src/components/MBadge.vue:51-74).

## Behavior

- **Visibility.** Shown when `dot` is set, or when `count` is a number greater than 0. `count` of 0, a negative number or `undefined` hides the badge entirely (source: pkg:src/components/MBadge.vue:37).
- **Label.** `count` above `max` (default 99) shows `"{max}+"`, otherwise the number. With `dot` there is no label, even if `count` is set (source: pkg:src/components/MBadge.vue:39-42).
- **Position maths.** The badge is anchored by `top/right/bottom/left` equal to the overlap offset and shifted by `translate` of ±50%; the `start`/`end` corners use `inset-inline-*` and multiply the shift by `--m3-dir`, so they flip in right-to-left (source: pkg:src/components/MBadge.vue:51-74).
- Purely visual: no events, no state (source: pkg:dist/api.json).

## Styling

- Colours are theme roles (`error` / `on-error` etc.), so dark mode and palette changes apply (source: pkg:src/components/MBadge.vue:44-49).
- `class` goes to the wrapper `span`; use it for layout of the wrapped element (inferred from source: pkg:src/components/MBadge.vue:78).
- The wrapper is `relative inline-flex` and the badge is `absolute` with no `pointer-events-none`: the wrapped element does not stretch to `w-full` of a parent, an ancestor with `overflow-hidden` clips the badge (it is centred on the corner by default, `overlap="edge"`), and the badge part outside the child still catches pointer events (source: pkg:src/components/MBadge.vue:51-74; pkg:src/components/MBadge.vue:78-90).
- Size is `h-1.5 w-1.5` for a dot, `h-4 w-4` for one or two characters and `h-4 min-w-4 px-1` for longer labels; `max` counts characters of the number, so `99+` is a three-character pill (source: pkg:src/components/MBadge.vue:85).
- `count` is not validated: a non-integer or `NaN` is rendered as text, and `NaN > 0` is false so it hides the badge (source: pkg:src/components/MBadge.vue:37-42).
- The size, shape and text style follow the M3 badge tokens; do not override them (source: lib@63e26b0:CHANGELOG.md:943).

## Accessibility

- The badge has no role, label or live region. A number is read after the wrapped element's text as a bare digit; a dot is not announced at all (inferred from source: pkg:src/components/MBadge.vue:80-90).
- Put the meaning on the control: `MIconButton label="Powiadomienia, 5 nowych"` (the count in the accessible name), and keep it in sync with `count` (source: pkg:src/components/MBadge.vue:80-90).
- Colour alone (`error` red) is not the only cue: the number or the dot's presence also conveys it.
- The 6 px dot and 16 px pill are not tap targets: the wrapped control keeps its own 48 px target (source: pkg:src/components/MBadge.vue:85).

## SSR / Nuxt

- Pure template; same on server and client (source: pkg:src/components/MBadge.vue:7-92).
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
  <MBadge :count="unread" position="bottom-end" overlap="inside" color="secondary" role="img" :aria-label="label">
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

- `count="0"` hides the badge; to show a zero use `dot` or text (source: pkg:src/components/MBadge.vue:37).
- `dot` wins over `count`: the number disappears (source: pkg:src/components/MBadge.vue:40).
- A colour outside `error`, `primary`, `secondary`, `tertiary` (for example a success tone) is not in the union and renders without a background class (inferred from source: pkg:src/components/MBadge.vue:44-49; pkg:src/components/MBadge.vue:83-84).
- The badge sits over the corner of the wrapped content and is not `pointer-events-none`: on a very small control the badge area may capture taps meant for the control (inferred from source: pkg:src/components/MBadge.vue:80-88).
- The wrapper is `inline-flex`; wrapping a block-level element changes its width to its content (inferred from source: pkg:src/components/MBadge.vue:78).
- `aria-label` on `MBadge` labels the wrapper span, which has no role; label the wrapped control instead (inferred from source: pkg:src/components/MBadge.vue:78).
- Earlier versions drew a 10 px dot and a 20 px pill; ignore workarounds sized for those (source: lib@63e26b0:CHANGELOG.md:943).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MBadge.vue; site: https://m3ui.dev/components/data-display/mbadge.
- Example application using `MBadge`: store (upstream `src/examples/store`).
