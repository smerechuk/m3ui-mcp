---
name: MCodeEditor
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
nuxt: { autoImport: true, name: MCodeEditor }
related: [MJsonEditor, MJsonViewer, MMarkdown, MTerminal, MCopyButton]
keywords: [code editor, codemirror, syntax highlighting, source code, snippet, line numbers, read only, copy code, edytor kodu, podświetlanie składni, numeracja linii, kod źródłowy, tylko do odczytu, kopiuj kod]
sources:
  - "pkg:src/components/MCodeEditor.vue:1-358"
  - "pkg:src/code-editor.ts:1-3"
  - "pkg:package.json:143-187"
  - "pkg:src/__tests__/ssr.test.ts:87"
  - "lib@63e26b0:CHANGELOG.md:749"
  - "lib@63e26b0:CHANGELOG.md:862-867"
  - "lib@63e26b0:CHANGELOG.md:901"
  - "lib@63e26b0:CHANGELOG.md:957-988"
  - "nuxt:dist/module.mjs:7-17"
  - "nuxt:dist/module.mjs:56-61"
  - "docs@a6d865f:src/pages/components/editors/MCodeEditor.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MCodeEditor` is a syntax-highlighted code editor built on CodeMirror 6, featuring a header bar with the active language label, an `#actions` slot, a built-in copy button, optional line numbers, word wrapping, and M3-themed light or One Dark highlighting (source: pkg:src/components/MCodeEditor.vue:1-61; pkg:src/components/MCodeEditor.vue:275-308).

## Usage

### When to use

- Editable or read-only source code blocks in developer tools, config inspectors, webhook payload templates, or label scripts (`language`: `javascript`, `typescript`, `json`, `html`, `css`, `python`, `vue`, `c`, `cpp`, `rust`, `asm`, or `plain`) (source: pkg:src/components/MCodeEditor.vue:16; pkg:src/components/MCodeEditor.vue:191-205).
- Scenarios needing line numbers, bracket matching, code folding, and a header copy action without configuring CodeMirror extensions by hand (source: pkg:src/components/MCodeEditor.vue:207-236; pkg:src/components/MCodeEditor.vue:285-299).

### When not to use

- Editing structured JSON with instant parse validation and Format/Minify controls: use `MJsonEditor` (built on top of `MCodeEditor`).
- Inspecting read-only JSON objects as an expandable tree: use `MJsonViewer`.
- Rendering Markdown documents or prose with inline code: use `MMarkdown`.
- Interactive command-line logs or shell prompts: use `MTerminal`.

## Anatomy and variants

- Root wrapper: `flex flex-col overflow-hidden rounded-lg border border-outline-variant` containing a header bar and the CodeMirror mount container (source: pkg:src/components/MCodeEditor.vue:275-308).
- Header bar: displays the formatted active language label on the left and `#actions` followed by the built-in copy button on the right (source: pkg:src/components/MCodeEditor.vue:285-299; pkg:src/components/MCodeEditor.vue:285-299).
- Editor container: scrollable area bounded by `minHeight` (`200px` default) and `maxHeight` (`600px` default), hosting CodeMirror's `.cm-editor` (source: pkg:src/components/MCodeEditor.vue:31-34; pkg:src/components/MCodeEditor.vue:303-307).
- `theme`: `'light'` (default, uses M3 token highlight colors) or `'dark'` (adds `@codemirror/theme-one-dark` on top) (source: pkg:src/components/MCodeEditor.vue:29; pkg:src/components/MCodeEditor.vue:232).
- Language modes: `c` shares `@codemirror/lang-cpp` with `cpp`, `asm` uses `@codemirror/legacy-modes/mode/gas` via `StreamLanguage`, and `plain` loads no language extension (source: pkg:src/components/MCodeEditor.vue:191-205).

## Behavior

- On mount, `MCodeEditor` dynamically imports 15 CodeMirror and Lezer packages in parallel and creates an `EditorView` with default and history keymaps, Tab indentation, bracket matching, auto-indent on input, fold gutter, draw selection, and active-line/gutter highlighting (source: pkg:src/components/MCodeEditor.vue:120-143; pkg:src/components/MCodeEditor.vue:207-236; pkg:src/components/MCodeEditor.vue:213-222).
- Document changes emit `update:modelValue` via `EditorView.updateListener` (source: pkg:src/components/MCodeEditor.vue:224-226).
- External changes to `modelValue` dispatch a full-document replacement only when the incoming string differs from `view.state.doc.toString()`, preserving cursor position while typing (source: pkg:src/components/MCodeEditor.vue:256-260).
- Changing `language`, `theme`, `readonly`, `lineNumbers`, `wrap`, or `placeholder` triggers `createEditor()`, which destroys the existing `EditorView` and creates a fresh instance with the updated extensions (source: pkg:src/components/MCodeEditor.vue:238-262).
- Clicking the copy button calls `navigator.clipboard.writeText(props.modelValue)` and shows a `check` icon with `"Copied"` text for 1500 ms (source: pkg:src/components/MCodeEditor.vue:96-100; pkg:src/components/MCodeEditor.vue:289-298).
- Unmounting destroys the `EditorView` instance (source: pkg:src/components/MCodeEditor.vue:264).

## Styling

- Light-mode syntax highlighting maps Lezer tags to M3 CSS variables (`--color-primary` for keywords/types/tags, `--color-tertiary` for strings/regexps/attributes, `--color-error` for numbers/booleans/null, `--color-secondary` for functions, `--color-outline` for comments) (source: pkg:src/components/MCodeEditor.vue:145-189).
- `.cm-scroller` sets `font-family: var(--font-mono, 'Roboto Mono', monospace)` and `line-height: 1.6`, overriding CodeMirror's default 1.4 line height (source: pkg:src/components/MCodeEditor.vue:341-359; lib@63e26b0:CHANGELOG.md:749).
- `.cm-gutters` forces `height: auto !important` and `align-self: stretch !important` inside the flex-column container so the line-number gutter stretches to the full editor height even when `minHeight` exceeds the content height (source: pkg:src/components/MCodeEditor.vue:346-353; pkg:src/components/MCodeEditor.vue:369-381).
- Active line uses a 5% translucent `--color-on-surface` tint so selection highlights underneath (rendered on CodeMirror's lower z-index layer) remain visible (source: pkg:src/components/MCodeEditor.vue:388-395).
- **Root and attrs**: `defineOptions({ inheritAttrs: false })` and the fallthrough attributes (`$attrs`) bound on the root `<div dir="ltr" class="flex flex-col overflow-hidden rounded-lg border">` (border `border-error` when invalid), so `class`/`style` land on the card, not on CodeMirror. The component is a fragment: the validation message `<p role="alert" class="mt-1 px-4 ...">` is a sibling after the root, outside the border (source: pkg:src/components/MCodeEditor.vue:65; pkg:src/components/MCodeEditor.vue:275-283; pkg:src/components/MCodeEditor.vue:309).
- **Height contract**: no `height` prop. The inner `.code-editor-container` has inline `minHeight` (default `200px`) and `maxHeight` (default `600px`), `overflow-auto`, and is `flex: 1 1 auto` inside the root flex column, so a `class="h-full"` or fixed height on the root grows the editor up to `maxHeight` only; raise `maxHeight` for taller editors (source: pkg:src/components/MCodeEditor.vue:31-34; pkg:src/components/MCodeEditor.vue:58-59; pkg:src/components/MCodeEditor.vue:303-329).

## Accessibility

- Uses CodeMirror 6's native editable DOM and keyboard shortcuts (including Tab indentation and undo/redo keymaps) (source: pkg:src/components/MCodeEditor.vue:213).
- The header copy button is a native `<button type="button">` with a localized `aria-label` (`t.codeCopy` / `t.codeCopied`) and a `v-tooltip` (source: pkg:src/components/MCodeEditor.vue:289-298).
- There is no prop to pass an explicit `aria-label` to CodeMirror's internal contenteditable element; wrap or label the surrounding section if multiple editors appear on one page (inferred from source: pkg:src/components/MCodeEditor.vue:16-35; pkg:src/components/MCodeEditor.vue:303-307).

## SSR / Nuxt

- SSR-safe: renders the outer card, header bar, and empty `.code-editor-container` on the server without touching `window` or `document`; CodeMirror mounts on the client after hydration (source: pkg:src/components/MCodeEditor.vue:254; pkg:src/__tests__/ssr.test.ts:87).
- Nuxt: `@m3ui-vue/nuxt` auto-imports `<MCodeEditor>` from `@m3ui-vue/m3ui-vue/code-editor` only when `codemirror` is installed in the project (source: nuxt:dist/module.mjs:7-17; nuxt:dist/module.mjs:56-61).
- Not `<ClientOnly>`-dependent: the server renders the header bar (language label, copy button) and an empty `.code-editor-container`; the `EditorView` is created in `onMounted`, so the editor area is blank until the 15 CodeMirror imports resolve (source: pkg:src/components/MCodeEditor.vue:120-143; pkg:src/components/MCodeEditor.vue:303-307).
- `@lezer/highlight` is imported by `loadModules()` but is not in `peerDependencies`/`peerDependenciesMeta` of `@m3ui-vue/m3ui-vue` (only in devDependencies); it normally arrives transitively with `@codemirror/language`, but under strict `pnpm` install it explicitly if the import fails (source: pkg:src/components/MCodeEditor.vue:128; pkg:package.json:106-235).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'

const code = ref('const status = "ready"\nconsole.log(status)')
</script>

<template>
  <MCodeEditor v-model="code" />
</template>
```

### Typical: TypeScript with placeholder and constrained height

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'

const script = ref('')
</script>

<template>
  <MCodeEditor
    v-model="script"
    language="typescript"
    placeholder="// Enter transformation hook..."
    min-height="160px"
    max-height="360px"
    :wrap="false"
  />
</template>
```

### Advanced: read-only dark snippet with custom header actions

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'

const labelZpl = ref('^XA\n^FO50,50^ADN,36,20^FDWarehouse App^FS\n^XZ')

function downloadSnippet() {
  const blob = new Blob([labelZpl.value], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'label.zpl'
  link.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <MCodeEditor
    v-model="labelZpl"
    language="plain"
    theme="dark"
    readonly
    :line-numbers="false"
    min-height="120px"
  >
    <template #actions>
      <MButton variant="text" size="xs" icon="download" @click="downloadSnippet">
        Download
      </MButton>
    </template>
  </MCodeEditor>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const config = ref('export default defineNuxtConfig({\n  modules: ["@m3ui-vue/nuxt"],\n})')
</script>

<template>
  <MCodeEditor v-model="config" language="typescript" />
</template>
```

## Pitfalls

- `language="plain"` displays the hardcoded Spanish label `"Texto"` in the header bar (the other labels are English names); the copy button tooltip and `aria-label` do use the locale (`t.codeCopy` / `t.codeCopied`) (source: pkg:src/components/MCodeEditor.vue:102-118; pkg:src/components/MCodeEditor.vue:292-297).
- `loadModules()` unconditionally imports 14 `@codemirror/*` packages plus `@lezer/highlight` in parallel (15 dynamic imports in `Promise.all`); omitting any optional CodeMirror language peer dependency such as `@codemirror/lang-rust` or `@codemirror/legacy-modes` causes editor initialization to fail at runtime (source: pkg:src/components/MCodeEditor.vue:123-139; pkg:package.json:143-187).
- Updating `language`, `theme`, `readonly`, `lineNumbers`, `wrap`, or `placeholder` recreates the underlying `EditorView`, clearing undo history and resetting cursor/scroll state (source: pkg:src/components/MCodeEditor.vue:238-262).
- `theme="dark"` is controlled solely by the prop and does not follow the app's `.dark` class automatically; bind `:theme="theme === 'dark' ? 'dark' : 'light'"` from `useTheme()` if you want synchronized dark mode (inferred from source: pkg:src/components/MCodeEditor.vue:232).
- `copyCode()` calls `navigator.clipboard.writeText()` without `try/catch`, and the clipboard API exists only in secure contexts (HTTPS or localhost); the tooltip is suppressed while `copied` is true (source: pkg:src/components/MCodeEditor.vue:96-100; pkg:src/components/MCodeEditor.vue:292).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/editors/MCodeEditor.vue and https://m3ui.dev/components/editors/mcodeeditor
- Used by example apps: `forge` (https://m3ui.dev/examples/forge).
