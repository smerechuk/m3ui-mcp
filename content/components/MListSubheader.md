---
name: MListSubheader
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Lists"
  url: "https://m3.material.io/components/lists"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MListSubheader }
related: [MList, MListItem, MListGroup, MDivider]
keywords: [list subheader, section header, list heading, label, group label, inset subheader, nagłówek sekcji, podtytuł listy, etykieta grupy, sekcja listy, nagłówek listy]
sources:
  - "pkg:src/components/MListSubheader.vue"
  - "pkg:src/components/MList.vue"
  - "pkg:src/components/MListGroup.vue"
  - "pkg:src/composables/_useSegmentRuns.ts"
  - "pkg:src/__tests__/MListItemShape.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "docs@a6d865f:src/pages/components/data-display/MList.vue"
  - "https://m3.material.io/components/lists"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MListSubheader` is a small visual heading inside an `MList` that labels the rows following it. It is one `li` with `role="presentation"`, so it is purely visual: it neither names a group nor appears in the accessibility tree as a heading (source: pkg:src/components/MListSubheader.vue:16-24).

## Usage

### When to use

- A light section label inside one list ("Dzisiaj", "Wcześniej") when the grouping is obvious from the visuals.
- A break in a `segmented` list: a subheader ends the current run, so the next rows start a new rounded block (source: pkg:src/__tests__/MListItemShape.test.ts:46-68; pkg:src/composables/_useSegmentRuns.ts:1-5).

### When not to use

- Sections that screen-reader users must perceive as groups: `MListGroup` (nested list named by its title).
- A divider line only: use `dividers` on `MList`, not `MDivider` between rows.
- A page or card title: use `MCard` `title` or your own heading.

## Anatomy and variants

- Root `li`: `px-4 pt-4 pb-2`, `text-label-medium`, `font-medium`, `text-on-surface-variant`, `role="presentation"` (source: pkg:src/components/MListSubheader.vue:17-21).
- `inset` adds `ps-16` (a logical start padding that flips in RTL, 64 px) so the text lines up with rows that have a leading icon or avatar (source: pkg:src/components/MListSubheader.vue:19).
- The default slot is the content: text, or text with a small count (source: pkg:src/components/MListSubheader.vue:22).

## Behavior

- Static: no state, no events, no keyboard interaction (source: pkg:src/components/MListSubheader.vue:7-24).
- In a segmented list it is "any other child" and therefore closes the previous run and opens a new one; the test gives rows 16/4/16 px corners around it (source: pkg:src/__tests__/MListItemShape.test.ts:46-68).
- Selection and arrow navigation in a listbox ignore it, because only `[role="option"]` rows take part (source: pkg:src/components/MList.vue:200-201).

## Styling

- Colours and size are fixed; add a `class` for spacing only. The attribute falls to the root `li` (inferred from source: pkg:src/components/MListSubheader.vue:17).
- A subheader has no background; inside a segmented list it sits on whatever is behind the list (the list has no background of its own), between the rounded blocks (source: pkg:src/components/MList.vue:227-236).

## Accessibility

- `role="presentation"` removes the semantics of the `li`; assistive technology reads only the text, in order, without a group relationship to the following rows (source: pkg:src/components/MListSubheader.vue:20).
- It is not a heading element. For a heading in the page outline write your own `h2`/`h3` outside the list.
- Use `MListGroup` when the label should become the name of the group (source: pkg:src/components/MListGroup.vue:45-49).

## SSR / Nuxt

- Pure template, identical on server and client (source: pkg:src/components/MListSubheader.vue:16-24).
- Auto-imported as `<MListSubheader>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MList, MListItem, MListSubheader } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MList aria-label="Zamówienia">
    <MListSubheader>Dzisiaj</MListSubheader>
    <MListItem title="Zamówienie 1043" icon="receipt_long" />
  </MList>
</template>
```

### Typical: two sections with an inset heading

```vue
<script setup lang="ts">
import { MList, MListItem, MListSubheader } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MList aria-label="Pliki">
    <MListSubheader inset>Etykiety</MListSubheader>
    <MListItem title="Etykieta DPD" icon="local_shipping" trailing-text="2 KB" />
    <MListItem title="Etykieta InPost" icon="local_shipping" trailing-text="3 KB" />
    <MListSubheader inset>Dokumenty</MListSubheader>
    <MListItem title="Faktura 2026/11/04" icon="description" trailing-text="41 KB" />
  </MList>
</template>
```

### Advanced: a subheader that starts a new segmented run, with a count

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MList, MListItem, MListSubheader } from '@m3ui-vue/m3ui-vue'

const open = ref(['Zbiórka 2041', 'Zbiórka 2042'])
const done = ref(['Zbiórka 2040'])
const openCount = computed(() => open.value.length)
</script>

<template>
  <MList segmented aria-label="Zbiórki">
    <MListSubheader>W toku ({{ openCount }})</MListSubheader>
    <MListItem v-for="name in open" :key="name" :title="name" icon="shopping_basket" clickable />
    <MListSubheader>Zakończone</MListSubheader>
    <MListItem v-for="name in done" :key="name" :title="name" icon="task_alt" clickable />
  </MList>
</template>
```

### Scenario: section label above the basket list on the picker's phone

```vue
<!-- nuxt -->
<script setup lang="ts">
defineProps<{ baskets: { id: string; name: string }[] }>()
</script>

<template>
  <MList aria-label="Moje koszyki">
    <MListSubheader>Do zebrania</MListSubheader>
    <MListItem v-for="b in baskets" :key="b.id" :title="b.name" icon="shopping_basket" clickable />
  </MList>
</template>
```

## Pitfalls

- A `title` attribute on `MListSubheader` is not a prop and renders nothing visible; the text goes in the default slot (source: pkg:src/components/MListSubheader.vue:22; pkg:dist/api.json).
- Because the subheader is presentational, a screen-reader user hears no relation between it and the rows; use `MListGroup` when that matters (source: pkg:src/components/MListSubheader.vue:20).
- A subheader inside `MListGroup` is unnecessary: the group's title does the job and is aligned with `inset` (source: pkg:src/components/MListGroup.vue:37-44).
- In a segmented list every subheader starts a new rounded block; do not use it as a plain label in the middle of a run if you want one block (source: pkg:src/composables/_useSegmentRuns.ts:20-23).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MList.vue ("Dense & Sections" and "Navigation List" demos); site: https://m3ui.dev/components/data-display/mlist.
- No example application uses it.
