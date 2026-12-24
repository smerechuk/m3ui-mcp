---
name: MSection
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.1.9"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSection }
related: [MTitle, MSubtitle, MText, MDivider, MCard, MContainer]
keywords: [section, header, title, subtitle, actions, divider, page section, settings section]
sources:
  - "pkg:src/components/MSection.vue:1-78"
  - "pkg:src/components/MText.vue:10-15"
  - "pkg:src/__tests__/ssr.test.ts:105-117"
  - "pkg:dist/api.json"
  - "lib@cdd6293:CHANGELOG.md:2148"
  - "docs@e5c48b9:src/pages/components/layout/MSection.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MSection` wraps a semantic `<section>` container with an optional header row (`title`, `subtitle`, `#actions` slot, or custom `#title` and `#subtitle` slots), an optional 1px bottom header `divider`, and configurable `gap` to the `default` slot content (source: pkg:src/components/MSection.vue:1-78).

## Usage

### When to use

- Grouping settings panels, dashboard blocks or detail views under a consistent title, optional subtitle and right-aligned header action buttons (inferred from source: pkg:src/components/MSection.vue:13-27; pkg:src/components/MSection.vue:60-77).
- Repeating page blocks that need an optional hairline divider separating the header from the body (source: pkg:src/components/MSection.vue:74).

### When not to use

- Elevated, outlined or clickable surface containers with padding: wrap a `MCard` inside or use `MCard` directly for a standalone item card.
- Collapsible sections: use `MExpansionPanel`.
- Standalone page headings without an action bar or body grouping: use `MTitle` or `MText`.

## Anatomy and variants

- Root element: `<section class="flex flex-col" :class="contentGap">` (source: pkg:src/components/MSection.vue:61).
- Header block: rendered only when `title`, `subtitle`, `$slots.title` or `$slots.actions` is truthy (source: pkg:src/components/MSection.vue:62).
  - Left column: `#title` slot (fallback `<p v-if="title" :class="titleClass">` using `font-medium` and `titleVariant`, which defaults to `'title-large'`) followed by `#subtitle` slot (fallback `<p v-if="subtitle" class="mt-1 text-body-medium text-on-surface-variant">`) (source: pkg:src/components/MSection.vue:26; pkg:src/components/MSection.vue:38-57; pkg:src/components/MSection.vue:64-71).
  - Right column: `#actions` slot aligned via `flex items-start justify-between` (source: pkg:src/components/MSection.vue:63; pkg:src/components/MSection.vue:72).
- `divider`: when `true` (default `false`), renders `<div class="mt-4 h-px bg-outline-variant" />` below the header row inside the header wrapper (source: pkg:src/components/MSection.vue:20-26; pkg:src/components/MSection.vue:74).
- `gap`: space between the header wrapper and the `default` slot (`none`, `xs`, `sm`, `md` default, `lg`, `xl` mapping to `gap-0`..`gap-8`) (source: pkg:src/components/MSection.vue:22-36; pkg:src/components/MSection.vue:56).
- `titleVariant`: any `TextVariant` value (`display-*`, `headline-*`, `title-*`, `body-*`, `label-*`, default `'title-large'`) (source: pkg:src/components/MSection.vue:24-54; pkg:src/components/MText.vue:10-15).

## Behavior

- Purely declarative template with computed gap and title class arrays; no internal state, events or exposed members (source: pkg:src/components/MSection.vue:10-58; pkg:dist/api.json).
- Header rendering condition checks `title || subtitle || $slots.title || $slots.actions` — it does not check `$slots.subtitle` (source: pkg:src/components/MSection.vue:62).

## Styling

- `MSection` adds no background, border or padding on the `<section>` root; supply spacing or surface tokens via `class` or child components (source: pkg:src/components/MSection.vue:61).
- Title text is always `font-medium` (inherited color) and the prop-based subtitle is always `text-body-medium text-on-surface-variant`; the divider uses `bg-outline-variant` (source: pkg:src/components/MSection.vue:57; pkg:src/components/MSection.vue:69; pkg:src/components/MSection.vue:74).

## Accessibility

- Uses `<section>` as root, but the default `title` prop renders a `<p>` tag rather than `<h2>`/`<h3>`, and `<section>` has no `aria-label` or `aria-labelledby` by default (source: pkg:src/components/MSection.vue:61; pkg:src/components/MSection.vue:66).
- Screen readers only expose `<section>` as a `region` landmark when it has an accessible name: pass `aria-label` (or `aria-labelledby`) on `<MSection>`, or provide a semantic heading (`<h2>`, `<h3>`, or `MText` with `MText.tag="h2"`) in `#title` (inferred from source: pkg:src/components/MSection.vue:61-67).

## SSR / Nuxt

- Auto-imported as `<MSection>` in Nuxt. Pure static markup and Tailwind classes with no browser APIs; renders identically on server and client (source: pkg:src/components/MSection.vue:60-77; pkg:src/__tests__/ssr.test.ts:105-117).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MSection, MCard } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MSection title="Picking zone">
    <MCard variant="outlined" class="p-4">List of active stations.</MCard>
  </MSection>
</template>
```

### Typical: subtitle, divider and header actions

```vue
<script setup lang="ts">
import { MSection, MButton, MCard } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MSection
    title="Label printers"
    subtitle="Assigned to packing station #02"
    divider
    gap="md"
    aria-label="Label printers"
  >
    <template #actions>
      <div class="flex items-center gap-2">
        <MButton variant="text" size="sm">Test print</MButton>
        <MButton size="sm" icon="add">Add printer</MButton>
      </div>
    </template>

    <MCard variant="outlined" class="p-4">
      <p class="text-body-medium">Zebra ZD421 — online (192.168.10.45)</p>
    </MCard>
  </MSection>
</template>
```

### Advanced: semantic heading in `#title` and custom `#subtitle`

```vue
<script setup lang="ts">
import { MSection, MText, MButton, MGrid, MBox } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MSection gap="lg" divider aria-labelledby="pack-metrics-heading">
    <template #title>
      <MText id="pack-metrics-heading" variant="headline-small" tag="h2" weight="medium">
        Shift throughput
      </MText>
    </template>
    <template #subtitle>
      <MText variant="body-small" color="on-surface-variant">
        Last updated: just now
      </MText>
    </template>
    <template #actions>
      <MButton variant="tonal" size="sm" icon="refresh">Refresh</MButton>
    </template>

    <MGrid :cols="1" :sm="3" gap="md">
      <MBox surface="container" padding="md" rounded="md">Packed: 84</MBox>
      <MBox surface="container" padding="md" rounded="md">Average time: 1m 42s</MBox>
      <MBox surface="container" padding="md" rounded="md">Scan errors: 0</MBox>
    </MGrid>
  </MSection>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <MSection title="Scanner settings" subtitle="Terminal work mode" title-variant="title-medium" gap="sm">
    <MBox surface="container-low" padding="md" rounded="lg">
      Automatic approval after scanning an EAN-13 code.
    </MBox>
  </MSection>
</template>
```

## Pitfalls

- The `gap` applies to every direct child of the `<section>` flex column: the header block and each top-level node you put in the default slot. Several sibling elements in the slot are spaced by `gap` from each other too, and a `v-for` list becomes spaced items; wrap the body in one element when you want a single block (source: pkg:src/components/MSection.vue:61-77).
- `divider` is drawn inside the header block, so it also disappears when the header block is not rendered (no `title`, `subtitle`, `#title` or `#actions`) (source: pkg:src/components/MSection.vue:62-75).
- The header's left column is a plain `<div>` with no `min-w-0` and the title `<p>` is not truncated; long titles wrap and push `#actions` to the right edge (source: pkg:src/components/MSection.vue:63-73).
- Passing only `#subtitle` (without `title`, `subtitle` prop, `#title` or `#actions`) renders nothing for the header because the `v-if` guard omits `$slots.subtitle` (source: pkg:src/components/MSection.vue:62).
- Because `#actions` sits inside `flex items-start justify-between` without `gap` or `flex-wrap`, a long title and wide action buttons can touch or overflow on narrow phone screens unless you give the title container `min-w-0` or wrap actions appropriately (inferred from source: pkg:src/components/MSection.vue:63-73).
- `title` renders `<p>` instead of a heading tag (`<h2>`, `<h3>`), so document outlines and screen-reader heading shortcuts miss `MSection` titles unless you supply a heading element in `#title` (source: pkg:src/components/MSection.vue:66).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/layout/MSection.vue and https://m3ui.dev/components/layout/msection
