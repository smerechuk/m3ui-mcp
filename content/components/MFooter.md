---
name: MFooter
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.2.5"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFooter }
related: [MAppLayout, MSection, MDivider, MBottomAppBar, MIconButton]
keywords: [footer, page footer, site footer, legal links, copyright, social links, brand, stopka, stopka strony, prawa autorskie, linki prawne, media społecznościowe, dolna część strony, regulamin]
sources:
  - "pkg:src/components/MFooter.vue:1-60"
  - "pkg:src/components/MAppLayout.vue:44-47"
  - "lib@5999b7c:CHANGELOG.md:1349"
  - "docs@b784151:src/pages/components/layout/MFooter.vue"
verified: { by: "B3", at: "2026-11-27", method: "source-read" }
---

## Summary

A page footer built from four optional slots: brand, main content, social links and a bottom bar for copyright or legal links, on a chosen surface colour with responsive horizontal padding (source: pkg:src/components/MFooter.vue:2-9; pkg:src/components/MFooter.vue:29-59).

## Usage

### When to use

- The end of a content page, a login or help page: links, contact, legal text, copyright.
- As the `footer` slot content of `MAppLayout` when a fixed strip with status or legal text is needed under the scrolling area.

### When not to use

- App chrome with actions on a phone: `MBottomAppBar` or `MNavigationSuite`.
- A status line with a few values: a plain `div` with `text-label-medium` is lighter.
- Content that must stay visible while scrolling and belongs to the work (a totals bar in the packing screen): your own sticky container.

## Anatomy and variants

- Root: a `<footer class="w-full">` with the surface classes and, with `bordered`, `border-t border-outline-variant` (source: pkg:src/components/MFooter.vue:30-36).
- Four regions, each rendered only when its slot is given, in this order (source: pkg:src/components/MFooter.vue:37-58):
  1. `brand`: `px-6 pt-6 pb-2` (logo, tagline).
  2. default: `px-6 py-6` (navigation columns, free content).
  3. `social`: `flex flex-wrap items-center gap-1 px-6 pb-4` (icon buttons in a row).
  4. `bottom`: `border-t border-outline-variant px-6 py-4` (copyright, legal links).
- Horizontal padding grows with the width: `px-6`, `sm:px-8` (640px), `lg:px-12` (1024px) (source: pkg:src/components/MFooter.vue:38; pkg:src/components/MFooter.vue:43).
- `surface`: `default` (`bg-surface text-on-surface`), `container`, `container-low`, `container-high` (the matching `bg-surface-container*` with `text-on-surface`) and `inverse` (`bg-inverse-surface text-inverse-on-surface`) (source: pkg:src/components/MFooter.vue:15; pkg:src/components/MFooter.vue:20-26).

## Behavior

- Static markup: no state, events or exposed members. Regions with no slot take no space (source: pkg:src/components/MFooter.vue:37-58).
- The default slot area has no layout; arrange columns yourself (`grid`, `MGrid`, `MFlex`) (source: pkg:src/components/MFooter.vue:43-45).
- The `social` slot is already a wrapping flex row with a 4px gap; put icon buttons directly in it (source: pkg:src/components/MFooter.vue:48-50).
- The `bottom` region has its own top border regardless of `bordered`, and `bordered` adds a border at the top of the footer; with both you get two lines (source: pkg:src/components/MFooter.vue:34; pkg:src/components/MFooter.vue:53-55).
- Not fixed or sticky: it sits where it is placed in the flow. In `MAppLayout` the `footer` slot is outside the scrolling `<main>`, so it stays visible (source: pkg:src/components/MAppLayout.vue:44-47).

## Styling

- Choose the surface with `surface`, not with `bg-*` classes: the text colour pairs with it (`text-on-surface`, or `text-inverse-on-surface` for `inverse`) (source: pkg:src/components/MFooter.vue:20-26).
- Inside use role colours for secondary text (`text-on-surface-variant`); on `inverse` use `text-inverse-on-surface` or its opacities, since `on-surface-variant` is not designed for that background (inferred from source: pkg:src/components/MFooter.vue:25).
- Paddings are fixed per region; to change them add padding to your slot content or use a negative margin deliberately. There are no props for it.

## Accessibility

- The root is a `<footer>`, which is the `contentinfo` landmark only when it is a direct child of `<body>` (or not inside a sectioning element); inside a layout `div` it is not exposed as one. Add `aria-label` and a `<nav>` for link groups (inferred from source: pkg:src/components/MFooter.vue:30).
- Wrap groups of links in `<nav aria-label="…">` and give social icon buttons accessible names (`MIconButton.label`) (source: pkg:src/components/MFooter.vue:48-50).
- `inverse` meets the contrast of the inverse roles; do not use low-opacity text on it for legal links (inferred from source: pkg:src/components/MFooter.vue:25).

## SSR / Nuxt

- Auto-imported as `<MFooter>`. Pure markup and CSS, identical on server and client (source: pkg:src/components/MFooter.vue:29-59).
- In Nuxt put it in `layouts/default.vue` after `<slot />`, or in a page for page-specific content.

## Examples

### Minimal: copyright line

```vue
<script setup lang="ts">
import { MFooter } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MFooter bordered>
    <template #bottom>
      <p class="text-label-medium text-on-surface-variant">© Acme App</p>
    </template>
  </MFooter>
</template>
```

### Typical: brand, link columns, social buttons and legal links

```vue
<script setup lang="ts">
import { MFooter, MIconButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MFooter surface="container-low">
    <template #brand>
      <p class="text-title-medium">Nazwa firmy</p>
      <p class="text-body-small text-on-surface-variant">Krótki opis firmy.</p>
    </template>

    <div class="grid grid-cols-2 gap-6 sm:grid-cols-3">
      <nav aria-label="Pomoc" class="flex flex-col gap-2 text-body-medium">
        <a href="/help">Centrum pomocy</a>
        <a href="/contact">Kontakt</a>
      </nav>
      <nav aria-label="Informacje" class="flex flex-col gap-2 text-body-medium">
        <a href="/about">O nas</a>
        <a href="/terms">Regulamin</a>
      </nav>
    </div>

    <template #social>
      <MIconButton icon="mail" label="Napisz do nas" />
      <MIconButton icon="call" label="Zadzwoń" />
    </template>

    <template #bottom>
      <div class="flex flex-wrap items-center justify-between gap-2 text-label-medium text-on-surface-variant">
        <span>© Nazwa firmy</span>
        <a href="/privacy">Polityka prywatności</a>
      </div>
    </template>
  </MFooter>
</template>
```

### Advanced: inverse surface as the layout footer

```vue
<script setup lang="ts">
import { MAppLayout, MFooter, MTopAppBar } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MAppLayout>
    <template #header>
      <MTopAppBar title="Pomoc" scroll-target="main" />
    </template>
    <article class="p-4">Treść artykułu…</article>
    <template #footer>
      <!-- the footer slot sits outside the scrolling area, so it stays visible -->
      <MFooter surface="inverse">
        <template #bottom>
          <p class="text-label-medium">Wersja dokumentu 1.0 · wszystkie prawa zastrzeżone</p>
        </template>
      </MFooter>
    </template>
  </MAppLayout>
</template>
```

### Scenario: status strip under the admin content

```vue
<!-- nuxt -->
<template>
  <MFooter surface="container-low">
    <template #bottom>
      <p class="text-label-medium text-on-surface-variant">Acme Portal</p>
    </template>
  </MFooter>
</template>
```

Compact mobile task views typically omit a footer so the full viewport stays focused on the workflow.

## Pitfalls

- `bordered` and the `bottom` region both draw a line; use one of them where the footer has only a bottom bar (source: pkg:src/components/MFooter.vue:34; pkg:src/components/MFooter.vue:53-55).
- No layout for the default slot: wrap your links in a grid or flex yourself (source: pkg:src/components/MFooter.vue:43-45).
- `surface="inverse"` changes the text colour; icons or text with role classes such as `text-on-surface-variant` become hard to read on it (source: pkg:src/components/MFooter.vue:20-26).
- Not a landmark inside `MAppLayout` or any wrapper `div` (see Accessibility).
- It is `w-full` but has no height or sticky behaviour; on a short page it is not pushed to the bottom. Put it in a column with `min-h-dvh` and `mt-auto`, or use `MAppLayout` (source: pkg:src/components/MFooter.vue:31).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/layout/MFooter.vue; site: https://m3ui.dev/components/layout/mfooter.
- No example app uses it directly.
