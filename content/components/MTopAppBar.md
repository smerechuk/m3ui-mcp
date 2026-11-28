---
name: MTopAppBar
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: { component: "App bars", url: "https://m3.material.io/components/app-bars/overview", expressive: true }
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTopAppBar }
related: [MAppBar, MAppBarWithSearch, MSearchBar, MIconButton, MNavigationDrawer, MBottomAppBar, MToolbar]
keywords: [top app bar, app bar, header, page title, title bar, large app bar, medium app bar, center aligned, collapsing toolbar, scroll behavior, subtitle, flexible, pasek aplikacji, górny pasek, nagłówek strony, tytuł ekranu, przycisk wstecz, zwijany nagłówek, przewijanie]
sources:
  - "pkg:src/components/MTopAppBar.vue:1-327"
  - "pkg:src/__tests__/MTopAppBar.test.ts:31-99"
  - "pkg:src/components/MIconButton.vue:17-18"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:502-503"
  - "lib@9a05736:CHANGELOG.md:831"
  - "lib@9a05736:CHANGELOG.md:888"
  - "docs@51b7fdc:src/pages/components/navigation/MTopAppBar.vue"
  - "docs@51b7fdc:src/examples/registry.ts"
  - "https://m3.material.io/components/app-bars/overview"
verified: { by: "B4", at: "2026-11-26", method: "test-read" }
---

## Summary

The page header: a navigation icon, a title and trailing actions in four layouts (center-aligned, small, medium, large),
optionally M3 Expressive's flexible bars with a subtitle, and optionally reacting to the page's scroll
(source: pkg:src/components/MTopAppBar.vue:2-6).

## Usage

### When to use

- The header of every full screen, in the worker UI and in `/admin`: a title, a back or menu button, one to three actions.
- Long screens where the title should collapse as the list scrolls (`medium` or `large` with a scroll behaviour).
- M3 rule: the top app bar names the current screen and offers its contextual actions; the section switcher is a
  navigation bar, rail or drawer, not the app bar (https://m3.material.io/components/app-bars/overview).

### When not to use

- A strip inside a card or panel: `MAppBar` is lighter and has no heading.
- A header that is the search field: `MAppBarWithSearch`. Actions at the bottom of a phone screen: `MBottomAppBar` or `MToolbar`.
- Many actions: M3 allows a few icons plus an overflow menu; for a larger set use `MToolbar` or an `MMenu` in the `#actions` slot.

## Anatomy and variants

- The root is a `<header>`; its direct children are rows (the test asserts the navigation button stays at
  `header > div > button`), so CSS can target it (source: pkg:src/__tests__/MTopAppBar.test.ts:85-88).
- `variant`: `center` and `small` (default) are one 64px row; `small` start-aligns the title, `center` centres it. `medium`
  and `large` are two rows: the 64px top row (navigation, actions, and a small title that fades in when collapsed) plus a
  title row below. Heights: 112px medium, 152px large (source: pkg:src/components/MTopAppBar.vue:65-74).
- `flexible` (medium and large only) is Expressive's bigger title (`headline-medium` for medium, `display-small` for large)
  and room for a subtitle: 112/136px medium and 120/152px large, without/with a subtitle. Without `flexible` the title is
  `headline-small` (medium) or `headline-medium` (large) (source: pkg:src/components/MTopAppBar.vue:69-79; pkg:src/__tests__/MTopAppBar.test.ts:32-47).
- `subtitle` (or `#subtitle`) shows a line below the title: in `small` and `center` bars always (`label-medium`), in
  `medium` and `large` only when `flexible` is set (source: pkg:src/components/MTopAppBar.vue:277-279; pkg:src/components/MTopAppBar.vue:321-323).
- `titleAlignment="center"` centres the title row of medium and large bars (`start` default); it does not apply to `center`, which is its own variant (source: pkg:src/components/MTopAppBar.vue:286-288; pkg:src/components/MTopAppBar.vue:315).
- `navigationIcon` renders an `MIconButton` at the start; `#navigation` replaces it; `#actions` is the trailing area; `#title` and `#subtitle` replace the text (source: pkg:src/components/MTopAppBar.vue:257-302).
- `elevated` and `bordered` are the static look; scrolling changes the look on its own (see Behavior).

## Behavior

- `@navigation` fires when the default navigation button is clicked; with `#navigation` overridden nothing is emitted, the
  slot content is fully yours (source: pkg:src/components/MTopAppBar.vue:11-12; pkg:src/components/MTopAppBar.vue:264).
- Without `scrollBehavior` the bar is static. With one, it listens to `scroll` on `scrollTarget` (the window by default; an element or a CSS selector otherwise) once mounted, and re-attaches when `scrollBehavior` or `scrollTarget` change (source: pkg:src/components/MTopAppBar.vue:190-222).
- `pinned`: the bar is not made sticky (only `enter-always` and `exit-until-collapsed` add `sticky`), so it "stays" only when it sits outside the scrolling element; the container changes from `surface` to `surface-container` once content is under it (scrollTop above 0). That recolouring is for single-row bars (`center`, `small`): on a `medium` or `large` bar `pinned` changes nothing, because the offset stays 0 and the two-row colour only follows the collapse of `enter-always` and `exit-until-collapsed` (source: pkg:src/__tests__/MTopAppBar.test.ts:90-98; pkg:src/components/MTopAppBar.vue:111-128; pkg:src/components/MTopAppBar.vue:229) (inferred from source: pkg:src/components/MTopAppBar.vue:88; pkg:src/components/MTopAppBar.vue:139-157; pkg:src/components/MTopAppBar.vue:247).
- `enter-always`: the bar shrinks (a medium or large bar down to the small one) by the scrolled delta while scrolling down, grows back on any scroll up, and a half-way position snaps to the closer end after 150 ms on the Default effects spring (source: pkg:src/__tests__/MTopAppBar.test.ts:74-83; pkg:src/components/MTopAppBar.vue:139-188).
- `exit-until-collapsed`: a medium or large bar collapses one-to-one with the content and expands only at the top; the big title fades out and the small one in (source: pkg:src/__tests__/MTopAppBar.test.ts:55-72; pkg:src/components/MTopAppBar.vue:145-149).
- Those last two make the bar `sticky top-0 z-10` and give it a growing bottom margin so it keeps its expanded footprint in the layout: put the bar as the first child of the scrolling element (or of the page) (source: pkg:src/components/MTopAppBar.vue:81-90; pkg:src/components/MTopAppBar.vue:247; pkg:src/__tests__/MTopAppBar.test.ts:58-62).
- Any scroll behaviour adds `overflow-hidden` to the header, so something that pokes out of a static bar (a menu rendered inline, a badge) is clipped once `scrollBehavior` is set (source: pkg:src/components/MTopAppBar.vue:246).
- Changing `variant`, `flexible` or the presence of a subtitle re-clamps the current collapse offset (source: pkg:src/components/MTopAppBar.vue:223-226).
- Not implemented from Compose: dragging the bar itself, fling decay (native momentum is used), and TalkBack semantic changes (source: lib@9a05736:CHANGELOG.md:503).

## Styling

- Container: `bg-surface`, or `bg-surface-container` when `elevated` or scrolled (single row); `elevated` also adds
  `shadow-elevation-2`. This mirrors M3's on-scroll tokens, where colour and elevation change together (source: pkg:src/components/MTopAppBar.vue:236-244; lib@9a05736:CHANGELOG.md:831).
- Title colours are `text-on-surface` and subtitle `text-on-surface-variant`; the navigation button is forced to `on-surface`, the actions keep `MIconButton`'s own tone (source: pkg:src/components/MTopAppBar.vue:259-265; lib@9a05736:CHANGELOG.md:831).
- Do not set a background class on the bar: during a collapse the component writes an inline `background-color` (a `color-mix` of the two surface roles) on two-row bars, which wins over your class (source: pkg:src/components/MTopAppBar.vue:122-127).
- Sizes are fixed to the M3 tokens (64/112/136/120/152); changing the height with CSS breaks the collapse arithmetic (inferred from source: pkg:src/components/MTopAppBar.vue:65-89).

## Accessibility

- The page title is an `<h1>` (small and center bars; the large row of medium and large bars), so a screen using this bar already has its heading: do not add a second `<h1>` (source: pkg:src/components/MTopAppBar.vue:274; pkg:src/components/MTopAppBar.vue:318).
- Medium and large bars render the title twice: the small copy in the top row is `aria-hidden` until the bar is at least half collapsed, then the big one is hidden instead. At full collapse the title is a `<span>`, not a heading (inferred from source: pkg:src/components/MTopAppBar.vue:283-289; pkg:src/components/MTopAppBar.vue:317).
- The navigation button's name is `navigationLabel`, defaulting to the locale's `menu` key ("Menu"). When the icon is a back arrow set `navigationLabel` to the back text, or the button is announced as "Menu" (source: pkg:src/components/MTopAppBar.vue:34-39; pkg:src/components/MTopAppBar.vue:262; lib@9a05736:CHANGELOG.md:888). There is no Polish preset: supply a Polish `M3Locale` or always pass `navigationLabel`.
- Actions are your `MIconButton` elements: each needs `MIconButton.label`.
- The root element is `<header>`; no `role` or `aria-` attribute is added by the component (searched the template).

## SSR / Nuxt

Renders on the server at the expanded size; scroll listeners and `document.querySelector` for a string `scrollTarget`
run only after mount, and the target resolver returns `null` without `window` (source: pkg:src/components/MTopAppBar.vue:190-195; pkg:src/components/MTopAppBar.vue:217-221). In Nuxt it is auto-imported as `<MTopAppBar>`. A selector `scrollTarget` must already exist when the bar mounts.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MTopAppBar } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MTopAppBar title="Zamówienia" />
</template>
```

### Typical: back button and actions

```vue
<script setup lang="ts">
import { MIconButton, MTopAppBar } from '@m3ui-vue/m3ui-vue'

defineProps<{ title: string }>()
const emit = defineEmits<{ back: []; filter: []; refresh: [] }>()
</script>

<template>
  <MTopAppBar
    :title="title"
    navigation-icon="arrow_back"
    navigation-label="Wróć"
    @navigation="emit('back')"
  >
    <template #actions>
      <MIconButton icon="filter_list" label="Filtry" @click="emit('filter')" />
      <MIconButton icon="refresh" label="Odśwież" @click="emit('refresh')" />
    </template>
  </MTopAppBar>
</template>
```

### Advanced: large flexible bar that collapses with the list

```vue
<script setup lang="ts">
import { MIconButton, MTopAppBar } from '@m3ui-vue/m3ui-vue'

const orders = Array.from({ length: 40 }, (_, i) => ({ id: i + 1, label: `Zamówienie ${i + 1}` }))
</script>

<template>
  <div id="orders-scroll" class="h-dvh overflow-y-auto bg-surface">
    <!-- first child of the scrolling element; the selector exists when the bar mounts -->
    <MTopAppBar
      variant="large"
      flexible
      title="Zbiórka"
      :subtitle="`${orders.length} zamówień do zebrania`"
      navigation-icon="menu"
      scroll-behavior="exit-until-collapsed"
      scroll-target="#orders-scroll"
    >
      <template #actions>
        <MIconButton icon="qr_code_scanner" label="Skanuj" />
      </template>
    </MTopAppBar>
    <ul class="p-4">
      <li v-for="o in orders" :key="o.id" class="py-3 text-body-large text-on-surface">{{ o.label }}</li>
    </ul>
  </div>
</template>
```

### Scenario: layout with a page header from route meta (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
// Every Packio page declares definePageMeta({ title }); the layout shows it in one top bar
const route = useRoute()
const router = useRouter()
const title = computed(() => String(route.meta.title ?? ''))
const isRoot = computed(() => route.path === '/')
const emit = defineEmits<{ menu: [] }>()

function onNavigation() {
  if (isRoot.value) emit('menu')
  else router.back()
}
</script>

<template>
  <!-- the bar sits outside the scroller, so it stays in place; pinned only changes its colour once content is under it -->
  <div class="flex h-dvh flex-col">
    <MTopAppBar
      :title="title"
      :navigation-icon="isRoot ? 'menu' : 'arrow_back'"
      :navigation-label="isRoot ? 'Menu' : 'Wróć'"
      scroll-behavior="pinned"
      scroll-target="#page-scroll"
      @navigation="onNavigation"
    />
    <main id="page-scroll" class="min-h-0 flex-1 overflow-y-auto">
      <slot />
    </main>
  </div>
</template>
```

## Pitfalls

- `scrollBehavior="pinned"` on a bar that is inside the scrolling element scrolls away with the content; it only recolours (inferred from source: pkg:src/components/MTopAppBar.vue:88; pkg:src/components/MTopAppBar.vue:247).
- Setting `scrollBehavior` to `enter-always` or `exit-until-collapsed` while the bar is not the first child of the scrolling element leaves a gap or overlaps content: the bar is sticky and keeps its expanded height in the flow (source: pkg:src/components/MTopAppBar.vue:81-90; docs@51b7fdc:src/pages/components/navigation/MTopAppBar.vue).
- A template-ref `scrollTarget` is `null` on the first render (the element does not exist yet), so the bar listens to the window until the ref fills and the prop updates; a CSS selector avoids that (inferred from source: pkg:src/components/MTopAppBar.vue:197-222).
- `flexible` and `titleAlignment` do nothing on `center` and `small` (source: pkg:src/components/MTopAppBar.vue:26-33).
- The bar's tall, collapsing rows are for scrolling pages; on a screen that does not scroll (a scan screen) use `small` without `scrollBehavior`, otherwise a medium bar wastes 48px of a phone's height.
- With the `#navigation` slot overridden, `@navigation` never fires (source: pkg:src/components/MTopAppBar.vue:11-12).
- `elevated` is not "add a shadow": it also swaps the container colour; do not combine it with `scrollBehavior`, which already changes the colour on scroll (inferred from source: pkg:src/components/MTopAppBar.vue:229-244).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/navigation/MTopAppBar.vue
- Site: https://m3ui.dev/components/navigation/mtopappbar (Markdown: https://m3ui.dev/components/navigation/mtopappbar.md)
- Example apps that use it: travel (docs@51b7fdc:src/examples/registry.ts) and orvian (docs@51b7fdc:src/examples/orvian/OrvianExample.vue; not listed in its registry `uses`).
