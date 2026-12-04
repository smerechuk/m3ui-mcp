---
name: MSubtitle
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.1.9"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSubtitle }
related: [MText, MTitle, MSection]
keywords: [subtitle, secondary text, muted text, caption, body text, description, podtytuł, tekst pomocniczy, opis, tekst drugorzędny]
sources:
  - "pkg:src/components/MSubtitle.vue:1-38"
  - "pkg:src/components/MText.vue:49-51"
  - "pkg:src/styles/theme.css:186-192"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:1436"
  - "docs@a6d865f:src/pages/components/layout/MSubtitle.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MSubtitle` is a thin wrapper around `MText` for secondary descriptions, mapping `size` (`large`, `medium`, `small`) to Material 3 `body-large`, `body-medium` and `body-small` (`<p>` elements) and defaulting `color` to `'on-surface-variant'` (source: pkg:src/components/MSubtitle.vue:1-38; pkg:src/components/MText.vue:49-51).

## Usage

### When to use

- Helper text or secondary descriptions paired directly under `MTitle` or a section heading (inferred from source: pkg:src/components/MSubtitle.vue:1-38).
- Muted body paragraphs where `on-surface-variant` is the desired default without repeating `body-*` variant and `MText.color="on-surface-variant"` (source: pkg:src/components/MSubtitle.vue:22-36).

### When not to use

- Inline metadata badges or button labels (`label-*`, `<span>`): `MSubtitle` renders a block `<p>` element via `MText` (`body-*`); use `MText` with `MText.variant="label-medium"` or `MText.tag="span"`.
- Multi-line clamped summaries (`lines`) or explicit font weights (`weight`): `MSubtitle` does not declare `lines`, `weight` or `tag` props (`api.json`); use `MText` directly.

## Anatomy and variants

- Renders `MText` forwarding `variant`, `color`, `align` and `truncate` with the `default` slot (source: pkg:src/components/MSubtitle.vue:34-37).
- `size`:
  - `large` (default) → `MText.variant="body-large"` (`<p>`, 16px) (source: pkg:src/components/MSubtitle.vue:22-29; pkg:src/components/MText.vue:49; pkg:src/styles/theme.css:186).
  - `medium` → `MText.variant="body-medium"` (`<p>`, 14px) (source: pkg:src/components/MSubtitle.vue:27; pkg:src/components/MText.vue:50; pkg:src/styles/theme.css:189).
  - `small` → `MText.variant="body-small"` (`<p>`, 12px) (source: pkg:src/components/MSubtitle.vue:28; pkg:src/components/MText.vue:51; pkg:src/styles/theme.css:192).
- `color`: defaults to `'on-surface-variant'`, also accepts `'on-surface'`, `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, `'inherit'` (source: pkg:src/components/MSubtitle.vue:16; pkg:src/components/MSubtitle.vue:22).
- `align`: `'left'`, `'center'`, `'right'`; `truncate`: `boolean` (source: pkg:src/components/MSubtitle.vue:18-20).

## Behavior

- Pure stateless wrapper mapping `size` to `body-*` and forwarding `color`, `align` and `truncate` to `MText`; no events or exposed members (source: pkg:src/components/MSubtitle.vue:11-37; pkg:dist/api.json).

## Styling

- Uses `text-on-surface-variant` by default, which automatically adjusts between light and dark themes (source: pkg:src/components/MSubtitle.vue:22; pkg:src/components/MText.vue:77).
- Attributes such as `class` and `id` fall through via `MText` to the rendered `<p>` tag (inferred from source: pkg:src/components/MSubtitle.vue:35; pkg:src/components/MText.vue:119).

## Accessibility

- Renders a `<p>` element (via `MText`'s `body-*` mapping), not a heading tag (`<h2>`–`<h6>`), so screen-reader heading navigation skips subtitles as expected (source: pkg:src/components/MSubtitle.vue:25-36; pkg:src/components/MText.vue:49-51).
- `on-surface-variant` maintains M3 contrast against `surface` and `surface-container-*` backgrounds; avoid placing it on saturated container backgrounds without checking contrast (inferred from source: pkg:src/components/MSubtitle.vue:22).

## SSR / Nuxt

- Auto-imported as `<MSubtitle>` in Nuxt. Pure `<p>` markup with Tailwind classes and no browser APIs; renders identically on server and client (source: pkg:src/components/MSubtitle.vue:34-37; pkg:src/__tests__/ssr.test.ts:65-77).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MSubtitle } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MSubtitle>Ostatnia synchronizacja magazynu: 2 min temu</MSubtitle>
</template>
```

### Typical: sizes and pairing with `MTitle`

```vue
<script setup lang="ts">
import { MTitle, MSubtitle } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="space-y-4">
    <div>
      <MTitle size="medium">Przyjęcia towaru</MTitle>
      <MSubtitle size="large">Dostawy zaplanowane na dzisiejszą zmianę</MSubtitle>
    </div>

    <div class="space-y-1">
      <MSubtitle size="medium">Wersja robocza dokumentu PZ</MSubtitle>
      <MSubtitle size="small" color="error">Brak przypisanej lokalizacji docelowej</MSubtitle>
    </div>
  </div>
</template>
```

### Advanced: order header with truncated courier note

```vue
<script setup lang="ts">
import { MTitle, MSubtitle, MBox } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{
  orderNumber: string
  note: string
}>()
</script>

<template>
  <MBox surface="container-low" padding="md" rounded="lg" class="max-w-sm space-y-1">
    <MTitle size="small">{{ props.orderNumber }}</MTitle>
    <MSubtitle size="medium" truncate :title="props.note">
      {{ props.note }}
    </MSubtitle>
  </MBox>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <MSubtitle size="small" align="center">Wersja aplikacji magazynowej 2.4</MSubtitle>
</template>
```

## Pitfalls

- `MSubtitle` always renders a block `<p>` element (via `MText`'s `body-*` default) and does not declare `tag`, `lines` or `weight` in its props: use `MText` directly when you need an inline `<span>` or multi-line clamping (source: pkg:src/components/MSubtitle.vue:12-36; pkg:src/components/MText.vue:49-51; pkg:dist/api.json).
- `align="right"` produces `text-end` (logical), not `text-right`: in a right-to-left page it aligns left (source: pkg:src/components/MText.vue:91-95).
- `MSubtitle` declares no `tag`, `lines` or `weight` props, but its only root is `MText`, so undeclared attributes fall through to `MText` and reach its props at runtime (a `tag`, `lines` or `weight` attribute written on the subtitle). They are not in `api.json`, so with `strictTemplates` the type checker may reject them; if so, use `MText` directly (inferred from source: pkg:src/components/MSubtitle.vue:34-37; pkg:src/components/MText.vue:16-37).
- `align` has no default in `MSubtitle`, so `MText`'s `align="left"` fallback applies, which emits no CSS alignment class and does not override an ancestor's `text-center` or `text-right` (source: pkg:src/components/MSubtitle.vue:22; pkg:src/components/MText.vue:91-95).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/layout/MSubtitle.vue and https://m3ui.dev/components/layout/msubtitle
