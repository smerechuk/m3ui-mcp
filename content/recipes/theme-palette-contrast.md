---
id: theme-palette-contrast
title: "Theme, palette and contrast switch with persistence in the Nuxt module"
devices: [phone, tablet, desktop]
components: [MSegmentedButton, MSection, MColorPicker, MButton, MTopAppBar]
composables: [useTheme, useColorPalette, useDebounce, seedFromImage]
guidelines: [dark-mode-and-contrast, dynamic-color-and-palettes, color]
keywords: [theme, dark mode, palette, contrast, high contrast, seed color, dynamic color, brand color, persistence, cookie, theme switch]
sources:
  - "https://m3.material.io/styles/color/system/how-the-system-works"
  - "https://m3.material.io/styles/color/dynamic-color/overview"
  - "https://m3.material.io/foundations/designing/color-contrast"
  - "pkg:src/composables/useTheme.ts:6-81"
  - "pkg:src/composables/_themeTransition.ts:41-47"
  - "pkg:src/composables/useColorPalette.ts:105-136"
  - "pkg:src/composables/useColorPalette.ts:217-242"
  - "pkg:src/composables/useColorPalette.ts:269-319"
  - "pkg:src/plugin.ts:41-71"
  - "pkg:src/components/MSegmentedButton.vue:53-83"
  - "pkg:src/components/MColorPicker.vue:199"
  - "pkg:package.json:100-101"
  - "nuxt:dist/module.d.mts:24-60"
  - "nuxt:dist/runtime/plugin.js:20-35"
  - "nuxt:dist/runtime/plugin.js:44-51"
verified:
  by: "B8"
  at: "2026-11-27"
  method: source-read
---

## When

Use it for one "Appearance" screen where a person picks light, dark or system theme, a palette (or a brand color) and a contrast level. Supporting both dark mode and higher contrast levels improves legibility across dim and bright lighting environments, while a custom seed color keeps brand identity consistent.

Do not build it for a single on/off dark mode toggle in a top bar (`useTheme().cycle()` is enough), and do not repeat these controls on the other screens: put one link to this screen in the settings page (see `settings-page`).

## Components

- `useTheme()` (Nuxt: `useM3Theme()`): `theme` (`'light' | 'dark' | 'system'`) and `cycle()`. It toggles the `dark` class on `<html>` and stores the choice in localStorage and a cookie (source: pkg:src/composables/useTheme.ts:23-32; pkg:src/composables/useTheme.ts:59-65).
- `useColorPalette()` (Nuxt: `useM3ColorPalette()`): `palette`, `palettes` (a list of `{ id, label, seed }`), `set(id)`, `setSeed(hex, options?)`, `seed`, `contrast`, `activeContrast`, `setContrast(level)`, `persistPalette`, `setPersistPalette(on)` (source: pkg:src/composables/useColorPalette.ts:269-319).
- `MSegmentedButton`: three to four options of one choice; used for the theme and for the contrast level (source: pkg:src/components/MSegmentedButton.vue:53-83).
- `MColorPicker`: the brand color field; it emits on every move of the pointer while picking (source: pkg:src/components/MColorPicker.vue:199).
- `seedFromImage(file)`: a seed color from a logo, browser only. `useDebounce`: so a picker does not regenerate a scheme per pixel.
- Module options in `nuxt.config.ts` (`m3ui`): `cookies` and `themeScript` (both default `true`), `palette`, `contrast`, `themeColor`, `persistPalette` (source: nuxt:dist/module.d.mts:24-60; pkg:src/plugin.ts:41-71).

## M3 guideline

M3 colors come from roles that exist in a light and a dark scheme and in three contrast levels (standard, medium, high), so a screen built from roles needs no per-theme styling. Dynamic color derives the whole scheme from one source color; the user's own choice of contrast level must be respected, and "system" is a valid default (source: https://m3.material.io/styles/color/system/how-the-system-works; https://m3.material.io/styles/color/dynamic-color/overview; https://m3.material.io/foundations/designing/color-contrast). M3UI implements all three: `.dark` on `<html>`, `data-contrast` on `<html>`, `data-palette` for named palettes, and a generated stylesheet for a seed (source: pkg:src/composables/useColorPalette.ts:133-148; pkg:src/composables/useColorPalette.ts:228-236).

## Code

### Module configuration, so the server renders the user's choice (Nuxt)

```ts
// nuxt.config.ts (fragment)
export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt'],
  css: [
    // For medium and high contrast of built-in palettes; the module adds only the base stylesheet.
    '@m3ui-vue/m3ui-vue/palettes-contrast'
  ],
  m3ui: {
    // Cookies and the <head> script are on by default: the server knows theme, palette and contrast,
    // so a UI using useM3Theme() needs no <ClientOnly> and does not flash the wrong scheme.
    cookies: true,
    themeScript: true,
    contrast: 'system',
    // Browser toolbar in the app bar's color (PWA; Chrome in dark tab mode ignores it).
    themeColor: 'surface'
  }
})
```

### The appearance screen (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
definePageMeta({ title: 'Appearance' })

const router = useRouter()
const { theme } = useM3Theme()
const { palette, palettes, set, setContrast, contrast, setSeed } = useM3ColorPalette()

const themeOptions = [
  { value: 'light', label: 'Light', icon: 'light_mode' },
  { value: 'dark', label: 'Dark', icon: 'dark_mode' },
  { value: 'system', label: 'System', icon: 'brightness_auto' }
]
const contrastOptions = [
  { value: 'standard', label: 'Standard' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'system', label: 'System' }
]

// Theme change: the segment value is a union type, the `theme` ref accepts only three strings.
function pickTheme(value: string | number | (string | number)[]) {
  theme.value = value as 'light' | 'dark' | 'system'
}
</script>

<template>
  <div class="mx-auto flex max-w-2xl flex-col gap-6 pb-8">
    <MTopAppBar title="Appearance" navigation-icon="arrow_back" navigation-label="Back" @navigation="router.back()" />

    <MSection title="Theme" class="px-4">
      <MSegmentedButton :model-value="theme" :options="themeOptions" @update:model-value="pickTheme" />
    </MSection>

    <MSection title="Contrast" subtitle="Higher contrast makes reading easier in dim and in bright light." class="px-4">
      <MSegmentedButton
        :model-value="contrast"
        :options="contrastOptions"
        @update:model-value="setContrast($event as 'standard' | 'medium' | 'high' | 'system')"
      />
    </MSection>

    <MSection title="Palette" class="px-4">
      <ul class="grid grid-cols-4 gap-3 sm:grid-cols-6">
        <li v-for="item in palettes" :key="item.id" class="flex flex-col items-center gap-1">
          <button
            type="button"
            class="size-12 rounded-full border-2 outline-none focus-visible:ring-2 focus-visible:ring-primary"
            :class="palette === item.id ? 'border-primary' : 'border-outline-variant'"
            :style="{ backgroundColor: item.seed }"
            :aria-pressed="palette === item.id"
            :aria-label="item.label"
            @click="set(item.id)"
          />
          <span class="text-label-small text-on-surface-variant">{{ item.label }}</span>
        </li>
      </ul>
    </MSection>
  </div>
</template>
```

### Company brand color: a seed from a picker and from a logo (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
import { seedFromImage } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ brandColor: string | null }>()
const emit = defineEmits<{ save: [color: string] }>()

const { seed, setSeed, setPersistPalette } = useM3ColorPalette()
// MColorPicker needs a color string: the saved color, the active seed, or M3's baseline purple
const color = ref(props.brandColor ?? seed.value?.seed ?? '#6750a4')
const failed = ref(false)

// The company color comes from the database, not the device: the library must not persist it in localStorage.
onMounted(() => {
  setPersistPalette(false)
  if (props.brandColor) void setSeed(props.brandColor)
})

// MColorPicker reports a change on every pointer move; generate the scheme only after the input settles.
const { debounced: applySeed } = useM3Debounce((value: string) => { void setSeed(value) }, 250)

function onPick(value: string) {
  color.value = value
  applySeed(value)
}

async function onLogo(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  failed.value = false
  try {
    const seed = await seedFromImage(file)
    onPick(seed)
  }
  catch {
    failed.value = true
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <MColorPicker
      :model-value="color"
      label="Brand colour"
      hint="The whole scheme comes from this colour: light, dark and the contrast levels."
      @update:model-value="onPick"
    />
    <label class="flex flex-col gap-1 text-label-large text-on-surface">
      Or pick a logo
      <input type="file" accept="image/*" class="text-body-medium" @change="onLogo">
    </label>
    <p v-if="failed" role="alert" class="text-body-small text-error">Could not read a colour from this file.</p>
    <MButton :disabled="!color" @click="emit('save', color)">Save for the company</MButton>
  </div>
</template>
```

### Plain Vue

```vue
<script setup lang="ts">
import { MSegmentedButton, useTheme } from '@m3ui-vue/m3ui-vue'

const { theme } = useTheme()
const options = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' }
]
</script>

<template>
  <MSegmentedButton
    :model-value="theme"
    :options="options"
    @update:model-value="theme = $event as 'light' | 'dark' | 'system'"
  />
</template>
```

### Brand color in plain Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MColorPicker, useColorPalette, useDebounce } from '@m3ui-vue/m3ui-vue'

const { seed, setSeed } = useColorPalette()
// MColorPicker needs a color string: start from the active seed, or from M3's baseline purple when there is none yet
const color = ref(seed.value?.seed ?? '#6750a4')

// The picker reports every pointer move; build the scheme only once the input settles
const { debounced: applySeed } = useDebounce((value: string) => { void setSeed(value) }, 250)

function onPick(value: string) {
  color.value = value
  applySeed(value)
}
</script>

<template>
  <MColorPicker :model-value="color" label="Brand colour" @update:model-value="onPick" />
</template>
```

The Nuxt example above works the same in plain Vue with these imports (`useColorPalette`, `useDebounce`) in place of the auto-imported `useM3ColorPalette` and `useM3Debounce`.

## Phone

One column, each group a heading and one control; the segmented buttons are 40 px high by default and stretch with the row, which is enough for a thumb. Four palette swatches per row at 48 px keep the touch target. Link to the appearance screen from the settings page rather than cluttering primary task screens. Rely on clear icons in the theme segments so switching light/dark mode works at a glance.

## Wide window

The same page in a column of `max-w-2xl`, six swatches per row. Next to the form, a live preview of a card or a list row shows the effect; the screen itself already is the preview, because the theme change animates over 250 ms and applies at once (source: pkg:src/composables/_themeTransition.ts:41-47). In multi-user apps, keep workspace-wide brand color settings separate from personal theme and contrast preferences so an admin does not overwrite team branding while adjusting personal display settings.

## Pitfalls

- The library stores its choices in `localStorage` and cookies automatically (theme, palette, seed, contrast); do not duplicate those values in a separate app store. A shared workspace or account brand color belongs in your backend database and is applied at startup with `setSeed` after `setPersistPalette(false)`, as in the third example (source: pkg:src/composables/useColorPalette.ts:290-293).
- Medium and high contrast of a built-in palette do nothing until `@m3ui-vue/m3ui-vue/palettes-contrast` is in your CSS; a seed palette is regenerated at the level instead (source: pkg:src/composables/useColorPalette.ts:105-136; pkg:package.json:100-101).
- A seed cannot be generated before the first paint: on the first visit the baseline palette shows until the app loads, later visits use the cached CSS (see `themeInitScript`). Prefer a named palette for the first screen of a new device, or accept one flash.
- `setSeed` is asynchronous and the last request wins; calling it for every pointer move queues many generations. Debounce it (`useM3Debounce` fixes `ms` at creation, so create it once in `setup`).
- `set(id)` after `setSeed` switches back to the named palette, while `seed` keeps the last seed so the picker can offer it again (source: pkg:src/composables/useColorPalette.ts:281-288).
- `contrast` can be `'system'`; use `activeContrast` for the level in effect. On the server `system` is read as standard, because the server cannot know the OS preference (source: pkg:src/composables/useColorPalette.ts:304-314).
- `MSegmentedButton` emits the option value typed by its generic; cast in the handler as in the examples or type the options.
- A palette swatch drawn with `:style` from `item.seed` is dynamic data, whereas UI styling throughout templates should use M3 semantic color tokens rather than hard-coded HEX literals.
- `themeColor` is off by default and, when set, the library owns the `theme-color` meta tag (source: pkg:src/plugin.ts:61-68).
