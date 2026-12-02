---
name: MListGroup
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Lists"
  url: "https://m3.material.io/components/lists"
  expressive: true
since: "1.1.3"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MListGroup }
related: [MList, MListItem, MListSubheader, MCard]
keywords: [list group, section, titled group, segmented group, grouped settings, nested list, group heading, grupa listy, sekcja, grupa wierszy, ustawienia, tytuł grupy, lista segmentowana, karta ustawień]
sources:
  - "pkg:src/components/MListGroup.vue"
  - "pkg:src/components/MList.vue"
  - "pkg:src/composables/_useSegmentRuns.ts"
  - "pkg:src/__tests__/MListItemShape.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md:531"
  - "docs@b784151:src/pages/components/data-display/MList.vue"
  - "https://m3.material.io/components/lists"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MListGroup` groups several `MListItem` rows inside an `MList` under an optional title. In a segmented list each group becomes a rounded run of its own, like the grouped cards of a settings screen; elsewhere it only titles and groups its rows. Assistive technology announces it as a nested list named by its title (source: pkg:src/components/MListGroup.vue:2-10; pkg:src/components/MListGroup.vue:36-55).

## Usage

### When to use

- A settings or detail screen with several sections inside one `segmented` list (source: pkg:src/__tests__/MListItemShape.test.ts:70-86).
- Sections that need an accessible name: the title labels the nested list (source: pkg:src/components/MListGroup.vue:45-49).
- A titled section of a plain list when screen-reader users should know which rows belong together.

### When not to use

- A heading that only separates visually, with no nested structure: `MListSubheader` is lighter (a single `li`).
- Sections that are full cards with their own header and actions: one `MCard` per section.
- Outside an `MList`: the group then has no list settings to pass on (source: pkg:src/components/MListGroup.vue:25-28).

## Anatomy and variants

- `li role="none"` wrapper, an optional title `div`, then a nested `ul role="list"` with the rows (source: pkg:src/components/MListGroup.vue:36-54).
- The title (`title` prop or `#title` slot) uses `text-label-medium`, `font-medium`, `on-surface-variant`, `px-4 pb-2`; top padding is `pt-4` in a flat list and `pt-2` in a segmented one (source: pkg:src/components/MListGroup.vue:37-44).
- `inset` adds `ps-16` (logical start padding, 64 px, flips in RTL) to align the title with rows that have a leading icon (source: pkg:src/components/MListGroup.vue:41).
- In a segmented list each group's first and last row take the 16 px outer corners and the rest 4 px; the group is set apart from its neighbours by 10 px plus the list's 2 px gap (12 px) (source: pkg:src/__tests__/MListItemShape.test.ts:70-86; pkg:src/components/MListGroup.vue:57-65; lib@5999b7c:CHANGELOG.md:531).
- With `nav` or `segmented` the inner list has `gap-0.5` (source: pkg:src/components/MListGroup.vue:50).

## Behavior

- The group re-provides the list's settings to its rows with its own segment measurement, so `dense`, `dividers`, `nav` and the list's selection still reach the rows (source: pkg:src/components/MListGroup.vue:24-28; pkg:src/__tests__/MListItemShape.test.ts:88-102).
- Selection and the listbox keyboard work across groups: the list collects all `[role="option"]` rows inside it, in document order (source: pkg:src/components/MList.vue:198-216).
- The 10 px separation is a CSS rule in the `components` layer, so a margin utility on the group wins (source: pkg:src/components/MListGroup.vue:57-65).

## Styling

- Change the look of rows on the list (`dense`, `nav`, `segmented`), not on the group; the group has no variant props of its own (source: pkg:src/components/MListGroup.vue:14-22).
- The title colour and size are fixed classes; replace the whole title through `#title` when you need an icon or a count (source: pkg:src/components/MListGroup.vue:43).
- `class` falls to the root `li` (single root) (inferred from source: pkg:src/components/MListGroup.vue:36).

## Accessibility

- The nested `ul` carries `aria-labelledby` pointing at the title only when a `title` or `#title` is present; an untitled group is an unnamed nested list (source: pkg:src/components/MListGroup.vue:45-49).
- The outer `li` is `role="none"`, so the group is exposed as the list with the title as its name; test: the title text is the label (source: pkg:src/__tests__/MListItemShape.test.ts:88-102).
- The title is not a heading element (`div`); if the section must appear in the page's heading outline, add a real heading in `#title` (inferred from source: pkg:src/components/MListGroup.vue:37-44).

## SSR / Nuxt

- Renders on the server. Segment corners are measured after mount, so a segmented group is square until hydration (inferred from source: pkg:src/composables/_useSegmentRuns.ts:29-31).
- The title id is generated with `useId`, which is stable between server and client (source: pkg:src/components/MListGroup.vue:32).
- Auto-imported as `<MListGroup>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MList, MListGroup, MListItem } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MList aria-label="Konto">
    <MListGroup title="Profil">
      <MListItem title="Imię i nazwisko" icon="person" />
      <MListItem title="Adres e-mail" icon="mail" />
    </MListGroup>
  </MList>
</template>
```

### Typical: segmented settings screen with several groups

```vue
<script setup lang="ts">
import { MList, MListGroup, MListItem } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MList segmented aria-label="Ustawienia">
    <MListGroup title="Skaner">
      <MListItem title="Dźwięk" subtitle="Sygnał po każdym skanie" icon="volume_up" clickable />
      <MListItem title="Latarka" subtitle="Włączana automatycznie" icon="flashlight_on" clickable />
    </MListGroup>
    <MListGroup title="Konto">
      <MListItem title="Zmień hasło" icon="lock" clickable />
      <MListItem title="Wyloguj" icon="logout" clickable />
    </MListGroup>
  </MList>
</template>
```

### Advanced: custom title with a count, inset, and selection across groups

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MList, MListGroup, MListItem } from '@m3ui-vue/m3ui-vue'

const selected = ref<string | null>('2041')
const urgent = [{ id: '2041', name: 'Zbiórka 2041' }]
const normal = [{ id: '2042', name: 'Zbiórka 2042' }, { id: '2043', name: 'Zbiórka 2043' }]
</script>

<template>
  <MList v-model:selected="selected" selectable aria-label="Zbiórki do wykonania">
    <MListGroup inset>
      <template #title>Pilne ({{ urgent.length }})</template>
      <MListItem v-for="c in urgent" :key="c.id" :value="c.id" :title="c.name" icon="priority_high" />
    </MListGroup>
    <MListGroup inset>
      <template #title>Pozostałe ({{ normal.length }})</template>
      <MListItem v-for="c in normal" :key="c.id" :value="c.id" :title="c.name" icon="shopping_basket" />
    </MListGroup>
  </MList>
</template>
```

### Scenario: collections split by day on the manager's side panel

```vue
<!-- nuxt -->
<script setup lang="ts">
type Collection = { id: string; name: string; orders: number }

defineProps<{ today: Collection[]; earlier: Collection[] }>()
</script>

<template>
  <MList :lines="2" aria-label="Zbiórki">
    <MListGroup title="Dzisiaj">
      <MListItem v-for="c in today" :key="c.id" :title="c.name" :subtitle="`${c.orders} zamówień`" icon="shopping_basket" />
    </MListGroup>
    <MListGroup v-if="earlier.length" title="Wcześniej">
      <MListItem v-for="c in earlier" :key="c.id" :title="c.name" :subtitle="`${c.orders} zamówień`" icon="history" />
    </MListGroup>
  </MList>
</template>
```

## Pitfalls

- `MListGroup` is for `MListItem` children; a group inside a group is not styled for nesting (the inner title has the same fixed classes) (inferred from source: pkg:src/components/MListGroup.vue:36-55).
- Without a title the nested list has no accessible name and screen readers announce an anonymous list (source: pkg:src/components/MListGroup.vue:48).
- Spacing between groups only applies in a `segmented` list; in a flat list groups follow each other with just the title's top padding (source: pkg:src/components/MListGroup.vue:36; pkg:src/components/MListGroup.vue:57-65).
- Before 1.1.3 there was no group component: splitting segmented runs needed an empty element between items (source: lib@5999b7c:CHANGELOG.md:531).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/data-display/MList.vue (documents `MList` and its parts); site: https://m3ui.dev/components/data-display/mlist.
- No example application uses it (the docs demo "Settings Screen" does).
