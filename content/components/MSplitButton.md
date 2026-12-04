---
name: MSplitButton
category: buttons
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Split button"
  url: "https://m3.material.io/components/split-button/overview"
  expressive: true
since: "0.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSplitButton }
related: [MButton, MMenu, MButtonGroup, MFab]
keywords: [split button, dropdown button, button with menu, primary action with alternatives, more actions, menu button, button menu, przycisk dzielony, przycisk z menu, lista rozwijana, akcja główna, więcej akcji, alternatywne akcje]
sources:
  - "pkg:src/components/MSplitButton.vue:16-21"
  - "pkg:src/components/MSplitButton.vue:23-48"
  - "pkg:src/components/MSplitButton.vue:57-119"
  - "pkg:src/components/MSplitButton.vue:124-184"
  - "pkg:src/components/MSplitButton.vue:188-278"
  - "pkg:src/__tests__/iconButtonNames.test.ts:39-60"
  - "pkg:src/composables/useLocale.ts:14"
  - "pkg:src/composables/useLocale.ts:657"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:586"
  - "lib@63e26b0:CHANGELOG.md:665"
  - "lib@63e26b0:CHANGELOG.md:751"
  - "lib@63e26b0:CHANGELOG.md:949"
  - "lib@63e26b0:CHANGELOG.md:1281"
  - "material-web@875a8b6:labs/gb/components/splitbutton/split-button-element.ts:22-40"
  - "https://m3.material.io/components/split-button/overview"
  - "docs@a6d865f:src/pages/components/buttons/MSplitButton.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MSplitButton` is a button split into a main action and a dropdown toggle: click the left part for the primary action (event `click`), click the arrow to open a menu of alternatives, given as `items` or as custom content in the `menu` slot (source: pkg:src/components/MSplitButton.vue:1-8; pkg:dist/api.json).

## Usage

### When to use

- One action is by far the most common and a few related ones exist: "Spakuj" with "Spakuj i wydrukuj etykietę", "Save" with "Save as" (source: https://m3.material.io/components/split-button/overview).
- When the alternatives are variants of the same action, not unrelated commands.

### When not to use

- Unrelated actions or navigation: `MMenu` opened from an `MIconButton`, or separate `MButton`s.
- Choosing a persistent value: `MSelect`; mode switches: `MButtonGroup`.
- Only one action: `MButton`.

## Anatomy and variants

- Two adjacent buttons separated by a 2px gap: the main button (optional `icon`, then `label`) and a square toggle with an `arrow_drop_down` icon that rotates 180 degrees while open (source: pkg:src/components/MSplitButton.vue:84; pkg:src/components/MSplitButton.vue:190-228).
- `variant`: `tonal` (default), `filled`, `outlined`, `elevated` (no `text`). `color`: `primary` (default), `secondary`, `tertiary` (source: pkg:src/components/MSplitButton.vue:32-34; pkg:src/components/MSplitButton.vue:57-81).
- `size`: `xs` 32px, `sm` 40px (default), `md` 56px, `lg` 96px, `xl` 136px; the outer corners are always a pill (height / 2) and the inner corner is 4px (8px at lg, 12px at xl) (source: pkg:src/components/MSplitButton.vue:92-101; lib@63e26b0:CHANGELOG.md:949).
- The toggle turns fully round while the menu is open (source: pkg:src/components/MSplitButton.vue:217).
- Menu items (`SplitButtonItem`): `label` (required), `icon`, `disabled`, onClick callback (source: pkg:src/components/MSplitButton.vue:16-21).

## Behavior

- The main button emits `click` with the `MouseEvent`; it never opens the menu. The toggle opens and closes it (source: pkg:src/components/MSplitButton.vue:201; pkg:src/components/MSplitButton.vue:220; pkg:src/components/MSplitButton.vue:151-155).
- Choosing an item calls its onClick and closes the menu; disabled items do nothing (source: pkg:src/components/MSplitButton.vue:158-162).
- The `menu` slot is used **only when `items` is empty or missing**; the slot receives `close()` (source: pkg:src/components/MSplitButton.vue:241; pkg:src/components/MSplitButton.vue:270-274).
- The menu is teleported to `body` (position fixed, z-index 500), at least as wide as the whole control, under the button aligned to its start edge, otherwise to its end edge or the window edge, and above it when it does not fit below (source: pkg:src/components/MSplitButton.vue:124-149; pkg:src/components/MSplitButton.vue:232-276; lib@63e26b0:CHANGELOG.md:586).
- It closes on a `mousedown` outside the control and menu, and on any scroll that does not happen inside the menu (source: pkg:src/components/MSplitButton.vue:164-184).
- There is no keyboard handling: Escape does not close it and arrow keys do not move between items (inferred from source: pkg:src/components/MSplitButton.vue:1-284).
- `disabled` disables both parts and ignores pointer events (source: pkg:src/components/MSplitButton.vue:196; pkg:src/components/MSplitButton.vue:214; pkg:src/components/MSplitButton.vue:151-153).
- `v-ripple` on both buttons; `rippleColor` is the ripple color (source: pkg:src/components/MSplitButton.vue:200; pkg:src/components/MSplitButton.vue:219; lib@63e26b0:CHANGELOG.md:665).

## Styling

- Variant, color and size are props; colors come from roles (`primary-container`, `surface-container-low`...). Filled hover is a brightness filter, tonal hover a translucent container (source: pkg:src/components/MSplitButton.vue:57-81).
- The menu panel is `surface-container` with elevation 2 and `rounded-xl` corners (28px in the theme); it is not themed per variant (source: pkg:src/components/MSplitButton.vue:243).
- Radii are inline styles from `size`; classes like `rounded-*` on the root do not change them (source: pkg:src/components/MSplitButton.vue:198; pkg:src/components/MSplitButton.vue:217).
- inheritAttrs is off and attributes go to the wrapper `div` around both buttons, so `class` and `aria-*` apply to the wrapper, not to the main button (source: pkg:src/components/MSplitButton.vue:24; pkg:src/components/MSplitButton.vue:188; lib@63e26b0:CHANGELOG.md:751).
- Layout contract: the wrapper is `inline-flex items-center gap-0.5` (content-wide, not full-width). The main button is `relative flex ... overflow-hidden` with a fixed tier height and horizontal padding but **no** `whitespace-nowrap`, `shrink-0` or `min-w-0`, and the label is a bare text node in the flex row. In a narrow container the main button can shrink and the label wraps onto a second line, which the fixed height and `overflow-hidden` then clip. The toggle is a fixed square (`w-10` at `sm`), also without `shrink-0`. Keep labels short or put the control in a container that does not squeeze it (source: pkg:src/components/MSplitButton.vue:83-85; pkg:src/components/MSplitButton.vue:190-217).

## Accessibility

- The toggle has an accessible name from the locale (the locale key `menu`, "Menu" in English; source: pkg:src/composables/useLocale.ts:657), `aria-haspopup="menu"` and `aria-expanded` (source: pkg:src/components/MSplitButton.vue:209; pkg:src/composables/useLocale.ts:14; pkg:src/__tests__/iconButtonNames.test.ts:39-60). In a Polish UI provide the locale `menu` key (see `M3Locale` and the `polish-locale` recipe).
- The popup panel has no `role="menu"` and items have no `role="menuitem"`, although the toggle announces a menu: items are plain buttons you reach with Tab (inferred from source: pkg:src/components/MSplitButton.vue:240-258).
- Focus is not moved into the menu on open nor returned on close, and Escape does nothing (inferred from source: pkg:src/components/MSplitButton.vue:151-184).
- The main button's name is its label text; the toggle is a 40px-wide square at `sm`, below the 48dp touch target, so use `md` for primary phone use (inferred from source: pkg:src/components/MSplitButton.vue:94-98).
- Disabled buttons use the native attribute (leave the tab order) (source: pkg:src/components/MSplitButton.vue:199; pkg:src/components/MSplitButton.vue:218).

## SSR / Nuxt

- Auto-imported as `<MSplitButton>`.
- The control is static; the menu is `v-if` closed, so the server renders only the wrapper and the two buttons. Listeners are attached in onMounted (source: pkg:src/components/MSplitButton.vue:177-184; pkg:src/components/MSplitButton.vue:240-270).
- The template has two siblings (wrapper `div` and a `<Teleport to="body">`), so the component is a fragment. While the menu is closed the Teleport is empty on the server and on the client, so it hydrates without mismatch. The menu itself (position fixed, placed in the enter hook from `window` sizes) exists only after a click on the client (source: pkg:src/components/MSplitButton.vue:187-188; pkg:src/components/MSplitButton.vue:232-277; pkg:src/components/MSplitButton.vue:139-149).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSplitButton } from '@m3ui-vue/m3ui-vue'

const last = ref('')

const items = [
  { label: 'Save as copy', onClick: () => { last.value = 'copy' } },
  { label: 'Export', onClick: () => { last.value = 'export' } },
]
</script>

<template>
  <MSplitButton label="Save" :items="items" @click="last = 'save'" />
  <p>Last action: {{ last || 'none' }}</p>
</template>
```

### Typical: icon, variant, disabled item

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSplitButton } from '@m3ui-vue/m3ui-vue'

type Mode = 'now' | 'later' | 'draft'

const mode = ref<Mode | null>(null)

const items = [
  { label: 'Send later', icon: 'schedule_send', onClick: () => { mode.value = 'later' } },
  { label: 'Save draft', icon: 'draft', onClick: () => { mode.value = 'draft' } },
  { label: 'Send to all', icon: 'groups', disabled: true },
]
</script>

<template>
  <div class="flex items-center gap-3">
    <MSplitButton label="Send" icon="send" variant="filled" size="md" :items="items" @click="mode = 'now'" />
    <span class="text-body-medium text-on-surface-variant">{{ mode ?? 'nothing yet' }}</span>
  </div>
</template>
```

### Advanced: custom menu content with `close()`

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSplitButton, MButton } from '@m3ui-vue/m3ui-vue'

const format = ref<'pdf' | 'csv'>('pdf')

const downloads = ref(0)

function download() {
  downloads.value += 1
}
</script>

<template>
  <MSplitButton :label="`Download ${format.toUpperCase()} (${downloads})`" icon="download" color="tertiary" @click="download">
    <template #menu="{ close }">
      <div class="flex min-w-56 flex-col gap-1 rounded-xl bg-surface-container p-2 shadow-elevation-2">
        <MButton
          variant="text"
          content-color="on-surface"
          @click="format = 'pdf'; close()"
        >
          PDF {{ format === 'pdf' ? '(selected)' : '' }}
        </MButton>
        <MButton
          variant="text"
          content-color="on-surface"
          @click="format = 'csv'; close()"
        >
          CSV {{ format === 'csv' ? '(selected)' : '' }}
        </MButton>
      </div>
    </template>
  </MSplitButton>
</template>
```

### Scenario: pack with alternatives

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  onPack: () => void
  onPackAndPrint: () => void
}>()

const items = [
  { label: 'Spakuj i wydrukuj etykietę', icon: 'print', onClick: props.onPackAndPrint },
]
</script>

<template>
  <MSplitButton label="Spakuj" icon="package_2" variant="filled" size="md" :items="items" @click="onPack" />
</template>
```

## Pitfalls

- The item callback is the onClick field of each item, not an emitted event; the only emitted event is `click` of the main button (source: pkg:src/components/MSplitButton.vue:16-21; pkg:src/components/MSplitButton.vue:50).
- If you pass both `items` and the `menu` slot, the slot is ignored (source: pkg:src/components/MSplitButton.vue:241; pkg:src/components/MSplitButton.vue:270).
- Attributes land on the wrapper, not on the main button: `type`, `aria-label` or `data-testid` meant for the button must be handled differently (source: pkg:src/components/MSplitButton.vue:24; pkg:src/components/MSplitButton.vue:188).
- Any scroll outside the menu closes it, including a scroll of the page itself (inferred from source: pkg:src/components/MSplitButton.vue:171-175).
- The toggle name `menu` is "Menu" until you provide a localized `M3Locale`; screen readers in a Polish app will read an English name (source: pkg:src/composables/useLocale.ts:14).
- The main button and the toggle always have the same container and cannot be disabled separately (source: pkg:src/components/MSplitButton.vue:37-38; pkg:src/components/MSplitButton.vue:199; pkg:src/components/MSplitButton.vue:218).
- There is no `to`, `loading` or `type` prop on the main button (source: pkg:dist/api.json).
- Because the component is a fragment with `inheritAttrs: false`, `class` or `style` land only on the wrapper `div` (`$attrs` is bound on it); a `w-full` there widens the wrapper but the buttons keep their content width (source: pkg:src/components/MSplitButton.vue:24; pkg:src/components/MSplitButton.vue:188).
- `@click` is the declared event `click` and fires only for the main button (it is emitted explicitly; the toggle has its own handler). The `MouseEvent` is passed through (source: pkg:src/components/MSplitButton.vue:50; pkg:src/components/MSplitButton.vue:201; pkg:src/components/MSplitButton.vue:220).
- Outside-click closing listens to `mousedown` on `document`, so a touch that does not generate compatibility mouse events (some pointer-only environments) may not close the menu; the menu also closes on any capture-phase `scroll` (source: pkg:src/components/MSplitButton.vue:164-180).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/buttons/MSplitButton.vue and https://m3ui.dev/components/buttons/msplitbutton
- Used by the example apps forge, mail and photo: https://m3ui.dev/examples
