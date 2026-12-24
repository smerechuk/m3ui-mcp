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
keywords: [breadcrumbs, breadcrumb, trail, path, hierarchy, location]
sources:
  - "pkg:src/components/MBreadcrumbs.vue"
  - "pkg:dist/index.d.ts"
  - "docs@e5c48b9:src/pages/components/navigation/MBreadcrumbs.vue"
  - "lib@cdd6293:CHANGELOG.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A horizontal trail of the current page's ancestors, each a button except the last item (the current page), which is plain text. It does not navigate by itself: it emits `select` and you route (source: pkg:src/components/MBreadcrumbs.vue:29-62).

## Usage

### When to use

- Deep hierarchies on wide windows (e.g., Settings / Integrations / Webhooks), where the user needs to jump up several levels at once.
- Under a top bar when the page title alone does not tell where you are.

### When not to use

- Phone flows with a single back step: use the back button of `MTopAppBar`; a trail is unreadable at 360px and scrolls horizontally instead of wrapping (source: pkg:src/components/MBreadcrumbs.vue:30).
- Peer views at one level: `MTabs`. App destinations: `MNavigationBar`, `MNavigationRail`, `MNavigationDrawer`.
- Material Design 3 has no breadcrumb component, so there is no M3 spec to follow; the visual language (primary text, `label-large`) is the library's own (inferred from source).

## Anatomy and variants

- `items`: `BreadcrumbItem[]`, each `{ label, icon?, to?, disabled? }` (source: pkg:src/components/MBreadcrumbs.vue:10-15).
- Between items a Material Symbol separator, `chevron_right` by default, changed with `separator` (source: pkg:src/components/MBreadcrumbs.vue:21-22; pkg:src/components/MBreadcrumbs.vue:32-38).
- Non-last, non-disabled items are text buttons in `text-primary` with a `hover:bg-primary/8` state layer; the last item and any disabled item are a `<span>`, the current one in `font-medium text-on-surface`, a disabled one in `text-on-surface/38` (source: pkg:src/components/MBreadcrumbs.vue:41-60).
- No variants, sizes or slots.

## Behavior

- Clicking an enabled non-last item emits `select(item, index)`; the last item and disabled items are not buttons and emit nothing (source: pkg:src/components/MBreadcrumbs.vue:24; pkg:src/components/MBreadcrumbs.vue:41-49).
- The `to` field is part of the item type but the template never reads it: there is no link and no router call. Navigate in your `select` handler (inferred from source: pkg:src/components/MBreadcrumbs.vue:29-62).
- Items are keyed by index, so replacing the list re-renders positions rather than moving items (source: pkg:src/components/MBreadcrumbs.vue:31).
- The row never wraps: `overflow-x-auto`, `scrollbar-none`, items `shrink-0`; a long trail scrolls sideways and is not auto-scrolled to the end (inferred from source: pkg:src/components/MBreadcrumbs.vue:30).

## Styling

- Role colours only: `text-primary`, `text-on-surface`, `text-on-surface-variant` (separators). Change the palette through the theme, not per instance (source: pkg:src/components/MBreadcrumbs.vue:33-60).
- Layout via `class` on the root `<nav>` (attributes fall through: single root, no `inheritAttrs: false`) (inferred from source: pkg:src/components/MBreadcrumbs.vue:30).
- Item buttons use `focus-visible:outline-none` and define no focus ring of their own, so keyboard focus is invisible unless your global styles add one (source: pkg:src/components/MBreadcrumbs.vue:44).

## Accessibility

- The root is a `<nav>` named by the locale's `breadcrumb` key (English "Breadcrumb"); before 1.13.1 the name was fixed English (source: pkg:src/components/MBreadcrumbs.vue:30; lib@cdd6293:CHANGELOG.md:649).
- The current page is the last item but carries no `aria-current="page"`; no list markup (`<ol>`) is used (searched `aria-current` and `<ol` in the file) (inferred from source: pkg:src/components/MBreadcrumbs.vue:29-62).
- Button targets are about 28px high (`py-1` plus an 18px icon/label), below the 48px touch minimum: acceptable for pointer-first desktop views, not for touch-first mobile UIs (inferred from source: pkg:src/components/MBreadcrumbs.vue:44).

## SSR / Nuxt

- Pure template with no browser access; renders the same on server and client. Auto-imported as `<MBreadcrumbs>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MBreadcrumbs } from '@m3ui-vue/m3ui-vue'

const items = [
  { label: 'Settings' },
  { label: 'Integrations' },
  { label: 'Webhooks' },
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
  { label: 'Orders', to: '/orders' },
  { label: 'Order', icon: 'receipt_long' },
]

function onSelect(item: Crumb, index: number) {
  console.log('Selected level', index, item.to)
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
definePageMeta({ title: 'Statuses' })

const items = [
  { label: 'Panel', icon: 'dashboard', to: '/admin' },
  { label: 'Settings', to: '/admin/settings' },
  { label: 'Statuses' },
]
</script>

<template>
  <MBreadcrumbs class="mb-2" :items="items" @select="(item) => navigateTo(item.to)" />
</template>
```

## Pitfalls

- `to` is decoration: nothing navigates until your `select` handler does. Do not expect a `RouterLink` (see Behavior).
- Labels are not truncated or wrapped; very long names stretch the row and scroll it.
- The `<nav>` name comes from the locale (`breadcrumb`); with several trails on one page, wrap each in your own landmark with a distinct name (see Accessibility).
- The type `BreadcrumbItem` is exported from the entry point's `.d.ts` (source: pkg:dist/index.d.ts:522) and listed in the component's `types` array in `api.json` (though absent from top-level `types`); the item object is not validated, so a missing `label` renders an empty button.

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/navigation/MBreadcrumbs.vue; site: https://m3ui.dev/components/navigation/mbreadcrumbs.
- Example apps that use it: `desktop`, `files`, `forge` (https://m3ui.dev/examples).
