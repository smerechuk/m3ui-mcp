---
id: settings-page
title: "Settings page"
devices: [phone, tablet, desktop]
components: [MTopAppBar, MSection, MList, MListGroup, MListItem, MSwitch, MSegmentedButton, MSelect, MButton, MDivider]
composables: [useToast]
guidelines: [interaction-states, accessibility, layout-adaptive]
keywords: [settings, preferences, switch, toggle, segmented button, list, options, profile]
sources:
  - "https://m3.material.io/components/lists/overview"
  - "https://m3.material.io/components/switch/overview"
  - "https://m3.material.io/components/segmented-buttons/overview"
  - "pkg:src/components/MList.vue:15-42"
  - "pkg:src/components/MListItem.vue:2-17"
  - "pkg:src/components/MListItem.vue:335-364"
  - "pkg:src/components/MListItem.vue:537-549"
  - "pkg:src/components/MSwitch.vue:248-280"
  - "pkg:src/components/MListGroup.vue:2-9"
  - "pkg:src/components/MSwitch.vue:248-251"
  - "pkg:src/components/MSegmentedButton.vue:11-31"
  - "pkg:src/components/MSegmentedButton.vue:53-83"
  - "pkg:src/components/MSelect.vue:32-74"
  - "pkg:src/components/MSection.vue:2-12"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## When

Use it for per-user or per-device preferences that change how the app behaves and are applied at once: scanner feedback, keep-screen-on, start screen, appearance, language of the interface, sign out. Each setting is a row with a label, an optional description and one control.

Do not use it for data entry that has to be saved as a whole (a company profile is a form: `form-validation`), and do not hide a setting that people need during work (scanner sound) three screens deep.

## Components

- `MTopAppBar`: the title and a back arrow.
- `MSection`: a titled group with optional subtitle, actions and divider (source: pkg:src/components/MSection.vue:2-12).
- `MList` (`segmented` gives each row its own rounded background, `dividers` draws lines) and `MListItem` (`title`, `subtitle`, `icon`, `trailing="switch"` with `v-model:trailing-value`, `to`) (source: pkg:src/components/MList.vue:15-42; pkg:src/components/MListItem.vue:2-17).
- `MListGroup` (`title`, `inset`): the alternative to one `MSection` per group when all settings live in one `MList`: each group is a titled nested list, and in a `segmented` list a rounded block of its own, like the grouped cards of Android settings (source: pkg:src/components/MListGroup.vue:2-9).
- `MSwitch`: a native checkbox drawn as a switch, `label`, `color`, `icon` (source: pkg:src/components/MSwitch.vue:248-280).
- `MSegmentedButton`: two to five options of one choice (`options` with `{ value, label, icon }`, `v-model`) (source: pkg:src/components/MSegmentedButton.vue:11-31).
- `MSelect`: one choice from many, `mode="modal"` on a phone.
- `MButton`, `MDivider`: sign out and separators. `useToast`: feedback for settings that take a moment.

## M3 guideline

Settings are a list of rows: the label on the left, the control on the right, a switch for on/off, with the effect applied immediately and no Save button (source: https://m3.material.io/components/lists/overview; https://m3.material.io/components/switch/overview). A segmented button fits a small set of related options (source: https://m3.material.io/components/segmented-buttons/overview). Group rows under short headings and do not repeat the heading in each label. M3UI has the rows (`MListItem` with a trailing switch), but it has no settings component and no persistence: you decide where the values live.

## Code

### Device and user preferences with a stored object (Nuxt)

```ts
// app/composables/useMySettings.ts
export interface MySettings {
  vibrate: boolean
  sound: boolean
  keepAwake: boolean
  startScreen: 'work' | 'baskets'
}

const DEFAULTS: MySettings = { vibrate: true, sound: true, keepAwake: true, startScreen: 'work' }

// Cookie (not localStorage): the server knows the settings on the first render, without flashing.
// In production, validate the stored data with a schema (e.g. Zod safeParse) to avoid errors after structure changes.
export function useMySettings() {
  const stored = useCookie<Partial<MySettings>>('my-settings', { default: () => ({}), maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const settings = computed<MySettings>(() => ({ ...DEFAULTS, ...stored.value }))

  function set<K extends keyof MySettings>(key: K, value: MySettings[K]) {
    stored.value = { ...stored.value, [key]: value }
  }

  return { settings, set }
}
```

```vue
<!-- nuxt -->
<script setup lang="ts">
definePageMeta({ title: 'Settings' })

const { settings, set } = useMySettings()
const router = useRouter()
const startOptions = [
  { value: 'work', label: 'Work', icon: 'task_alt' },
  { value: 'baskets', label: 'Baskets', icon: 'shopping_basket' }
]
</script>

<template>
  <div class="mx-auto flex max-w-2xl flex-col gap-6 pb-8">
    <MTopAppBar title="Settings" navigation-icon="arrow_back" navigation-label="Back" @navigation="router.back()" />

    <MSection title="Scanner" class="px-4">
      <MList :segmented="true">
        <MListItem
          icon="vibration"
          title="Vibrate after a scan"
          subtitle="A short vibration on a valid code"
          trailing="switch"
          :trailing-value="settings.vibrate"
          @update:trailing-value="set('vibrate', $event)"
        />
        <MListItem
          icon="volume_up"
          title="Sound after a scan"
          trailing="switch"
          :trailing-value="settings.sound"
          @update:trailing-value="set('sound', $event)"
        />
        <MListItem
          icon="brightness_high"
          title="Keep the screen on"
          subtitle="While working at the station"
          trailing="switch"
          :trailing-value="settings.keepAwake"
          @update:trailing-value="set('keepAwake', $event)"
        />
      </MList>
    </MSection>

    <MSection title="Start screen" class="px-4">
      <MSegmentedButton
        :model-value="settings.startScreen"
        :options="startOptions"
        @update:model-value="set('startScreen', $event as 'work' | 'baskets')"
      />
    </MSection>

    <MSection title="Appearance" class="px-4">
      <MList :segmented="true">
        <MListItem icon="palette" title="Theme, palette and contrast" to="/settings/appearance" trailing="icon" trailing-icon="chevron_right" />
      </MList>
    </MSection>

    <div class="px-4">
      <MDivider class="mb-4" />
      <MButton variant="outlined" color="error" icon="logout" @click="navigateTo('/logout')">Sign out</MButton>
    </div>
  </div>
</template>
```

### Rows whose switch has an accessible name (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const { settings, set } = useMySettings()
</script>

<template>
  <div class="flex flex-col gap-2 p-4">
    <!-- label on MSwitch gives the switch an accessible name and extends the click target to the label text -->
    <MSwitch :model-value="settings.vibrate" label="Vibrate after a scan" @update:model-value="set('vibrate', $event)" />
    <MSwitch :model-value="settings.sound" label="Sound after a scan" @update:model-value="set('sound', $event)" />
  </div>
</template>
```

### Plain Vue with a choice from many (modal select)

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MList, MListItem, MSelect } from '@m3ui-vue/m3ui-vue'

const sound = ref(true)
const printer = ref<string | null>('zebra-1')
const printers = [
  { label: 'Zebra ZD421 (packing room)', value: 'zebra-1' },
  { label: 'Zebra ZD421 (warehouse)', value: 'zebra-2' }
]
</script>

<template>
  <MList>
    <MListItem title="Sound" trailing="switch" :trailing-value="sound" @update:trailing-value="sound = $event" />
  </MList>
  <div class="p-4">
    <MSelect v-model="printer" label="Label printer" :options="printers" mode="modal" />
  </div>
</template>
```

## Phone

One column, full-width rows of 56 px (72 px with a subtitle), the control at the right end. Put the most frequently toggled settings first. The switch itself is 52 by 32 px (a 48 px high touch area) (source: pkg:src/components/MSwitch.vue:259-275); the row does not toggle on a tap outside the switch, so touch users must hit the control directly. If a larger hit target is needed, use the `MSwitch` with `label` variant, whose label is part of the same `<label>` and toggles it.

## Wide window

Keep the form-like column narrow (`max-w-2xl`) in the middle of the content area, or put two columns with a left list of categories and the settings on the right (`list-detail-adaptive` recipe). Do not stretch rows across the whole window: a switch 1400 px away from its label is hard to follow. On a wide window use `MSegmentedButton` and `MSelect` with the docked mode.

## Pitfalls

- Only the switch toggles. A click on the row of an `MListItem` with `trailing="switch"` emits `click`, but nothing flips the value (source: pkg:src/components/MListItem.vue:335-364). Do not toggle in `@click` as well, or a click on the switch (which also bubbles to the row) toggles twice.
- `MSwitch` renders a visually hidden `<input type="checkbox" role="switch">` inside a `<label>` root, and takes its accessible name only from its own `label` prop (an `aria-label` you pass lands on the `<label>`, not on the input). It has `name`, `required`, `rules`, `error`/`errorLabel` and a `blur` event too. The switch that `MListItem trailing="switch"` renders is a bare `<MSwitch>` without `label`, so it has no accessible name even though the row shows a title (inferred from source: pkg:src/components/MSwitch.vue:248-280; pkg:src/components/MListItem.vue:543-544). Use the `MSwitch label` variant on screens where this matters.
- `trailing-value` is a controlled value: you must write the new value back in `@update:trailing-value`, or the switch snaps back.
- `MSegmentedButton` marks segments with `aria-pressed` inside a `role="group"`, not as radios (source: pkg:src/components/MSegmentedButton.vue:53-83). Give the group a heading near it so it has context. Its `v-model` value type follows the option values, so cast in the handler as above, or type the options.
- Do not store a setting in several places. A cookie read by the server avoids a flash of the wrong value, but then keep the object small (a cookie is sent with every request).
- Reading a cookie default of `{}` and merging `DEFAULTS` at read time (as `useMySettings` does) means adding a new setting later does not break stored values.
- Theme, palette and contrast belong to the library (`useTheme`, `useColorPalette`) and have their own storage: use the `theme-palette-contrast` recipe instead of duplicating them in this object.
