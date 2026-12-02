---
name: MVirtualList
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.10.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MVirtualList }
related: [MList, MListItem, MScrollField, MDataTable, MCircleProgressBar]
keywords: [virtual list, virtualized, windowing, long list, infinite scroll, load more, end reached, scroll to index, lista wirtualna, dluga lista, doladowanie, przewijanie]
sources:
  - "pkg:src/components/MVirtualList.vue"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/components/data-display/MVirtualList.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MVirtualList` is an `MList` that renders only the rows on screen plus a few around them, so thousands of items scroll smoothly. Row heights may differ: each row is measured once rendered, with `itemHeight` as the first guess (source: pkg:src/components/MVirtualList.vue:2-8; lib@5999b7c:CHANGELOG.md:27).

## Usage

### When to use

- Lists of thousands of `MListItem` rows (contacts, log lines, search results) where rendering all of them is slow (source: pkg:src/components/MVirtualList.vue:3-4).
- Endless feeds: `end-reached` tells you to load the next page, and `#footer` holds the spinner (source: pkg:src/components/MVirtualList.vue:7; pkg:src/components/MVirtualList.vue:131-138).

### When not to use

- Short lists: use `MList`, which has no spacers and no measuring.
- Tabular data with columns and sorting: use `MDataTable`.

## Anatomy and variants

- Props: `items` (required), `itemKey` (field name or function, default `'id'`, falling back to the index), `itemHeight` (default 56), `overscan` (default 6), `endThreshold` (default 5) (source: pkg:src/components/MVirtualList.vue:19-50; pkg:src/components/MVirtualList.vue:73-77).
- `MList` pass-through props: `dense`, `dividers`, `segmented`, `selectable`, `multiSelect`, `lines`, and models `v-model:selected`, `v-model:checked`, `v-model:selection-mode` (source: pkg:src/components/MVirtualList.vue:30-38; pkg:src/components/MVirtualList.vue:189-202).
- Slots: the default slot renders one row with `{ item, index }` (a single `MListItem`), `#footer` renders after the rows (source: pkg:src/components/MVirtualList.vue:59-62).
- Event `endReached`; the model events are forwarded from `MList` (source: pkg:src/components/MVirtualList.vue:52-57).
- Exposed: `scrollToIndex(index, align?, behavior?)` with `align` `'start'` (default), `'center'`, `'end'` or `'auto'` (source: pkg:src/components/MVirtualList.vue:163-182).

## Behavior

- The root scrolls itself (`overflow-y: auto`), so it needs a height: `class="h-96"` or a flex parent (source: pkg:src/components/MVirtualList.vue:215-220).
- Heights are stored by key. A resize of the scroller clears them all, since a new width can rewrap rows (source: pkg:src/components/MVirtualList.vue:69-72; pkg:src/components/MVirtualList.vue:145-158).
- `endReached` fires when the rendered range comes within `endThreshold` rows of the end, once per `items.length`; after you append items it can fire again (source: pkg:src/components/MVirtualList.vue:131-138; pkg:src/components/MVirtualList.vue:161).
- Rows are keyed by `itemKey`, so selection and measured heights follow the item when the array changes (source: pkg:src/components/MVirtualList.vue:73-77; pkg:src/components/MVirtualList.vue:204).

## Accessibility

- The two spacer `<li>` elements are `role="presentation"` and `aria-hidden`; rows are the `MList` items you supply (source: pkg:src/components/MVirtualList.vue:203-207).
- Rows outside the window are not in the DOM, so browser find-in-page and screen reader "list of N items" counts see only the rendered part (inferred from source: pkg:src/components/MVirtualList.vue:108).

## SSR / Nuxt

- Auto-imported in Nuxt as `<MVirtualList>`. Before mount the viewport is unknown, so it assumes 600 px and renders that many rows on the server (source: pkg:src/components/MVirtualList.vue:100-107).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MVirtualList, MListItem } from '@m3ui-vue/m3ui-vue'

const items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, name: `Palety ${i}` }))
</script>

<template>
  <MVirtualList :items="items" class="h-96">
    <template #default="{ item }">
      <MListItem :title="item.name" />
    </template>
  </MVirtualList>
</template>
```

### Typical: selection mode and `scrollToIndex`

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MVirtualList, MListItem, MButton } from '@m3ui-vue/m3ui-vue'

const items = Array.from({ length: 5000 }, (_, i) => ({ id: i, name: `Klient ${i}`, note: `Zamowienie ${i * 3}` }))
// MVirtualList is generic, so InstanceType<typeof MVirtualList> does not work: type the exposed method by hand
const list = ref<{ scrollToIndex: (index: number, align?: 'start' | 'center' | 'end' | 'auto', behavior?: ScrollBehavior) => void }>()
const checked = ref<(string | number)[]>([])
const selecting = ref(false)
</script>

<template>
  <MButton @click="list?.scrollToIndex(2500, 'center', 'smooth')">Skocz do 2500</MButton>
  <p>Zaznaczono: {{ checked.length }}</p>
  <MVirtualList
    ref="list"
    :items="items"
    multi-select
    v-model:checked="checked"
    v-model:selection-mode="selecting"
    class="h-96"
  >
    <template #default="{ item, index }">
      <MListItem :title="item.name" :subtitle="`${index + 1}. ${item.note}`" :value="item.id" />
    </template>
  </MVirtualList>
</template>
```

### Advanced: infinite feed with a footer spinner and variable row heights

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MVirtualList, MListItem, MCircleProgressBar } from '@m3ui-vue/m3ui-vue'

interface Row { id: number; title: string; text: string }

function page(from: number): Row[] {
  return Array.from({ length: 30 }, (_, k) => {
    const id = from + k
    return { id, title: `Zgloszenie ${id}`, text: id % 5 === 0 ? 'Dluzszy opis, ktory zajmuje kilka linii w wierszu listy.' : 'Krotki opis' }
  })
}

const rows = ref<Row[]>(page(0))
const loading = ref(false)

function loadMore() {
  if (loading.value || rows.value.length >= 300) return
  loading.value = true
  setTimeout(() => {
    rows.value = [...rows.value, ...page(rows.value.length)]
    loading.value = false
  }, 600)
}
</script>

<template>
  <MVirtualList
    :items="rows"
    :item-height="72"
    :item-key="(row: Row) => row.id"
    :end-threshold="8"
    class="h-96"
    @end-reached="loadMore"
  >
    <template #default="{ item }">
      <MListItem :title="item.title" :description="item.text" :lines="3" />
    </template>
    <template #footer>
      <div v-if="loading" class="flex justify-center p-4">
        <MCircleProgressBar indeterminate :size="32" />
      </div>
    </template>
  </MVirtualList>
</template>
```

## Pitfalls

- Without a height the list grows to its full content height and nothing is virtualized; the scroller is the root element (source: pkg:src/components/MVirtualList.vue:215-220).
- The default slot must render exactly one element per item, an `MListItem` or similar: rows are measured by walking the siblings between the spacers (source: pkg:src/components/MVirtualList.vue:112-129).
- Items with no `id` field fall back to the index as key; give `itemKey` when the list is reordered or filtered, or measured heights stick to the wrong row (source: pkg:src/components/MVirtualList.vue:73-77).
- Every resize of the scroller clears all measured heights (`heights.clear()`) and re-measures from `itemHeight`, because a new width can rewrap rows. Dragging a window edge on a list of tall variable rows can make the scrollbar jump while the measures rebuild (source: pkg:src/components/MVirtualList.vue:145-157).
- `#footer` is rendered inside the scroller but outside the `MList`, after the bottom spacer: it is not a list row and gets no list styling or `role` (source: pkg:src/components/MVirtualList.vue:188-210).
- Two rows with the same key (an `itemKey` that is not unique) share one measured height and one Vue key; keep the key unique (source: pkg:src/components/MVirtualList.vue:73-77; pkg:src/components/MVirtualList.vue:204).
- The event is `endReached` in the emits, so listen with `@end-reached` in a template; `update:selectionMode` becomes `@update:selection-mode` (source: pkg:src/components/MVirtualList.vue:52-57).
- `endReached` fires once per `items.length`. If a load adds nothing, it will not fire again until the length changes (source: pkg:src/components/MVirtualList.vue:131-138).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/data-display/MVirtualList.vue; site: https://m3ui.dev/components/data-display/mvirtuallist (source: docs@b784151:src/pages/components/data-display/MVirtualList.vue:40-60).
