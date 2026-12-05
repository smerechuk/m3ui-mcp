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
keywords: [json viewer, json tree, inspector, collapsible, read only, debug, payload]
sources:
  - "pkg:src/composables/_countLabel.ts:1-10"
  - "pkg:src/components/MJsonViewer.vue:1-132"
  - "pkg:src/composables/useLocale.ts:178-180"
  - "pkg:src/composables/useLocale.ts:809-810"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "lib@ed784d6:CHANGELOG.md:1056"
  - "lib@ed784d6:CHANGELOG.md:1245"
  - "nuxt:dist/module.mjs:58-63"
  - "docs@a6729cf:src/pages/components/editors/MJsonViewer.vue"
  - "docs@a6729cf:src/examples/forge/views/ActionsTab.vue:84"
verified:
  by: "update-1.13.0"
  at: "2026-12-05"
  method: "source-read"
---

## Summary

`MJsonViewer` is a lightweight, read-only recursive tree view for inspecting any JSON-compatible value (objects, arrays, and primitives) with expandable branches, type-based M3 token coloring, and configurable initial expand depth (source: pkg:src/components/MJsonViewer.vue:1-132).

## Usage

### When to use

- Inspecting API responses, webhook event payloads, audit diffs, or diagnostic state in admin panels without pulling in CodeMirror (zero extra peer dependencies, shipped in the main `@m3ui-vue/m3ui-vue` entry) (source: pkg:src/components/MJsonViewer.vue:1-132; docs@a6729cf:src/examples/forge/views/ActionsTab.vue:84).

### When not to use

- Allowing users to edit or copy formatted JSON source text: use `MJsonEditor` or `MCodeEditor` with `MCodeEditor.language` set to JSON.
- Navigating selectable hierarchies or file trees: use `MTree`.

## Anatomy and variants

- Root node (`_depth === 0`): renders inside a bordered container (`rounded-lg border border-outline-variant bg-surface-container-lowest p-3`) with monospace typography (`font-mono text-body-small`) (source: pkg:src/components/MJsonViewer.vue:85).
- Expandable object or array node: a button containing an `MIcon` (`expand_more` or `chevron_right`), `rootName` (rendered only at `_depth === 0`), opening bracket (`{` or `[`), and when collapsed, the child count summary ("3 fields", "1 element": the locale's plural forms since 1.11.1) plus the closing bracket (source: pkg:src/components/MJsonViewer.vue:87-104).
- Expanded children: indented list (`ml-5 border-l border-outline-variant/40 pl-2`) rendering `"key":` for objects (omitted for array indices) followed recursively by a child `MJsonViewer` for nested objects/arrays or a styled primitive `<span>` (source: pkg:src/components/MJsonViewer.vue:106-124).
- Primitive root: when `data` is a string, number, boolean, or `null` (not an object or array), renders directly as a formatted primitive without a toggle button (source: pkg:src/components/MJsonViewer.vue:43-49; pkg:src/components/MJsonViewer.vue:127-130).
- `labels` (`JsonViewerLabels`): optional overrides `{ elements?, fields? }` falling back to `useLocale()` keys `jsonElements` and `jsonFields`. Each is a template with `{count}` (plural blocks allowed, as in `formatMessage`); a bare word is shown after the number unchanged, whatever the count (source: pkg:src/components/MJsonViewer.vue:10-15; pkg:src/components/MJsonViewer.vue:35-39; pkg:src/composables/_countLabel.ts:8-10).

## Behavior

- Each node initializes `expanded` as `ref(props._depth < props.expandDepth)` on setup (default `expandDepth` is `2`); expanding or collapsing is local per node and toggling works independently at every level (source: pkg:src/components/MJsonViewer.vue:32; pkg:src/components/MJsonViewer.vue:41; pkg:src/components/MJsonViewer.vue:91).
- Values are formatted by JavaScript type: strings are wrapped in double quotes (`"..."`), `null` renders as `"null"`, `undefined` as `"undefined"`, and numbers/booleans via `String(val)` (source: pkg:src/components/MJsonViewer.vue:76-81).
- Notice that `MJsonViewer` uses an internal `_depth` prop to pass nesting level down to recursive instances; callers should leave `_depth` unset (source: pkg:src/components/MJsonViewer.vue:29-30; pkg:src/components/MJsonViewer.vue:118).

## Styling

- Root card uses `border-outline-variant` and `bg-surface-container-lowest`, with `border-outline-variant/40` vertical guide lines for nested levels (source: pkg:src/components/MJsonViewer.vue:85; pkg:src/components/MJsonViewer.vue:106).
- Type coloring: `rootName` uses `text-tertiary`, object keys use `text-primary`, strings `text-success`, numbers `text-primary`, booleans `text-tertiary`, and `null` `text-on-surface-variant italic` (source: pkg:src/components/MJsonViewer.vue:66-74; pkg:src/components/MJsonViewer.vue:98; pkg:src/components/MJsonViewer.vue:108).

## Accessibility

- Toggle rows use native `<button type="button">` elements so keyboard users can focus and press Enter/Space to expand or collapse nodes (source: pkg:src/components/MJsonViewer.vue:88-92).
- Expand/collapse buttons do not set `aria-expanded` or `role="tree"`, and the `MIcon` inside has no `label`, so screen readers announce the bracket/summary text without explicit expanded state (inferred from source: pkg:src/components/MJsonViewer.vue:88-104).

## SSR / Nuxt

- Fully SSR-safe: pure Vue template with no `window`, `document`, or async client dependencies; renders the initially expanded tree on the server (source: pkg:src/components/MJsonViewer.vue:1-132; pkg:src/__tests__/ssr.test.ts:65-77).
- Nuxt: auto-imported as `<MJsonViewer>` from `@m3ui-vue/m3ui-vue` (source: nuxt:dist/module.mjs:58-63).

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
  elements: '{count, plural, one {# pozycja} few {# pozycje} many {# pozycji} other {# pozycji}}',
  fields: '{count, plural, one {# pole} few {# pola} many {# pól} other {# pola}}',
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

- `expanded` is initialized once via `ref(props._depth < props.expandDepth)`: changing `expandDepth` after mount has no effect unless you force a re-mount with `:key` as shown in the advanced example (source: pkg:src/components/MJsonViewer.vue:41).
- Very large payloads (thousands of keys or deeply nested arrays) render synchronously in the DOM when expanded, with no virtualization or search filter (inferred from source: pkg:src/components/MJsonViewer.vue:106-123).
- **`Date`, `Map`, `Set` and class instances show as `{ 0 fields }`**: any non-null `typeof === 'object'` that is not an array is treated as a plain object and listed with `Object.entries`, which is empty for those types. Serialize first (`JSON.parse(JSON.stringify(x))`, or `toISOString()` for dates). `bigint`, `symbol` and functions are formatted with `String()` and stay in the primitive branch (source: pkg:src/components/MJsonViewer.vue:43-59; pkg:src/components/MJsonViewer.vue:76-81).
- **Long values are not wrapped or truncated**: each row is `flex items-start` with the key `shrink-0`, the value span has no `break-words`/`truncate`, and string values are shown raw inside quotes (inner quotes are not escaped). A long unbroken string (a URL or base64 blob) overflows the card horizontally; wrap the viewer in a container with `overflow-x-auto`. The viewer is forced `dir="ltr"` and monospace (source: pkg:src/components/MJsonViewer.vue:85; pkg:src/components/MJsonViewer.vue:107-121).
- **Expanded state is per node and keyed by entry key**: replacing `data` keeps the open/closed state of nodes whose key path still exists, and new ones follow `expandDepth` (source: pkg:src/components/MJsonViewer.vue:41; pkg:src/components/MJsonViewer.vue:107).
- **Circular references**: the tree renders lazily (children only when expanded), so a cyclic object does not crash on mount, but expanding it never ends (source: pkg:src/components/MJsonViewer.vue:106-119).
- `class` falls through to the single root `div` (the bordered card only at `_depth === 0`, so `class="max-h-96 overflow-auto"` works for a scrollable viewer) (source: pkg:src/components/MJsonViewer.vue:85).
- `_depth` is marked internal in the component source for recursive instances (omitted from `dist/api.json`); do not pass it in application templates (source: pkg:src/components/MJsonViewer.vue:29-30).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/editors/MJsonViewer.vue and https://m3ui.dev/components/editors/mjsonviewer
- Used by example apps: `forge` (https://m3ui.dev/examples/forge).
