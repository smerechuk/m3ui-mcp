---
id: auto-imports
title: "Auto-imports: components and useM3* composables"
summary: "The module registers all 240 components under their own names (optional-peer entry points only when the peer is installed) and the 30 use* values with an M3 prefix; everything else (functions, constants, types, directives' imports) is imported from the package."
keywords: [auto-import, components, composables, usem3theme, usem3toast, prefix, optional peer, import]
options: [components, composables]
sources:
  - "nuxt:dist/module.mjs:5-19"
  - "nuxt:dist/module.mjs:72-85"
  - "nuxt:dist/runtime/plugin.js:44"
  - "nuxt:README.md:72-114"
  - "nuxt:dist/module.d.mts:31-40"
  - "pkg:dist/api.json"
  - "pkg:package.json:158-258"
  - "pkg:src/components/MChart.vue:103-106"
  - "pkg:src/plugin.ts:216-232"
  - "nuxtrepo@792a350:CHANGELOG.md:68-80"
  - "docs@e5c48b9:src/examples/dashboard/README.md:25-27"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

# Auto-imports: components and useM3* composables

## Summary

Components are registered globally by their library name (`<MButton>`, `<MDataTable>`) and each one is bundled only where it is used. Composables are registered with a prefix so they cannot clash with other modules: `useTheme` becomes `useM3Theme`. The module reads the list from the library's own `dist/api.json`, so a library update adds new components and composables without a module update (source: nuxt:dist/module.mjs:57-85; nuxt:README.md:72-114; nuxtrepo@792a350:CHANGELOG.md:68-73).

## Details

### Components

Every entry of `components` in `api.json` is registered with `addComponent({ name, export: name, filePath: entry })`, where `entry` is the package or subpath the component comes from (source: nuxt:dist/module.mjs:73-76). In library 1.10.2 that is 240 components: 200 from the main entry and 40 from subpaths (source: pkg:dist/api.json).

Entry points whose underlying package is optional are registered only when that package resolves from the app, otherwise the tag is an unknown component instead of a failing import (source: nuxt:dist/module.mjs:5-19; nuxtrepo@792a350:CHANGELOG.md:75-78):

| Entry point | Peer package | Components |
|---|---|---|
| `/chart` | `chart.js` | `MChart` |
| `/code-editor` | `codemirror` | `MCodeEditor`, `MJsonEditor` |
| `/markdown` | `markdown-it` | `MMarkdown` |
| `/rich-text-editor` | `@tiptap/vue-3` | `MRichTextEditor` |
| `/terminal` | `@xterm/xterm` | `MTerminal` |
| `/qrcode` | `qrcode-generator` | `MQRCode` |
| `/barcode` | `jsbarcode` | `MBarcode` |
| `/map` | `maplibre-gl` | `MMap` and the other 16 map components |
| `/pdf` | `pdfjs-dist` | `MPdfViewer` |
| `/pdf-sign` | `pdf-lib` | `MPdfSigner` (also loads `pdfjs-dist`, which the module does not check) |

The subpaths `/media`, `/flow`, `/gantt` and `/draw` have no peer package and are always registered. The module checks only the main package of each entry, while the library declares more optional peers: `MChart` also loads `vue-chartjs`, the rich text editor several `@tiptap/*` extensions, the code editor several `@codemirror/*` packages and the terminal `@xterm/addon-fit` (source: pkg:package.json:158-258; pkg:src/components/MChart.vue:103-106; docs@e5c48b9:src/examples/dashboard/README.md:25-27). With only the main package installed the component is registered, and the missing import fails when the component loads (inferred from source: pkg:src/components/MChart.vue:103-106).

### Composables

Only values whose name matches `use` plus a capital letter are registered, as `use` + prefix + the rest of the name; the default prefix is `M3` (source: nuxt:dist/module.mjs:78-85). In library 1.11.0 that is 31 composables (`useM3Confirm` is new):

| Entry point | Auto-imported as |
|---|---|
| main | `useM3Theme`, `useM3ColorPalette`, `useM3Undo`, `useM3Confetti`, `useM3Fireworks`, `useM3Reactions`, `useM3ContainerTransform`, `useM3Toast`, `useM3Confirm`, `useM3FieldBg`, `useM3Locale`, `useM3Device`, `useM3AutoGrow`, `useM3ThemeTokens`, `useM3ScrollReveal`, `useM3WindowSizeClass`, `useM3Notification`, `useM3Debounce`, `useM3PageProgress`, `useM3Spring`, `useM3FloorPlan` |
| `/map` (needs `maplibre-gl`) | `useM3Map`, `useM3MapLayers`, `useM3MapFilter` |
| `/pdf` (needs `pdfjs-dist`) | `useM3Pdf` |
| `/media` | `useM3MediaPlayer` |
| `/flow` | `useM3Flow`, `useM3FlowNode` |
| `/gantt` | `useM3Gantt`, `useM3ResourceTimeline` |
| `/draw` | `useM3Drawing` |

(source: pkg:dist/api.json; nuxt:README.md:90-112; nuxtrepo@792a350:CHANGELOG.md:55)

### What is not auto-imported

The other 141 non-directive, non-`use*` values (functions and constants such as `palettes`, `generateScheme`, `seedFromImage`, `motionSprings`, `fireConfetti`, `luhnCheck`, `formatPhone`, `toDrawSvg`, `createM3UI`, `themeInitScript`) and every type must be imported from `@m3ui-vue/m3ui-vue` or its subpath as usual (source: nuxt:README.md:114; nuxt:dist/module.mjs:81-82).

The eleven directives (`v-ripple`, `v-tooltip`, `v-reveal`, `v-state-layer`, `v-focus-ring`, `v-scroll-elevation`, `v-long-press`, `v-swipe`, `v-click-outside`, `v-skeleton`, `v-sparkle`) are not imports at all: the plugin registers them globally on the Vue app, so they work in any template (source: pkg:src/plugin.ts:216-232; nuxt:dist/runtime/plugin.js:44).

### Switching it off or renaming

- `components: false` registers no components; import them from the package yourself.
- `composables: false` registers no composables; import `useTheme` and the rest yourself.
- `composables: { prefix: 'X' }` gives `useXTheme`; an object without `prefix` gives no prefix at all (`useTheme`), while `true` gives `M3`.

(source: nuxt:dist/module.d.mts:31-40; nuxt:dist/module.mjs:73-84)

- When local components are registered with `pathPrefix: false`, avoid naming app components with an `M` + uppercase prefix (e.g. `MButton`), or they may collide with M3UI auto-imports (inferred from source: nuxt:dist/module.mjs:75).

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

- A tag of an optional entry (for example `MMap` or `MPdfViewer`) renders as an unknown element when its peer package is missing; install the peer, do not import the component by hand (source: nuxt:dist/module.mjs:65-71).
- `useM3Pdf`, `useM3Map`, `useM3MapLayers` and `useM3MapFilter` exist only with their peers too (source: nuxt:dist/module.mjs:82; nuxtrepo@792a350:CHANGELOG.md:96).
- Do not write `useTheme()` in a Nuxt page expecting an auto-import: with the default prefix only `useM3Theme()` exists (source: nuxt:dist/module.mjs:84).
- Auto-imports are resolved at build time from the installed library's `api.json`; after upgrading the library restart the dev server so the new names appear (inferred from source: nuxt:dist/module.mjs:57-85).
