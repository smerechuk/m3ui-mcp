---
name: MMarkdown
category: editors
entry: "@m3ui-vue/m3ui-vue/markdown"
m3: null
since: null
ssr: caveats
peerDependencies:
  - markdown-it
  - highlight.js
nuxt: { autoImport: true, name: MMarkdown }
related: [MCodeEditor, MRichTextEditor, MText]
keywords: [markdown, markdown-it, highlight.js, documentation, readme, code block, syntax highlighting, copy code]
sources:
  - "pkg:src/components/MMarkdown.vue:1-527"
  - "pkg:src/markdown.ts:1"
  - "pkg:src/__tests__/ssr.test.ts:129"
  - "lib@cdd6293:CHANGELOG.md:1461"
  - "lib@cdd6293:CHANGELOG.md:1574-1577"
  - "lib@cdd6293:CHANGELOG.md:2135-2139"
  - "nuxt:dist/module.mjs:8-18"
  - "nuxt:dist/module.mjs:71-76"
  - "docs@e5c48b9:src/pages/components/editors/MMarkdown.vue"
  - "docs@e5c48b9:src/examples/forge/components/CommentBox.vue:30"
  - "docs@e5c48b9:src/examples/forge/components/ItemTimeline.vue:46"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MMarkdown` renders Markdown strings as M3-styled HTML using `markdown-it` with optional `highlight.js` syntax coloring, fenced code block line highlighting (`{1,3-5}`), and an optional hover copy button (`copy`) (source: pkg:src/components/MMarkdown.vue:1-277).

## Usage

### When to use

- Displaying READMEs, release notes, warehouse SOP guides, issue descriptions, or comments written in Markdown (source: docs@e5c48b9:src/examples/forge/components/ItemTimeline.vue:46).
- Technical snippets where fenced code blocks benefit from M3-themed syntax highlighting, highlighted line ranges, and copy buttons (source: pkg:src/components/MMarkdown.vue:57-231).

### When not to use

- Editing raw Markdown or source code: use `MCodeEditor`.
- Editing or rendering WYSIWYG HTML documents: use `MRichTextEditor`.
- Plain UI labels, headings, or paragraphs without Markdown syntax: use `MTitle`, `MSubtitle`, or `MText`.

## Anatomy and variants

- Root element: `<div class="m3-markdown text-body-large text-on-surface" v-html="rendered" @click="onContainerClick" />` (source: pkg:src/components/MMarkdown.vue:270).
- Fenced code blocks (` ```lang copy {1,3-5} `): wrapped in `.m3-code-block` with an optional `.m3-code-copy` button in the top-right corner, `<pre><code>`, and `.m3-code-line` / `.m3-line-hl` spans when line ranges are specified (source: pkg:src/components/MMarkdown.vue:57-82; pkg:src/components/MMarkdown.vue:205-231; pkg:src/components/MMarkdown.vue:379-414).
- Supported Markdown elements styled by scoped rules: `h1`–`h4`, `p`, `a`, `strong`, `em`, `ul`, `ol`, `blockquote`, inline `code`, `pre`, `hr`, `table`/`th`/`td`, and `img` (source: pkg:src/components/MMarkdown.vue:279-459).

## Behavior

- On mount, `MMarkdown` imports `markdown-it` and attempts to import `highlight.js/lib/common` inside a `try/catch`; if `highlight.js` is absent or the language is unknown, code blocks fall back to HTML-escaped text (source: pkg:src/components/MMarkdown.vue:185-215).
- `MarkdownIt` is initialized with `html: false` (raw HTML tags in `source` are escaped, not executed), `typographer: true`, `breaks: props.breaks` (default `true`), and `linkify: props.linkify` (default `true`) (source: pkg:src/components/MMarkdown.vue:196-201).
- `breaks` and `linkify` are read only once on client mount when constructing the `MarkdownIt` instance; changing them dynamically after mount does not reconfigure the renderer (inferred from source: pkg:src/components/MMarkdown.vue:185-201).
- Every rendered link gets `target` (`_blank`) and `rel` (`noopener noreferrer`) attributes via `renderer.rules.link_open` (source: pkg:src/components/MMarkdown.vue:233-240).
- `rendered` is a `computed` over `props.source`, so updates to `source` re-render reactively once mounted (source: pkg:src/components/MMarkdown.vue:246).
- Clicking `.m3-code-copy` copies the block's `code.textContent` via `navigator.clipboard.writeText()` and swaps the icon text from `content_copy` to `check` for 1500 ms (source: pkg:src/components/MMarkdown.vue:253-264).

## Styling

- Typography and surfaces map to M3 tokens: headings use `--text-headline-large` through `--text-title-large`, links use `--color-primary`, blockquotes use `--color-surface-container` with a `--color-primary` left border, and code blocks use `--color-surface-container-highest` with `--color-outline-variant` (source: pkg:src/components/MMarkdown.vue:280-330).
- Code fonts use `var(--font-mono, 'Roboto Mono', monospace)` (source: pkg:src/components/MMarkdown.vue:314-321).
- `.hljs-*` classes are styled with the same M3 palette as `MCodeEditor` (`--color-primary`, `--color-tertiary`, `--color-error`, `--color-secondary`, `--color-outline`) (source: pkg:src/components/MMarkdown.vue:339-377).
- The root has no `inheritAttrs: false`, so `class`/`style`/attrs merge onto the single `.m3-markdown` div; the output is raw `v-html`, so any element you want to style inside needs a `:deep()` or global selector (scoped styles do not reach it) (source: pkg:src/components/MMarkdown.vue:269-277).

## Accessibility

- Renders semantic HTML tags (`<h1>`–`<h4>`, `<ul>`, `<ol>`, `<blockquote>`, `<table>`, `<a>`) (source: pkg:src/components/MMarkdown.vue:280-459).
- The fenced code copy button has `opacity: 0` until `.m3-code-block:hover`, with no focus-visible styling, so keyboard-only users cannot see focus on the copy button until hovered; its only name is a `title` from the locale's `codeCopy`, with no `aria-label` (inferred from source: pkg:src/components/MMarkdown.vue:227; pkg:src/components/MMarkdown.vue:383-401).

## SSR / Nuxt

- SSR caveats: `md` is initialized on client mount, so on the server `rendered` evaluates to an empty string (`<div class="m3-markdown text-body-large text-on-surface"></div>`) and the Markdown HTML appears only after client hydration (source: pkg:src/components/MMarkdown.vue:55; pkg:src/components/MMarkdown.vue:185-246; pkg:src/__tests__/ssr.test.ts:129).
- Nuxt: `@m3ui-vue/nuxt` auto-imports `<MMarkdown>` from `@m3ui-vue/m3ui-vue/markdown` when `markdown-it` is installed (`highlight.js` is optional) (source: nuxt:dist/module.mjs:8-18; nuxt:dist/module.mjs:71-76).
- No hydration mismatch and no `<ClientOnly>` needed: the root is a single `<div class="m3-markdown ..." v-html="rendered">` and `rendered` is `'` both on the server and on the first client render; the HTML appears after the dynamic `markdown-it` import resolves in `onMounted`, so the area is empty (zero height) until then and shifts the layout when it fills (source: pkg:src/components/MMarkdown.vue:79-83; pkg:src/components/MMarkdown.vue:246; pkg:src/components/MMarkdown.vue:269-277).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MMarkdown } from '@m3ui-vue/m3ui-vue/markdown'

const doc = '# Packing SOP\n\nVerify **barcode** before sealing the box.'
</script>

<template>
  <MMarkdown :source="doc" />
</template>
```

### Typical: documentation with highlighted code block and copy button

```vue
<script setup lang="ts">
import { MMarkdown } from '@m3ui-vue/m3ui-vue/markdown'

const guide = [
  '## Scanner Webhook',
  '',
  'Send a `POST` request with the parcel ID:',
  '',
  '```json copy {2-3}',
  '{',
  '  "station": "PACK-01",',
  '  "barcode": "5901234123457"',
  '}',
  '```',
  '',
  '> Ensure the scale settles before confirming weight.',
].join('\n')
</script>

<template>
  <MMarkdown :source="guide" />
</template>
```

### Advanced: disabling auto-linkify and single-newline breaks

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCard, MTextField } from '@m3ui-vue/m3ui-vue'
import { MMarkdown } from '@m3ui-vue/m3ui-vue/markdown'

const notes = ref(
  'Line one wrapped in prose\nstays in the same paragraph.\n\nRaw host example.internal stays plain text.',
)
</script>

<template>
  <div class="grid gap-4 md:grid-cols-2">
    <MTextField v-model="notes" label="Markdown source" multiline :rows="6" />
    <MCard variant="outlined" class="p-4">
      <MMarkdown :source="notes" :breaks="false" :linkify="false" />
    </MCard>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const changelog = '## v1.4\n\n- Added batch picking\n- Improved label contrast'
</script>

<template>
  <MMarkdown :source="changelog" />
</template>
```

## Pitfalls

- Rendered HTML is blank during SSR because `markdown-it` is imported on client mount; if SEO or instant server-rendered HTML is required, pre-render on the server separately (source: pkg:src/components/MMarkdown.vue:185-246).
- Changing `breaks` or `linkify` dynamically after mount has no effect unless you force re-mounting with `:key` (inferred from source: pkg:src/components/MMarkdown.vue:196-201).
- All links—including relative paths or anchor links—receive `target="_blank" rel="noopener noreferrer"`, which opens them in a new tab (source: pkg:src/components/MMarkdown.vue:233-240).
- The copy button uses `<span class="material-symbols-outlined">content_copy</span>` directly rather than `MIcon`, so the `material-symbols` font CSS must be loaded for the copy icon to render as a glyph instead of literal `"content_copy"` text (inferred from source: pkg:src/components/MMarkdown.vue:226-228).
- `markdown-it` is required; `highlight.js` is optional and silently skipped if missing (source: pkg:src/components/MMarkdown.vue:186-194).
- **Only common highlight.js languages**: code blocks are highlighted through `highlight.js/lib/common`, so languages outside that bundle render as plain escaped text even when `highlight.js` is installed; fence info supports `lang`, `copy` and `{1,3-5}` line highlights only (source: pkg:src/components/MMarkdown.vue:61-82; pkg:src/components/MMarkdown.vue:192-194; pkg:src/components/MMarkdown.vue:207-210).
- **Missing `markdown-it` is not caught**: only the `highlight.js` import is wrapped in `try/catch`; a missing `markdown-it` rejects inside `onMounted` and the component stays permanently empty (source: pkg:src/components/MMarkdown.vue:185-195).
- **Copy button title**: since 1.13.1 the injected button's `title` is the locale's `codeCopy` (escaped); before, it was a hardcoded English "Copy" (source: pkg:src/components/MMarkdown.vue:227; lib@cdd6293:CHANGELOG.md:649).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/editors/MMarkdown.vue and https://m3ui.dev/components/editors/mmarkdown
- Used by example apps: `forge` (https://m3ui.dev/examples/forge).
