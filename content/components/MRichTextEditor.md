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
keywords: [rich text editor, wysiwyg, tiptap, html editor, formatting toolbar, alignment, links, images]
sources:
  - "pkg:src/components/MRichTextEditor.vue:1-424"
  - "pkg:src/rich-text-editor.ts:1-2"
  - "pkg:src/__tests__/MRichTextEditor.test.ts:1-22"
  - "pkg:src/__tests__/ssr.test.ts:130"
  - "lib@cdd6293:CHANGELOG.md:1161"
  - "lib@cdd6293:CHANGELOG.md:2139"
  - "nuxt:dist/module.mjs:8-18"
  - "nuxt:dist/module.mjs:71-76"
  - "docs@e5c48b9:src/pages/components/editors/MRichTextEditor.vue"
  - "docs@e5c48b9:src/examples/mail/components/Composer.vue:135"
  - "pkg:src/components/MDialog.vue:246"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MRichTextEditor` is a WYSIWYG HTML editor built on Tiptap with a formatting toolbar (paragraph/heading menu, inline styles, highlight, lists, blockquote, inline code, text alignment, undo/redo, and link/image dialogs), `v-model` HTML synchronization, `fill` scroll layout, and per-instance `labels` overrides (source: pkg:src/components/MRichTextEditor.vue:1-127; pkg:src/components/MRichTextEditor.vue:304-420).

## Usage

### When to use

- Composing formatted HTML emails, product descriptions, internal announcements, or rich notes with visual toolbar controls (source: docs@e5c48b9:src/examples/mail/components/Composer.vue:135).
- Fixed-height composers where the toolbar must stay pinned at the top while the document scrolls inside (`fill` prop with a flex parent such as `class="flex-1"`) (source: pkg:src/components/MRichTextEditor.vue:77-82; pkg:src/__tests__/MRichTextEditor.test.ts:14-21).

### When not to use

- Editing source code or Markdown syntax: use `MCodeEditor`.
- Rendering read-only Markdown: use `MMarkdown`.
- Short single-line or plain multi-line text inputs: use `MTextField`.

## Anatomy and variants

- Root wrapper: rounded bordered container (`rounded-lg border`) switching between `border-outline-variant focus-within:border-primary` when enabled and `border-outline-variant/50 opacity-60` when `disabled` (source: pkg:src/components/MRichTextEditor.vue:305-319).
- Toolbar (shown once `ready` is true after Tiptap loads): heading dropdown (`MMenu`: Paragraph, H1–H3), four groups of icon buttons (bold/italic/underline/strikethrough/highlight; bullet/ordered list/blockquote/code; align left/center/right; undo/redo), and link/image buttons that open `MDialog` modals (`insertLink`, `insertImage`) (source: pkg:src/components/MRichTextEditor.vue:172-244; pkg:src/components/MRichTextEditor.vue:364-449).
- Content area (`.rte-content`): grows with content from `minHeight` (`200px` default) when `fill` is `false`; when `fill` is `true`, drops `minHeight`, becomes `flex min-h-0 flex-1 flex-col overflow-y-auto`, and gives `.tiptap` `flex: 1` so clicking empty space below text still focuses the document (source: pkg:src/components/MRichTextEditor.vue:423-431; pkg:src/components/MRichTextEditor.vue:455-463; pkg:src/__tests__/MRichTextEditor.test.ts:5-21).
- `labels` (`RichTextEditorLabels`): 25 optional string overrides covering toolbar buttons, heading levels, and link/image dialog labels, defaulting to `useLocale()` (source: pkg:src/components/MRichTextEditor.vue:24-50; pkg:src/components/MRichTextEditor.vue:100-127).

## Behavior

- On mount, `MRichTextEditor` dynamically imports 10 `@tiptap/*` packages in parallel and creates a Tiptap `Editor` configured with `StarterKit`, `Underline`, `TextAlign` (for `heading` and `paragraph`), `Link` (`openOnClick: false`), `Image`, `Highlight` (`multicolor: true`), `Placeholder`, `TextStyle`, and `Color` (source: pkg:src/components/MRichTextEditor.vue:176-217).
- Every edit emits `update:modelValue` with `editor.getHTML()` (source: pkg:src/components/MRichTextEditor.vue:216).
- External `modelValue` changes update the editor via `editor.commands.setContent(val)` only when `editor.getHTML() !== val` (source: pkg:src/components/MRichTextEditor.vue:248-250).
- `disabled` toggles `editor.setEditable(!v)` and dims the outer border/container (source: pkg:src/components/MRichTextEditor.vue:252; pkg:src/components/MRichTextEditor.vue:313).
- Link and image buttons open `MDialog` prompts with an `MTextField`; pressing Enter or clicking Insert calls `setLink({ href })` or `setImage({ src })` (source: pkg:src/components/MRichTextEditor.vue:257-294; pkg:src/components/MRichTextEditor.vue:433-449).

## Styling

- Toolbar uses `bg-surface-container` with `border-outline-variant` dividers and `bg-secondary-container text-on-secondary-container` for active formatting toggles (source: pkg:src/components/MRichTextEditor.vue:364-398).
- Content area uses `bg-surface text-on-surface` and `text-body-large`, with scoped `.rte-content :deep(...)` rules mapping `h1`–`h3` to M3 headline typescales, `blockquote` to `--color-primary` border, `a` to `--color-primary`, and `mark` to `--color-tertiary-container` (source: pkg:src/components/MRichTextEditor.vue:425; pkg:src/components/MRichTextEditor.vue:455-486).
- **Root and attrs**: `inheritAttrs: false` with the fallthrough attributes (`$attrs`) bound on the root `<div class="overflow-hidden rounded-lg border ...">`; the component is a fragment whose validation `<p role="alert" class="mt-1 px-4 ...">` is a sibling after the root. `disabled` adds `border-outline-variant/50 opacity-60` (source: pkg:src/components/MRichTextEditor.vue:130; pkg:src/components/MRichTextEditor.vue:305-319; pkg:src/components/MRichTextEditor.vue:451).
- **Height contract**: by default the text area has inline `minHeight` (default `200px`) and grows with its content, so the editor never scrolls internally. With `fill` the root becomes `flex flex-col`, `minHeight` is ignored, and the content area is `flex-1 min-h-0 overflow-y-auto`; then the parent must give the editor a definite height (`class="h-full"` inside a sized parent, or `flex-1` in a flex column) or it still grows (source: pkg:src/components/MRichTextEditor.vue:77-97; pkg:src/components/MRichTextEditor.vue:423-431).

## Accessibility

- Toolbar icon buttons have an `aria-label` bound to the button label plus a `v-tooltip`, but no `aria-pressed` (active state is only the `bg-secondary-container` class), and the heading menu trigger button has no `aria-label` (source: pkg:src/components/MRichTextEditor.vue:385-396; pkg:src/components/MRichTextEditor.vue:364-375).
- Link and image dialogs reuse `MDialog`, `MTextField`, and `MButton` with keyboard Enter submission (source: pkg:src/components/MRichTextEditor.vue:433-449).

## SSR / Nuxt

- SSR-safe: renders the outer wrapper and empty `.rte-content` container on the server; Tiptap and the toolbar mount only on the client once ready (source: pkg:src/components/MRichTextEditor.vue:138; pkg:src/components/MRichTextEditor.vue:176-255; pkg:src/__tests__/ssr.test.ts:130).
- Nuxt: `@m3ui-vue/nuxt` auto-imports `<MRichTextEditor>` from `@m3ui-vue/m3ui-vue/rich-text-editor` when `@tiptap/vue-3` is installed (source: nuxt:dist/module.mjs:8-18; nuxt:dist/module.mjs:71-76).
- No `<ClientOnly>` needed and no hydration mismatch: the toolbar is a `v-if` on `ready` and `ready` flips only after Tiptap loads in `onMounted`, so the server and first client render both show only the empty content area; the toolbar then pops in and shifts layout by its height (source: pkg:src/components/MRichTextEditor.vue:176-255; pkg:src/components/MRichTextEditor.vue:364).
- The gate in `@m3ui-vue/nuxt` checks only `@tiptap/vue-3`; the other nine Tiptap packages must be installed separately (all are optional peers) (source: nuxt:dist/module.mjs:12; nuxt:dist/module.mjs:66-71).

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

### Typical: placeholder, custom labels, and HTML preview

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MRichTextEditor } from '@m3ui-vue/m3ui-vue/rich-text-editor'

type RichTextEditorLabels = NonNullable<InstanceType<typeof MRichTextEditor>['$props']['labels']>

const body = ref('')
const labels: RichTextEditorLabels = {
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  bulletList: 'Bulleted list',
  orderedList: 'Numbered list',
  link: 'Insert link',
  insertLink: 'Insert link',
  cancel: 'Cancel',
  insert: 'Insert',
}
</script>

<template>
  <MRichTextEditor
    v-model="body"
    placeholder="Type the message..."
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

const message = ref('<p>Hello,</p><p>Your shipment has been packed.</p>')
const locked = ref(false)
</script>

<template>
  <MCard variant="outlined" class="flex h-96 flex-col overflow-hidden p-4 gap-3">
    <div class="flex items-center justify-between">
      <span class="text-title-medium">Customer notification</span>
      <MButton variant="tonal" size="sm" @click="locked = !locked">
        {{ locked ? 'Unlock' : 'Lock' }}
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
const notes = ref('<p>Order notes</p>')
</script>

<template>
  <MRichTextEditor v-model="notes" placeholder="Add a note..." />
</template>
```

## Pitfalls

- `disabled` (or the enclosing `MForm`'s disabled) makes the Tiptap document non-editable through `setEditable` and sets `opacity-60` on the root, but the toolbar buttons and heading menu are not given `disabled` in the template (source: pkg:src/components/MRichTextEditor.vue:158; pkg:src/components/MRichTextEditor.vue:204; pkg:src/components/MRichTextEditor.vue:313; pkg:src/components/MRichTextEditor.vue:364-420).
- The formatting tool groups are built once on client mount, so changing `labels` dynamically after mount updates the heading dropdown, Link/Image buttons, and dialogs, but not the `title` tooltips on the formatting group buttons; `placeholder` is also read only once on mount (source: pkg:src/components/MRichTextEditor.vue:212; pkg:src/components/MRichTextEditor.vue:221-244).
- **Cleanup hooks are registered after an `await`**: `onBeforeUnmount(() => editor.destroy())` and the two `watch` calls (`modelValue`, `disabled`) run inside the async `onMounted` callback after `await Promise.all(...)`, when Vue no longer has an active component instance. In development Vue warns that the hook has no active instance, the `destroy()` hook is not attached to the component, and the watchers are not stopped with it. Expect a Tiptap editor to stay alive after the component unmounts (for example a list of editors toggled with `v-if`); call `editor.destroy()` yourself if you hold a reference, and avoid mounting and unmounting it in a tight loop (inferred from Vue's lifecycle rules) (source: pkg:src/components/MRichTextEditor.vue:176-189; pkg:src/components/MRichTextEditor.vue:246-252).
- **Link and image are minimal**: the toolbar has link and image buttons only, no unlink, no link editing, no code block or table button (the CSS styles `pre`, but nothing in the toolbar inserts it). Both dialogs take a plain URL (an empty value inserts nothing), the image has no upload path, and the URL is not validated by the component (source: pkg:src/components/MRichTextEditor.vue:276-294; pkg:src/components/MRichTextEditor.vue:402-419; pkg:src/components/MRichTextEditor.vue:434-449).
- **Toolbar wraps, it does not scroll**: the toolbar is `flex flex-wrap`, so on a narrow container it grows to several rows; the heading dropdown and the dialogs are teleported (`MMenu`, `MDialog`) and are not clipped by the root's `overflow-hidden` (source: pkg:src/components/MRichTextEditor.vue:307; pkg:src/components/MRichTextEditor.vue:364; pkg:src/components/MDialog.vue:246).
- All 10 `@tiptap/*` packages in the package peer dependencies are imported on client mount (`Promise.all`); missing any of them prevents the editor from initializing (source: pkg:src/components/MRichTextEditor.vue:189-198).
- Note that `modelValue` outputs HTML via `editor.getHTML()` without built-in sanitization when rendered elsewhere; sanitize untrusted HTML on the server before storing or displaying it with `v-html` (inferred from source: pkg:src/components/MRichTextEditor.vue:216).
- **`fill` needs a sized parent**: `fill` only makes the editor stretch into a height you provide; without one the document keeps growing and `minHeight` is no longer applied (source: pkg:src/components/MRichTextEditor.vue:77-97; pkg:src/components/MRichTextEditor.vue:423-431).
- The `Placeholder` text falls back to the English `"Start writing..."` when `placeholder` is unset (not localized) (source: pkg:src/components/MRichTextEditor.vue:212).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/editors/MRichTextEditor.vue and https://m3ui.dev/components/editors/mrichtexteditor
- Used by example apps: `mail` (https://m3ui.dev/examples/mail).
