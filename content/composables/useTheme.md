---
name: useTheme
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Theme }
ssr: caveats
since: "0.1.0"
related: [useColorPalette, createM3UI, themeInitScript, useThemeTokens, MIconButton, MSegmentedButton]
keywords: [theme, dark mode, light mode, system theme, color scheme, toggle, cycle, prefers-color-scheme, isdark, is dark mode, effective theme]
sources:
  - "pkg:src/composables/useTheme.ts"
  - "pkg:src/composables/_storageKeys.ts"
  - "pkg:src/composables/_ssrState.ts"
  - "pkg:src/composables/_themeTransition.ts"
  - "nuxt:dist/module.mjs"
  - "nuxt:dist/runtime/plugin.js"
  - "pkg:src/styles/theme.css"
  - "pkg:src/__tests__/useTheme.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "lib@ed784d6:CHANGELOG.md"
  - "docs@a6729cf:src/pages/composables/useTheme.vue"
  - "https://m3ui.dev/composables/usetheme.md"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "test-read" }
---

## Summary

Light, dark or system colour scheme as one shared ref: `theme` is `'light' | 'dark' | 'system'`, and the library applies it as the `dark` class on `<html>`; `isDark` (since 1.11.0) says which scheme is actually showing, and `cycle()` steps through the three values (source: pkg:src/composables/useTheme.ts:6; pkg:src/composables/useTheme.ts:24-39; pkg:src/composables/useTheme.ts:70-80; lib@ed784d6:CHANGELOG.md:55).

## Usage

- Use it for the one control that lets the user pick the colour scheme (switch, segmented button, menu item). Palette and contrast are separate: see `useColorPalette`.
- Dark mode is the `dark` class on `<html>`, and Tailwind's `dark:` variant is wired to it (`.dark` or any descendant of it) (source: pkg:src/styles/theme.css:5).
- Read the token values for a canvas or chart with `useThemeTokens`, not by checking `theme`, because `system` resolves through the OS preference (inferred from source: pkg:src/composables/useTheme.ts:28-30).

## Returns

| Field | Meaning |
|---|---|
| `theme` | `Ref<'light' \| 'dark' \| 'system'>`. Assign to it to switch; the change is applied, stored and animated (source: pkg:src/composables/useTheme.ts:59-65) |
| `isDark` | `ComputedRef<boolean>` (since 1.11.0): the scheme actually showing, with `system` resolved against the OS preference and kept current when the OS switches. On the server only an explicit `initialState.theme` of `'dark'` gives `true`; `system` renders light there (source: pkg:src/composables/useTheme.ts:24-39; pkg:src/composables/useTheme.ts:76-79) |
| `cycle()` | `light` → `dark` → `system` → `light` (source: pkg:src/composables/useTheme.ts:70-74; pkg:src/__tests__/useTheme.test.ts:43-53) |

## Lifecycle and SSR

- The ref is module-level, so every caller shares one value. It is read from `localStorage` (key `m3-theme`, or `<storagePrefix>-m3-theme`), falling back to the cookie `createM3UI({ cookies })` keeps, then `'system'` (source: pkg:src/composables/useTheme.ts:14-22; pkg:src/composables/_storageKeys.ts:17-19).
- In the browser the stored theme is applied as soon as the module loads, before any component mounts and without animation (source: pkg:src/composables/useTheme.ts:41-42).
- Each `useTheme()` call registers a `watchEffect` that writes the value to `localStorage` and to the cookie (the cookie only when `cookies` is enabled), and applies it; later changes that flip light/dark go through the theme transition (source: pkg:src/composables/useTheme.ts:32-34; pkg:src/composables/useTheme.ts:59-65; pkg:src/composables/_ssrState.ts:75-80).
- While `theme` is `system`, a `prefers-color-scheme` listener re-applies it on OS changes. The listener is added in `onMounted` and removed in `onUnmounted`, so call the composable from a component's `setup` (source: pkg:src/composables/useTheme.ts:53-68).
- On the server nothing is read or applied: with no `initialState` the returned ref is the shared module ref (`'system'`); with `createM3UI({ initialState: { theme } })` the server returns that theme, and during hydration the first render uses it too, then switches to the live value once mounted (source: pkg:src/composables/useTheme.ts:10-15; pkg:src/composables/useTheme.ts:76-77; pkg:src/composables/_ssrState.ts:26-41; pkg:src/__tests__/ssr.test.ts:136-140).
- In Nuxt, `themeInitScript` (module option `themeScript`, default on) puts the `dark` class on `<html>` before the first paint, so the page does not flash light (source: nuxt:dist/module.mjs:31; nuxt:dist/runtime/plugin.js:41-49).

## Behavior

- Changing `theme` to a value that flips light/dark runs the colour transition (250 ms). The first application and a switch that keeps the same result (`system` while the OS is already dark, for example) are applied without it (source: pkg:src/composables/useTheme.ts:32-39; pkg:src/composables/_themeTransition.ts:22-24).
- With `prefers-reduced-motion: reduce` the transition is skipped and the class changes at once (source: pkg:src/composables/_themeTransition.ts:45-46).
- `createM3UI({ storagePrefix })` makes the module re-read its stored value under the new key and re-apply it without animation (source: pkg:src/composables/useTheme.ts:44-50).
- Blocked storage does not throw: reads and writes are wrapped in `try`/`catch` (source: pkg:src/composables/useTheme.ts:18; pkg:src/composables/useTheme.ts:62).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MButton, useTheme } from '@m3ui-vue/m3ui-vue'

const { theme, cycle } = useTheme()
</script>

<template>
  <MButton variant="tonal" @click="cycle">Motyw: {{ theme }}</MButton>
</template>
```

### Typical: three-way choice with a segmented button

```vue
<script setup lang="ts">
import { MSegmentedButton, useTheme } from '@m3ui-vue/m3ui-vue'

const { theme } = useTheme()

const options: { value: 'light' | 'dark' | 'system'; label: string; icon: string }[] = [
  { value: 'light', label: 'Jasny', icon: 'light_mode' },
  { value: 'dark', label: 'Ciemny', icon: 'dark_mode' },
  { value: 'system', label: 'System', icon: 'brightness_auto' },
]
</script>

<template>
  <MSegmentedButton v-model="theme" :options="options" />
</template>
```

### Advanced: icon that follows the effective mode

`theme` can be `system`, so the icon reads `isDark`, the scheme actually showing; it also follows OS changes while `system` is chosen (source: pkg:src/composables/useTheme.ts:24-39; pkg:src/composables/useTheme.ts:76-79).

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MIconButton, useTheme } from '@m3ui-vue/m3ui-vue'

const { theme, isDark, cycle } = useTheme()

const icon = computed(() => (theme.value === 'system' ? 'brightness_auto' : isDark.value ? 'dark_mode' : 'light_mode'))
const label = computed(() => `Motyw: ${theme.value}${isDark.value ? ' (ciemny)' : ' (jasny)'}`)
</script>

<template>
  <MIconButton :icon="icon" :label="label" @click="cycle" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const { theme, cycle } = useM3Theme()
</script>

<template>
  <MButton variant="text" @click="cycle">Motyw: {{ theme }}</MButton>
</template>
```

### Scenario: theme switch in an app header

In a single Nuxt app where multiple sections (such as user views and `/admin`) share one codebase, one plugin config, and one `storagePrefix`, a single theme switch updates all routes together. Use a separate `storagePrefix` only when distinct apps share an origin (see `createM3UI`; source: pkg:src/composables/_storageKeys.ts:9-11).

```vue
<script setup lang="ts">
import { MIconButton, useTheme } from '@m3ui-vue/m3ui-vue'

const { theme, cycle } = useTheme()
</script>

<template>
  <MIconButton
    :icon="theme === 'dark' ? 'dark_mode' : theme === 'light' ? 'light_mode' : 'brightness_auto'"
    :label="`Motyw: ${theme}`"
    @click="cycle"
  />
</template>
```

## Pitfalls

- The value is global: two components that call `useTheme()` always agree, and a second call does not reset anything (source: pkg:src/composables/useTheme.ts:22).
- `theme` is the user's choice, not the effective mode. Checking `theme.value === 'dark'` is wrong for a user on `system` with a dark OS; use `isDark` (source: pkg:src/composables/useTheme.ts:28-30; pkg:src/composables/useTheme.ts:79).
- `isDark` is `false` on the server for `system`, so markup built from it (a dark logo, for example) can differ on a dark device after hydration; switch such images with the `dark:` variant in CSS instead (source: pkg:src/composables/useTheme.ts:77-79).
- On the server `theme` is `'system'` unless `initialState.theme` is given (Nuxt does that when `cookies` is on, which is its default), so markup that depends on the exact value can mismatch if cookies are off (source: pkg:src/composables/useTheme.ts:15; nuxt:dist/module.mjs:29; nuxt:dist/runtime/plugin.js:29-34).
- Calling `useTheme()` outside a component adds the `onMounted` and `onUnmounted` hooks with no active instance (inferred from source: pkg:src/composables/useTheme.ts:67-68).

## Demo

- Docs page: https://m3ui.dev/composables/usetheme.md
- Source: docs@a6729cf:src/pages/composables/useTheme.vue
