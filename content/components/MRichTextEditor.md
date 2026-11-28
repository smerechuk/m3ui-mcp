---
name: MRichTextEditor
category: editors
entry: "@m3ui-vue/m3ui-vue/rich-text-editor"
m3: null
since: null
ssr: ok
peerDependencies:
  - "@tiptap/vue-3"
  - "@tiptap/starter-kit"
  - "@tiptap/extension-underline"
  - "@tiptap/extension-text-align"
  - "@tiptap/extension-link"
  - "@tiptap/extension-image"
  - "@tiptap/extension-highlight"
  - "@tiptap/extension-placeholder"
  - "@tiptap/extension-text-style"
  - "@tiptap/extension-color"
nuxt: { autoImport: true, name: MRichTextEditor }
related: [MMarkdown, MCodeEditor, MTextField, MDialog, MMenu]
keywords: [rich text editor, wysiwyg, tiptap, html editor, formatting toolbar, alignment, links, images, edytor tekstu, formatowanie html, pogrubienie, nagłówki, edytor wizualny]
sources:
  - "pkg:src/components/MRichTextEditor.vue:1-361"
  - "pkg:src/rich-text-editor.ts:1-2"
  - "pkg:src/__tests__/MRichTextEditor.test.ts:1-22"
  - "pkg:src/__tests__/ssr.test.ts:90"
  - "lib@9a05736:CHANGELOG.md:306"
  - "lib@9a05736:CHANGELOG.md:1284"
  - "nuxt:dist/module.mjs:7-17"
  - "nuxt:dist/module.mjs:52-57"
  - "docs@51b7fdc:src/pages/components/editors/MRichTextEditor.vue"
  - "docs@51b7fdc:src/examples/mail/components/Composer.vue:135"
verified:
  by: "B5"
  at: "2026-11-28"
  method: "source-read"
---

## Summary

`MRichTextEditor` is a WYSIWYG HTML editor built on Tiptap with a formatting toolbar (paragraph/heading menu, inline styles, highlight, lists, blockquote, inline code, text alignment, undo/redo, and link/image dialogs), `v-model` HTML synchronization, `fill` scroll layout, and per-instance `labels` overrides (source: pkg:src/components/MRichTextEditor.vue:1-100; pkg:src/components/MRichTextEditor.vue:236-326).

## Usage

### When to use

- Composing formatted HTML emails, product descriptions, internal announcements, or rich notes with visual toolbar controls (source: docs@51b7fdc:src/examples/mail/components/Composer.vue:135).
- Fixed-height composers where the toolbar must stay pinned at the top while the document scrolls inside (`fill` prop with a flex parent such as `class="flex-1"`) (source: pkg:src/components/MRichTextEditor.vue:58-61; pkg:src/__tests__/MRichTextEditor.test.ts:14-21).

### When not to use

- Editing source code or Markdown syntax: use `MCodeEditor`.
- Rendering read-only Markdown: use `MMarkdown`.
- Short single-line or plain multi-line text inputs: use `MTextField`.

## Anatomy and variants

- Root wrapper: rounded bordered container (`rounded-lg border`) switching between `border-outline-variant focus-within:border-primary` when enabled and `border-outline-variant/50 opacity-60` when `disabled` (source: pkg:src/components/MRichTextEditor.vue:237-243).
- Toolbar (shown once `ready` is true after Tiptap loads): heading dropdown (`MMenu`: Paragraph, H1–H3), four groups of icon buttons (bold/italic/underline/strikethrough/highlight; bullet/ordered list/blockquote/code; align left/center/right; undo/redo), and link/image buttons that open `MDialog` modals (`insertLink`, `insertImage`) (source: pkg:src/components/MRichTextEditor.vue:160-183; pkg:src/components/MRichTextEditor.vue:245-324).
- Content area (`.rte-content`): grows with content from `minHeight` (`200px` default) when `fill` is `false`; when `fill` is `true`, drops `minHeight`, becomes `flex min-h-0 flex-1 flex-col overflow-y-auto`, and gives `.tiptap` `flex: 1` so clicking empty space below text still focuses the document (source: pkg:src/components/MRichTextEditor.vue:301-306; pkg:src/components/MRichTextEditor.vue:329-337; pkg:src/__tests__/MRichTextEditor.test.ts:5-21).
- `labels` (`RichTextEditorLabels`): 25 optional string overrides covering toolbar buttons, heading levels, and link/image dialog labels, defaulting to `useLocale()` (source: pkg:src/components/MRichTextEditor.vue:17-43; pkg:src/components/MRichTextEditor.vue:71-98).

## Behavior

- On mount, `MRichTextEditor` dynamically imports 10 `@tiptap/*` packages in parallel and creates a Tiptap `Editor` configured with `StarterKit`, `Underline`, `TextAlign` (for `heading` and `paragraph`), `Link` (`openOnClick: false`), `Image`, `Highlight` (`multicolor: true`), `Placeholder`, `TextStyle`, and `Color` (source: pkg:src/components/MRichTextEditor.vue:115-156).
- Every edit emits `update:modelValue` with `editor.getHTML()` (source: pkg:src/components/MRichTextEditor.vue:155).
- External `modelValue` changes update the editor via `editor.commands.setContent(val)` only when `editor.getHTML() !== val` (source: pkg:src/components/MRichTextEditor.vue:187-189).
- `disabled` toggles `editor.setEditable(!v)` and dims the outer border/container (source: pkg:src/components/MRichTextEditor.vue:191; pkg:src/components/MRichTextEditor.vue:240).
- Link and image buttons open `MDialog` prompts with an `MTextField`; pressing Enter or clicking Insert calls `setLink({ href })` or `setImage({ src })` (source: pkg:src/components/MRichTextEditor.vue:215-233; pkg:src/components/MRichTextEditor.vue:308-324).

## Styling

- Toolbar uses `bg-surface-container` with `border-outline-variant` dividers and `bg-secondary-container text-on-secondary-container` for active formatting toggles (source: pkg:src/components/MRichTextEditor.vue:245-278).
- Content area uses `bg-surface text-on-surface` and `text-body-large`, with scoped `.rte-content :deep(...)` rules mapping `h1`–`h3` to M3 headline typescales, `blockquote` to `--color-primary` border, `a` to `--color-primary`, and `mark` to `--color-tertiary-container` (source: pkg:src/components/MRichTextEditor.vue:303; pkg:src/components/MRichTextEditor.vue:348-360).

## Accessibility

- Toolbar icon buttons expose their names only via `:title="btn.label"` without `aria-label` or `aria-pressed` (active state is visual only via background class), and the heading menu trigger button has no `aria-label` (inferred from source: pkg:src/components/MRichTextEditor.vue:249-297).
- Link and image dialogs reuse `MDialog`, `MTextField`, and `MButton` with keyboard Enter submission (source: pkg:src/components/MRichTextEditor.vue:308-324).

## SSR / Nuxt

- SSR-safe: renders the outer wrapper and empty `.rte-content` container on the server; Tiptap and the toolbar mount only on the client once ready (source: pkg:src/components/MRichTextEditor.vue:102; pkg:src/components/MRichTextEditor.vue:115-194; pkg:src/__tests__/ssr.test.ts:90).
- Nuxt: `@m3ui-vue/nuxt` auto-imports `<MRichTextEditor>` from `@m3ui-vue/m3ui-vue/rich-text-editor` when `@tiptap/vue-3` is installed (source: nuxt:dist/module.mjs:7-17; nuxt:dist/module.mjs:52-57).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MRichTextEditor } from '@m3ui-vue/m3ui-vue/rich-text-editor'

const html = ref('<p>Shipment instructions ready.</p>')
</script>

<template>
  <MRichTextEditor v-model="html" />
</template>
```

### Typical: placeholder, Polish labels, and HTML preview

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MRichTextEditor } from '@m3ui-vue/m3ui-vue/rich-text-editor'

type RichTextEditorLabels = NonNullable<InstanceType<typeof MRichTextEditor>['$props']['labels']>

const body = ref('')
const labels: RichTextEditorLabels = {
  bold: 'Pogrubienie',
  italic: 'Kursywa',
  underline: 'Podkreślenie',
  bulletList: 'Lista punktowana',
  orderedList: 'Lista numerowana',
  link: 'Wstaw link',
  insertLink: 'Wstaw link',
  cancel: 'Anuluj',
  insert: 'Wstaw',
}
</script>

<template>
  <MRichTextEditor
    v-model="body"
    placeholder="Wpisz treść wiadomości..."
    min-height="180px"
    :labels="labels"
  />
</template>
```

### Advanced: fill mode inside a fixed-height card composer

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MCard } from '@m3ui-vue/m3ui-vue'
import { MRichTextEditor } from '@m3ui-vue/m3ui-vue/rich-text-editor'

const message = ref('<p>Dzień dobry,</p><p>Przesyłka została spakowana.</p>')
const locked = ref(false)
</script>

<template>
  <MCard variant="outlined" class="flex h-96 flex-col overflow-hidden p-4 gap-3">
    <div class="flex items-center justify-between">
      <span class="text-title-medium">Powiadomienie dla klienta</span>
      <MButton variant="tonal" size="sm" @click="locked = !locked">
        {{ locked ? 'Odblokuj' : 'Zablokuj' }}
      </MButton>
    </div>
    <MRichTextEditor v-model="message" :disabled="locked" fill class="min-h-0 flex-1" />
  </MCard>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const notes = ref('<p>Uwagi do zamówienia</p>')
</script>

<template>
  <MRichTextEditor v-model="notes" placeholder="Dodaj notatkę..." />
</template>
```

## Pitfalls

- `disabled` makes the Tiptap document non-editable and lowers container opacity, but the toolbar remains visible once ready and its buttons are not disabled in the template (source: pkg:src/components/MRichTextEditor.vue:191; pkg:src/components/MRichTextEditor.vue:240; pkg:src/components/MRichTextEditor.vue:245-297).
- The formatting tool groups are built once on client mount, so changing `labels` dynamically after mount updates the heading dropdown, Link/Image buttons, and dialogs, but not the `title` tooltips on the formatting group buttons; `placeholder` is also read only once on mount (source: pkg:src/components/MRichTextEditor.vue:151; pkg:src/components/MRichTextEditor.vue:160-183).
- All 10 `@tiptap/*` packages in the package peer dependencies are imported on client mount (`Promise.all`); missing any of them prevents the editor from initializing (source: pkg:src/components/MRichTextEditor.vue:116-138).
- Note that `modelValue` outputs HTML via `editor.getHTML()` without built-in sanitization when rendered elsewhere; sanitize untrusted HTML on the server before storing or displaying it with `v-html` (inferred from source: pkg:src/components/MRichTextEditor.vue:155).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/editors/MRichTextEditor.vue and https://m3ui.dev/components/editors/mrichtexteditor
- Used by example apps: `mail` (https://m3ui.dev/examples/mail).
