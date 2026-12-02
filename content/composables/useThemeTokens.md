---
name: useThemeTokens
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3ThemeTokens }
ssr: caveats
since: "1.2.0"
related: [useTheme, useColorPalette, generateScheme, MChart, MScheme]
keywords: [theme tokens, color tokens in js, css variable value, canvas colors, chart colors, chartjs colors, maplibre paint, dynamic theme colors, live colors, kolory w js, tokeny kolorów, kolory wykresu, kolory canvas, zmienne css, odczyt koloru, motyw na wykresie]
sources:
  - "pkg:src/composables/useThemeTokens.ts"
  - "pkg:src/composables/_themeTransition.ts"
  - "pkg:src/composables/_storageKeys.ts"
  - "pkg:src/components/MScheme.vue"
  - "pkg:src/__tests__/useThemeTokens.test.ts"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/composables/useThemeTokens.vue"
  - "https://m3ui.dev/composables/usethemetokens.md"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-27", method: "test-read" }
---

## Summary

Returns a ref with the current value of chosen colour tokens (`['primary', 'surface']` reads `--color-primary`, `--color-surface` from `<html>`), kept current across light/dark, palette, contrast and generated-palette changes, for code that cannot use CSS variables: a canvas, a chart dataset, a map layer's paint (source: pkg:src/composables/useThemeTokens.ts:48-63).

## Usage

- Use it when colours must be strings in JavaScript. For anything styled with CSS, use the token classes (`bg-primary`) or `var(--color-primary)` instead: they follow the theme with no code (inferred from source: pkg:src/composables/useThemeTokens.ts:48-52).
- `names` are token names without the `--color-` prefix; they are read as `--color-<name>` (source: pkg:src/composables/useThemeTokens.ts:62).
- Pass the names `as const` so the result is typed `Record<'primary' | 'tertiary', string>` (source: pkg:src/composables/useThemeTokens.ts:59; pkg:src/composables/useThemeTokens.ts:54-57).
- `{ live: true }` makes the values follow the theme-switch fade frame by frame. Leave it off for what animates colour changes itself (Chart.js, `MChart`, maps): they only need the settled values and would redraw about 15 times per switch (source: pkg:src/composables/useThemeTokens.ts:7-13).

## Returns

`Ref<Record<T, string>>`: one string per requested name, trimmed computed-style values (`#6750a4`, or `rgb(...)` while a token animates). The ref's value object is replaced only when some value changed, so watchers do not fire for identical reads (source: pkg:src/composables/useThemeTokens.ts:60-72).

## Lifecycle and SSR

- On the server (no `document`) every value is an empty string, and no observer is attached (source: pkg:src/composables/useThemeTokens.ts:52; pkg:src/composables/useThemeTokens.ts:64).
- In the browser the first value is read immediately in `setup`; `onMounted` then sets up a `MutationObserver` on `<html>` (`class`, `style`, `data-palette`, `data-contrast`) and on `<head>` (a generated palette rewriting its `<style id="m3-dynamic-palette">`), and every matching mutation re-reads the values (there is no extra read on mount). The observer and timers are removed in `onBeforeUnmount` (source: pkg:src/composables/useThemeTokens.ts:93-113).
- Because the first browser value comes from `getComputedStyle`, a component hydrated from server HTML starts with the real colour while the server rendered `''`; render something that does not depend on the string during SSR (client-only canvas, `<ClientOnly>` in Nuxt) (inferred from source: pkg:src/composables/useThemeTokens.ts:60-64).
- Must be called in a component's `setup` (it uses `onMounted` and `onBeforeUnmount`) (source: pkg:src/composables/useThemeTokens.ts:93-109).

## Behavior

- Each change re-reads at once and again `250 ms + 50 ms` later (`THEME_TRANSITION_MS` plus a margin), because Chromium animates the tokens during a theme switch and only the final read is the settled colour (source: pkg:src/composables/useThemeTokens.ts:102-104; pkg:src/__tests__/useThemeTokens.test.ts:28-45).
- With `live`, while `theme-switching` (Chromium, tokens animate themselves) is on `<html>` the values are read every animation frame. While `theme-transitioning` (Firefox, tokens jump but each element fades) the same `ease` is replayed from the old values to the new ones and the middle values come out as `rgba(r, g, b, a)`; the last frame lands on the token exactly as written (source: pkg:src/composables/useThemeTokens.ts:74-91; pkg:src/__tests__/useThemeTokens.test.ts:51-94).
- Without `live`, nothing is emitted mid-switch; the value stays old until the settle read (source: pkg:src/__tests__/useThemeTokens.test.ts:96-112).
- A colour it cannot parse (anything but hex or `rgb()/rgba()`) switches at once instead of fading (source: pkg:src/composables/useThemeTokens.ts:20-46).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { useThemeTokens } from '@m3ui-vue/m3ui-vue'

const colors = useThemeTokens(['primary'] as const)
</script>

<template>
  <p>Kolor główny: {{ colors.primary }}</p>
</template>
```

### Typical: a canvas that redraws on theme change

```vue
<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useThemeTokens } from '@m3ui-vue/m3ui-vue'

const colors = useThemeTokens(['primary', 'surface-container', 'outline-variant'] as const)
const canvas = ref<HTMLCanvasElement | null>(null)

function draw() {
  const ctx = canvas.value?.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = colors.value['surface-container']
  ctx.fillRect(0, 0, 200, 60)
  ctx.strokeStyle = colors.value['outline-variant']
  ctx.strokeRect(0.5, 0.5, 199, 59)
  ctx.fillStyle = colors.value.primary
  ctx.fillRect(10, 10, 80, 40)
}

onMounted(draw)
watch(colors, draw)
</script>

<template>
  <canvas ref="canvas" width="200" height="60" aria-label="Pasek postępu" role="img" />
</template>
```

### Advanced: live fade for a chart that cannot animate colours

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { useThemeTokens } from '@m3ui-vue/m3ui-vue'

// `live` follows the page's own fade, so a redrawn canvas fades with it instead of jumping
const colors = useThemeTokens(['primary', 'tertiary', 'on-surface-variant'] as const, { live: true })

const props = defineProps<{ values: number[] }>()

const dataset = computed(() => ({
  data: props.values,
  borderColor: colors.value.primary,
  backgroundColor: colors.value.tertiary,
}))
const axisColor = computed(() => colors.value['on-surface-variant'])
</script>

<template>
  <pre>{{ dataset }} {{ axisColor }}</pre>
</template>
```

Use `{ live: true }` only for what you redraw yourself; it re-renders about every frame for the length of the switch (source: pkg:src/composables/useThemeTokens.ts:7-13).

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const colors = useM3ThemeTokens(['primary', 'tertiary'] as const)
</script>

<template>
  <ClientOnly>
    <p :style="{ color: colors.primary }">Kolor z motywu</p>
  </ClientOnly>
</template>
```

### Scenario: report chart colours on the manager panel

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { useThemeTokens } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ picked: number[]; packed: number[] }>()
const colors = useThemeTokens(['primary', 'secondary'] as const)

const series = computed(() => [
  { label: 'Zebrane', data: props.picked, color: colors.value.primary },
  { label: 'Spakowane', data: props.packed, color: colors.value.secondary },
])
</script>

<template>
  <ul>
    <li v-for="s in series" :key="s.label"><span :style="{ color: s.color }">●</span> {{ s.label }}</li>
  </ul>
</template>
```

`MChart` already goes through `useThemeTokens` for its axes, legend and tooltips (source: lib@5999b7c:CHANGELOG.md:491), so use this composable only for colours you pass in yourself.

## Pitfalls

- Empty strings on the server: a canvas or dataset computed from them is wrong during SSR. Keep that part client-only (source: pkg:src/composables/useThemeTokens.ts:52).
- Only colour tokens are read (`--color-<name>`); typescale, radius or other tokens cannot be requested (source: pkg:src/composables/useThemeTokens.ts:62).
- An unknown token name yields an empty string, not an error (inferred from source: pkg:src/composables/useThemeTokens.ts:62).
- A chart library that animates colour changes itself gets a double animation with `live: true`; the default is off for that reason (source: pkg:src/composables/useThemeTokens.ts:7-13).
- It always reads `<html>`, so inside an `MScheme` subtree it reports the app's colours, not the subtree's scheme (inferred from source: pkg:src/composables/useThemeTokens.ts:61; pkg:src/components/MScheme.vue:1-40).
- `live` values in the middle of a Firefox switch are `rgba()` strings, not hex; do not parse them as `#rrggbb` (source: pkg:src/composables/useThemeTokens.ts:40-46).

## Demo

- Docs: https://m3ui.dev/composables/usethemetokens.md
- Source: docs@b784151:src/pages/composables/useThemeTokens.vue
