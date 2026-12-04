---
name: useColorPalette
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3ColorPalette }
ssr: caveats
since: "0.1.0"
related: [useTheme, createM3UI, palettes, SEED_PALETTE, generateScheme, seedFromImage, themeInitScript, useThemeTokens, MScheme]
keywords: [palette, color palette, seed color, dynamic color, contrast, high contrast, set palette, setseed, material you, brand color, paleta kolorów, kolor z logo, kolor firmowy, kontrast, wysoki kontrast, zmiana palety, kolor przewodni]
sources:
  - "pkg:src/composables/useColorPalette.ts"
  - "pkg:src/composables/dynamicColor.ts"
  - "pkg:src/composables/_ssrState.ts"
  - "pkg:src/composables/themeInitScript.ts"
  - "pkg:src/components/MScheme.vue"
  - "pkg:src/plugin.ts"
  - "pkg:src/__tests__/useColorPalette.test.ts"
  - "pkg:src/__tests__/dynamicColor.test.ts"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/composables/useColorPalette.vue"
  - "https://m3ui.dev/composables/usecolorpalette.md"
  - "nuxt:dist/runtime/plugin.js:29-34"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

Runtime control of the colour palette (one of 40 built-in ones, a custom one, or a scheme generated from any seed colour) and of the M3 contrast level; the palette is the `data-palette` attribute on `<html>`, the contrast the `data-contrast` attribute (source: pkg:src/composables/useColorPalette.ts:17-58; pkg:src/composables/useColorPalette.ts:133-148).

## Usage

- Use it for a palette picker, a "brand colour" setting, or an accessibility contrast control. Light/dark is separate: see `useTheme`.
- For a fixed brand scheme in the whole app, prefer `createM3UI({ seed })` or `createM3UI({ palette, persistPalette: false })`; use `setSeed()` when the user supplies the colour at runtime (source: pkg:src/composables/useColorPalette.ts:372-376).
- To give a single subtree its own scheme without touching the app's, use `MScheme` (it builds the scheme from a seed, an image or a palette) (source: pkg:src/components/MScheme.vue:84-86).
- Build a picker from the returned `palettes` list; each item is `{ id, label, seed }`, and `seed` is the palette's key colour you can paint as a swatch (source: pkg:src/composables/useColorPalette.ts:7-15).

## Returns

| Field | Meaning |
|---|---|
| `palette` | Active palette id (`'purple'` by default, `'seed'` while a seed is active) (source: pkg:src/composables/useColorPalette.ts:102; pkg:src/composables/useColorPalette.ts:231-235) |
| `palettes` | The shared array of all palettes, custom ones included (see the `palettes` card) |
| `set(id)` | Switch to a palette by id; a custom palette with a seed and no CSS of its own is generated first (source: pkg:src/composables/useColorPalette.ts:217-226) |
| `seed` | Readonly ref of the last active seed (`ActiveSeed`: `{ seed, variant?, contrast? }`) or `null`; it is kept after `set(id)` so a picker can offer it again (source: pkg:src/composables/useColorPalette.ts:281-288) |
| `setSeed(hex, options?)` | Generate the scheme (light and dark) from `#rrggbb` and switch to it; returns a promise (source: pkg:src/composables/useColorPalette.ts:228-236) |
| `contrast` | The chosen level: `'standard' \| 'medium' \| 'high' \| 'system'` (source: pkg:src/composables/useColorPalette.ts:110) |
| `activeContrast` | The level in effect: `system` resolved to `high` when the OS reports `prefers-contrast: more`, else `standard` (source: pkg:src/composables/useColorPalette.ts:123-125) |
| `setContrast(level)` | Set and remember the level (source: pkg:src/composables/useColorPalette.ts:300-302) |
| `persistPalette`, `setPersistPalette(on)` | Whether palette changes are written to storage; turning it back on writes the current palette at once (source: pkg:src/composables/useColorPalette.ts:290-293; pkg:src/__tests__/useColorPalette.test.ts:72-93) |

## Lifecycle and SSR

- State is module-level and shared. On load (browser only) the stored palette is applied to `<html>`, the cached generated CSS is injected if it belongs to that palette, and the contrast attribute is applied, all before any component mounts (source: pkg:src/composables/useColorPalette.ts:321-331).
- Storage keys: `m3-palette`, `m3-seed`, `m3-contrast`, `m3-palette-css`, each with the `storagePrefix` if one is set. Palette and contrast are mirrored to cookies when `createM3UI({ cookies: true })` is on (source: pkg:src/composables/useColorPalette.ts:76-100; pkg:src/composables/_ssrState.ts:75-80).
- Server: the returned refs are the `initialState` values (palette, contrast) when given; `activeContrast` for `system` is `standard`, since the server cannot know the OS preference (source: pkg:src/composables/useColorPalette.ts:304-318).
- A generated palette is written into one `<style id="m3-dynamic-palette">` in `<head>` and its CSS is cached under `m3-palette-css`, so the next load shows it before the generator module is fetched (source: pkg:src/composables/useColorPalette.ts:150-165; pkg:src/composables/useColorPalette.ts:199-203).
- The generator (`@material/material-color-utilities`) is loaded with a dynamic import on first use, so apps that never use a seed do not download it (source: pkg:src/composables/dynamicColor.ts:1-4).

## Behavior

- `set('purple')` removes `data-palette`; purple is the `:root` baseline defined in `theme.css` (source: pkg:src/composables/useColorPalette.ts:144-148; pkg:src/__tests__/useColorPalette.test.ts:56-63).
- Palette changes run through the theme transition, with any generated CSS injected inside it (source: pkg:src/composables/useColorPalette.ts:205-215).
- "The last choice wins": after `setSeed()` the palette id is `'seed'`; a later `set(id)` switches back, and `seed` keeps the last seed (source: pkg:src/composables/useColorPalette.ts:281-288; pkg:src/__tests__/dynamicColor.test.ts:72-81).
- Overlapping requests are resolved with a generation counter: if a newer palette, seed or contrast request arrives while an older one is still generating, the older result is dropped (source: pkg:src/composables/useColorPalette.ts:189-197; pkg:src/composables/useColorPalette.ts:218-224).
- Contrast: built-in palettes get `data-contrast="medium" | "high"` and need the optional `@m3ui-vue/m3ui-vue/palettes-contrast` stylesheet for the colours to change; seed and custom palettes are regenerated at the new level (standard 0, medium 0.5, high 1) (source: pkg:src/composables/useColorPalette.ts:106-109; pkg:src/composables/useColorPalette.ts:126-131; pkg:src/composables/useColorPalette.ts:244-267).
- A seed's own `contrast` option is kept only at the `standard` level; medium or high override it (source: pkg:src/composables/useColorPalette.ts:128-131).
- A custom palette whose `[data-palette='<id>']` rules already exist in a loaded stylesheet keeps them; one without gets a scheme generated from its `seed` (source: pkg:src/composables/useColorPalette.ts:166-187; pkg:src/composables/useColorPalette.ts:217-226; pkg:src/__tests__/dynamicColor.test.ts:91-113).
- Changing the plugin's `storagePrefix` makes the module re-read palette, seed and contrast from the new keys and drop the old generated `<style>` (source: pkg:src/composables/useColorPalette.ts:333-345).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MButton, useColorPalette } from '@m3ui-vue/m3ui-vue'

const { palette, set } = useColorPalette()
</script>

<template>
  <MButton @click="set('teal')">Paleta: {{ palette }}</MButton>
</template>
```

### Typical: palette picker with swatches and a contrast setting

```vue
<script setup lang="ts">
import { MSegmentedButton, useColorPalette } from '@m3ui-vue/m3ui-vue'

const { palette, palettes, set, contrast, setContrast } = useColorPalette()

const levels = [
  { value: 'standard', label: 'Standardowy' },
  { value: 'medium', label: 'Średni' },
  { value: 'high', label: 'Wysoki' },
  { value: 'system', label: 'System' },
]
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <button
      v-for="p in palettes"
      :key="p.id"
      type="button"
      :aria-pressed="palette === p.id"
      :aria-label="p.label"
      class="size-10 rounded-full border-2"
      :class="palette === p.id ? 'border-on-surface' : 'border-transparent'"
      :style="{ backgroundColor: p.seed }"
      @click="set(p.id)"
    />
  </div>
  <MSegmentedButton :model-value="contrast" :options="levels" @update:model-value="setContrast($event as typeof contrast)" />
</template>
```

The swatch uses the palette's `seed` colour, not the CSS role colours, because only the active palette's roles are on the page (inferred from source: pkg:src/composables/useColorPalette.ts:7-15).

### Advanced: brand colour from a picked image, persisted

`seedFromImage` takes a `Blob` (a file the user picked) and returns the seed hex; `setSeed` generates the scheme and remembers it (source: pkg:src/composables/dynamicColor.ts:115-120).

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, seedFromImage, useColorPalette } from '@m3ui-vue/m3ui-vue'

const { setSeed, seed, set } = useColorPalette()
const busy = ref(false)
const failed = ref(false)

async function onFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  busy.value = true
  failed.value = false
  try {
    const hex = await seedFromImage(file)
    await setSeed(hex, { variant: 'tonal-spot' })
  } catch {
    failed.value = true
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <label>
    Logo firmy
    <input type="file" accept="image/*" :disabled="busy" @change="onFile">
  </label>
  <p v-if="failed" role="alert">Nie udało się odczytać obrazu.</p>
  <MButton v-if="seed" variant="text" @click="set('purple')">Wróć do domyślnej palety</MButton>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const { palette, set, setContrast } = useM3ColorPalette()
</script>

<template>
  <MButton @click="set('green'); setContrast('high')">Zielony, wysoki kontrast ({{ palette }})</MButton>
</template>
```

### Scenario: company brand colour from a seed

A company-wide brand colour that a user's stored choice cannot override: pass `seed` with `persistPalette: false` to `createM3UI` (see that card), and let a settings screen try other colours with `setSeed`. With persistence off those changes last only for the session (source: pkg:src/plugin.ts:168-171; pkg:src/composables/useColorPalette.ts:373-376).

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MTextField, useColorPalette } from '@m3ui-vue/m3ui-vue'

const { setSeed } = useColorPalette()
const brand = ref('#0B6E4F')
const valid = () => /^#[0-9a-fA-F]{6}$/.test(brand.value)
</script>

<template>
  <MTextField v-model="brand" label="Kolor firmy (#rrggbb)" :error="!valid()" error-label="Podaj kolor w formacie #rrggbb" />
  <MButton :disabled="!valid()" @click="setSeed(brand)">Zastosuj</MButton>
</template>
```

## Pitfalls

- `setSeed` expects `#rrggbb`: the generator reads it with `argbFromHex`; other colour formats are not documented as accepted (inferred from source: pkg:src/composables/dynamicColor.ts:66; pkg:src/composables/dynamicColor.ts:51).
- `setSeed` and `set` of a generated custom palette are asynchronous: the attribute changes when the CSS is ready, so do not read the new palette right after calling `set()` for a custom palette (source: pkg:src/composables/useColorPalette.ts:217-226; pkg:src/composables/useColorPalette.ts:277-279).
- Medium and high contrast of built-in palettes do nothing without the `palettes-contrast` stylesheet (source: pkg:src/composables/useColorPalette.ts:106-109).
- A first-visit default from `createM3UI` never overrides a returning user's stored palette unless `persistPalette: false` (see `createM3UI`) (source: pkg:src/composables/useColorPalette.ts:360-370).
- **Hydration mismatch without `initialState`**: the module reads `localStorage` when it is first imported (`ref(read(PALETTE_KEY) ?? 'purple')`), so on the client `palette` already holds the stored choice on the first render, while a server that has no `createM3UI({ initialState })` renders `'purple'` (the refs it returns are then the shared module refs, not per-request values). A picker that renders `palette` (selected swatch, `aria-checked`) mismatches on hydration. `@m3ui-vue/nuxt` avoids it (its `cookies` option, on by default, builds `initialState` from the palette and contrast cookies); a hand-rolled SSR app needs `cookies: true` plus `initialState` from the request, or must render the picker in `<ClientOnly>` (source: pkg:src/composables/useColorPalette.ts:84-110; pkg:src/composables/useColorPalette.ts:304-318; pkg:src/composables/_ssrState.ts:26-41; nuxt:dist/runtime/plugin.js:29-34).
- With a seed default, the server and the first paint still show the baseline: a seed cannot be generated before the app loads; later visits use the cached CSS (source: pkg:src/composables/themeInitScript.ts:15-21).
- With persistence off (`setPersistPalette(false)` or `createM3UI({ persistPalette: false })`) neither the palette id nor the generated CSS is stored, so a reload starts from the plugin defaults (inferred from source: pkg:src/composables/useColorPalette.ts:199-203; pkg:src/composables/useColorPalette.ts:209).

## Demo

- Docs page: https://m3ui.dev/composables/usecolorpalette.md
- Palette generator demo: docs@a6d865f:src/pages/PalettesPage.vue
- Source: docs@a6d865f:src/pages/composables/useColorPalette.vue
