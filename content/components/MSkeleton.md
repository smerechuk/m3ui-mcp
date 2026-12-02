---
name: MSkeleton
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSkeleton }
related: [vSkeleton, MLoadingIndicator, MSpinner, MProgressBar, MEmptyState, MDataTable]
keywords: [skeleton, placeholder, shimmer, pulse, wave, loading state, wireframe, szkielet, ładowanie, zaślepka, migotanie]
sources:
  - "pkg:src/components/MSkeleton.vue"
  - "pkg:src/directives/vSkeleton.ts"
  - "pkg:src/styles/theme.css"
  - "pkg:src/__tests__/MSkeleton.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md:449"
  - "lib@5999b7c:CHANGELOG.md:494"
  - "docs@b784151:src/pages/components/data-display/MSkeleton.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MSkeleton` renders loading placeholder shapes (`text`, `circular`, `rectangular`, `rounded`) with `pulse`, `wave`, or `none` animation, configurable `lines` for text blocks, and an M3 shape `radius` step (`none`, `xs`–`xl`, `full`, or any CSS length) (source: pkg:src/components/MSkeleton.vue:2-35; lib@5999b7c:CHANGELOG.md:449).

## Usage

### When to use

- Replicating the layout of cards, avatars, thumbnails, or text paragraphs while initial data is loading so the layout does not jump (source: pkg:src/components/MSkeleton.vue:2-4; pkg:src/components/MSkeleton.vue:19-23).
- Turning real existing elements into placeholders in place without duplicating markup: use the `v-skeleton` directive instead (`vSkeleton`) (source: pkg:src/directives/vSkeleton.ts:59-65).

### When not to use

- Short indeterminate action waits (e.g. submitting a form): use `MLoadingIndicator` or `MButton` `loading`.
- Known percentage progress: use `MProgressBar` or `MCircleProgressBar`.

## Anatomy and variants

- **Variants (`variant`)**:
  - `text` (default): `14px` tall (`h-3.5` / `.m3-skeleton-text`) pill (`9999px` radius). When `lines > 1`, renders a vertical stack (`gap-2.5`) where every line is `width ?? '100%'` except the last line at `60%` width (source: pkg:src/components/MSkeleton.vue:40-48; pkg:src/components/MSkeleton.vue:67).
  - `circular`: `40×40` px circle (`9999px` radius) by default (source: pkg:src/components/MSkeleton.vue:68).
  - `rectangular`: `100% × 100px` box with `--radius-sm` (8px) default corner from `.m3-skeleton` (source: pkg:src/components/MSkeleton.vue:65).
  - `rounded`: `100% × 100px` box with `--radius-lg` (16px) default corner (source: pkg:src/components/MSkeleton.vue:66).
- **Animations (`animation`)**: `pulse` (default, Tailwind `animate-pulse`), `wave` (`.skeleton-wave` sliding linear gradient pseudo-element over 1.8s), or `none` (static tint) (source: pkg:src/components/MSkeleton.vue:45; pkg:src/components/MSkeleton.vue:56; pkg:src/components/MSkeleton.vue:73-89).
- **`radius`**: maps `'none'` to `'0'`, `'full'` to `'9999px'`, `'xs' | 'sm' | 'md' | 'lg' | 'xl'` to `var(--radius-<step>)`, and any other string verbatim as CSS `border-radius` (source: pkg:src/components/MSkeleton.vue:30-35; pkg:src/__tests__/MSkeleton.test.ts:25-37).

## Behavior

- **Pure CSS / template component**: declares no events, slots, or exposed methods (source: pkg:src/components/MSkeleton.vue:7-60; pkg:dist/api.json).
- **Base-layer defaults**: default `width`, `height`, and `border-radius` live in `@layer base` (`.m3-skeleton*`), so Tailwind utilities like `w-40`, `aspect-video`, or `rounded-xl` override them without `!` (source: pkg:src/components/MSkeleton.vue:62-70; pkg:src/__tests__/MSkeleton.test.ts:9-17; lib@5999b7c:CHANGELOG.md:494).

## Styling

- **Tint & shimmer**: uses `bg-on-surface/10` for the base placeholder and `var(--color-on-surface)` at `0.06` opacity for the wave shimmer, adapting automatically to light/dark themes (source: pkg:src/components/MSkeleton.vue:44; pkg:src/components/MSkeleton.vue:53; pkg:src/components/MSkeleton.vue:86-87).
- **Multi-line width quirk**: when `variant="text"` and `lines > 1`, `:style="{ width: i === lines ? '60%' : (width ?? '100%') }"` applies `width` to every line except the last; pass `class` to size the outer flex wrapper instead if you want the last line to be 60% of a narrower block (inferred from source: pkg:src/components/MSkeleton.vue:40-47).

## Accessibility

- **No built-in `aria-busy` or `role="status"`**: `MSkeleton` renders plain `<div>` elements with no ARIA attributes of its own; add `aria-busy="true"` on the loading container or `aria-hidden="true"` on decorative skeletons, and pair with an accessible loading announcement when appropriate (inferred from source: pkg:src/components/MSkeleton.vue:38-60). Compare with the `v-skeleton` directive, which sets `aria-busy="true"` automatically (source: pkg:src/directives/vSkeleton.ts:32).
- **Reduced motion**: neither animation of the component stops under `prefers-reduced-motion`. The pulse is the plain Tailwind `animate-pulse` class (no `motion-safe:` / `motion-reduce:` variant on it), and the scoped `.skeleton-wave::after` rule has no `@media (prefers-reduced-motion: reduce)` block. Only the `v-skeleton` directive has that rule in `theme.css`. Pass `animation="none"` when the user prefers reduced motion (`matchMedia('(prefers-reduced-motion: reduce)')` read on the client) or add `class="motion-reduce:animate-none"` for pulse (inferred from source: pkg:src/components/MSkeleton.vue:45; pkg:src/components/MSkeleton.vue:56; pkg:src/components/MSkeleton.vue:78-89; pkg:src/styles/theme.css:482-484).

## SSR / Nuxt

- **SSR safe**: pure template + computed CSS style object; renders identically on server and client (source: pkg:src/components/MSkeleton.vue:1-90; pkg:src/__tests__/ssr.test.ts:71-84).
- **Nuxt**: auto-imported as `<MSkeleton>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MSkeleton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MSkeleton :lines="3" />
</template>
```

### Typical: card skeleton matching avatar, text lines and media

```vue
<script setup lang="ts">
import { MCard, MSkeleton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MCard variant="outlined" class="max-w-sm p-4" aria-busy="true">
    <div class="flex items-center gap-3">
      <MSkeleton variant="circular" width="44px" height="44px" animation="wave" />
      <div class="flex-1 space-y-2">
        <MSkeleton variant="text" width="55%" animation="wave" />
        <MSkeleton variant="text" width="35%" animation="wave" />
      </div>
    </div>
    <MSkeleton variant="rounded" radius="md" height="auto" class="mt-4 aspect-video" animation="wave" />
    <MSkeleton :lines="2" animation="wave" class="mt-4" />
  </MCard>
</template>
```

### Advanced: picking list skeleton vs loaded rows

```vue
<!-- nuxt -->
<script setup lang="ts">
interface OrderRow { id: string; number: string; zone: string }

const loading = ref(true)
const orders = ref<OrderRow[]>([])

onMounted(() => {
  setTimeout(() => {
    orders.value = [
      { id: '1', number: 'ZAM-1042', zone: 'Strefa A' },
      { id: '2', number: 'ZAM-1043', zone: 'Strefa B' },
    ]
    loading.value = false
  }, 500)
})
</script>

<template>
  <div class="space-y-3" :aria-busy="loading || undefined">
    <template v-if="loading">
      <div v-for="n in 4" :key="n" class="flex items-center gap-3 rounded-xl border border-outline-variant p-3">
        <MSkeleton variant="rounded" radius="sm" width="40px" height="40px" />
        <div class="flex-1">
          <MSkeleton :lines="2" />
        </div>
        <MSkeleton variant="rounded" radius="full" width="72px" height="28px" />
      </div>
    </template>
    <MList v-else>
      <MListItem v-for="o in orders" :key="o.id" :title="o.number" :subtitle="o.zone" />
    </MList>
  </div>
</template>
```

## Pitfalls

- **`variant="rectangular"` still has an 8px corner radius by default**: `.m3-skeleton` sets `border-radius: var(--radius-sm)` and `.m3-skeleton-rectangular` does not reset it; pass `radius="none"` when you want sharp 0px corners (source: pkg:src/components/MSkeleton.vue:65; pkg:src/components/MSkeleton.vue:30-34).
- **Multi-line `MSkeleton` template starts with an HTML comment and uses a `<div>` wrapper**: `class` attributes fall through to the outer flex `<div>` when `lines > 1` (not to individual line bars), and `lines` is ignored for `circular`, `rectangular`, and `rounded` variants (source: pkg:src/components/MSkeleton.vue:39-59; pkg:src/__tests__/MSkeleton.test.ts:5).
- **`height` and `variant` are ignored for multi-line text**: with `variant="text"` and `lines > 1` every bar is a fixed `h-3.5` (14 px); the `height` prop is not read, and `class` sizes the wrapper, not the bars. `radius` and `width` do apply to the bars (source: pkg:src/components/MSkeleton.vue:40-47).
- **`wave` animation on a multi-line text skeleton**: the bars carry `skeleton-wave` individually, so each bar shimmers on its own rather than one sweep over the block (source: pkg:src/components/MSkeleton.vue:44-46).
- **`MSkeleton` vs `v-skeleton` directive**: if you already have the component markup and want zero layout shift, `v-skeleton` keeps the real elements' exact dimensions instead of guessing `width`/`height` on `MSkeleton` (source: pkg:src/directives/vSkeleton.ts:60-65).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/data-display/MSkeleton.vue and https://m3ui.dev/components/data-display/mskeleton
- Used by example apps: `feed`, `flick`, `forge` (https://m3ui.dev/examples).
