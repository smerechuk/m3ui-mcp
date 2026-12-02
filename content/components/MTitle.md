---
name: MTitle
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.1.9"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTitle }
related: [MText, MSubtitle, MSection]
keywords: [title, heading, headline, h1, h2, h3, typography, nagłówek, tytuł, sekcja, typografia]
sources:
  - "pkg:src/components/MTitle.vue:1-38"
  - "pkg:src/components/MText.vue:39-45"
  - "pkg:src/styles/theme.css:163-182"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:1431"
  - "docs@b784151:src/pages/components/layout/MTitle.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MTitle` is a thin wrapper around `MText` that renders medium-weight Material 3 `headline-*` headings in three sizes: `large` (`headline-large`, `<h1>`), `medium` (`headline-medium`, `<h2>`) and `small` (`headline-small`, `<h3>`) (source: pkg:src/components/MTitle.vue:1-38; pkg:src/components/MText.vue:43-45).

## Usage

### When to use

- Screen, page or major section headings where `headline-large` (32px), `headline-medium` (28px) or `headline-small` (24px) at `font-medium` matches the hierarchy (source: pkg:src/components/MTitle.vue:25-36; pkg:src/styles/theme.css:163-170).

### When not to use

- Smaller card or dialog titles (`title-large`, `title-medium`, `title-small`) or display hero numerals (`display-*`): use `MText` directly.
- Headings that need an explicit HTML tag differing from the `h1`/`h2`/`h3` mapping, multi-line clamping (`lines`) or bold/regular weight: `MTitle` does not declare `tag`, `lines` or `weight` props (`api.json`); use `MText` directly (source: pkg:dist/api.json).
- Muted secondary descriptions below a heading: use `MSubtitle`.

## Anatomy and variants

- Renders `MText` with `MText.weight="medium"`, forwarding `variant`, `color`, `align` and `truncate` and the `default` slot (source: pkg:src/components/MTitle.vue:34-37).
- `size`:
  - `large` (default) → `MText.variant="headline-large"` (renders `<h1>`, 32px) (source: pkg:src/components/MTitle.vue:22-29; pkg:src/components/MText.vue:43).
  - `medium` → `MText.variant="headline-medium"` (renders `<h2>`, 28px) (source: pkg:src/components/MTitle.vue:27; pkg:src/components/MText.vue:44).
  - `small` → `MText.variant="headline-small"` (renders `<h3>`, 24px) (source: pkg:src/components/MTitle.vue:28; pkg:src/components/MText.vue:45).
- `color`: `'inherit'` (default), `'on-surface'`, `'on-surface-variant'`, `'primary'`, `'secondary'`, `'tertiary'`, `'error'` (source: pkg:src/components/MTitle.vue:16; pkg:src/components/MTitle.vue:22).
- `align`: `'left'`, `'center'`, `'right'`; `truncate`: `boolean` (source: pkg:src/components/MTitle.vue:18-20).

## Behavior

- Pure stateless wrapper forwarding `size`-mapped `variant`, fixed `MText.weight="medium"`, `color`, `align` and `truncate` to `MText`; no emits or exposed members (source: pkg:src/components/MTitle.vue:11-37; pkg:dist/api.json).

## Styling

- Always applies `font-medium` via `MText.weight="medium"` and defaults `color` to `'inherit'` (source: pkg:src/components/MTitle.vue:22; pkg:src/components/MTitle.vue:35).
- Attributes such as `class` and `id` fall through via `MText` to the underlying heading element (inferred from source: pkg:src/components/MTitle.vue:35; pkg:src/components/MText.vue:119).

## Accessibility

- `size="large"` renders `<h1>`, `size="medium"` renders `<h2>` and `size="small"` renders `<h3>` (source: pkg:src/components/MTitle.vue:25-35; pkg:src/components/MText.vue:43-45).
- Keep one `size="large"` (`<h1>`) per view and avoid skipping from `<h1>` (`large`) straight to `<h3>` (`small`) without an intervening `<h2>` (inferred from source: pkg:src/components/MTitle.vue:25-29; pkg:src/components/MText.vue:43-45).

## SSR / Nuxt

- Auto-imported as `<MTitle>` in Nuxt. Pure semantic heading markup with no browser APIs; renders identically on server and client (source: pkg:src/components/MTitle.vue:34-37; pkg:src/__tests__/ssr.test.ts:65-77).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MTitle } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MTitle>Wydania magazynowe</MTitle>
</template>
```

### Typical: page heading paired with subtitle

```vue
<script setup lang="ts">
import { MTitle, MSubtitle } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <header class="space-y-1">
    <MTitle size="large">Stanowisko pakowania #03</MTitle>
    <MSubtitle size="medium">Zeskanuj koszyk lub numer zamówienia, aby rozpocząć.</MSubtitle>
  </header>
</template>
```

### Advanced: heading hierarchy across sections with truncation and color

```vue
<script setup lang="ts">
import { MTitle, MSubtitle, MCard } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="max-w-lg space-y-6">
    <div>
      <MTitle size="large">Raport dzienny</MTitle>
      <MSubtitle size="large">Podsumowanie zmian z 27.11.2026</MSubtitle>
    </div>

    <MCard variant="outlined" class="space-y-3 p-4">
      <MTitle size="medium" color="primary">Zmiana poranna</MTitle>
      <MTitle size="small" truncate>
        Kolejka pilnych przesyłek kurierskich do odbioru przed 13:00
      </MTitle>
    </MCard>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <MTitle size="medium" align="center">Lista kompletacji</MTitle>
</template>
```

## Pitfalls

- Despite the name `MTitle`, `size` maps to M3's `headline-*` tokens (24–32px) rather than `title-*` (14–22px); for `title-large`/`title-medium`/`title-small` use `MText` (source: pkg:src/components/MTitle.vue:25-29; pkg:src/styles/theme.css:163-182).
- Because `MTitle` couples `size` to `<h1>`/`<h2>`/`<h3>` and does not declare a `tag` prop in its API, using two `<MTitle size="large">` headings on the same page produces two `<h1>` elements (source: pkg:src/components/MTitle.vue:12-21; pkg:src/components/MText.vue:43-45; pkg:dist/api.json).
- `align="right"` produces `text-end` (logical), not `text-right`: in a right-to-left page it aligns left (source: pkg:src/components/MText.vue:91-95).
- `MTitle` declares no `tag`, `lines` or `weight` props, but its only root is `MText`, so undeclared attributes fall through to `MText` and reach its props at runtime (a `tag`, `lines` or `weight` attribute written on the title); a fallthrough `weight` replaces the fixed `medium`. They are not in `api.json`, so with `strictTemplates` the type checker may reject them; if so, use `MText` directly (inferred from source: pkg:src/components/MTitle.vue:34-37; pkg:src/components/MText.vue:16-37).
- `align` has no default in `MTitle`, so `MText`'s default `align="left"` applies (which emits no CSS class and will not override an inherited `text-center`) (source: pkg:src/components/MTitle.vue:22; pkg:src/components/MText.vue:91-95).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/layout/MTitle.vue and https://m3ui.dev/components/layout/mtitle
