---
name: MStack
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MStack }
related: [MFlex, MDivider, MGrid, MSection, MList]
keywords: [stack, flex stack, vertical stack, horizontal stack, divider, spacing, gap, stos, układ pionowy, układ poziomy, separator, odstęp, lista elementów]
sources:
  - "pkg:src/components/MStack.vue:1-79"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "docs@b784151:src/pages/components/layout/MStack.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MStack` is a flexbox stack (vertical by default, `direction="column"`, `gap="md"`) with alignment, wrapping, `inline` mode and an optional `divider` prop that inserts 1px `outline-variant` separators between direct slot VNodes (source: pkg:src/components/MStack.vue:1-79).

## Usage

### When to use

- Vertical stacks of cards, form fields or sections with consistent spacing (`gap="md"` by default) (inferred from source: pkg:src/components/MStack.vue:9-27).
- Breadcrumb-like metadata strips or stacked rows separated by hairline dividers (`divider`) where each child is written directly inside `<MStack>` (source: pkg:src/components/MStack.vue:71-76).

### When not to use

- Flex rows that need `row-reverse` or `column-reverse`, or where default `gap` should be `none`: use `MFlex`.
- Divided stacks populated by `v-for` or conditional `v-if` siblings: `divider` iterates raw `$slots.default()` VNodes (see Pitfalls); use `MList` or render `MDivider` explicitly between items instead.
- Multi-column layouts: use `MGrid`.

## Anatomy and variants

- Root element: a single `<div>` with `flex` (or `inline-flex` when `inline` is `true`), `flex-col` (when `direction="column"`, default) or `flex-row` (when `direction="row"`), plus `items-*`, `justify-*` and optional `flex-wrap` (source: pkg:src/components/MStack.vue:26-62; pkg:src/components/MStack.vue:70-78).
- `gap`: `none` (`gap-0`), `xs` (`gap-1`), `sm` (`gap-2`), `md` (`gap-4`, default), `lg` (`gap-6`), `xl` (`gap-8`). Applied only when `divider` is `false` (source: pkg:src/components/MStack.vue:26-36; pkg:src/components/MStack.vue:58).
- `align`: `stretch` (default), `start`, `center`, `end`, `baseline` (source: pkg:src/components/MStack.vue:26; pkg:src/components/MStack.vue:38-44).
- `justify`: `start` (default), `center`, `end`, `between`, `around`, `evenly` (source: pkg:src/components/MStack.vue:26; pkg:src/components/MStack.vue:46-53).
- `divider`: when `true`, renders `<div v-if="i > 0" :class="dividerClass" role="separator" />` before each subsequent VNode in `$slots.default?.()`, using `h-px w-full bg-outline-variant` for `column` and `w-px self-stretch bg-outline-variant` for `row` (source: pkg:src/components/MStack.vue:64-75).

## Behavior

- When `divider` is `false`, `<slot />` renders normally with `gap-*` (source: pkg:src/components/MStack.vue:58; pkg:src/components/MStack.vue:77).
- When `divider` is `true`, `gap` is suppressed (`!props.divider && gapClasses[props.gap]`) and children are rendered one by one via `<component :is="_" />` from `$slots.default?.()` with `<div role="separator" />` inserted at `i > 0` (source: pkg:src/components/MStack.vue:58; pkg:src/components/MStack.vue:71-76).
- Because the separator `<div>` has no margin or padding classes, adjacent items sit flush against the 1px line unless the child items add their own padding or margin (source: pkg:src/components/MStack.vue:64-66; docs@b784151:src/pages/components/layout/MStack.vue:73-77).

## Styling

- Dividers use `bg-outline-variant` (`1px` thick), adapting automatically to the active palette and dark mode (source: pkg:src/components/MStack.vue:64-66).
- When `divider` is `true`, add padding (such as `py-3` in `column` or `px-3` in `row`) on the slotted children to give breathing room around the separator (inferred from source: pkg:src/components/MStack.vue:64-66).

## Accessibility

- With `divider`, each separator carries `role="separator"` (source: pkg:src/components/MStack.vue:73).
- `MStack` does not set `aria-orientation="vertical"` on the separator when `direction="row"`, so horizontal stacks with dividers expose horizontal separator orientation by default (inferred from source: pkg:src/components/MStack.vue:64-73).

## SSR / Nuxt

- Auto-imported as `<MStack>` in Nuxt. Renders identically on server and client (`$slots.default?.()` is available in SSR) with no browser APIs (source: pkg:src/components/MStack.vue:70-78; pkg:src/__tests__/ssr.test.ts:65-77).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MStack, MBox } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MStack gap="sm">
    <MBox surface="container" padding="sm" rounded="md">Krok 1: Zeskanuj koszyk</MBox>
    <MBox surface="container" padding="sm" rounded="md">Krok 2: Zeskanuj produkt</MBox>
  </MStack>
</template>
```

### Typical: horizontal action stack and vertical card stack

```vue
<script setup lang="ts">
import { MStack, MButton, MCard } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MStack gap="lg" class="max-w-md">
    <MCard variant="outlined" class="p-4">
      <p class="text-title-medium">Zamówienie #4821</p>
      <p class="mt-1 text-body-medium text-on-surface-variant">3 pozycje gotowe do pakowania</p>
    </MCard>

    <MStack direction="row" gap="sm" justify="end" align="center">
      <MButton variant="text">Anuluj</MButton>
      <MButton variant="tonal">Drukuj etykietę</MButton>
      <MButton>Zatwierdź</MButton>
    </MStack>
  </MStack>
</template>
```

### Advanced: summary bar with dividers and explicit item padding

```vue
<script setup lang="ts">
import { MStack } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{
  courier: string
  weightKg: number
  packagesCount: number
}>()
</script>

<template>
  <MStack
    direction="row"
    divider
    align="center"
    class="w-fit rounded-lg border border-outline-variant bg-surface-container-low py-2 text-body-medium"
  >
    <span class="px-3">Kurier: <strong>{{ props.courier }}</strong></span>
    <span class="px-3">Waga: <strong>{{ props.weightKg.toFixed(1) }} kg</strong></span>
    <span class="px-3">Paczki: <strong>{{ props.packagesCount }}</strong></span>
  </MStack>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <MStack divider class="rounded-lg border border-outline-variant bg-surface">
    <div class="p-3">Magazyn główny (A1–A12)</div>
    <div class="p-3">Strefa pakowania (P1–P4)</div>
    <div class="p-3">Rampa wysyłkowa (R1–R2)</div>
  </MStack>
</template>
```

## Pitfalls

- `divider` iterates the top-level array returned by `$slots.default?.()` without flattening Fragments or filtering comment nodes: a `v-for` inside `<MStack divider>` becomes a single Fragment VNode (no dividers between loop items), and a conditional `v-if` evaluating to `false` produces an extra separator next to an empty comment node (inferred from source: pkg:src/components/MStack.vue:72-75).
- `gap` is ignored whenever `divider` is `true`, and the inserted divider has zero margin (`h-px w-full` or `w-px self-stretch`): add padding to child items so text does not touch the line (source: pkg:src/components/MStack.vue:58; pkg:src/components/MStack.vue:64-66).
- Unlike `MFlex`, `MStack` only accepts `column` and `row` for `direction` (no `row-reverse` or `column-reverse`) (source: pkg:src/components/MStack.vue:12; pkg:src/components/MStack.vue:57).
- Hydration/SSR: only `divider` mode buffers VNodes (the slot is called in the render function and every VNode is re-rendered through `<component :is="_" />`; Vue clones a VNode passed as the type, so it is safe as long as the slot output is the same on server and client). Anything that makes it differ (a `v-if` on `Date.now()`, `Math.random()`, `window.*`, or `useId`-based children) breaks hydration the same way as elsewhere; a falsy `v-if` child is a comment VNode and still gets a separator before it, so the server and client count the same only if the condition is the same. The root is a plain `<div>` (`flex` or `inline-flex`, no `w-full`, no min-width, no `overflow`), so `class`, `style` and attrs fall through to it; children do not shrink below content unless you add `min-w-0` (source: pkg:src/components/MStack.vue:55-62; pkg:src/components/MStack.vue:70-78).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/layout/MStack.vue and https://m3ui.dev/components/layout/mstack
