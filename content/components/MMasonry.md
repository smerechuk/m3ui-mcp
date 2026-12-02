---
name: MMasonry
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MMasonry }
related: [MGrid, MFlex, MCard, MInfiniteScroll, MAspectRatio]
keywords: [masonry, pinterest layout, columns, waterfall, variable height, resize observer, responsive columns, układ kafelkowy, mur, kolumny o różnej wysokości, kafelki, galeria]
sources:
  - "pkg:src/components/MMasonry.vue:1-98"
  - "pkg:src/components/MGrid.vue:14-20"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "docs@b784151:src/pages/components/layout/MMasonry.vue"
  - "docs@b784151:src/examples/feed/views/ExploreView.vue:74-98"
verified: { by: "B3", at: "2026-11-27", method: "source-read" }
---

## Summary

`MMasonry` arranges direct child elements into columns by placing each next child into the shortest column using absolute positioning, recalculating on container resize (`ResizeObserver`), window resize, prop changes and default-slot updates (source: pkg:src/components/MMasonry.vue:1-98).

## Usage

### When to use

- Photo walls, product or note cards with differing heights where standard CSS Grid rows would leave large blank vertical gaps (inferred from source: pkg:src/components/MMasonry.vue:2-6; docs@b784151:src/examples/feed/views/ExploreView.vue:74-98).
- Feeds combined with `MInfiniteScroll`, because watching the default slot automatically lays out newly appended items (source: pkg:src/components/MMasonry.vue:91).

### When not to use

- Uniform-height cards or rows that must align horizontally across columns: use `MGrid`.
- Server-rendered above-the-fold sections that cannot tolerate a post-hydration layout jump: `MMasonry` positions items only after mounting on the client (source: pkg:src/components/MMasonry.vue:78-83).

## Anatomy and variants

- Root element: `<div ref="containerRef" class="relative w-full">` wrapping the `default` slot (source: pkg:src/components/MMasonry.vue:95-97).
- `cols`: default column count (`number`, default `2`) (source: pkg:src/components/MMasonry.vue:13; pkg:src/components/MMasonry.vue:23).
- `smCols`, `mdCols`, `lgCols`: optional column counts applied when `window.innerWidth` is at least `640`px, `768`px and `1024`px respectively (source: pkg:src/components/MMasonry.vue:14-19; pkg:src/components/MMasonry.vue:38-44).
- `gap`: `none` (0px), `xs` (4px), `sm` (8px), `md` (16px, default), `lg` (24px), `xl` (32px) (source: pkg:src/components/MMasonry.vue:21-33).

## Behavior

- Column selection: `getActiveCols()` reads `window.innerWidth` and checks `lgCols` (>=1024), `mdCols` (>=768), `smCols` (>=640), falling back to `cols` (source: pkg:src/components/MMasonry.vue:38-44).
- Positioning pass (`layout()`): divides `(container.clientWidth - gap * (cols - 1)) / cols` to get the column width, initializes column heights to zeros, places each element of `container.children` into the shortest column, writes inline `position: absolute`, `left`, `top`, `width`, reads `child.offsetHeight` to advance that column's height, and sets the container's inline `height` to the tallest column minus the gap (source: pkg:src/components/MMasonry.vue:48-74).
- Re-layout triggers: on mount (after Vue's next tick), `ResizeObserver` on the root container, `window` `resize` listener, prop watcher (`cols`, `smCols`, `mdCols`, `lgCols`, `gap`) and `slots.default?.()` watcher with `flush: 'post'` (source: pkg:src/components/MMasonry.vue:78-91).

## Styling

- `MMasonry` writes `style.position`, `style.left`, `style.top` and `style.width` directly onto every direct child element, and `style.height` onto the root `<div>` (source: pkg:src/components/MMasonry.vue:65-73).
- Do not put Tailwind `w-*`, `top-*`, `left-*` or `position` utilities on direct children that conflict with inline styles; style borders, backgrounds and inner padding inside the child element (inferred from source: pkg:src/components/MMasonry.vue:65-68).
- Give images or async media inside children an explicit aspect ratio (`MAspectRatio` or `aspect-*` classes) so `child.offsetHeight` is known before images finish decoding (inferred from source: pkg:src/components/MMasonry.vue:70).

## Accessibility

- Visual column placement diverges from DOM order when item heights differ, so keyboard Tab order follows the slot source order while visual top-to-bottom reading moves across shortest columns (inferred from source: pkg:src/components/MMasonry.vue:60-71).
- Root container is a plain `<div>` with no ARIA role (source: pkg:src/components/MMasonry.vue:95-97).

## SSR / Nuxt

- Auto-imported as `<MMasonry>` in Nuxt. It renders without error on the server because `window` and `ResizeObserver` are accessed only on mount and inside `layout()` (source: pkg:src/components/MMasonry.vue:38-88; pkg:src/__tests__/ssr.test.ts:65-77).
- **Caveat**: server HTML has no `position: absolute`, `width` or container `height`; items initially render as normal stacked block elements and jump into masonry columns after client hydration and the post-mount layout pass (inferred from source: pkg:src/components/MMasonry.vue:65-79).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MMasonry, MCard } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MMasonry :cols="2" gap="md">
    <MCard variant="outlined" class="h-24 p-4">Krótka notatka</MCard>
    <MCard variant="outlined" class="h-40 p-4">Dłuższa karta z opisem partii</MCard>
    <MCard variant="outlined" class="h-28 p-4">Karta kontrolna</MCard>
  </MMasonry>
</template>
```

### Typical: responsive breakpoints with aspect-ratio media cards

```vue
<script setup lang="ts">
import { MMasonry, MCard, MAspectRatio } from '@m3ui-vue/m3ui-vue'

const cards = [
  { id: 1, title: 'Paleta P-104', ratio: 4 / 3, note: 'Gotowa do załadunku' },
  { id: 2, title: 'Karton K-22', ratio: 3 / 4, note: 'Wymaga weryfikacji etykiety przed wydaniem' },
  { id: 3, title: 'Regał R-09', ratio: 1, note: 'Inwentaryzacja' },
  { id: 4, title: 'Strefa B', ratio: 16 / 9, note: 'Wolne miejsca' },
]
</script>

<template>
  <MMasonry :cols="1" :sm-cols="2" :lg-cols="3" gap="md">
    <MCard v-for="card in cards" :key="card.id" variant="filled" class="overflow-hidden">
      <MAspectRatio :ratio="card.ratio" class="bg-surface-container-high" />
      <div class="p-3">
        <p class="text-title-small">{{ card.title }}</p>
        <p class="mt-1 text-body-small text-on-surface-variant">{{ card.note }}</p>
      </div>
    </MCard>
  </MMasonry>
</template>
```

### Advanced: dynamic item addition and removal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMasonry, MButton, MCard } from '@m3ui-vue/m3ui-vue'

interface NoteItem {
  id: number
  title: string
  body: string
}

const items = ref<NoteItem[]>([
  { id: 1, title: 'Raport zmiany A', body: 'Zakończono kompletację 45 zamówień.' },
  { id: 2, title: 'Uwaga BHP', body: 'Wózek nr 3 w serwisie do godz. 14:00. Korzystaj z wózka rezerwowego w strefie C.' },
  { id: 3, title: 'Dostawa', body: 'Rampa 2 wolna.' },
])

let nextId = 4
function addNote() {
  items.value.push({
    id: nextId++,
    title: `Wpis #${nextId - 1}`,
    body: nextId % 2 === 0 ? 'Krótka informacja operacyjna.' : 'Rozszerzona notatka ze skanowania palet i kontroli uszkodzeń.',
  })
}
</script>

<template>
  <div class="space-y-4">
    <MButton icon="add" @click="addNote">Dodaj notatkę</MButton>
    <MMasonry :cols="1" :md-cols="2" :lg-cols="3" gap="sm">
      <MCard v-for="item in items" :key="item.id" variant="outlined" class="p-4">
        <p class="text-title-small">{{ item.title }}</p>
        <p class="mt-1 text-body-small text-on-surface-variant">{{ item.body }}</p>
      </MCard>
    </MMasonry>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <MMasonry :cols="2" :md-cols="3" gap="sm">
    <MBox v-for="i in 6" :key="i" surface="container" padding="md" rounded="lg" :class="i % 2 === 0 ? 'h-32' : 'h-20'">
      Kafelek {{ i }}
    </MBox>
  </MMasonry>
</template>
```

## Pitfalls

- Breakpoint props are named `smCols`, `mdCols` and `lgCols` (and there is no extra-large `xl` column prop), whereas `MGrid` uses `sm`, `md`, `lg` and `xl` (source: pkg:src/components/MMasonry.vue:14-19; pkg:src/components/MGrid.vue:14-20).
- `getActiveCols()` checks `window.innerWidth` rather than the container's own width, even though column pixel widths are calculated from `container.clientWidth` (source: pkg:src/components/MMasonry.vue:38-44; pkg:src/components/MMasonry.vue:57).
- `ResizeObserver` observes only the root container, not individual children: if an image loads late or a child expands after mount without changing slot VNodes, cards overlap until a container resize or slot change triggers `layout()` (inferred from source: pkg:src/components/MMasonry.vue:80-91).
- When `MMasonry` has no children, subtracting the gap from `0` sets a negative `style.height` (such as `-16px`), and passing `cols <= 0` breaks the math because `Math.max()` on an empty height array returns `-Infinity` (inferred from source: pkg:src/components/MMasonry.vue:58; pkg:src/components/MMasonry.vue:73).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/layout/MMasonry.vue and https://m3ui.dev/components/layout/mmasonry
- Used by example apps: `feed` (`ExploreView.vue`, `ProfileView.vue`) (https://m3ui.dev/examples).
