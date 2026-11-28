---
name: MKbd
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.6.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MKbd }
related: [MHotkeys, MCommandPalette, MSpotlightSearch, MTooltip, MChip]
keywords: [kbd, keyboard shortcut, hotkey hint, key chip, keycap, separator, skrót klawiszowy, klawisz, podpowiedź skrótu, skróty]
sources:
  - "pkg:src/components/MKbd.vue:1-42"
  - "pkg:src/__tests__/MKbd.test.ts:5-33"
  - "pkg:src/__tests__/ssr.test.ts:29"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:958"
  - "docs@51b7fdc:src/pages/components/layout/MKbd.vue"
  - "docs@51b7fdc:src/examples/dashboard/components/TopBar.vue:32"
  - "docs@51b7fdc:src/examples/mail/components/ShortcutsDialog.vue:20"
  - "docs@51b7fdc:src/examples/photo/components/ShortcutsDialog.vue:32-38"
verified: { by: "B3", at: "2026-11-27", method: "source-read" }
---

## Summary

`MKbd` is a purely presentational component that renders a keyboard shortcut as styled `<kbd>` chips joined by an `aria-hidden` `separator` (default `'+'`), accepting either a `'+'`-delimited string or a `string[]` via the required `keys` prop in three sizes (`sm`, `md`, `lg`) (source: pkg:src/components/MKbd.vue:1-42; pkg:src/__tests__/MKbd.test.ts:5-32).

## Usage

### When to use

- Displaying shortcut hints inside command palette triggers (`MCommandPalette`, `MSpotlightSearch`), tooltips (`MTooltip`), menus or keyboard-shortcut cheat sheets paired with `MHotkeys` (source: pkg:src/components/MKbd.vue:3-4; docs@51b7fdc:src/examples/dashboard/components/TopBar.vue:32; docs@51b7fdc:src/examples/mail/components/ShortcutsDialog.vue:20).

### When not to use

- Actually listening for or handling keyboard shortcuts: `MKbd` registers no listeners; pair it with `MHotkeys`.
- Interactive filter or action tags: use `MChip`.

## Anatomy and variants

- Root element: `<span class="inline-flex items-center gap-1">` containing one `<kbd>` per key and `<span class="text-on-surface-variant" aria-hidden="true">{{ separator }}</span>` between consecutive keys (source: pkg:src/components/MKbd.vue:33-41).
- `keys` (required): `string | string[]`; strings are split on `'+'`, arrays are used verbatim (source: pkg:src/components/MKbd.vue:11; pkg:src/components/MKbd.vue:23; pkg:src/__tests__/MKbd.test.ts:6-16).
- `size`: `'sm'` (`h-5 min-w-5 px-1 text-[10px]`), `'md'` (default, `h-6 min-w-6 px-1.5 text-label-small`), `'lg'` (`h-7 min-w-7 px-2 text-label-medium`) (source: pkg:src/components/MKbd.vue:13; pkg:src/components/MKbd.vue:18; pkg:src/components/MKbd.vue:25-29).
- `separator`: `string` (default `'+'`) rendered between keys only, never trailing (source: pkg:src/components/MKbd.vue:15; pkg:src/components/MKbd.vue:19; pkg:src/components/MKbd.vue:39; pkg:src/__tests__/MKbd.test.ts:18-32).

## Behavior

- Purely presentational: no keyboard listeners, no state, no emits and no exposed members (source: pkg:src/components/MKbd.vue:1-42; pkg:dist/api.json).
- Single-key inputs (like `"Esc"` or `['Enter']`) render a single `<kbd>` with no separator span (source: pkg:src/components/MKbd.vue:39; pkg:src/__tests__/MKbd.test.ts:18-22).

## Styling

- Each key chip uses `rounded-sm border border-b-2 border-outline-variant bg-surface-container-high font-sans font-medium text-on-surface-variant` (a subtle 2px bottom border keycap look) (source: pkg:src/components/MKbd.vue:36).
- Uses M3 theme tokens (`outline-variant`, `surface-container-high`, `on-surface-variant`), so it adapts to active palettes and dark mode automatically (source: pkg:src/components/MKbd.vue:36-39).

## Accessibility

- Uses semantic `<kbd>` elements for each key and marks the visual separator with `aria-hidden="true"` so screen readers announce the keys without extra punctuation noise (source: pkg:src/components/MKbd.vue:35-39).
- Place `MKbd` alongside a visible action label (e.g. inside a `<dl>` shortcut list or button/tooltip) since `MKbd` only names the keys, not the action (inferred from source: pkg:src/components/MKbd.vue:32-41).

## SSR / Nuxt

- Auto-imported as `<MKbd>` in Nuxt. Renders pure static HTML (`<span>` and `<kbd>`) with no browser APIs; tested in the library's Node SSR suite with `{ keys: 'Ctrl+K' }` (source: pkg:src/components/MKbd.vue:32-41; pkg:src/__tests__/ssr.test.ts:29).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MKbd } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MKbd keys="Ctrl+K" />
</template>
```

### Typical: sizes, array keys and chord separator

```vue
<script setup lang="ts">
import { MKbd } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex flex-wrap items-center gap-4">
    <MKbd keys="Esc" size="sm" />
    <MKbd :keys="['Ctrl', 'Shift', 'P']" size="md" />
    <MKbd :keys="['G', 'D']" separator="→" size="lg" />
  </div>
</template>
```

### Advanced: Packio workstation shortcut legend paired with `MHotkeys`

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MHotkeys, MKbd, MCard } from '@m3ui-vue/m3ui-vue'

const lastAction = ref('Brak akcji')

const bindings = [
  { keys: 'ctrl+k', label: 'Szukaj zamówienia', handler: () => { lastAction.value = 'Otwarto wyszukiwarkę' } },
  { keys: 'f2', label: 'Potwierdź paczkę', handler: () => { lastAction.value = 'Zatwierdzono paczkę' } },
  { keys: 'f4', label: 'Drukuj etykietę', handler: () => { lastAction.value = 'Wysłano do drukarki' } },
]

function formatKeys(combo: string): string[] {
  return combo.split('+').map((k) => (k === 'ctrl' ? 'Ctrl' : k.toUpperCase()))
}
</script>

<template>
  <MHotkeys :bindings="bindings" />
  <MCard variant="outlined" class="max-w-sm space-y-3 p-4">
    <p class="text-title-small">Skróty stanowiska pakowania</p>
    <dl class="space-y-2">
      <div v-for="b in bindings" :key="b.keys" class="flex items-center justify-between gap-3">
        <dt class="text-body-medium text-on-surface">{{ b.label }}</dt>
        <dd><MKbd :keys="formatKeys(b.keys)" size="sm" /></dd>
      </div>
    </dl>
    <p class="text-body-small text-on-surface-variant">Ostatnia akcja: {{ lastAction }}</p>
  </MCard>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <div class="inline-flex items-center gap-2">
    <span class="text-body-medium">Zwiększ ilość</span>
    <MKbd :keys="['Ctrl', '+']" size="sm" />
  </div>
</template>
```

## Pitfalls

- `keys` is required: omitting it yields a runtime error when `.split('+')` runs on `undefined` (source: pkg:src/components/MKbd.vue:11; pkg:src/components/MKbd.vue:23).
- Passing a literal `'+'` key inside a string (such as `keys="Ctrl++"` or `keys="+"`) breaks because string `keys` always runs `.split('+')`, producing empty chip strings; pass an array like `:keys="['Ctrl', '+']"` or `:keys="['+']"` instead (source: pkg:src/components/MKbd.vue:23).
- `MKbd` does not normalize platform modifier names (`Ctrl` vs `Cmd`) or key casing — pass the exact display labels you want shown (inferred from source: pkg:src/components/MKbd.vue:23; pkg:src/components/MKbd.vue:38).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/layout/MKbd.vue and https://m3ui.dev/components/layout/mkbd
- Used by example apps: `dashboard`, `mail`, `photo` (https://m3ui.dev/examples).
