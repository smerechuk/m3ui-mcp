---
name: MText
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.1.9"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MText }
related: [MTitle, MSubtitle, MSection, MTypewriter]
keywords: [text, typography, type scale, display, headline, title, body, label, truncate, line clamp, semantic tag]
sources:
  - "pkg:src/components/MText.vue:1-141"
  - "pkg:src/styles/theme.css:165-215"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "lib@79fce0d:CHANGELOG.md:1476"
  - "docs@6fd42e9:src/pages/components/layout/MText.vue"
  - "https://m3.material.io/styles/typography/overview"
  - "pkg:src/index.ts"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "source-read" }
---

## Summary

`MText` renders any of the 15 Material 3 typography scale variants (`display-*`, `headline-*`, `title-*`, `body-*`, `label-*`) with an automatically selected semantic HTML tag (`h1`–`h3`, `p`, or `span`), optional `tag` override, M3 color role, `align`, `weight`, single-line `truncate` and multi-line clamping (`lines`) (source: pkg:src/components/MText.vue:1-141).

## Usage

### When to use

- Rendering Material 3 type-scale roles cleanly without manually pairing `text-*` tokens with semantic tags (`<h1>`–`<h3>`, `<p>`, `<span>`) (source: pkg:src/components/MText.vue:42-92).
- Cards, list rows or warehouse status tiles that need single-line ellipsis (`truncate`) or 1–6 line clamping (`lines`) (source: pkg:src/components/MText.vue:33-35; pkg:src/components/MText.vue:116-134).

### When not to use

- Standard three-tier screen headings (`headline-large`/`medium`/`small` at medium weight): `MTitle` is a shorthand wrapper.
- Standard muted body subtitles (`on-surface-variant`): `MSubtitle` is a shorthand wrapper.
- Animated character-by-character text reveal: use `MTypewriter`.

## Anatomy and variants

- Root element: dynamic `<component :is="resolvedTag" :class="classes">` rendering the `default` slot (source: pkg:src/components/MText.vue:125-140).
- `variant` (`TextVariant`, default `'body-medium'`) and auto-selected `tag`:
  - `display-large` → `h1`, `display-medium` → `h2`, `display-small` → `h3` (source: pkg:src/components/MText.vue:42-45).
  - `headline-large` → `h1`, `headline-medium` → `h2`, `headline-small` → `h3` (source: pkg:src/components/MText.vue:46-48).
  - `title-large`, `title-medium`, `title-small` → `p` (source: pkg:src/components/MText.vue:49-51).
  - `body-large`, `body-medium`, `body-small` → `p` (source: pkg:src/components/MText.vue:52-54).
  - `label-large`, `label-medium`, `label-small` → `span` (source: pkg:src/components/MText.vue:55-57).
  - Since 1.11.0 each has an M3 Expressive `-emphasized` twin (`headline-small-emphasized`, `label-large-emphasized`…): same size and tracking, heavier weight, and the same default tag as its base variant. `TextVariant` is an exported type (source: pkg:src/components/MText.vue:10-21; pkg:src/components/MText.vue:77-92; pkg:src/components/MText.vue:125; pkg:src/index.ts:384; lib@79fce0d:CHANGELOG.md:21).
- `tag`: explicit HTML tag string overriding the auto-selected tag (source: pkg:src/components/MText.vue:27; pkg:src/components/MText.vue:125).
- `color`: `'inherit'` (default), `'on-surface'`, `'on-surface-variant'`, `'primary'`, `'secondary'`, `'tertiary'`, `'error'` (source: pkg:src/components/MText.vue:29; pkg:src/components/MText.vue:39; pkg:src/components/MText.vue:94-102).
- `align`: `'left'` (default, maps to `''`), `'center'` (`text-center`), `'right'` (`text-end`, a logical alignment: it sits on the left in a right-to-left page) (source: pkg:src/components/MText.vue:31; pkg:src/components/MText.vue:39; pkg:src/components/MText.vue:110-114).
- `weight`: optional override `'regular'` (`font-normal`), `'medium'` (`font-medium`), `'bold'` (`font-bold`) (source: pkg:src/components/MText.vue:37; pkg:src/components/MText.vue:104-108).
- `truncate`: adds `truncate` (single-line ellipsis); `lines`: `1 | 2 | 3 | 4 | 5 | 6` adds `line-clamp-1`..`line-clamp-6` (source: pkg:src/components/MText.vue:33-35; pkg:src/components/MText.vue:116-134).

## Behavior

- Purely declarative computed tag and class list; no state, events or exposed members (source: pkg:src/components/MText.vue:8-135; pkg:dist/api.json).
- The resolved HTML tag falls back to the variant's default tag whenever `tag` is falsy or omitted (source: pkg:src/components/MText.vue:125).

## Styling

- Typography sizes and line-heights come from the M3 theme tokens (`--text-display-large` through `--text-label-small`) in `theme.css` (source: pkg:src/styles/theme.css:165-215; pkg:src/components/MText.vue:60-92).
- `color` defaults to `'inherit'`, so `MText` adopts its container's text color (such as `text-on-primary-container` inside a tinted box) unless explicitly overridden (source: pkg:src/components/MText.vue:39; pkg:src/components/MText.vue:101).
- For emphasis prefer an `-emphasized` variant (the type scale's own heavier style, `text-<variant>-emphasized`) over `weight`, which only overrides the font weight (source: pkg:src/components/MText.vue:60-92; pkg:src/components/MText.vue:104-108). `MTitle` and `MSubtitle` use the base variants only.

## Accessibility

- Auto-selected tags couple visual scale with heading level (`display-large`/`headline-large` → `h1`, `*-medium` → `h2`, `*-small` → `h3`) (source: pkg:src/components/MText.vue:42-48).
- When heading hierarchy differs from visual size (e.g. a small card heading that must be `<h2>` or a large display KPI that is not a heading), pass `tag="h2"` or `tag="p"` explicitly (inferred from source: pkg:src/components/MText.vue:27; pkg:src/components/MText.vue:125).
- Conversely, `title-*` variants default to `<p>`, so section headers styled as `title-large` need `tag="h2"` or `tag="h3"` to appear in the document outline (source: pkg:src/components/MText.vue:49-51).

## SSR / Nuxt

- Auto-imported as `<MText>` in Nuxt. Renders pure HTML elements and Tailwind classes with no DOM or `window` usage; identical on server and client (source: pkg:src/components/MText.vue:125-140; pkg:src/__tests__/ssr.test.ts:65-77).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MText } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MText variant="body-large">Zeskanuj kod kreskowy produktu, aby kontynuować.</MText>
</template>
```

### Typical: semantic heading override, color roles and truncation

```vue
<script setup lang="ts">
import { MText } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="max-w-xs space-y-2 rounded-lg bg-surface-container p-4">
    <MText variant="title-medium" tag="h2" weight="medium">
      Zamówienie #PL-90412
    </MText>
    <MText variant="body-medium" color="on-surface-variant" truncate>
      Bardzo długa nazwa produktu z wieloma wariantami magazynowymi
    </MText>
    <MText variant="label-small-emphasized" color="error">
      Wymagana kontrola wagi
    </MText>
  </div>
</template>
```

### Advanced: typed `TextVariant` scale preview and multi-line clamping

```vue
<script setup lang="ts">
import { MText } from '@m3ui-vue/m3ui-vue'

const samples: {
  variant: 'display-small' | 'headline-small' | 'title-medium' | 'label-large'
  tag?: string
  label: string
}[] = [
  { variant: 'display-small', tag: 'p', label: '142 paczki' },
  { variant: 'headline-small', tag: 'h2', label: 'Strefa wysyłki B' },
  { variant: 'title-medium', tag: 'h3', label: 'Priorytet ekspresowy' },
  { variant: 'label-large', label: 'INPOST-PACZKOMAT' },
]
</script>

<template>
  <div class="max-w-sm space-y-3">
    <div v-for="item in samples" :key="item.variant">
      <MText :variant="item.variant" :tag="item.tag">{{ item.label }}</MText>
    </div>
    <MText variant="body-small" color="on-surface-variant" :lines="2">
      Instrukcja pakowania: umieść wkład chłodzący na dnie kartonu, owiń szkło folią bąbelkową i naklej etykietę ostrzegawczą na górnej klapie.
    </MText>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <div class="space-y-1">
    <MText variant="headline-medium" tag="h1" weight="medium">Panel magazynu</MText>
    <MText variant="body-medium" color="on-surface-variant" align="left">
      Zmiana poranna: 06:00–14:00
    </MText>
  </div>
</template>
```

## Pitfalls

- `align="left"` maps to an empty class string `''`, not `text-left`: if an ancestor has `text-center`, `text-right` or RTL alignment, `align="left"` will not override it; pass `class="text-left"` if you need to force left alignment (source: pkg:src/components/MText.vue:110-114).
- Combining `truncate` and `lines` does not work as expected because `truncate` forces `white-space: nowrap`, preventing multi-line wrapping for `line-clamp-*`; use one or the other (inferred from source: pkg:src/components/MText.vue:132-133).
- `truncate` (`white-space: nowrap; overflow: hidden`) has no effect on `<span>` (`label-*` variants) unless the element is given `block` or `inline-block` and a constrained width, because `display: inline` ignores width/overflow (inferred from source: pkg:src/components/MText.vue:55-57; pkg:src/components/MText.vue:132).
- `truncate` and `lines` only clip when the element has a bounded width. Inside a flex row the text element needs `min-w-0` (`class="min-w-0"`), otherwise its min-content width stretches the parent instead of ellipsizing. `lines` uses `line-clamp-*`, which Tailwind implements with `display: -webkit-box`, so a `display` class passed on the same element conflicts with it (source: pkg:src/components/MText.vue:116-134; pkg:src/components/MText.vue:138).
- `class`, `id` and other attributes fall through to the single rendered element; `class` is merged after the generated classes, so `text-*` utilities passed by you compete with the variant and colour classes by stylesheet order, not by position (source: pkg:src/components/MText.vue:127-140).
- Multiple `<MText variant="headline-large">` or `<MText variant="display-large">` instances on one page emit multiple `<h1>` elements unless `tag` is overridden (source: pkg:src/components/MText.vue:43; pkg:src/components/MText.vue:46).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/layout/MText.vue and https://m3ui.dev/components/layout/mtext
