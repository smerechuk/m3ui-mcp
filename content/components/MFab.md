---
name: MFab
category: buttons
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Floating action button"
  url: "https://m3.material.io/components/floating-action-button/overview"
  expressive: true
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFab }
related: [MFabMenu, MButton, MIconButton, MBottomAppBar, MToolbar, MSplitButton]
keywords: [fab, floating action button, extended fab, speed dial, floating button, primary action, create button, add button, new item, pływający przycisk, przycisk akcji, szybka akcja, dodaj, nowy, główna akcja ekranu, rozwijany fab]
sources:
  - "pkg:src/components/MFab.vue:15-20"
  - "pkg:src/components/MFab.vue:24-85"
  - "pkg:src/components/MFab.vue:100-157"
  - "pkg:src/components/MFab.vue:159-205"
  - "pkg:src/components/MFab.vue:207-279"
  - "pkg:src/components/MFab.vue:282-363"
  - "pkg:src/components/MFab.vue:366-451"
  - "pkg:src/components/MFab.vue:453-486"
  - "pkg:src/components/MIcon.vue:31-38"
  - "pkg:src/__tests__/MFab.test.ts:9-91"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:515"
  - "lib@63e26b0:CHANGELOG.md:604"
  - "lib@63e26b0:CHANGELOG.md:605"
  - "lib@63e26b0:CHANGELOG.md:641"
  - "lib@63e26b0:CHANGELOG.md:642"
  - "lib@63e26b0:CHANGELOG.md:658"
  - "lib@63e26b0:CHANGELOG.md:751"
  - "lib@63e26b0:CHANGELOG.md:971"
  - "lib@63e26b0:CHANGELOG.md:978"
  - "material-web@875a8b6:docs/components/fab.md:129-150"
  - "https://m3.material.io/components/floating-action-button/overview"
  - "https://m3.material.io/components/floating-action-button/guidelines"
  - "docs@a6d865f:src/pages/components/buttons/MFab.vue"
  - "https://nuxt.com/docs/4.x/api/components/teleports"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MFab` is the Floating Action Button for a screen's one primary action: a plain icon FAB, an extended FAB with a label (which can collapse to an icon), a speed dial of small items (`items`), or a custom anchored panel in the `content` slot (source: pkg:src/components/MFab.vue:1-9; pkg:src/components/MFab.vue:24-85).

## Usage

### When to use

- The most important, most frequent, positive action of a screen: create, compose, add (source: https://m3.material.io/components/floating-action-button/guidelines).
- A manager list or board where "new" should stay reachable while scrolling.
- Extended form (`label`) when the icon alone would not be understood; collapse it with `expanded` while content scrolls (source: pkg:src/components/MFab.vue:30-34).

### When not to use

- Several equal actions: `MFabMenu` (labelled rows, the M3 Expressive FAB menu) or `MSplitButton`.
- Actions inside content or forms: `MButton` or `MIconButton`. A phone scan screen whose main action should be reachable by thumb is usually better served by a large full-width `MButton` than by a FAB over content.
- Do not put a FAB and a bottom-bar primary button on the same screen: pick one.

## Anatomy and variants

- Wrapper `div` (receives attributes) around the FAB `<button>` (or `RouterLink` with `to`); the speed-dial items (always in the DOM, hidden until open) and the content panel (only while open) are teleported to `body` (source: pkg:src/components/MFab.vue:366-451).
- `size` for the plain FAB: `small` 40px, `regular` 56px (default), `medium` 80px, `large` 96px, with icons of 24, 24, 28 and 32px (source: pkg:src/components/MFab.vue:128-147).
- With `label` the FAB is extended and `size` selects the extended tier: `regular` 56px tall with a label-large label (min width 80px), `small` 56px with title-medium, `medium` 80px with title-large, `large` 96px with headline-small (source: pkg:src/components/MFab.vue:118-126; lib@63e26b0:CHANGELOG.md:642).
- `color`: `primary` (default, the **container** role: `primary-container` with `on-primary-container`), `secondary`, `tertiary`, `surface` (`surface-container-high` with a `primary` icon). Inside `MBottomAppBar` the default is `secondary` and the FAB is flat; in the fab slot of an `MToolbar` the toolbar sets size, color and elevation (source: pkg:src/components/MFab.vue:100-112; lib@63e26b0:CHANGELOG.md:515; lib@63e26b0:CHANGELOG.md:658).
- Elevation: level 3 at rest, 4 on hover (level 2 and 3 in a toolbar) (source: pkg:src/components/MFab.vue:374; lib@63e26b0:CHANGELOG.md:978).
- `expanded` (default `true`): `false` collapses an extended FAB to a plain square, fading the label and shrinking the width on springs (source: pkg:src/components/MFab.vue:159-205; lib@63e26b0:CHANGELOG.md:641).
- Speed dial: `items` (`SpeedDialItem`: `icon`, optional `label`, `to`, onClick) with `direction` `up` (default), `down`, `left`, `right` or `radial` (source: pkg:src/components/MFab.vue:15-20; pkg:src/components/MFab.vue:207-272).
- Content panel: the `content` slot (binding `close()`), anchored to the FAB by `direction` (`up` or `down` also by `align` `start` or `end`), optional `scrim`, and `contentTransition` `scale` (default), `fade` or `none` (source: pkg:src/components/MFab.vue:282-323; pkg:src/components/MFab.vue:433-449).

## Behavior

- A FAB with `items` or a `content` slot is **expandable**: a click toggles it open and rotates its icon 45 degrees (an `add` becomes a cross); it does **not** emit `click`. Without either, a click emits `click` with the event (source: pkg:src/components/MFab.vue:96-98; pkg:src/components/MFab.vue:325-332; pkg:src/components/MFab.vue:381-386).
- Speed-dial items run their onClick on `pointerdown`, not on click, and close the dial unless `persistent` (source: pkg:src/components/MFab.vue:334-337; pkg:src/components/MFab.vue:422).
- Items are positioned with `position: fixed` from the FAB's bounding rect when rendered, 40px apart plus an 8px gap, staggered by 35ms; labels show only for `up` and `down`; `radial` places items on a circle of radius 80px (source: pkg:src/components/MFab.vue:207-272).
- Closes on: a click outside the FAB and panel (unless `persistent`), **any** scroll event anywhere in the page (even `persistent` and even inside the panel), and the FAB leaving the viewport (an IntersectionObserver) (source: pkg:src/components/MFab.vue:276-279; pkg:src/components/MFab.vue:339-357).
- There is no Escape handling and no focus management (inferred from source: pkg:src/components/MFab.vue:325-363).
- `scrim` dims the page behind the `content` panel only (z-index 999, panel 1000); it has no effect on `items` (source: pkg:src/components/MFab.vue:58-62; pkg:src/components/MFab.vue:433-435).
- `to` renders a `RouterLink` instead of a button (source: pkg:src/components/MFab.vue:87; pkg:src/components/MFab.vue:368-372).
- `disabled` blocks interaction and dims the whole FAB to 38% opacity (source: pkg:src/components/MFab.vue:373; pkg:src/components/MFab.vue:375).
- Extended FAB tests: sizes, collapsed accessible name, centered icon, server render and hydration without mismatches (source: pkg:src/__tests__/MFab.test.ts:9-91).

## Styling

- Attribute inheritance is off and attributes go to the **wrapper** div, not to the button. That wrapper already has `relative` in its class list, so a position utility such as `fixed` on `MFab` can lose to it: place the FAB with a parent element instead (source: pkg:src/components/MFab.vue:22; pkg:src/components/MFab.vue:367; lib@63e26b0:CHANGELOG.md:751) (inferred from source: pkg:src/components/MFab.vue:367).
- Colors, sizes, radii and elevation are fixed by `color` and `size`; avoid overriding them with classes. For a solid `primary` FAB there is no option: the container roles are used for every color (source: pkg:src/components/MFab.vue:107-112).
- The panel in the `content` slot is unstyled and floats above the page: give it a surface, radius and elevation yourself (source: pkg:src/components/MFab.vue:441-448).
- Press ripple via `v-ripple`; `rippleColor` applies to the main button and to speed-dial items (source: pkg:src/components/MFab.vue:378; pkg:src/components/MFab.vue:421).

## Accessibility

- An **icon-only FAB has no accessible name**: the icon is `aria-hidden` and `aria-label` is only set from `label` when the label is hidden (collapsed or in a toolbar). An `aria-label` you pass lands on the wrapper div, not on the button (source: pkg:src/components/MFab.vue:367; pkg:src/components/MFab.vue:376; pkg:src/components/MIcon.vue:31-38).
- Ways to get a name: use the extended form (`label`, visible text), or pass `label` with `:expanded="false"`, which renders a plain-looking square FAB with `aria-label` set (inferred from source: pkg:src/components/MFab.vue:126; pkg:src/components/MFab.vue:164-177; pkg:src/components/MFab.vue:376; pkg:src/__tests__/MFab.test.ts:29-37).
- Speed-dial item buttons contain only an icon, and their visible label is a sibling element, so they have no accessible name either: prefer `MFabMenu` when labels matter (inferred from source: pkg:src/components/MFab.vue:407-425).
- No `aria-expanded` or `aria-haspopup` on the FAB, no `role` on the panel (inferred from source: pkg:src/components/MFab.vue:368-380).
- Closed speed-dial item buttons stay in the DOM and in the tab order (`pointer-events: none` does not stop keyboard focus), and since their action runs on `pointerdown`, pressing Enter or Space on one does not run its onClick (only an item with `to` navigates, as a link) (inferred from source: pkg:src/components/MFab.vue:214-217; pkg:src/components/MFab.vue:414-425).
- The FAB is 56px (40px for `small`); M3 asks for at least 48dp, so avoid `small` for primary touch use (source: pkg:src/components/MFab.vue:128-137; https://m3.material.io/components/floating-action-button/guidelines).

## SSR / Nuxt

- Auto-imported as `<MFab>`. An extended FAB that starts collapsed renders collapsed on the server (width and hidden label are written inline) and hydrates without mismatch (source: pkg:src/components/MFab.vue:166-177; pkg:src/__tests__/MFab.test.ts:53-90; lib@63e26b0:CHANGELOG.md:604).
- **Hydration (Nuxt) risk for `items`**: the speed-dial items are rendered even while closed (a `v-for` under `hasItems`, not behind v-if="open"), and they sit inside `<Teleport to="body">`. Nuxt documents SSR support for teleports to the #teleports target only, and client-side support for other targets through `<ClientOnly>` (source: https://nuxt.com/docs/4.x/api/components/teleports; pkg:src/components/MFab.vue:398-427). A FAB with `items` in a server-rendered Nuxt page can therefore log a hydration warning for the teleported items; wrap that `MFab` in `<ClientOnly>` (give the wrapper the FAB's size as a fallback to avoid layout shift) or render it from `onMounted`. A FAB without `items` and without a `content` slot renders only the inline wrapper `div` and button.
- Setup and render use no `Date`, `Math.random`, `window` or `navigator`; `itemStyle()` reads the FAB's rect only when it exists (`null` before mount returns a hidden fixed style), and the document and scroll listeners and the `IntersectionObserver` are created in `onMounted` (source: pkg:src/components/MFab.vue:210-217; pkg:src/components/MFab.vue:347-358).
- The speed-dial items and the panel are `Teleport to="body"`. The panel exists only while open. The speed-dial items are rendered even when closed, as `position: fixed` elements with `opacity: 0` and `pointer-events: none`, and on the server without coordinates, because the FAB's rect is unknown until mount (source: pkg:src/components/MFab.vue:210-217; pkg:src/components/MFab.vue:398-427; pkg:src/components/MFab.vue:441-448).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MFab } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <!-- Position it with a parent: see Styling -->
  <div class="fixed bottom-4 right-4">
    <MFab icon="edit" label="Compose" />
  </div>
</template>
```

### Typical: extended FAB that collapses on scroll

```vue
<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { MFab } from '@m3ui-vue/m3ui-vue'

const expanded = ref(true)
let lastY = 0

function onScroll() {
  const y = window.scrollY
  expanded.value = y < lastY || y < 24
  lastY = y
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', onScroll))

const notes = ref(0)

function create() {
  notes.value += 1
}
</script>

<template>
  <div class="fixed bottom-4 right-4">
    <MFab icon="add" label="New note" :expanded="expanded" color="tertiary" @click="create" />
  </div>
  <p class="p-4">Notes created: {{ notes }}</p>
</template>
```

### Advanced: speed dial, and a custom panel with scrim

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFab, MButton } from '@m3ui-vue/m3ui-vue'

const last = ref('')

const actions = [
  { icon: 'photo_camera', label: 'Photo', onClick: () => { last.value = 'photo' } },
  { icon: 'upload_file', label: 'Upload', onClick: () => { last.value = 'upload' } },
  { icon: 'edit_note', label: 'Note', to: '/notes/new' },
]
</script>

<template>
  <div class="fixed bottom-4 right-4 flex flex-col items-end gap-4">
    <span class="text-body-small">{{ last }}</span>
    <!-- Speed dial: icon buttons fanning upward, labels beside them -->
    <MFab icon="add" :items="actions" direction="up" />

    <!-- Custom panel anchored to the FAB, right edges aligned, page dimmed -->
    <MFab icon="chat" size="large" align="end" scrim content-transition="fade">
      <template #content="{ close }">
        <div class="w-72 rounded-2xl bg-surface-container-high p-4 shadow-elevation-3">
          <p class="mb-3 text-title-medium">Need help?</p>
          <div class="flex justify-end gap-2">
            <MButton variant="text" @click="close()">Later</MButton>
            <MButton @click="close()">Start chat</MButton>
          </div>
        </div>
      </template>
    </MFab>
  </div>
</template>
```

### Scenario: "new item" FAB with an accessible name

```vue
<!-- nuxt -->
<script setup lang="ts">
defineProps<{ expanded: boolean }>()
defineEmits<{ create: [] }>()
</script>

<template>
  <!-- The label doubles as the accessible name: when collapsed it becomes the aria-label -->
  <div class="fixed bottom-4 right-4 z-40">
    <MFab icon="add" label="Nowe zamówienie" :expanded="expanded" @click="$emit('create')" />
  </div>
</template>
```

## Pitfalls

- Expandable FABs (`items` or `content`) never emit `click`; handle actions in onClick of items or inside the slot (source: pkg:src/components/MFab.vue:325-332).
- The speed-dial item onClick fires on `pointerdown`: a tap that starts on an item acts immediately, before release (source: pkg:src/components/MFab.vue:422).
- Any scroll closes an open FAB, including scrolling a list you put in the `content` panel and including `persistent` ones; `persistent` only affects outside clicks and item clicks (source: pkg:src/components/MFab.vue:276-279; pkg:src/components/MFab.vue:339-345).
- `direction="radial"` is for `items`; for the `content` panel only `up`, `down`, `left` and `right` have a position, and `align` applies to `up` and `down` (source: pkg:src/components/MFab.vue:284-312).
- The panel and items are positioned once when opened (fixed coordinates from the FAB's rect): a FAB that moves while open (animations, resize) leaves them behind (inferred from source: pkg:src/components/MFab.vue:210-218; pkg:src/components/MFab.vue:284-312; pkg:src/components/MFab.vue:325-328).
- `aria-label` and `data-*` attributes go to the wrapper; there is no way to put `aria-label` on the inner button (source: pkg:src/components/MFab.vue:22; pkg:src/components/MFab.vue:367).
- `color="primary"` is the container color, not the solid primary of Material Web's Expressive tokens; there is no solid-primary FAB (source: pkg:src/components/MFab.vue:107-112; lib@63e26b0:CHANGELOG.md:978).
- Size `medium` (80px) exists in the library but `MFabMenu` has no `medium` size (source: pkg:src/components/MFab.vue:41; lib@63e26b0:CHANGELOG.md:971).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/buttons/MFab.vue and https://m3ui.dev/components/buttons/mfab
- Used by the example apps automations, feed, mail, orvian and recipes: https://m3ui.dev/examples
