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
keywords: [switch, toggle, on off, setting, preference, enable, disable]
sources:
  - "pkg:src/components/MSwitch.vue:1-398"
  - "pkg:dist/api.json"
  - "lib@cdd6293:CHANGELOG.md:927"
  - "lib@cdd6293:CHANGELOG.md:1654"
  - "lib@cdd6293:CHANGELOG.md:1680-1681"
  - "lib@cdd6293:CHANGELOG.md:1706-1709"
  - "docs@e5c48b9:src/pages/components/inputs/MSwitch.vue"
  - "https://m3.material.io/components/switch"
  - "pkg:src/composables/_splitAttrs.ts"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "source-read" }
---

## Summary

An on/off toggle with a 52x32 track and a thumb that grows when pressed, with an optional label, four color roles and
an optional check icon in the thumb.

## Usage

### When to use

- A setting or preference that takes effect immediately and is either on or off ("Sound after a scan").
- A trailing control in a list row of settings (`MListItem`); since 1.4.2 pressing it no longer presses the whole row
  (source: lib@cdd6293:CHANGELOG.md:927).

### When not to use

- A choice that is applied only after a Save or Submit: use `MCheckbox`.
- Choosing one of several values: `MRadioGroup` or `MSegmentedButton`.
- A toggled action button (bold, favorite): `MToggleButton` or `MIconButton`.
- M3 guidance: https://m3.material.io/components/switch

## Anatomy and variants

- Track 52x32px with a 2px border, a 24px thumb that shrinks to 16px when off and grows to 28px while pressed or dragged, and a 40px state-layer circle that trails the thumb (source: pkg:src/components/MSwitch.vue:165-172; pkg:src/components/MSwitch.vue:249-278; pkg:src/components/MSwitch.vue:301-389).
- `description` (since 1.11.0): a second line under the label in `text-body-medium text-on-surface-variant`, linked to the input with `aria-describedby` (source: pkg:src/components/MSwitch.vue:33-34; pkg:src/components/MSwitch.vue:107; pkg:src/components/MSwitch.vue:391-393; lib@cdd6293:CHANGELOG.md:696).
- `icon` (default `true`): shows a check in the thumb while on. `icon=false` gives M3's plain switch (source: pkg:src/components/MSwitch.vue:37-42; pkg:src/components/MSwitch.vue:383). There is no "off" icon.
- `color` (`primary` default, `secondary`, `tertiary`, `error`) colors the track and thumb when on; the off state ignores it: `outline` border and `surface-container-highest` track always, and an `outline` thumb at rest that turns `on-surface-variant` on hover, press and keyboard focus (source: pkg:src/components/MSwitch.vue:110-129; pkg:src/components/MSwitch.vue:317).
- The check icon uses the `on-*-container` role, a different role from the thumb fill, so it stays legible while the thumb recolors on hover (source: pkg:src/components/MSwitch.vue:131-142; lib@cdd6293:CHANGELOG.md:1654).
- Validation props (`required`, `rules`, `validateOn`, `validateDebounce`, `error`, `errorLabel`, `name`) work as on the other form fields; the error message shows beside the label (source: pkg:src/components/MSwitch.vue:53-66; pkg:src/components/MSwitch.vue:85-98; pkg:src/components/MSwitch.vue:391-396).

## Behavior

- **v-model**: the native `change` emits `update:modelValue` with `!modelValue`; the component keeps no state itself (source: pkg:src/components/MSwitch.vue:323-335).
- **Drag the thumb** (since 1.10.0, Compose's `Switch` since its November release): press the track and move more than 8px to start dragging; the thumb follows the pointer between the two ends (18px of travel, mirrored on a `dir="rtl"` page) at its 28px pressed size. On release it settles to the closer end, or, when flung faster than 125 px/s, to the end it was flung toward, and emits `update:modelValue` only if that differs from the current value. The click that follows a drag is swallowed, so it does not toggle again. A plain click or tap still toggles through the label (source: pkg:src/components/MSwitch.vue:180-238; pkg:src/components/MSwitch.vue:240-266; lib@cdd6293:CHANGELOG.md:736).
- **Keyboard**: Tab focuses the native checkbox input, Space toggles it (native behavior). A 2px secondary ring around the 40px circle shows for keyboard focus (source: pkg:src/components/MSwitch.vue:323-338; pkg:src/components/MSwitch.vue:355-360).
- **Press feedback**: the label tracks `pointerdown`/`pointerup`/`pointerleave`/`pointercancel` in JS, because the thumb's transform is computed in script; a disabled switch never enters the pressed state. A press ripple (centered in the 40px circle) was added in 1.10.0 (source: pkg:src/components/MSwitch.vue:172-178; pkg:src/components/MSwitch.vue:291-300; pkg:src/components/MSwitch.vue:347-354; lib@cdd6293:CHANGELOG.md:758).
- **State layer**: 8% on hover, 10% while pressed and on keyboard focus (12% pressed before 1.10.0) (source: pkg:src/components/MSwitch.vue:341-346; lib@cdd6293:CHANGELOG.md:757).
- **Motion**: turning on uses a springy `cubic-bezier(0.34, 1.56, 0.64, 1)` for 320 ms (about 2px overshoot), turning off the M3 standard decelerate curve for 240 ms; while dragging the thumb has no transition. The component does not read `prefers-reduced-motion` (source: pkg:src/components/MSwitch.vue:240-278).
- **Disabled**: the input is disabled and the whole row is drawn at 38% opacity; no state layer or ring is rendered (source: pkg:src/components/MSwitch.vue:193-196; pkg:src/components/MSwitch.vue:294; pkg:src/components/MSwitch.vue:342-360).
- **Label**: the `label` prop only; there is no slot (source: pkg:src/components/MSwitch.vue:391-396).
- Events: `update:modelValue` and `blur`. Exposed: `validate()` and `resetValidation()` (source: pkg:src/components/MSwitch.vue:71; pkg:src/components/MSwitch.vue:280-285).

## Styling

- Colors are Tailwind utilities over M3 roles, selected by `color`; retheme globally through the palette rather than with classes on the instance (source: pkg:src/components/MSwitch.vue:110-163).
- Layout is fixed to M3 dimensions; the vertical margin of -8px (`-my-2` on a 48px box) provides the 48px hit height without enlarging the row (source: pkg:src/components/MSwitch.vue:301; lib@cdd6293:CHANGELOG.md:1709).
- Do not set `width`/`height` on the track from outside: the thumb offset is a fixed 18px translate (source: pkg:src/components/MSwitch.vue:183; pkg:src/components/MSwitch.vue:259).
- **Root and attributes**: the root is `<label class="group inline-flex gap-3 select-none">` (`items-start` while an error or description shows, otherwise `items-center`). Since 1.11.0 `class`, `style` and `data-*` stay on it and every other attribute (`id`, `aria-label`, native listeners) goes to the `<input>`. The label text, the description and the error are in one `flex-col` span to the right of the track; the label has no `truncate` or width limit and wraps with the parent (source: pkg:src/components/MSwitch.vue:23; pkg:src/components/MSwitch.vue:291-300; pkg:src/components/MSwitch.vue:324; pkg:src/components/MSwitch.vue:391-396).
- **Native forms**: the `<input type="checkbox">` gets `name` and `required` as real attributes, but has no `value`, so a native `<form>` submit sends `on` when it is checked. `required` here is the native attribute (it blocks a native submit when off) plus the asterisk; inside an `MForm` or with `rules` it also validates the value (source: pkg:src/components/MSwitch.vue:323-332).

## Accessibility

- The control is a visually hidden but focusable `<input type="checkbox" role="switch">`, so assistive technology announces "switch, on/off" (source: pkg:src/components/MSwitch.vue:323-331). While it has an error it also sets `aria-invalid` and points `aria-describedby` at the message (source: pkg:src/components/MSwitch.vue:332-334).
- The name comes from the wrapping `<label>` (`label` prop). With no label there is no `ariaLabel` prop, but since 1.11.0 an `aria-label` attribute reaches the input; better still, give label-less switches a nearby visible text or wrap them in a labelled row (source: pkg:src/components/MSwitch.vue:291-397; pkg:src/composables/_splitAttrs.ts:3-11).
- Touch target: the 48px-high wrapper by 52px track, plus the clickable label text (source: pkg:src/components/MSwitch.vue:301-316).
- Dragging is a pointer-only extra: keyboard and screen-reader users toggle with Space (source: pkg:src/components/MSwitch.vue:323-338).
- The check icon is decorative state; do not rely on it as the only cue (color plus thumb position carry the state).

## SSR / Nuxt

- Hydration-safe: same markup on server and client. Setup has no `Date`, `Math.random`, `window` or `navigator`; the pressed and drag state start `false`/`null` and change only through pointer events, and `isRtl()` is called inside the pointer handler, not while rendering (source: pkg:src/components/MSwitch.vue:172-178; pkg:src/components/MSwitch.vue:189-195; pkg:src/components/MSwitch.vue:240-266).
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
  <MSwitch v-model="sound" label="Sound after a scan" />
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
    <MSwitch v-model="settings.sound" label="Sound after a scan" />
    <MSwitch v-model="settings.vibration" label="Vibration" icon />
    <MSwitch v-model="settings.autoNext" :icon="false" label="Go to the next item automatically" />
    <MSwitch v-model="settings.lowStockAlert" color="error" label="Low stock alert" />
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
    await new Promise(resolve => setTimeout(resolve, 200)) // replace with a save to the API
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <MListItem title="Email notifications" description="A daily summary in your inbox">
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

- A drag that starts on the thumb ends with the click swallowed: if you listen to `@click` on the switch for side effects, a drag will not fire it, only `update:modelValue` (source: pkg:src/components/MSwitch.vue:211-238; pkg:src/components/MSwitch.vue:299).
- No `ariaLabel`: a switch without `label` has no accessible name. Use the `label` prop even in a settings row, or hide
  the text visually with a wrapper only if the row itself is the label.
- The switch cannot be "pending": while you await a server confirmation, bind `disabled` or keep the optimistic value,
  as the component will visually flip as soon as the parent updates `modelValue`.
- `icon` defaults to `true` here, unlike M3 and Compose where the default is no icon; set `icon=false` for the plain variant
  (source: pkg:src/components/MSwitch.vue:37-42).
- The thumb transition uses an overshoot curve on turn-on; do not animate the surrounding layout at the same time.

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mswitch
- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MSwitch.vue
- Used by example apps: roadmap, circuits, clock, flick, desktop, shifts, store (settings, filters, task editor).
