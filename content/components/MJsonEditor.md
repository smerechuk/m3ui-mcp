---
name: MJsonEditor
category: editors
entry: "@m3ui-vue/m3ui-vue/code-editor"
m3: null
since: null
ssr: ok
peerDependencies:
  - codemirror
  - "@codemirror/view"
  - "@codemirror/state"
  - "@codemirror/commands"
  - "@codemirror/language"
  - "@codemirror/theme-one-dark"
  - "@codemirror/lang-javascript"
  - "@codemirror/lang-json"
  - "@codemirror/lang-html"
  - "@codemirror/lang-css"
  - "@codemirror/lang-python"
  - "@codemirror/lang-vue"
  - "@codemirror/lang-cpp"
  - "@codemirror/lang-rust"
  - "@codemirror/legacy-modes"
nuxt: { autoImport: true, name: MJsonEditor }
related: [MCodeEditor, MJsonViewer, MMarkdown, MTextField]
keywords: [json editor, json, validator, format, minify, codemirror, schema, config, edytor json, walidacja json, formatowanie, minifikacja, konfiguracja]
sources:
  - "pkg:src/components/MJsonEditor.vue:1-157"
  - "pkg:src/components/MCodeEditor.vue:15-102"
  - "pkg:src/code-editor.ts:1-3"
  - "pkg:src/composables/useLocale.ts:167-170"
  - "pkg:src/composables/useLocale.ts:789-792"
  - "pkg:src/__tests__/ssr.test.ts:88"
  - "lib@5999b7c:CHANGELOG.md:982"
  - "lib@5999b7c:CHANGELOG.md:1171-1172"
  - "nuxt:dist/module.mjs:7-17"
  - "nuxt:dist/module.mjs:56-61"
  - "docs@b784151:src/pages/components/editors/MJsonEditor.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MJsonEditor` wraps `MCodeEditor` in `json` mode, serializing `modelValue` for editing, validating every keystroke with `JSON.parse()`, displaying a valid/invalid status pill and parse error message, and providing Format and Minify buttons in the header bar (source: pkg:src/components/MJsonEditor.vue:1-157).

## Usage

### When to use

- Editing JSON configuration payloads, API request bodies, or webhook settings where users type raw JSON and need live syntax error feedback plus `v-model` binding to the parsed value (source: pkg:src/components/MJsonEditor.vue:21-25; pkg:src/components/MJsonEditor.vue:74-83).
- Read-only JSON display with copy and syntax highlighting (set `readonly` to hide the Format and Minify buttons while keeping the validation badge) (source: pkg:src/components/MJsonEditor.vue:129-148).

### When not to use

- Collapsible tree inspection without editing: use `MJsonViewer`.
- Editing non-JSON languages (TypeScript, HTML, Python, SQL-like scripts): use `MCodeEditor`.
- Structured form editing of known fields: use `MTextField`, `MSelect`, and `MSwitch` instead of raw JSON.

## Anatomy and variants

- Root wrapper: `<div class="flex flex-col gap-0">` containing `MCodeEditor` with `MCodeEditor.language` set to JSON and an optional `<p>` error line below it when `JSON.parse()` fails (source: pkg:src/components/MJsonEditor.vue:109-156).
- Header (`MCodeEditor.actions` slot): renders a pill badge (`bg-success-container` when valid, `bg-error-container` when invalid) and, when `!readonly`, Format (`format_indent_increase`) and Minify (`compress`) buttons before `MCodeEditor`'s copy button (source: pkg:src/components/MJsonEditor.vue:118-150).
- `labels` (`JsonEditorLabels`): optional overrides `{ valid?, invalid?, format?, minify? }` layered over `useLocale()` keys `jsonValid`, `jsonInvalid`, `jsonFormat`, `jsonMinify` (source: pkg:src/components/MJsonEditor.vue:12-17; pkg:src/components/MJsonEditor.vue:44-50; pkg:src/composables/useLocale.ts:789-792).

## Behavior

- On initialization, the internal editor text is created via `JSON.stringify(props.modelValue, null, 2)` (source: pkg:src/components/MJsonEditor.vue:54).
- On every text edit, `JSON.parse()` runs: when parsing succeeds, the parse error clears and `update:modelValue` emits the parsed value; when parsing throws, the error message is captured and `update:modelValue` is NOT emitted (so the parent model stays at the last valid JSON value) (source: pkg:src/components/MJsonEditor.vue:74-83).
- Watching `props.modelValue` compares `JSON.stringify(current) === JSON.stringify(val)` before re-serializing the editor text, preventing external updates from overwriting freshly formatted or minified whitespace on round-trip (source: pkg:src/components/MJsonEditor.vue:59-72; lib@5999b7c:CHANGELOG.md:1172).
- Clicking Format re-serializes valid text with 2-space indentation (`JSON.stringify(parsed, null, 2)`) and emits `update:modelValue`; clicking Minify serializes without whitespace (`JSON.stringify(parsed)`). Both are no-ops while the editor text has a syntax error (source: pkg:src/components/MJsonEditor.vue:85-105).

## Styling

- Inherits `MCodeEditor`'s border, surface colors, `--font-mono`, and light syntax highlighting (source: pkg:src/components/MJsonEditor.vue:110-116; pkg:src/components/MCodeEditor.vue:227-251).
- Validation badge uses `bg-success-container text-on-success-container` or `bg-error-container text-on-error-container`, and the parse error below uses `text-body-small text-error` (source: pkg:src/components/MJsonEditor.vue:121-127; pkg:src/components/MJsonEditor.vue:153-155).
- Height is constrained through `minHeight` (`200px`) and `maxHeight` (`600px`) forwarded to `MCodeEditor` (source: pkg:src/components/MJsonEditor.vue:27-30; pkg:src/components/MJsonEditor.vue:114-115).

## Accessibility

- Header Format and Minify buttons are native `<button type="button">` elements with `:title` attributes and visible text labels (source: pkg:src/components/MJsonEditor.vue:129-148).
- The parse error `<p>` does not have `role="alert"` or `aria-live`, so screen readers are not automatically notified when syntax becomes invalid (inferred from source: pkg:src/components/MJsonEditor.vue:153-155).
- Inherits CodeMirror's keyboard editing and lack of a configurable editor `aria-label` from `MCodeEditor` (source: pkg:src/components/MCodeEditor.vue:246-250).

## SSR / Nuxt

- SSR-safe: renders the outer wrapper, `MCodeEditor` shell, and validation badge on the server without DOM access; CodeMirror hydrates on the client after mount (source: pkg:src/__tests__/ssr.test.ts:88; pkg:src/components/MCodeEditor.vue:213).
- Nuxt: `@m3ui-vue/nuxt` auto-imports `<MJsonEditor>` from `@m3ui-vue/m3ui-vue/code-editor` when `codemirror` is installed (source: nuxt:dist/module.mjs:7-17; nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MJsonEditor } from '@m3ui-vue/m3ui-vue/code-editor'

const config = ref({ enabled: true, retries: 3 })
</script>

<template>
  <MJsonEditor v-model="config" />
</template>
```

### Typical: custom Polish labels and bounded height

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MJsonEditor } from '@m3ui-vue/m3ui-vue/code-editor'

type JsonEditorLabels = NonNullable<InstanceType<typeof MJsonEditor>['$props']['labels']>

const payload = ref({ warehouse: 'WAW-1', zones: ['A', 'B'] })
const labels: JsonEditorLabels = {
  valid: 'Poprawny',
  invalid: 'Błędny',
  format: 'Formatuj',
  minify: 'Minimalizuj',
}
</script>

<template>
  <MJsonEditor
    v-model="payload"
    :labels="labels"
    min-height="160px"
    max-height="360px"
  />
</template>
```

### Advanced: read-only payload preview synced with live selection

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSelect } from '@m3ui-vue/m3ui-vue'
import { MJsonEditor } from '@m3ui-vue/m3ui-vue/code-editor'

const presets: Record<string, unknown> = {
  courier: { carrier: 'InPost', service: 'Paczkomat', maxWeightKg: 25 },
  pallet: { carrier: 'DHL Freight', service: 'EuroPallet', maxWeightKg: 800 },
}

const selectedKey = ref('courier')
const previewData = computed({
  get: () => presets[selectedKey.value],
  set: () => {},
})
</script>

<template>
  <div class="flex flex-col gap-3">
    <MSelect
      v-model="selectedKey"
      label="Carrier preset"
      :options="[
        { value: 'courier', label: 'Courier' },
        { value: 'pallet', label: 'Pallet' },
      ]"
    />
    <MJsonEditor v-model="previewData" readonly min-height="140px" />
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const settings = ref({ autoPrintLabels: true, printerDpi: 203 })
</script>

<template>
  <MJsonEditor v-model="settings" />
</template>
```

## Pitfalls

- `MJsonEditor` does not expose `MCodeEditor`'s `theme`, `lineNumbers`, `wrap`, or `placeholder` props; the editor always uses the light CodeMirror theme with line numbers and word wrapping enabled (source: pkg:src/components/MJsonEditor.vue:21-36; pkg:src/components/MJsonEditor.vue:110-116).
- Passing `undefined` as the initial `modelValue` causes `JSON.stringify(undefined, null, 2)` to return `undefined` instead of a string, violating `MCodeEditor`'s required `string` prop; always initialize `modelValue` with a JSON-serializable value such as `{}` or `null` (inferred from source: pkg:src/components/MJsonEditor.vue:54; pkg:src/components/MCodeEditor.vue:18).
- Requires the same 15 CodeMirror peer packages as `MCodeEditor` (source: pkg:src/components/MCodeEditor.vue:81-98).
- Invalid edits do not update `modelValue`: if a user leaves invalid JSON in the editor and clicks an external Save button, `modelValue` still holds the previous valid object (source: pkg:src/components/MJsonEditor.vue:74-83).
- **No dark theme**: the inner `MCodeEditor` receives only `language`, `readonly`, `error`, `min-height` and `max-height`, so its `theme` stays at the `light` default and `MJsonEditor` exposes no `theme` prop; the editor body keeps the app's M3 colors, but CodeMirror's One Dark scheme is unavailable here (source: pkg:src/components/MJsonEditor.vue:161-169; pkg:src/components/MCodeEditor.vue:57).
- **`class`/`style` land on the wrapper, not the editor**: the root is `<div dir="ltr" class="flex flex-col gap-0">` without `inheritAttrs: false`, so attributes go to this wrapper that also contains the parse-error line; the card border, `minHeight`/`maxHeight` (defaults `200px`/`600px`) belong to the inner `MCodeEditor` (source: pkg:src/components/MJsonEditor.vue:160-168).
- **Invalid text never reaches `v-model`**: `update:modelValue` fires only when `JSON.parse` succeeds, so while the text is invalid the bound value stays at the last valid object and an outside change to the value is ignored if it deep-equals (via `JSON.stringify`) the text's current parse, so key order or formatting differences do not reset the text (source: pkg:src/components/MJsonEditor.vue:103-127).
- **Same SSR behaviour as `MCodeEditor`**: the header and an empty editor area render on the server and CodeMirror mounts after hydration; the 15 CodeMirror imports (including `@lezer/highlight`, which is not declared as a peer) are loaded by the inner editor (source: pkg:src/components/MCodeEditor.vue:120-141; pkg:src/components/MCodeEditor.vue:254).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/editors/MJsonEditor.vue and https://m3ui.dev/components/editors/mjsoneditor
