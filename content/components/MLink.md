---
name: MLink
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.11.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MLink }
related: [MButton, MBreadcrumbs, MListItem, MIcon]
keywords: [link, text link, anchor, hyperlink, router link, external link, new tab, download link, inline link, href]
sources:
  - "pkg:src/components/MLink.vue"
  - "pkg:src/__tests__/MLink.test.ts"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:dist/api.json"
  - "lib@ed784d6:CHANGELOG.md"
  - "docs@a6729cf:src/pages/components/navigation/MLink.vue"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "source-read" }
---

## Summary

A text link that stays inline with the text around it. With `to` it is a vue-router `RouterLink` (a plain `<a href>` in an app without vue-router); with `href` it is always an `<a>`. Links to another site are detected from the URL and get the `noopener noreferrer` link relation, a new tab, the `open_in_new` icon and a screen-reader note; `download` makes a download link (source: pkg:src/components/MLink.vue:1-10; lib@ed784d6:CHANGELOG.md:41).

## Usage

### When to use

- A link inside running text, a "Pomoc" or "Regulamin" link, a link to an order in a table cell, a file to download.
- A link to another site that should open safely in a new tab without wiring `rel` and `target` yourself (source: pkg:src/components/MLink.vue:78-90).

### When not to use

- An action that changes data (save, delete): use `MButton`. A link navigates; a button acts.
- A navigation list or a breadcrumb trail: `MListItem` with `to`, `MNavigationDrawer`, `MBreadcrumbs`.

## Anatomy and variants

- Root: `RouterLink` or `<a>`, inline, rounded 2px for the focus outline, underline offset `0.2em` (source: pkg:src/components/MLink.vue:124-130).
- Optional leading `icon` and a trailing icon: `trailingIcon`, or automatically `download` (with `download`) or `open_in_new` (external link opening a new tab); `trailingIcon: false` hides the automatic one. Icons scale with the text (`1.15em` / `1em`) (source: pkg:src/components/MLink.vue:93-99; pkg:src/components/MLink.vue:131-133).
- `color`: `primary` (default), `secondary`, `tertiary`, `error` or `inherit` (the surrounding text colour) (source: pkg:src/components/MLink.vue:101-107).
- `underline`: `always` (default; links in running text should differ by more than colour), `hover`, or `none` for links that are clearly links already (source: pkg:src/components/MLink.vue:108-112).

## Behavior

- Element choice: `RouterLink` only with `to`, no `href`, a registered `RouterLink` in the app and a link that is not external; otherwise `<a>`. Without vue-router, `to` must be a string, used as `href` (source: pkg:src/components/MLink.vue:58-60; pkg:src/components/MLink.vue:72-76; pkg:src/__tests__/MLink.test.ts:39-46).
- External detection: an absolute `http(s)://` or `//` URL on another host than the page; `external` overrides it. External links get the `noopener noreferrer` relation; `newTab` defaults to `true` for them and `false` otherwise; a same-site link with `newTab` gets `noopener` (source: pkg:src/components/MLink.vue:62-69; pkg:src/components/MLink.vue:78-90; pkg:src/__tests__/MLink.test.ts:7-23).
- `download`: `true` or a file name sets the `download` attribute (source: pkg:src/components/MLink.vue:89; pkg:src/__tests__/MLink.test.ts:24-29).
- `disabled`: an `<a>` with no `href`, `role="link"`, `aria-disabled="true"`, `tabindex="-1"`, dimmed text without underline; a click is prevented and `click` is not emitted (source: pkg:src/components/MLink.vue:79; pkg:src/components/MLink.vue:114-120; pkg:src/__tests__/MLink.test.ts:30-38).
- `replace` (with `to` and vue-router) replaces the history entry (source: pkg:src/components/MLink.vue:80-82).
- Event: `click` with the native `MouseEvent` (source: pkg:src/components/MLink.vue:56).

## Styling

- Colour and underline come from the props; the hover darkens the underline to the text colour (source: pkg:src/components/MLink.vue:101-112).
- `class` falls through to the root element, so typography utilities (`text-body-medium`) and spacing apply directly (inferred from source: pkg:src/components/MLink.vue:124-130).

## Accessibility

- A link opening a new tab carries a visually hidden "(opens in a new tab)" from the locale key `opensInNewTab`; icons are `aria-hidden` (source: pkg:src/components/MLink.vue:131-134).
- Keyboard focus shows a 2px `secondary` outline (source: pkg:src/components/MLink.vue:127).
- A disabled link is announced as a disabled link and leaves the tab order (source: pkg:src/components/MLink.vue:79).

## SSR / Nuxt

- Auto-imported as `<MLink>`. In Nuxt `to` gives a vue-router `RouterLink` (Nuxt registers vue-router), not `NuxtLink`, so there is no prefetching (inferred from source: pkg:src/components/MLink.vue:58-59).
- External detection needs the page's host, which the server does not have: there every absolute `http(s)` URL counts as external. An absolute URL to your own site therefore renders with a new tab and icon on the server and without them in the browser (a hydration mismatch). Use relative paths or `to` for your own pages, or set `external` (inferred from source: pkg:src/components/MLink.vue:62-69).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MLink } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <p class="text-body-medium">
    Zapoznaj się z <MLink href="/regulamin">regulaminem</MLink> przed wysyłką.
  </p>
</template>
```

### Typical: external, download and router links

```vue
<script setup lang="ts">
import { MLink } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <ul class="flex flex-col gap-2 text-body-medium">
    <li><MLink to="/orders/1042" icon="receipt_long">Zamówienie 1042</MLink></li>
    <li><MLink href="https://example.com/sledzenie">Śledzenie przesyłki</MLink></li>
    <li><MLink href="/files/etykieta-1042.pdf" download="etykieta-1042.pdf">Etykieta</MLink></li>
    <li><MLink href="/archiwum" disabled>Archiwum</MLink></li>
  </ul>
</template>
```

### Advanced: a quiet link in a table cell

```vue
<script setup lang="ts">
import { MLink } from '@m3ui-vue/m3ui-vue'

defineProps<{ orderId: number }>()
</script>

<template>
  <MLink :to="`/orders/${orderId}`" color="inherit" underline="hover" class="font-mono">
    #{{ orderId }}
  </MLink>
</template>
```

## Pitfalls

- An absolute URL to your own site is "external" during server rendering (see SSR / Nuxt); prefer relative paths (inferred from source: pkg:src/components/MLink.vue:62-69).
- `to` with an object location needs vue-router; without it only a string `to` becomes an `href` (source: pkg:src/components/MLink.vue:58-59).
- `underline="none"` in running text leaves colour as the only cue, which fails for colour-blind users; keep the default there (source: pkg:src/components/MLink.vue:36-39).
- Without a locale the screen-reader note is English; install `plLocale` (source: pkg:src/components/MLink.vue:134).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/6fd42e958c0616c51b62f3bde66eb9bc8319a5ed/src/pages/components/navigation/MLink.vue; site: https://m3ui.dev/components/navigation/mlink.
