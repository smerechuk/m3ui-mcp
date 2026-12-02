---
name: MDivider
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Divider"
  url: "https://m3.material.io/components/divider"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDivider }
related: [MList, MListItem, MListSubheader, MMenuDivider, MCard]
keywords: [divider, separator, horizontal rule, vertical divider, labelled divider, inset divider, hr, line, rozdzielacz, linia pozioma, linia pionowa, podział, etykieta, wcięcie, kreska]
sources:
  - "pkg:src/components/MDivider.vue"
  - "pkg:src/components/MListItem.vue"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "docs@b784151:src/pages/components/data-display/MDivider.vue"
  - "docs@b784151:src/examples/registry.ts"
  - "https://m3.material.io/components/divider"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MDivider` is a 1 px separator line in `outline-variant`: horizontal (optionally with a centred label or an inset) or vertical (source: pkg:src/components/MDivider.vue:2-4; pkg:src/components/MDivider.vue:15-31).

## Usage

### When to use

- Separating groups of content in a card, a form or a panel (source: pkg:src/components/MDivider.vue:16-25).
- A labelled break such as "lub" or a date between blocks (`label`) (source: pkg:src/components/MDivider.vue:23-24).
- A vertical line between items of a toolbar row (`vertical`) (source: pkg:src/components/MDivider.vue:27-31).

### When not to use

- Between rows of an `MList`: use the list's `dividers` prop. A `div` between `li` elements is invalid HTML and ends a segmented run (see `MList`).
- In a menu: `MMenuDivider`.
- As spacing: use gap or margin; M3 asks dividers to be used sparingly (https://m3.material.io/components/divider).

## Anatomy and variants

| Variant | Output | Source |
|---|---|---|
| horizontal | `div[role=separator]` flex row: a `h-px` line, and with `label` a `label-small` text between two lines | pkg:src/components/MDivider.vue:16-25 |
| `inset` | the same row with `ms-16` (64 px, a logical start margin that flips in RTL); for rows with a leading icon | pkg:src/components/MDivider.vue:11; pkg:src/components/MDivider.vue:19 |
| `vertical` | `div[role=separator]`, `w-px self-stretch`: as tall as the flex parent | pkg:src/components/MDivider.vue:27-31 |

- `label` applies to horizontal dividers only; `inset` also only to horizontal (source: pkg:src/components/MDivider.vue:8-11; pkg:src/components/MDivider.vue:27-31).
- Colour is fixed to `outline-variant`; there is no colour prop (source: pkg:src/components/MDivider.vue:22; pkg:src/components/MDivider.vue:29).

## Behavior

- Presentational: no events, slots or state (source: pkg:dist/api.json).
- A vertical divider takes its height from the parent through `self-stretch`, so the parent must be a flex (or grid) container with a height; in a block parent it collapses to 0 height (inferred from source: pkg:src/components/MDivider.vue:29).
- The horizontal divider is a flex row with `gap-3` and takes the full width of its container; the lines use `flex-1` (source: pkg:src/components/MDivider.vue:18; pkg:src/components/MDivider.vue:22-24).

## Styling

- Place spacing with `class="my-4"` (the class falls to the root div; inferred from source: pkg:src/components/MDivider.vue:16-31).
- Do not restyle the colour with `bg-*`: in a horizontal divider the lines are child divs, so a class on the component reaches only the flex row, not the line (source: pkg:src/components/MDivider.vue:22).
- `inset` is a fixed 64 px (`ms-16`, logical start margin), the same offset the inset line between `MList` rows uses (`start-16`). It is not computed from the real leading size: a row with a 24 px icon has its text at 56 px, one with a 40 px avatar at 72 px (source: pkg:src/components/MDivider.vue:19; pkg:src/components/MListItem.vue:464-468).

## Accessibility

- Both orientations have `role="separator"`; the vertical one has no `aria-orientation="vertical"`, so assistive technology treats it as horizontal (inferred from source: pkg:src/components/MDivider.vue:20; pkg:src/components/MDivider.vue:30).
- The label is plain text inside the `role="separator"` element. ARIA treats the children of a separator as presentational, so some screen readers may skip the text: if the label carries meaning ("lub"), do not rely on it being announced (inferred from source: pkg:src/components/MDivider.vue:20-23).
- Purely decorative dividers can be hidden with `aria-hidden="true"` (attributes fall through to the root) (inferred from source: pkg:src/components/MDivider.vue:16-31).

## SSR / Nuxt

- Pure template; same on server and client (source: pkg:src/components/MDivider.vue:5-31).
- Auto-imported as `<MDivider>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MDivider } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div>
    <p>Dane zamówienia</p>
    <MDivider class="my-4" />
    <p>Pozycje</p>
  </div>
</template>
```

### Typical: labelled divider in a sign-in style form

```vue
<script setup lang="ts">
import { MButton, MDivider } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex max-w-sm flex-col gap-4">
    <MButton variant="filled">Zaloguj e-mailem</MButton>
    <MDivider label="lub" />
    <MButton variant="outlined">Użyj kodu z aplikacji</MButton>
  </div>
</template>
```

### Advanced: vertical dividers in a toolbar row

```vue
<script setup lang="ts">
import { MDivider, MIconButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex h-10 items-center gap-2" role="toolbar" aria-label="Formatowanie">
    <MIconButton icon="format_bold" label="Pogrubienie" />
    <MIconButton icon="format_italic" label="Kursywa" />
    <MDivider vertical aria-hidden="true" />
    <MIconButton icon="format_list_bulleted" label="Lista" />
  </div>
</template>
```

### Scenario: section break in a manager card (Nuxt)

```vue
<!-- nuxt -->
<template>
  <MCard variant="outlined" title="Pakowanie">
    <div class="p-4"><slot name="summary" /></div>
    <MDivider />
    <div class="p-4"><slot name="details" /></div>
  </MCard>
</template>
```

## Pitfalls

- `vertical` with `label` or `inset`: both are ignored (source: pkg:src/components/MDivider.vue:27-31).
- A vertical divider in a non-flex parent is invisible (see Behavior) (inferred from source: pkg:src/components/MDivider.vue:29).
- Using `MDivider` inside an `MList` between rows breaks the list structure; use `MList`'s `dividers` (inferred from source: pkg:src/components/MDivider.vue:16).
- `label` with `inset`: the whole row shifts right, including the left line, so the label is not centred in the container (inferred from source: pkg:src/components/MDivider.vue:18-25).
- A long `label` never wraps: it is `shrink-0` between two `flex-1` lines, so it overflows a narrow container instead of shrinking (source: pkg:src/components/MDivider.vue:23).
- `class` and attributes land on the root `div` only (the flex row, or the vertical line itself); in the horizontal case a `bg-*` class does not recolour the lines (source: pkg:src/components/MDivider.vue:16-31).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/data-display/MDivider.vue; site: https://m3ui.dev/components/data-display/mdivider.
- Example applications using `MDivider`: files, maxflow, org (upstream `src/examples`).
