---
name: MResponsive
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MResponsive }
related: [MNavigationSuite, MListDetail, MSupportingPane, useWindowSizeClass, useDevice, MBox]
keywords: [responsive, breakpoint, show hide, visibility by screen size, tailwind breakpoints, css only, mobile only, desktop only, responsywność, punkt przerwania, pokaż ukryj, tylko telefon, tylko komputer, widoczność według szerokości, ukrywanie na telefonie]
sources:
  - "pkg:src/components/MResponsive.vue:1-57"
  - "pkg:src/styles/theme.css:2"
  - "docs@a6d865f:src/pages/components/layout/MResponsive.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

Shows or hides its content at a breakpoint range with Tailwind's `hidden` and `block` utilities: pure CSS, no JavaScript and no resize listener (source: pkg:src/components/MResponsive.vue:2-5; pkg:src/components/MResponsive.vue:24-50).

## Usage

### When to use

- Small differences between phone and desktop that the same markup can carry: a label that only fits on wide screens, a secondary button hidden on a phone, a hint shown only on a phone.
- Server-rendered pages where the first paint must be right for every window: CSS needs no measurement, so there is no flash.

### When not to use

- Navigation or panes that change structure with the space: `MNavigationSuite`, `MListDetail`, `MSupportingPane` (they use the M3 window size classes).
- Logic that depends on the size (loading data, choosing a component): `useWindowSizeClass` or `useDevice`. `MResponsive` hides by CSS and still renders, mounts and runs the hidden content.
- Container-based adaptation (a column, a dialog): the breakpoints follow the window, not the container (source: pkg:src/components/MResponsive.vue:24-44).

## Anatomy and variants

- A single element: `tag` (default `div`) with the classes below. Hiding means `display: none` through `hidden`; showing uses `block` (source: pkg:src/components/MResponsive.vue:53-57).
- `show` limits visibility to a range; `hide` removes it from a range. `show` wins when both are set; with neither, no class is added (source: pkg:src/components/MResponsive.vue:46-50).

| Value | `show` gives | `hide` gives |
|---|---|---|
| `sm-up` | `hidden sm:block` | `block sm:hidden` |
| `md-up` | `hidden md:block` | `block md:hidden` |
| `lg-up` | `hidden lg:block` | `block lg:hidden` |
| `xl-up` | `hidden xl:block` | `block xl:hidden` |
| `sm-down` | `block sm:hidden` | `hidden sm:block` |
| `md-down` | `block md:hidden` | `hidden md:block` |
| `lg-down` | `block lg:hidden` | `hidden lg:block` |
| `xl-down` | `block xl:hidden` | `hidden xl:block` |

(source: pkg:src/components/MResponsive.vue:24-44)

- The breakpoints are Tailwind's: `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px, unless the app overrides them (inferred from source: pkg:src/components/MResponsive.vue:25-32). They are not the M3 window size classes (600, 840, 1200, 1600).

## Behavior

- No state, events or exposed members; no JavaScript at run time (source: pkg:src/components/MResponsive.vue:8-57).
- The content is always in the DOM. Hidden content still mounts, runs its setup, makes its requests and can hold focus order; `display: none` removes it from the tab order and from the accessibility tree (inferred from source: pkg:src/components/MResponsive.vue:53-57).
- A visible element is forced to `display: block`: do not use it as a flex or grid item that needs another display value; put the display classes on an inner element (source: pkg:src/components/MResponsive.vue:25-32).
- `class` passed to it is merged with the generated classes; a `flex` class conflicts with `block` and the winner depends on the stylesheet order (inferred from source: pkg:src/components/MResponsive.vue:54).

## Styling

- Styling is whatever you put on it or inside it; it adds only display classes.
- Tailwind must generate `sm:block` and the rest: `@import '@m3ui-vue/m3ui-vue/theme'` makes Tailwind scan the library's own files with `@source '..'`, so the setup from the README is enough (source: pkg:src/styles/theme.css:2; pkg:src/components/MResponsive.vue:24-44).
- For `tag`, pass any valid element name (`span`, `section`, `li`); the display is still `block` when shown (source: pkg:src/components/MResponsive.vue:18-21).

## Accessibility

- Hidden content uses `display: none`, so it is also hidden from screen readers and the keyboard; this is what you want for a duplicate label, but make sure the same information remains available on every size (source: pkg:src/components/MResponsive.vue:25-44).
- Two copies of a control (one shown on phones, one on desktop) mean two elements in the DOM, only one visible; do not give both the same `id` (inferred from source: pkg:src/components/MResponsive.vue:53-57).

## SSR / Nuxt

- Auto-imported as `<MResponsive>`. Pure markup and CSS: identical on the server and the client, no hydration risk and no first-paint jump (source: pkg:src/components/MResponsive.vue:53-57).
- This is the right tool, over `useWindowSizeClass`, when the server cannot know the window size and a flash of the wrong layout is not acceptable.

## Examples

### Minimal: a label only on wide screens

```vue
<script setup lang="ts">
import { MResponsive } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MResponsive tag="span" show="md-up">Pełna nazwa zamówienia</MResponsive>
</template>
```

### Typical: two variants of one control

```vue
<script setup lang="ts">
import { MResponsive, MButton, MIconButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex items-center gap-2">
    <!-- up to 767px an icon button, from 768px a labelled button -->
    <MResponsive show="md-down" tag="span">
      <MIconButton icon="print" label="Drukuj" />
    </MResponsive>
    <MResponsive show="md-up" tag="span">
      <MButton variant="tonal" icon="print">Drukuj</MButton>
    </MResponsive>
  </div>
</template>
```

### Advanced: hide a column group and keep one copy of the data

```vue
<script setup lang="ts">
import { MResponsive, MCard } from '@m3ui-vue/m3ui-vue'

const rows = [
  { id: 1, name: 'Pozycja A', note: 'Uwagi A' },
  { id: 2, name: 'Pozycja B', note: 'Uwagi B' },
]
</script>

<template>
  <ul class="flex flex-col gap-2">
    <li v-for="r in rows" :key="r.id">
      <MCard variant="outlined" class="p-3">
        <div class="flex items-center gap-4">
          <span class="text-title-medium">{{ r.name }}</span>
          <!-- notes only from 1024px; the data stays in the page either way -->
          <MResponsive tag="span" hide="lg-down" class="text-body-medium text-on-surface-variant">
            {{ r.note }}
          </MResponsive>
        </div>
      </MCard>
    </li>
  </ul>
</template>
```

### Scenario: admin-only hint on wide windows

```vue
<!-- nuxt -->
<template>
  <div>
    <MResponsive show="lg-up" tag="p" class="text-body-small text-on-surface-variant">
      Przeciągnij nagłówek kolumny, aby zmienić jej kolejność.
    </MResponsive>
  </div>
</template>
```

## Pitfalls

- Hidden is not removed: both copies are mounted, so a duplicated expensive component (a map, a table) runs twice. Use `useWindowSizeClass` with `v-if` when only one should exist (source: pkg:src/components/MResponsive.vue:53-57).
- Tailwind breakpoints, not M3 classes: `md-up` starts at 768px, whereas `MListDetail` switches at 840px of its own width. Combining them can show a state in between (source: pkg:src/components/MResponsive.vue:24-44).
- Window-based: inside a narrow container on a wide screen it still counts as wide (source: pkg:src/components/MResponsive.vue:24-44).
- `show` wins over `hide` when both are given; passing both is a mistake (source: pkg:src/components/MResponsive.vue:46-50).
- The shown state is `block`; a flex parent that needs `inline` or `flex` children should wrap an inner element instead (source: pkg:src/components/MResponsive.vue:25-32).
- Without `@import '@m3ui-vue/m3ui-vue/theme'` in the app's CSS Tailwind does not see the library's class names and the component shows everything (inferred from source: pkg:src/styles/theme.css:2).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/layout/MResponsive.vue; site: https://m3ui.dev/components/layout/mresponsive.
- No example app uses it.
