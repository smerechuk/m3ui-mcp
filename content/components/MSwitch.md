---
name: MSwitch
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Switch"
  url: "https://m3.material.io/components/switch"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSwitch }
related: [MCheckbox, MRadioGroup, MListItem, MToggleButton]
keywords: [switch, toggle, on off, setting, preference, enable, disable, przełącznik, włącz, wyłącz, ustawienie, preferencja, suwak włącz wyłącz]
sources:
  - "pkg:src/components/MSwitch.vue:1-176"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:72"
  - "lib@9a05736:CHANGELOG.md:799"
  - "lib@9a05736:CHANGELOG.md:825-826"
  - "lib@9a05736:CHANGELOG.md:851-854"
  - "docs@51b7fdc:src/pages/components/inputs/MSwitch.vue"
  - "https://m3.material.io/components/switch"
verified: { by: "c02-inputs-controls", at: "2026-11-26", method: "source-read" }
---

## Summary

An on/off toggle with a 52x32 track and a thumb that grows when pressed, with an optional label, four color roles and
an optional check icon in the thumb.

## Usage

### When to use

- A setting or preference that takes effect immediately and is either on or off ("Dźwięk po skanie").
- A trailing control in a list row of settings (`MListItem`); since 1.4.2 pressing it no longer presses the whole row
  (source: lib@9a05736:CHANGELOG.md:72).

### When not to use

- A choice that is applied only after a Save or Submit: use `MCheckbox`.
- Choosing one of several values: `MRadioGroup` or `MSegmentedButton`.
- A toggled action button (bold, favorite): `MToggleButton` or `MIconButton`.
- M3 guidance: https://m3.material.io/components/switch

## Anatomy and variants

- Track 52x32px with a 2px border, a 24px thumb that shrinks to 16px when off and grows to 28px while pressed, and a 40px
  state-layer circle that trails the thumb (source: pkg:src/components/MSwitch.vue:76-94; pkg:src/components/MSwitch.vue:107-117; pkg:src/components/MSwitch.vue:129-153).
- `icon` (default `true`): shows a check in the thumb while on. `icon=false` gives M3's plain switch
  (source: pkg:src/components/MSwitch.vue:18-27; pkg:src/components/MSwitch.vue:169). There is no "off" icon.
- `color` (`primary` default, `secondary`, `tertiary`, `error`) colors the track and thumb when on; the off state ignores it:
  `outline` border and `surface-container-highest` track always, and an `outline` thumb at rest that turns `on-surface-variant` on hover, press and keyboard focus
  (source: pkg:src/components/MSwitch.vue:33-51; pkg:src/components/MSwitch.vue:132).
- The check icon uses the `on-*-container` role, a different role from the thumb fill, so it stays legible while the thumb
  recolors on hover (source: pkg:src/components/MSwitch.vue:53-62; lib@9a05736:CHANGELOG.md:799).

## Behavior

- **v-model**: the native `change` emits `update:modelValue` with `!modelValue`; the component keeps no state itself
  (source: pkg:src/components/MSwitch.vue:134-140).
- **Keyboard**: Tab focuses the native checkbox input, Space toggles it (native behavior, inferred from source: pkg:src/components/MSwitch.vue:134-140). A 2px secondary ring around the 40px
  circle shows for keyboard focus (source: pkg:src/components/MSwitch.vue:149-153).
- **Press feedback**: the label tracks `pointerdown`/`pointerup`/`pointerleave`/`pointercancel` in JS, because the thumb's
  transform is computed in script; a disabled switch never enters the pressed state
  (source: pkg:src/components/MSwitch.vue:83-94; pkg:src/components/MSwitch.vue:121-128).
- **Motion**: turning on uses a springy `cubic-bezier(0.34, 1.56, 0.64, 1)` for 320 ms (about 2px overshoot), turning off the
  M3 standard decelerate curve for 240 ms (source: pkg:src/components/MSwitch.vue:96-105). The component does not read
  `prefers-reduced-motion` (inferred from source: pkg:src/components/MSwitch.vue:1-176).
- **Disabled**: the input is disabled and the whole row is drawn at 38% opacity; no state layer or ring is rendered
  (source: pkg:src/components/MSwitch.vue:123; pkg:src/components/MSwitch.vue:138; pkg:src/components/MSwitch.vue:144).
- **Label**: the `label` prop only; there is no slot (source: pkg:src/components/MSwitch.vue:174).
- No `name`, `value`, `required` and no `ariaLabel` prop (source: pkg:dist/api.json).

## Styling

- Colors are Tailwind utilities over M3 roles, selected by `color`; retheme globally through the palette rather than
  with classes on the instance (source: pkg:src/components/MSwitch.vue:33-74).
- Layout is fixed to M3 dimensions; the vertical margin of -8px (`-my-2` on a 48px box) provides the 48px hit height
  without enlarging the row (source: pkg:src/components/MSwitch.vue:129; lib@9a05736:CHANGELOG.md:854).
- Do not set `width`/`height` on the track from outside: the thumb offset is a fixed 18px translate
  (source: pkg:src/components/MSwitch.vue:101).

## Accessibility

- The control is a visually hidden but focusable `<input type="checkbox">` without `role="switch"`, so assistive
  technology announces "checkbox, checked" rather than "switch, on" (inferred from source: pkg:src/components/MSwitch.vue:134-140). Write labels that stay clear in both readings
  ("Dźwięk po skanie", not "Włącz dźwięk").
- The name comes from the wrapping `<label>` (`label` prop). With no label there is no accessible name and no `ariaLabel`
  prop; attributes land on the root label, not the input (inferred from source: pkg:src/components/MSwitch.vue:121-140).
  Give label-less switches a nearby visible text or wrap them in a labelled row.
- Touch target: the 48px-high wrapper by 52px track, plus the clickable label text (source: pkg:src/components/MSwitch.vue:129-131).
- The check icon is decorative state; do not rely on it as the only cue (color plus thumb position carry the state).

## SSR / Nuxt

- Same markup on server and client; the pressed state starts `false` and only changes through pointer events
  (source: pkg:src/components/MSwitch.vue:83-94).
- Nuxt: auto-registered as `<MSwitch>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSwitch } from '@m3ui-vue/m3ui-vue'

const sound = ref(true)
</script>

<template>
  <MSwitch v-model="sound" label="Dźwięk po skanie" />
</template>
```

### Typical: settings list

```vue
<script setup lang="ts">
import { reactive } from 'vue'
import { MSwitch } from '@m3ui-vue/m3ui-vue'

const settings = reactive({
  sound: true,
  vibration: true,
  autoNext: false,
  lowStockAlert: true,
})
</script>

<template>
  <div class="flex flex-col gap-1">
    <MSwitch v-model="settings.sound" label="Dźwięk po skanie" />
    <MSwitch v-model="settings.vibration" label="Wibracja" icon />
    <MSwitch v-model="settings.autoNext" :icon="false" label="Następna pozycja automatycznie" />
    <MSwitch v-model="settings.lowStockAlert" color="error" label="Alert o niskim stanie" />
  </div>
</template>
```

### Advanced: switch in a list row with a persisted change

The row label and the switch both react; the switch emits `update:modelValue` once per toggle, so one handler can save.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MListItem, MSwitch } from '@m3ui-vue/m3ui-vue'

const emailAlerts = ref(false)
const saving = ref(false)

async function save(value: boolean) {
  emailAlerts.value = value
  saving.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 200)) // zastąp zapisem do API
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <MListItem title="Powiadomienia e-mail" description="Podsumowanie dnia na skrzynkę">
    <template #trailing>
      <MSwitch :model-value="emailAlerts" :disabled="saving" :icon="false" @update:model-value="save" />
    </template>
  </MListItem>
</template>
```

### Scenario: setting stored on the device, Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{ label: string }>()
const enabled = defineModel<boolean>({ default: false })
</script>

<template>
  <MSwitch v-model="enabled" :label="props.label" />
</template>
```

## Pitfalls

- Not announced as a switch (no `role="switch"`); see Accessibility.
- No `ariaLabel`: a switch without `label` has no accessible name. Use the `label` prop even in a settings row, or hide
  the text visually with a wrapper only if the row itself is the label.
- The switch cannot be "pending": while you await a server confirmation, bind `disabled` or keep the optimistic value,
  as the component will visually flip as soon as the parent updates `modelValue`.
- `icon` defaults to `true` here, unlike M3 and Compose where the default is no icon; set `icon=false` for the plain variant
  (source: pkg:src/components/MSwitch.vue:18-27).
- The thumb transition uses an overshoot curve on turn-on; do not animate the surrounding layout at the same time.

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mswitch
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MSwitch.vue
- Used by example apps: roadmap, circuits, flick, desktop, shifts, store (settings, filters, task editor).
