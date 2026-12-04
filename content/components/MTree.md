---
name: MTree
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTree }
related: [MTreeTable, MList, MCheckbox, MExpansionPanel, MNavigationDrawer, MIcon]
keywords: [tree, tree view, hierarchy, nested nodes, expand collapse, folders, categories, checkable tree, cascade selection, drzewo, widok drzewa, hierarchia, węzły, rozwijanie, kategorie, lokalizacje, zaznaczanie kaskadowe]
sources:
  - "pkg:src/components/MTree.vue"
  - "pkg:src/components/_MTreeNode.vue"
  - "pkg:src/components/MListItem.vue"
  - "pkg:src/index.ts"
  - "pkg:dist/api.json"
  - "pkg:src/composables/useLocale.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:900"
  - "docs@a6d865f:src/pages/components/data-display/MTree.vue"
  - "docs@a6d865f:src/examples/registry.ts"
  - "pkg:src/styles/theme.css:6-11"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MTree` shows hierarchical data as nested, expandable rows. It supports single-node selection (`v-model:selected`) and an optional checkbox mode with cascading selection (`v-model:checked`). It is a library component without an M3 counterpart (source: pkg:src/components/MTree.vue:1-10).

## Usage

### When to use

- A hierarchy of a few dozen to a few hundred nodes: warehouse zones and shelves, product categories, folders, an organisation chart as a list.
- A filter that selects a branch: with `checkable`, checking a parent checks all its leaves and shows a `checked/total` count (source: pkg:src/components/_MTreeNode.vue:137-143; pkg:src/components/MTree.vue:121-132).
- Navigation inside a panel where the user opens and closes levels.

### When not to use

- A flat list: `MList`.
- A hierarchy with columns of data: `MTreeTable` (same expand animation, with columns).
- A few collapsible sections: `MExpansionPanel` or an expandable `MListItem`.
- Large trees (thousands of nodes) or lazy loading of children: `MTree` renders every expanded node and has no async or virtual mode (inferred from source: pkg:src/components/_MTreeNode.vue:156-171).
- Phone screens used with gloves or a scanner: rows are about 28 px high and the chevron button is 20 px, far below the 48 px target (source: pkg:src/components/_MTreeNode.vue:82; pkg:src/components/_MTreeNode.vue:101).

## Anatomy and variants

- Data model `TreeNode`: `id` (string or number, unique), `label`, optional `icon` (Material Symbol), `children`, `disabled`, plus any extra keys you need (source: pkg:src/components/MTree.vue:18-25).
- Per row: indent spacer with a chevron button (only for nodes with children), optional checkbox, 16 px icon, label, a `checked/total` count on branches in checkable mode, then room for trailing content (source: pkg:src/components/_MTreeNode.vue:80-147).
- Children sit in a block with `ms-3`, a start-side `outline-variant` line (`border-s`) and `ps-2` (logical properties, so the guide line and indent flip in RTL, and the chevron rotates with `m3-rtl:-rotate-90`); each level indents by that block (source: pkg:src/components/_MTreeNode.vue:156-159).
- Selected row: `bg-primary/10`, label `text-primary font-medium`, icon `text-primary`; hover `on-surface` at 4%; a disabled node is dimmed (opacity 38%) with `cursor-not-allowed` (source: pkg:src/components/_MTreeNode.vue:82-92; pkg:src/components/_MTreeNode.vue:124-133).
- Empty state: when `nodes` is empty, an `account_tree` icon with `emptyText`, else the locale string `noItems` ("No items" in English) (source: pkg:src/components/MTree.vue:172-175; pkg:src/composables/useLocale.ts:749).
- Two scoped slots forward through the recursion in the source and demo: one replacing a node's label and one adding trailing content, both with `{ node }`. They are not in `api.json` (see Pitfalls) (source: pkg:src/components/_MTreeNode.vue:134; pkg:src/components/_MTreeNode.vue:146; docs@a6d865f:src/pages/components/data-display/MTree.vue:44-47).

## Behavior

- **Row click** selects the node and, if it has children, toggles its expansion. A click on the chevron only toggles expansion and does not select (source: pkg:src/components/_MTreeNode.vue:24-34).
- **Selection** is controlled: `MTree` emits `update:selected` with the node id, or `null` when the clicked node is already selected, and then `node-click` with the node. Without `v-model:selected` nothing looks selected (source: pkg:src/components/MTree.vue:110-115).
- **Checking** is controlled too. The tree works on leaf ids: checking a node adds all its leaf ids, unchecking removes the node's whole subtree (including stale branch ids), and `update:checked` emits the full new array. A branch checkbox is checked when all its leaves are, indeterminate when some are (source: pkg:src/components/MTree.vue:117-132; pkg:src/components/_MTreeNode.vue:18-22).
- A disabled node ignores clicks, chevron and checkbox, but its descendants are not disabled automatically, and a check on an enabled ancestor also checks disabled leaves below it (inferred from source: pkg:src/components/_MTreeNode.vue:24-39; pkg:src/components/MTree.vue:121-131).
- **Initial expansion** comes from `defaultExpanded` (`'all'`, `'none'` or an array of ids), read once when the tree is created; changing the prop later does not expand anything (source: pkg:src/components/MTree.vue:93-99). Use the exposed `expandAll()` and `collapseAll()` through a template ref afterwards (source: pkg:src/components/MTree.vue:148-153).
- **Animation**: expanding and collapsing animates height and opacity with JS transition hooks (200 ms in, 180 ms out) (source: pkg:src/components/_MTreeNode.vue:41-74).
- Expanded state is internal to the tree: it is not a v-model and is lost when the component is recreated.

## Styling

- Colours use roles (`primary`, `on-surface`, `outline-variant`); no props change them. Selection uses a translucent `primary` wash, which differs from the `secondary-container` selection used by `MListItem` (source: pkg:src/components/_MTreeNode.vue:86-88; pkg:src/components/MListItem.vue:219-221).
- `class` goes to the root `div role="tree"`, which is a plain flex column; set width or height there, and make the container scroll with `overflow-y-auto` (inferred from source: pkg:src/components/MTree.vue:157).
- Typography is `text-body-medium` for labels and `text-label-small` for counts; there is no density option (source: pkg:src/components/_MTreeNode.vue:131; pkg:src/components/_MTreeNode.vue:140).

## Accessibility

- Container `role="tree"`; each node `role="treeitem"` with `aria-selected`, and `aria-expanded` only on nodes that have children (source: pkg:src/components/MTree.vue:157; pkg:src/components/_MTreeNode.vue:78).
- Not implemented from the WAI-ARIA tree pattern (inferred from source: pkg:src/components/_MTreeNode.vue:78-147): rows have no `tabindex` and no key handlers, so leaves cannot be reached with the keyboard; only chevron buttons and checkboxes take focus. There is no arrow-key navigation, no `role="group"` around children and no `aria-multiselectable`. Do not rely on `MTree` as the only way to pick an item for keyboard users.
- The chevron button is labelled from the locale (`expand` / `collapse`); provide a Polish locale to avoid English labels (source: pkg:src/components/_MTreeNode.vue:98).
- Selection and expansion state are exposed through ARIA; a checkbox's checked state is in the native `MCheckbox` (source: pkg:src/components/_MTreeNode.vue:112-117).
- Keep a visible text label for every node; icons are decorative (source: pkg:src/components/_MTreeNode.vue:121-127).

## SSR / Nuxt

- Pure template; expanded nodes render on the server, and the height animation hooks run only on client updates (source: pkg:src/components/_MTreeNode.vue:41-74).
- Auto-imported as `<MTree>`; the `TreeNode` interface is exported as a type from the main entry (`pkg:src/index.ts:340`) but is missing from `dist/api.json` `types`, so the examples below declare a structurally identical local type instead of importing it (source: nuxt:dist/module.mjs; pkg:src/index.ts:340; pkg:src/components/MTree.vue:18-25).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MTree } from '@m3ui-vue/m3ui-vue'

type TreeNode = { id: string | number; label: string; icon?: string; children?: TreeNode[]; disabled?: boolean }

const nodes: TreeNode[] = [
  { id: 'a', label: 'Hala A', icon: 'warehouse', children: [{ id: 'a1', label: 'Regał A1' }, { id: 'a2', label: 'Regał A2' }] },
  { id: 'b', label: 'Hala B', icon: 'warehouse' },
]
</script>

<template>
  <MTree :nodes="nodes" />
</template>
```

### Typical: single selection, expanded on start

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTree } from '@m3ui-vue/m3ui-vue'

type TreeNode = { id: string | number; label: string; icon?: string; children?: TreeNode[]; disabled?: boolean }

const nodes: TreeNode[] = [
  {
    id: 'hala-a',
    label: 'Hala A',
    icon: 'warehouse',
    children: [
      { id: 'a-1', label: 'Regał A1', icon: 'shelves' },
      { id: 'a-2', label: 'Regał A2', icon: 'shelves', disabled: true },
    ],
  },
]
const selected = ref<string | number | null>(null)

function onNodeClick(node: TreeNode) {
  console.info('Kliknięto węzeł', node.id)
}
</script>

<template>
  <MTree v-model:selected="selected" :nodes="nodes" default-expanded="all" @node-click="onNodeClick" />
  <p v-if="selected !== null">Wybrano: {{ selected }}</p>
</template>
```

### Advanced: checkable tree, expand and collapse from outside

```vue
<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { MButton, MTree } from '@m3ui-vue/m3ui-vue'

type TreeNode = { id: string | number; label: string; icon?: string; children?: TreeNode[]; disabled?: boolean }

const nodes: TreeNode[] = [
  {
    id: 'kat-1',
    label: 'Elektronika',
    children: [
      { id: 'kat-1-1', label: 'Kable' },
      { id: 'kat-1-2', label: 'Ładowarki' },
    ],
  },
  { id: 'kat-2', label: 'Dom', children: [{ id: 'kat-2-1', label: 'Oświetlenie' }] },
]
const checked = ref<(string | number)[]>(['kat-1-1'])
const tree = useTemplateRef('tree')
</script>

<template>
  <div class="flex gap-2">
    <MButton variant="text" @click="tree?.expandAll()">Rozwiń wszystko</MButton>
    <MButton variant="text" @click="tree?.collapseAll()">Zwiń wszystko</MButton>
  </div>
  <MTree ref="tree" v-model:checked="checked" :nodes="nodes" checkable empty-text="Brak kategorii" />
  <p>Zaznaczone liście: {{ checked.join(', ') }}</p>
</template>
```

### Scenario: warehouse location filter in the manager's panel

```vue
<!-- nuxt -->
<script setup lang="ts">
type TreeNode = { id: string | number; label: string; icon?: string; children?: TreeNode[]; disabled?: boolean }

const props = defineProps<{ zones: TreeNode[] }>()
const location = defineModel<string | number | null>('location', { default: null })
</script>

<template>
  <MTree
    v-model:selected="location"
    :nodes="props.zones"
    default-expanded="none"
    empty-text="Brak zdefiniowanych lokalizacji"
    class="max-h-96 overflow-y-auto"
    aria-label="Lokalizacje magazynowe"
  />
</template>
```

Locations come from your reactive data source; clicking an already selected location again clears the filter (`null`).

## Pitfalls

- `api.json` lists no slots for `MTree`, but the source forwards two scoped slots (label and trailing, each with `{ node }`) and the upstream demo documents them. Tools that read only `api.json` (including `check_template`) can flag them as unknown (source: pkg:src/components/_MTreeNode.vue:134; pkg:src/components/_MTreeNode.vue:146; pkg:dist/api.json).
- Leaf rows are not focusable: keyboard-only users cannot select a leaf. Pair the tree with a text search or a list alternative where keyboard selection matters (inferred from source: pkg:src/components/_MTreeNode.vue:80-95).
- Selection and checked values are controlled: omit `v-model:selected` / `v-model:checked` and the UI will not change (source: pkg:src/components/MTree.vue:110; pkg:src/components/MTree.vue:119-131).
- `update:checked` contains only leaf ids; do not expect branch ids in the array (source: pkg:src/components/MTree.vue:121-131).
- Duplicate ids share expansion, selection and check state; ids must be unique across the whole tree (inferred from source: pkg:src/components/MTree.vue:99-106).
- `defaultExpanded` is not reactive: after replacing `nodes` with a new tree, call `expandAll()` yourself (source: pkg:src/components/MTree.vue:93-99).
- Setting `selected` to an id that is inside a collapsed branch does not open the branch (inferred from source: pkg:src/components/MTree.vue:110).
- The empty text defaulted to Spanish in earlier versions; it now comes from the locale (source: lib@63e26b0:CHANGELOG.md:900).
- Before 1.10.2 the expanded chevron's rotation (`m3-rtl:-rotate-90`) followed the page's `lang`, not `dir`: Tailwind's lightningcss rewrote the `m3-rtl:` variant's `:dir(rtl)` into `:lang(ar)`, `:lang(he)`… checks, so a `dir="rtl"` page in another language was not mirrored. 1.10.2 matches the `dir` attribute; on an older version also set a right-to-left `lang` (source: pkg:src/styles/theme.css:6-11; lib@63e26b0:CHANGELOG.md:11; pkg:src/components/_MTreeNode.vue:102).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MTree.vue; site: https://m3ui.dev/components/data-display/mtree.
- Example application using it: forge (file tree beside the code) (source: docs@a6d865f:src/examples/registry.ts).
