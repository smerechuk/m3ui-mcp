---
id: auto-imports
title: "Auto-imports: components and useM3* composables"
titlePl: "Automatyczne importy: komponenty i composables useM3*"
summary: "The module registers all 213 components under their own names (optional-peer entry points only when the peer is installed) and the 29 use* values with an M3 prefix; everything else (functions, constants, types, directives' imports) is imported from the package."
keywords: [auto-import, components, composables, usem3theme, usem3toast, prefix, optional peer, import, automatyczny import, komponenty, przedrostek, zależność opcjonalna, nazwy usem3]
options: [components, composables]
sources:
  - "nuxt:dist/module.mjs:5-17"
  - "nuxt:dist/module.mjs:45-65"
  - "nuxt:dist/runtime/plugin.js:40"
  - "nuxt:README.md:55-94"
  - "nuxt:dist/module.d.mts:29-38"
  - "pkg:dist/api.json"
  - "pkg:package.json:112-210"
  - "pkg:src/components/MChart.vue:103-106"
  - "pkg:src/plugin.ts:126-137"
  - "nuxtrepo@df2bc63:CHANGELOG.md:25-37"
  - "docs@51b7fdc:src/examples/dashboard/README.md:25-27"
  - "packio:nuxt.config.ts:26"
verified:
  by: "A5"
  at: "2026-11-26"
  method: source-read
---

# Auto-imports: components and useM3* composables

## Summary

Components are registered globally by their library name (`<MButton>`, `<MDataTable>`) and each one is bundled only where it is used. Composables are registered with a prefix so they cannot clash with other modules: `useTheme` becomes `useM3Theme`. The module reads the list from the library's own `dist/api.json`, so a library update adds new components and composables without a module update (source: nuxt:dist/module.mjs:37-65; nuxt:README.md:55-94; nuxtrepo@df2bc63:CHANGELOG.md:25-30).

## Details

### Components

Every entry of `components` in `api.json` is registered with `addComponent({ name, export: name, filePath: entry })`, where `entry` is the package or subpath the component comes from (source: nuxt:dist/module.mjs:52-57). In library 1.6.0 that is 213 components: 178 from the main entry and 35 from subpaths (source: pkg:dist/api.json).

Entry points whose underlying package is optional are registered only when that package resolves from the app, otherwise the tag is an unknown component instead of a failing import (source: nuxt:dist/module.mjs:5-17; nuxtrepo@df2bc63:CHANGELOG.md:32-35):

| Entry point | Peer package | Components |
|---|---|---|
| `/chart` | `chart.js` | `MChart` |
| `/code-editor` | `codemirror` | `MCodeEditor`, `MJsonEditor` |
| `/markdown` | `markdown-it` | `MMarkdown` |
| `/rich-text-editor` | `@tiptap/vue-3` | `MRichTextEditor` |
| `/terminal` | `@xterm/xterm` | `MTerminal` |
| `/qrcode` | `qrcode-generator` | `MQRCode` |
| `/barcode` | `jsbarcode` | `MBarcode` |
| `/map` | `maplibre-gl` | `MMap` and the other 12 map components |
| `/pdf` | `pdfjs-dist` | `MPdfViewer` |

The subpaths `/media`, `/flow`, `/gantt` and `/draw` have no peer package and are always registered. The module checks only the main package of each entry, while the library declares more optional peers: `MChart` also loads `vue-chartjs`, the rich text editor several `@tiptap/*` extensions, the code editor several `@codemirror/*` packages and the terminal `@xterm/addon-fit` (source: pkg:package.json:112-210; pkg:src/components/MChart.vue:103-106; docs@51b7fdc:src/examples/dashboard/README.md:25-27). With only the main package installed the component is registered, and the missing import fails when the component loads (inferred from source: pkg:src/components/MChart.vue:103-106).

### Composables

Only values whose name matches `use` plus a capital letter are registered, as `use` + prefix + the rest of the name; the default prefix is `M3` (source: nuxt:dist/module.mjs:58-65). In library 1.6.0 that is 29 composables:

| Entry point | Auto-imported as |
|---|---|
| main | `useM3Theme`, `useM3ColorPalette`, `useM3Confetti`, `useM3Fireworks`, `useM3Reactions`, `useM3ContainerTransform`, `useM3Toast`, `useM3FieldBg`, `useM3Locale`, `useM3Device`, `useM3AutoGrow`, `useM3ThemeTokens`, `useM3ScrollReveal`, `useM3WindowSizeClass`, `useM3Notification`, `useM3Debounce`, `useM3PageProgress`, `useM3Spring`, `useM3FloorPlan` |
| `/map` (needs `maplibre-gl`) | `useM3Map`, `useM3MapLayers`, `useM3MapFilter` |
| `/pdf` (needs `pdfjs-dist`) | `useM3Pdf` |
| `/media` | `useM3MediaPlayer` |
| `/flow` | `useM3Flow`, `useM3FlowNode` |
| `/gantt` | `useM3Gantt`, `useM3ResourceTimeline` |
| `/draw` | `useM3Drawing` |

(source: pkg:dist/api.json; nuxt:README.md:73-92)

### What is not auto-imported

The other 92 non-directive values (functions and constants such as `palettes`, `generateScheme`, `seedFromImage`, `motionSprings`, `fireConfetti`, `luhnCheck`, `formatPhone`, `toDrawSvg`, `createM3UI`, `themeInitScript`) and every type must be imported from `@m3ui-vue/m3ui-vue` or its subpath as usual (source: nuxt:README.md:94; nuxt:dist/module.mjs:61-62).

The eleven directives (`v-ripple`, `v-tooltip`, `v-reveal`, `v-state-layer`, `v-focus-ring`, `v-scroll-elevation`, `v-long-press`, `v-swipe`, `v-click-outside`, `v-skeleton`, `v-sparkle`) are not imports at all: the plugin registers them globally on the Vue app, so they work in any template (source: pkg:src/plugin.ts:126-137; nuxt:dist/runtime/plugin.js:40).

### Switching it off or renaming

- `components: false` registers no components; import them from the package yourself.
- `composables: false` registers no composables; import `useTheme` and the rest yourself.
- `composables: { prefix: 'X' }` gives `useXTheme`; an object without `prefix` gives no prefix at all (`useTheme`), while `true` gives `M3`.

(source: nuxt:dist/module.d.mts:29-38; nuxt:dist/module.mjs:52-64)

### Comparison with Packio

The sibling project `packio-m3` leaves both switches on and calls `useM3Toast`, `useM3Theme` and `useM3WindowSizeClass` without imports. Its own components are registered with `pathPrefix: false`, so a local component whose name equals a library name (for example one called `MButton`) would collide with the library's; keep local names free of the `M` plus capital pattern (inferred from source: nuxt:dist/module.mjs:55). This repository's own `nuxt.config.ts` still uses `@nuxt/ui` and not this module (source: packio:nuxt.config.ts:26).

## Examples

### Components and a composable without imports

```vue
<!-- nuxt -->
<script setup lang="ts">
const toast = useM3Toast()
const query = ref('')
</script>

<template>
  <MSearchField v-model="query" />
  <MButton @click="toast.success('Saved')">Save</MButton>
</template>
```

### The same in plain Vue, with explicit imports

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MSearchField, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
const query = ref('')
</script>

<template>
  <MSearchField v-model="query" />
  <MButton @click="toast.success('Saved')">Save</MButton>
</template>
```

### Functions are still imported

```vue
<!-- nuxt -->
<script setup lang="ts">
import { palettes } from '@m3ui-vue/m3ui-vue'

const ids = palettes.map(palette => palette.id)
</script>

<template>
  <p>{{ ids.length }} palettes</p>
</template>
```

## Pitfalls

- A tag of an optional entry (for example `MMap` or `MPdfViewer`) renders as an unknown element when its peer package is missing; install the peer, do not import the component by hand (source: nuxt:dist/module.mjs:46-51).
- `useM3Pdf`, `useM3Map`, `useM3MapLayers` and `useM3MapFilter` exist only with their peers too (source: nuxt:dist/module.mjs:62; nuxtrepo@df2bc63:CHANGELOG.md:53).
- Do not write `useTheme()` in a Nuxt page expecting an auto-import: with the default prefix only `useM3Theme()` exists (source: nuxt:dist/module.mjs:64).
- Auto-imports are resolved at build time from the installed library's `api.json`; after upgrading the library restart the dev server so the new names appear (inferred from source: nuxt:dist/module.mjs:37-65).
