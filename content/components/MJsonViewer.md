---
name: MJsonViewer
category: editors
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MJsonViewer }
related: [MJsonEditor, MCodeEditor, MTree]
keywords: [json viewer, json tree, inspector, collapsible, read only, debug, payload, podgląd json, drzewo json, inspektor danych, rozwijane węzły]
sources:
  - "pkg:src/components/MJsonViewer.vue:1-129"
  - "pkg:src/composables/useLocale.ts:173-174"
  - "pkg:src/composables/useLocale.ts:794-795"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "lib@5999b7c:CHANGELOG.md:982"
  - "lib@5999b7c:CHANGELOG.md:1171"
  - "nuxt:dist/module.mjs:56-61"
  - "docs@b784151:src/pages/components/editors/MJsonViewer.vue"
  - "docs@b784151:src/examples/forge/views/ActionsTab.vue:84"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MJsonViewer` is a lightweight, read-only recursive tree view for inspecting any JSON-compatible value (objects, arrays, and primitives) with expandable branches, type-based M3 token coloring, and configurable initial expand depth (source: pkg:src/components/MJsonViewer.vue:1-129).

## Usage

### When to use

- Inspecting API responses, webhook event payloads, audit diffs, or diagnostic state in admin panels without pulling in CodeMirror (zero extra peer dependencies, shipped in the main `@m3ui-vue/m3ui-vue` entry) (source: pkg:src/components/MJsonViewer.vue:1-129; docs@b784151:src/examples/forge/views/ActionsTab.vue:84).

### When not to use

- Allowing users to edit or copy formatted JSON source text: use `MJsonEditor` or `MCodeEditor` with `MCodeEditor.language` set to JSON.
- Navigating selectable hierarchies or file trees: use `MTree`.

## Anatomy and variants

- Root node (`_depth === 0`): renders inside a bordered container (`rounded-lg border border-outline-variant bg-surface-container-lowest p-3`) with monospace typography (`font-mono text-body-small`) (source: pkg:src/components/MJsonViewer.vue:82).
- Expandable object or array node: a button containing an `MIcon` (`expand_more` or `chevron_right`), `rootName` (rendered only at `_depth === 0`), opening bracket (`{` or `[`), and when collapsed, the child count summary (`N fields` or `N elements`) plus the closing bracket (source: pkg:src/components/MJsonViewer.vue:84-101).
- Expanded children: indented list (`ml-5 border-l border-outline-variant/40 pl-2`) rendering `"key":` for objects (omitted for array indices) followed recursively by a child `MJsonViewer` for nested objects/arrays or a styled primitive `<span>` (source: pkg:src/components/MJsonViewer.vue:103-121).
- Primitive root: when `data` is a string, number, boolean, or `null` (not an object or array), renders directly as a formatted primitive without a toggle button (source: pkg:src/components/MJsonViewer.vue:40-46; pkg:src/components/MJsonViewer.vue:124-127).
- `labels` (`JsonViewerLabels`): optional overrides `{ elements?, fields? }` falling back to `useLocale()` keys `jsonElements` and `jsonFields` (source: pkg:src/components/MJsonViewer.vue:9-12; pkg:src/components/MJsonViewer.vue:32-36).

## Behavior

- Each node initializes `expanded` as `ref(props._depth < props.expandDepth)` on setup (default `expandDepth` is `2`); expanding or collapsing is local per node and toggling works independently at every level (source: pkg:src/components/MJsonViewer.vue:29; pkg:src/components/MJsonViewer.vue:38; pkg:src/components/MJsonViewer.vue:88).
- Values are formatted by JavaScript type: strings are wrapped in double quotes (`"..."`), `null` renders as `"null"`, `undefined` as `"undefined"`, and numbers/booleans via `String(val)` (source: pkg:src/components/MJsonViewer.vue:73-78).
- Notice that `MJsonViewer` uses an internal `_depth` prop to pass nesting level down to recursive instances; callers should leave `_depth` unset (source: pkg:src/components/MJsonViewer.vue:26-27; pkg:src/components/MJsonViewer.vue:115).

## Styling

- Root card uses `border-outline-variant` and `bg-surface-container-lowest`, with `border-outline-variant/40` vertical guide lines for nested levels (source: pkg:src/components/MJsonViewer.vue:82; pkg:src/components/MJsonViewer.vue:103).
- Type coloring: `rootName` uses `text-tertiary`, object keys use `text-primary`, strings `text-success`, numbers `text-primary`, booleans `text-tertiary`, and `null` `text-on-surface-variant italic` (source: pkg:src/components/MJsonViewer.vue:63-71; pkg:src/components/MJsonViewer.vue:95; pkg:src/components/MJsonViewer.vue:105).

## Accessibility

- Toggle rows use native `<button type="button">` elements so keyboard users can focus and press Enter/Space to expand or collapse nodes (source: pkg:src/components/MJsonViewer.vue:85-89).
- Expand/collapse buttons do not set `aria-expanded` or `role="tree"`, and the `MIcon` inside has no `label`, so screen readers announce the bracket/summary text without explicit expanded state (inferred from source: pkg:src/components/MJsonViewer.vue:85-101).

## SSR / Nuxt

- Fully SSR-safe: pure Vue template with no `window`, `document`, or async client dependencies; renders the initially expanded tree on the server (source: pkg:src/components/MJsonViewer.vue:1-129; pkg:src/__tests__/ssr.test.ts:65-77).
- Nuxt: auto-imported as `<MJsonViewer>` from `@m3ui-vue/m3ui-vue` (source: nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MJsonViewer } from '@m3ui-vue/m3ui-vue'

const data = { id: 42, status: 'packed', items: ['SKU-1', 'SKU-2'] }
</script>

<template>
  <MJsonViewer :data="data" />
</template>
```

### Typical: collapsed by default with Polish labels

```vue
<script setup lang="ts">
import { MJsonViewer } from '@m3ui-vue/m3ui-vue'

type JsonViewerLabels = NonNullable<InstanceType<typeof MJsonViewer>['$props']['labels']>

const orderPayload = {
  orderId: 'ORD-2026-8841',
  priority: true,
  packages: [
    { weightKg: 2.4, tracking: 'INP000123' },
    { weightKg: 1.1, tracking: 'INP000124' },
  ],
}

const labels: JsonViewerLabels = {
  elements: 'elementy',
  fields: 'pola',
}
</script>

<template>
  <MJsonViewer
    :data="orderPayload"
    root-name="zamowienie"
    :expand-depth="1"
    :labels="labels"
  />
</template>
```

### Advanced: inspecting reactive API responses with depth toggle

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MJsonViewer } from '@m3ui-vue/m3ui-vue'

const renderKey = ref(0)
const expandDepth = ref(1)
const webhookLog = ref({
  event: 'shipment.created',
  timestamp: '2026-11-27T18:30:00Z',
  metadata: {
    station: 'PACK-03',
    operator: { id: 19, shift: 'B' },
  },
})

function setDepth(depth: number) {
  expandDepth.value = depth
  renderKey.value++
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex gap-2">
      <MButton variant="tonal" size="sm" @click="setDepth(0)">Collapse all</MButton>
      <MButton variant="tonal" size="sm" @click="setDepth(3)">Expand all</MButton>
    </div>
    <MJsonViewer :key="renderKey" :data="webhookLog" root-name="webhook" :expand-depth="expandDepth" />
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const diagnostics = {
  online: true,
  printer: { model: 'Zebra ZD421', dpi: 203 },
}
</script>

<template>
  <MJsonViewer :data="diagnostics" root-name="station" />
</template>
```

## Pitfalls

- `expanded` is initialized once via `ref(props._depth < props.expandDepth)`: changing `expandDepth` after mount has no effect unless you force a re-mount with `:key` as shown in the advanced example (source: pkg:src/components/MJsonViewer.vue:38).
- Very large payloads (thousands of keys or deeply nested arrays) render synchronously in the DOM when expanded, with no virtualization or search filter (inferred from source: pkg:src/components/MJsonViewer.vue:103-120).
- **`Date`, `Map`, `Set` and class instances show as `{ 0 fields }`**: any non-null `typeof === 'object'` that is not an array is treated as a plain object and listed with `Object.entries`, which is empty for those types. Serialize first (`JSON.parse(JSON.stringify(x))`, or `toISOString()` for dates). `bigint`, `symbol` and functions are formatted with `String()` and stay in the primitive branch (source: pkg:src/components/MJsonViewer.vue:40-56; pkg:src/components/MJsonViewer.vue:73-78).
- **Long values are not wrapped or truncated**: each row is `flex items-start` with the key `shrink-0`, the value span has no `break-words`/`truncate`, and string values are shown raw inside quotes (inner quotes are not escaped). A long unbroken string (a URL or base64 blob) overflows the card horizontally; wrap the viewer in a container with `overflow-x-auto`. The viewer is forced `dir="ltr"` and monospace (source: pkg:src/components/MJsonViewer.vue:82; pkg:src/components/MJsonViewer.vue:104-118).
- **Expanded state is per node and keyed by entry key**: replacing `data` keeps the open/closed state of nodes whose key path still exists, and new ones follow `expandDepth` (source: pkg:src/components/MJsonViewer.vue:38; pkg:src/components/MJsonViewer.vue:104).
- **Circular references**: the tree renders lazily (children only when expanded), so a cyclic object does not crash on mount, but expanding it never ends (source: pkg:src/components/MJsonViewer.vue:103-116).
- `class` falls through to the single root `div` (the bordered card only at `_depth === 0`, so `class="max-h-96 overflow-auto"` works for a scrollable viewer) (source: pkg:src/components/MJsonViewer.vue:82).
- `_depth` is marked internal in the component source for recursive instances (omitted from `dist/api.json`); do not pass it in application templates (source: pkg:src/components/MJsonViewer.vue:26-27).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/editors/MJsonViewer.vue and https://m3ui.dev/components/editors/mjsonviewer
- Used by example apps: `forge` (https://m3ui.dev/examples/forge).
