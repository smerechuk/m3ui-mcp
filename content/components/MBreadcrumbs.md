---
name: MBreadcrumbs
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MBreadcrumbs }
related: [MTopAppBar, MAppBar, MNavigationDrawer, MTabs, MIcon]
keywords: [breadcrumbs, breadcrumb, trail, path, hierarchy, location, okruszki, ścieżka nawigacji, ścieżka, lokalizacja, hierarchia, wstecz]
sources:
  - "pkg:src/components/MBreadcrumbs.vue"
  - "pkg:dist/index.d.ts"
  - "docs@51b7fdc:src/pages/components/navigation/MBreadcrumbs.vue"
  - "lib@9a05736:CHANGELOG.md"
verified: { by: "B4", at: "2026-11-26", method: "source-read" }
---

## Summary

A horizontal trail of the current page's ancestors, each a button except the last item (the current page), which is plain text. It does not navigate by itself: it emits `select` and you route (source: pkg:src/components/MBreadcrumbs.vue:26-58).

## Usage

### When to use

- Deep hierarchies on wide windows (admin: Settings / Integrations / Base), where the user needs to jump up several levels at once.
- Under a top bar when the page title alone does not tell where you are.

### When not to use

- Phone flows with a single back step: use the back button of `MTopAppBar`; a trail is unreadable at 360px and scrolls horizontally instead of wrapping (source: pkg:src/components/MBreadcrumbs.vue:27).
- Peer views at one level: `MTabs`. App destinations: `MNavigationBar`, `MNavigationRail`, `MNavigationDrawer`.
- Material Design 3 has no breadcrumb component, so there is no M3 spec to follow; the visual language (primary text, `label-large`) is the library's own (inferred from source).

## Anatomy and variants

- `items`: `BreadcrumbItem[]`, each `{ label, icon?, to?, disabled? }` (source: pkg:src/components/MBreadcrumbs.vue:9-14).
- Between items a Material Symbol separator, `chevron_right` by default, changed with `separator` (source: pkg:src/components/MBreadcrumbs.vue:20-21; pkg:src/components/MBreadcrumbs.vue:29-35).
- Non-last, non-disabled items are text buttons in `text-primary` with a `hover:bg-primary/8` state layer; the last item and any disabled item are a `<span>`, the current one in `font-medium text-on-surface`, a disabled one in `text-on-surface/38` (source: pkg:src/components/MBreadcrumbs.vue:38-56).
- No variants, sizes or slots.

## Behavior

- Clicking an enabled non-last item emits `select(item, index)`; the last item and disabled items are not buttons and emit nothing (source: pkg:src/components/MBreadcrumbs.vue:23; pkg:src/components/MBreadcrumbs.vue:38-46).
- The `to` field is part of the item type but the template never reads it: there is no link and no router call. Navigate in your `select` handler (inferred from source: pkg:src/components/MBreadcrumbs.vue:26-58).
- Items are keyed by index, so replacing the list re-renders positions rather than moving items (source: pkg:src/components/MBreadcrumbs.vue:28).
- The row never wraps: `overflow-x-auto`, `scrollbar-none`, items `shrink-0`; a long trail scrolls sideways and is not auto-scrolled to the end (inferred from source: pkg:src/components/MBreadcrumbs.vue:27).

## Styling

- Role colours only: `text-primary`, `text-on-surface`, `text-on-surface-variant` (separators). Change the palette through the theme, not per instance (source: pkg:src/components/MBreadcrumbs.vue:30-56).
- Layout via `class` on the root `<nav>` (attributes fall through: single root, no `inheritAttrs: false`) (inferred from source: pkg:src/components/MBreadcrumbs.vue:27).
- Item buttons use `focus-visible:outline-none` and define no focus ring of their own, so keyboard focus is invisible unless your global styles add one (source: pkg:src/components/MBreadcrumbs.vue:41).

## Accessibility

- The root is `<nav aria-label="Breadcrumb">`. The label is a fixed English string, not an `M3Locale` key, so it is not translated; in a Polish app it is read as "Breadcrumb" (source: pkg:src/components/MBreadcrumbs.vue:27).
- The current page is the last item but carries no `aria-current="page"`; no list markup (`<ol>`) is used (searched `aria-current` and `<ol` in the file) (inferred from source: pkg:src/components/MBreadcrumbs.vue:26-58).
- Button targets are about 28px high (`py-1` plus an 18px icon/label), below the 48px touch minimum: acceptable for pointer-first admin, not for the scanner UI (inferred from source: pkg:src/components/MBreadcrumbs.vue:41).

## SSR / Nuxt

- Pure template with no browser access; renders the same on server and client. Auto-imported as `<MBreadcrumbs>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MBreadcrumbs } from '@m3ui-vue/m3ui-vue'

const items = [
  { label: 'Ustawienia' },
  { label: 'Integracje' },
  { label: 'Base' },
]
</script>

<template>
  <MBreadcrumbs :items="items" />
</template>
```

### Typical: icons, custom separator and a select handler

```vue
<script setup lang="ts">
import { MBreadcrumbs } from '@m3ui-vue/m3ui-vue'

type Crumb = { label: string, icon?: string, to?: string }

const items: Crumb[] = [
  { label: 'Start', icon: 'home', to: '/' },
  { label: 'Zamówienia', to: '/orders' },
  { label: 'Zamówienie', icon: 'receipt_long' },
]

function onSelect(item: Crumb, index: number) {
  console.log('Wybrano poziom', index, item.to)
}
</script>

<template>
  <MBreadcrumbs :items="items" separator="chevron_right" @select="onSelect" />
</template>
```

### Advanced: trail built from the route, with a disabled segment

```vue
<!-- nuxt -->
<script setup lang="ts">
const route = useRoute()
const router = useRouter()

const items = computed(() => {
  const parts = route.path.split('/').filter(Boolean)
  return parts.map((part, i) => ({
    label: part,
    to: '/' + parts.slice(0, i + 1).join('/'),
    disabled: part === 'admin',
  }))
})

function go(item: { to?: string }) {
  if (item.to) router.push(item.to)
}
</script>

<template>
  <MBreadcrumbs :items="items" @select="go" />
</template>
```

### Scenario: admin page header

```vue
<!-- nuxt -->
<script setup lang="ts">
definePageMeta({ title: 'Statusy' })

const items = [
  { label: 'Panel', icon: 'dashboard', to: '/admin' },
  { label: 'Ustawienia', to: '/admin/settings' },
  { label: 'Statusy' },
]
</script>

<template>
  <MBreadcrumbs class="mb-2" :items="items" @select="(item) => navigateTo(item.to)" />
</template>
```

## Pitfalls

- `to` is decoration: nothing navigates until your `select` handler does. Do not expect a `RouterLink` (see Behavior).
- Labels are not truncated or wrapped; very long names (Base status names are shown verbatim in Packio) stretch the row and scroll it.
- The `aria-label` is English only; if accessibility in Polish matters, wrap the component or add your own `<nav>` (see Accessibility).
- The type `BreadcrumbItem` is exported from the entry point's `.d.ts` (source: pkg:dist/index.d.ts:316) and listed in the component's `types` array in `api.json` (though absent from top-level `types`); the item object is not validated, so a missing `label` renders an empty button.

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/navigation/MBreadcrumbs.vue; site: https://m3ui.dev/components/navigation/mbreadcrumbs.
- Example apps that use it: `desktop`, `files`, `forge` (https://m3ui.dev/examples).
