---
name: MPdfViewer
category: pdf
entry: "@m3ui-vue/m3ui-vue/pdf"
m3: null
since: "1.3.0"
ssr: caveats
peerDependencies:
  - pdfjs-dist
nuxt: { autoImport: true, name: MPdfViewer }
related: [usePdf, setPdfWorker, MProgressBar, MLoadingIndicator, MTextField, MMenu]
keywords: [pdf viewer, pdf, pdf.js, annotations, highlight, ink, search, outline, thumbnails, print, download]
sources:
  - "pkg:src/components/MPdfViewer.vue:1-1270"
  - "pkg:src/components/_MPdfPage.vue:1-456"
  - "pkg:src/composables/usePdf.ts:1-456"
  - "pkg:src/pdf.ts:1-15"
  - "pkg:src/__tests__/MPdfViewer.test.ts:1-235"
  - "lib@ed784d6:CHANGELOG.md:451"
  - "lib@ed784d6:CHANGELOG.md:462-464"
  - "nuxt:dist/module.mjs:7-17"
  - "nuxt:dist/module.mjs:58-63"
  - "docs@a6729cf:src/pages/components/pdf/MPdfViewer.vue"
  - "docs@a6729cf:src/examples/files/components/Viewer.vue:56"
verified:
  by: "update-1.13.0"
  at: "2026-12-05"
  method: source-read
---

## Summary

`MPdfViewer` is a `pdf.js`-powered PDF viewer (not an M3 spec component, modeled after Android's `PdfView` and Google Drive) featuring virtualized continuous vertical scrolling, selectable text, internal/external links, anchored zoom (`fit-width`, `fit-page`, numeric %, Ctrl+wheel, pinch, double-click), accent-insensitive text search, thumbnails/outline sidebar, password prompt for encrypted PDFs, and JSON-backed annotations (`highlight`, `note`, `ink`, `eraser`) (source: pkg:src/components/MPdfViewer.vue:77-95; pkg:src/components/MPdfViewer.vue:830-1176).

## Usage

### When to use

- Viewing shipping manifests, invoices, customs declarations, or manuals (`src` accepts URLs, `Uint8Array`/`ArrayBuffer`, or `File`/`Blob`) with search, zoom, rotation, print, and download (source: pkg:src/components/MPdfViewer.vue:112-113; pkg:src/composables/usePdf.ts:10).
- Reviewing and annotating PDFs (`annotate` + `v-model:annotations`) where highlights, sticky notes, and ink strokes are stored as JSON in PDF-point coordinates rather than modifying the binary file (source: pkg:src/components/MPdfViewer.vue:3-25; pkg:src/__tests__/MPdfViewer.test.ts:84-141).

### When not to use

- Generating PDFs or building custom thumbnail grids without the full viewer chrome: use `usePdf()` directly (source: pkg:src/composables/usePdf.ts:141-151).
- Simple static image previews: use `MLightbox`.

## Anatomy and variants

- Root element (`.m3-pdf`): flex column (`bg-surface-container text-on-surface`) with `@layer base` defaults (`position: relative; display: flex; flex-direction: column; overflow: hidden`) so consumer height/position classes win (source: pkg:src/components/MPdfViewer.vue:831-838; pkg:src/components/MPdfViewer.vue:1180-1187; pkg:src/__tests__/MPdfViewer.test.ts:197-206).
- Top bar (`toolbar`, default `true`): sidebar toggle, `title` (or document metadata title), page input `/ total`, zoom `-` / percentage menu (`fit-width`, `fit-page`, 50%–400%) / `+` (hidden when `compact`, `rootW < 600`), search button, `#actions` slot (`{ pdf }`), overflow `MMenu` (compact zoom items, outline, rotate, download/print if `downloadable`, fullscreen), and `MProgressBar` while loading (source: pkg:src/components/MPdfViewer.vue:840-892).
- Search bar (`Ctrl`/`Cmd+F`): pill input with live match count, previous/next buttons, and close button (source: pkg:src/components/MPdfViewer.vue:895-913).
- Side panel (`v-model:sidebar`: `'thumbnails' | 'outline' | null`): inline 224px aside on wide containers or overlay drawer with scrim on `compact`; thumbnails lazy-load via `IntersectionObserver` (source: pkg:src/components/MPdfViewer.vue:476-528; pkg:src/components/MPdfViewer.vue:917-984).
- Pages scroller (`.m3-pdf-scroller`): continuous rendered pages, password prompt form (`needsPassword`), error state, `MLoadingIndicator`, or `#empty` slot when `src` is null (source: pkg:src/components/MPdfViewer.vue:987-1059).
- Annotation UI (`annotate`): bottom-right edit FAB opening a floating toolbar (`select`, `highlight`, `note`, `ink`, `eraser`, `colors`, `inkWidths` for `ink`, `undo`), selection popup (`Copy` / `Highlight`), and annotation detail card (comment, recolor, delete) (source: pkg:src/components/MPdfViewer.vue:1074-1174).

## Behavior

- Only pages within ±1 viewport height of the scroll position render canvases and text layers; scrolled-away pages call `release()` to clear canvas memory (`canvas.width = 0`) and clean up their PDF page proxy (source: pkg:src/components/MPdfViewer.vue:256-264; pkg:src/components/_MPdfPage.vue:90-106).
- Current page is computed at one-third down the viewport, and `ResizeObserver` preserves that reading point whenever container width changes in fit modes (source: pkg:src/components/MPdfViewer.vue:247-255; pkg:src/components/MPdfViewer.vue:773-794; pkg:src/__tests__/MPdfViewer.test.ts:208-234).
- Zoom: `1` equals 100% (`96/72` CSS px per PDF point), clamped between `minZoom` (`0.25`) and `maxZoom` (`8`); supports Ctrl/Cmd+wheel, `pdfjs.TouchManager` pinch, double-click toggle (`fit-width` ↔ 2× `fit-width` in `select` mode), and `Ctrl/Cmd + =/-/0` (source: pkg:src/components/MPdfViewer.vue:191-216; pkg:src/components/MPdfViewer.vue:298-375; pkg:src/components/MPdfViewer.vue:720-733).
- Search debounces 250 ms, calls `usePdf.search()` (case- and accent-insensitive), highlights matches in `.textLayer`, and scrolls the current hit into view (source: pkg:src/components/MPdfViewer.vue:397-473; pkg:src/components/_MPdfPage.vue:137-177; pkg:src/__tests__/MPdfViewer.test.ts:69-82).
- Annotations use PDF points from bottom-left origin; eraser (`ink_eraser` or stylus eraser end) removes `highlight`/`note` on contact and splits `ink` strokes via `eraseFrom()`, keeping up to 50 undo steps (`Ctrl/Cmd+Z`, `Delete`/`Backspace` on selected) (source: pkg:src/components/MPdfViewer.vue:34-72; pkg:src/components/MPdfViewer.vue:574-615; pkg:src/components/_MPdfPage.vue:251-305; pkg:src/__tests__/MPdfViewer.test.ts:143-185).
- Exposed methods via template ref: `pdf` (`PdfState`), `goToPage(p)`, `setZoom(z)`, `search(q)`, `undo()` (source: pkg:src/components/MPdfViewer.vue:813-819).

## Styling

- Chrome uses `bg-surface-container`, `bg-surface-container-highest` for page backdrop and inputs, `bg-inverse-surface` for the scroll page pill, and `bg-primary-container` for the annotate FAB (source: pkg:src/components/MPdfViewer.vue:840-1082).
- Search hits tint with `--color-tertiary` (30%) and current hit with `--color-primary` (45%); highlights use `mix-blend-mode: multiply; opacity: 0.45` (source: pkg:src/components/MPdfViewer.vue:1223-1252).
- Because `.m3-pdf-scroller` is `absolute inset-0` inside `.flex-1`, the root `<MPdfViewer>` MUST have an explicit height (for example `class="h-[640px]"` or `class="flex-1"` inside a sized flex parent) or it will collapse to 0px tall (inferred from source: pkg:src/components/MPdfViewer.vue:987-990; pkg:src/__tests__/MPdfViewer.test.ts:198-206).
- **Root contract**: `inheritAttrs: false` with `$attrs` bound on one root `<div role="region" class="m3-pdf bg-surface-container text-on-surface">` (aria-label = document title or `locale.pdfViewer`). Its base-layer rule (`@layer base`) is `position: relative; display: flex; flex-direction: column; overflow: hidden`, so your own utility classes (`absolute inset-0`, `hidden`, `h-full`) win over it; the toolbar is `h-16 shrink-0` and the body is `min-h-0 flex-1`, so the viewer fills whatever height you give the root (source: pkg:src/components/MPdfViewer.vue:112; pkg:src/components/MPdfViewer.vue:834-841; pkg:src/components/MPdfViewer.vue:918; pkg:src/components/MPdfViewer.vue:1190-1200).

## Accessibility

- Root has `role="region"` and an `aria-label` set to the document title or `locale.pdfViewer`; toolbar buttons, page field, search input, thumbnails, outline items, color swatches, and ink widths carry localized `aria-label`s, `aria-pressed`, `aria-current="page"`, and `aria-live="polite"` on search match count (source: pkg:src/components/MPdfViewer.vue:834-1127).
- Keyboard shortcuts: `Ctrl/Cmd+F` opens search, `PageUp`/`PageDown` step pages, `Ctrl/Cmd+Z` undoes annotations, `Delete`/`Backspace` deletes selected annotation, `Escape` closes cards/search/annotation mode (source: pkg:src/components/MPdfViewer.vue:717-750).

## SSR / Nuxt

- SSR caveats: `usePdf` immediately returns when `typeof window === 'undefined'`, and `coarse` checks `typeof window !== 'undefined'`; on the server `MPdfViewer` renders only the toolbar shell and `#empty` slot without loading `pdfjs-dist` (source: pkg:src/components/MPdfViewer.vue:681; pkg:src/composables/usePdf.ts:192-195).
- Nuxt: `@m3ui-vue/nuxt` auto-imports `<MPdfViewer>` from `@m3ui-vue/m3ui-vue/pdf` only when `pdfjs-dist` is installed; call `setPdfWorker()` in a client plugin for off-thread parsing (source: nuxt:dist/module.mjs:7-17; nuxt:dist/module.mjs:58-63; pkg:src/composables/usePdf.ts:106-124).
- Client-only work is confined to `onMounted` (wheel listener, `ResizeObserver`, `fullscreenchange`) and to `usePdf`, which does nothing when `window` is undefined, so the server and the first client render match (toolbar plus `#empty`/blank body) and no `<ClientOnly>` is needed; `pdfjs-dist` is loaded with a dynamic `import()` on the first document, so it stays out of the initial bundle (source: pkg:src/components/MPdfViewer.vue:773-803; pkg:src/composables/usePdf.ts:114-121; pkg:src/composables/usePdf.ts:192-195).
- In Nuxt the worker is not set up for you (`mapWorker` is MapLibre-only): call `setPdfWorker(workerUrl)` from a client plugin, with `import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'`, or pass `worker-src`; otherwise `loadPdfjs` imports the worker on the main thread (source: pkg:src/composables/usePdf.ts:58-61; pkg:src/composables/usePdf.ts:106-121; nuxt:dist/module.mjs:74-88).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MPdfViewer } from '@m3ui-vue/m3ui-vue/pdf'
</script>

<template>
  <MPdfViewer src="/docs/packing-list.pdf" class="h-[600px] rounded-xl" />
</template>
```

### Typical: worker setup, v-model page/zoom, and #empty upload state

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MPdfViewer, setPdfWorker } from '@m3ui-vue/m3ui-vue/pdf'

type PdfZoom = NonNullable<InstanceType<typeof MPdfViewer>['$props']['zoom']>

// Configure once in app startup or before loading a file
setPdfWorker('/pdf.worker.min.mjs')

const file = ref<File | null>(null)
const inputRef = ref<HTMLInputElement>()
const page = ref(1)
const zoom = ref<PdfZoom>('fit-width')

function onFileChange(e: Event) {
  file.value = (e.target as HTMLInputElement).files?.[0] ?? null
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <input ref="inputRef" type="file" accept="application/pdf" class="hidden" @change="onFileChange" />
    <MPdfViewer v-model:page="page" v-model:zoom="zoom" :src="file" class="h-[640px] rounded-xl">
      <template #empty>
        <div class="flex flex-col items-center gap-3 text-center">
          <p class="text-body-large text-on-surface-variant">Select a manifest PDF to inspect</p>
          <MButton variant="tonal" icon="upload_file" @click="inputRef?.click()">Open PDF</MButton>
        </div>
      </template>
    </MPdfViewer>
  </div>
</template>
```

### Advanced: annotations, custom toolbar action, and template ref controls

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MIconButton } from '@m3ui-vue/m3ui-vue'
import { MPdfViewer } from '@m3ui-vue/m3ui-vue/pdf'

type PdfAnnotation = NonNullable<InstanceType<typeof MPdfViewer>['$props']['annotations']>[number]

const viewerRef = ref<InstanceType<typeof MPdfViewer>>()
const annotations = ref<PdfAnnotation[]>([])
const sidebar = ref<'thumbnails' | 'outline' | null>(null)

function jumpToFirstFlagged() {
  const first = annotations.value[0]
  if (first) viewerRef.value?.goToPage(first.page)
}
</script>

<template>
  <MPdfViewer
    ref="viewerRef"
    v-model:annotations="annotations"
    v-model:sidebar="sidebar"
    src="/docs/customs-invoice.pdf"
    title="Customs Invoice #8841"
    annotate
    author="Operator"
    class="h-[720px] rounded-xl"
  >
    <template #actions>
      <MIconButton
        v-if="annotations.length"
        icon="bookmark"
        label="Jump to first annotation"
        @click="jumpToFirstFlagged"
      />
    </template>
  </MPdfViewer>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const page = ref(1)
</script>

<template>
  <MPdfViewer v-model:page="page" src="/docs/waybill.pdf" class="h-[640px] rounded-xl" />
</template>
```

## Pitfalls

- Without an explicit height (`h-[640px]`, `h-full`, or `flex-1` inside a bounded flex column), `<MPdfViewer>` collapses to zero height because `.m3-pdf-scroller` is `absolute inset-0` (inferred from source: pkg:src/components/MPdfViewer.vue:987-990).
- If neither `setPdfWorker()` nor `workerSrc` is configured, `loadPdfjs()` imports `pdfjs-dist/build/pdf.worker.min.mjs` directly on the main thread, which can freeze the UI while parsing large PDFs (source: pkg:src/composables/usePdf.ts:58-61; pkg:src/composables/usePdf.ts:114-123).
- When `inkWidths` has multiple items (`[1, 2, 4, 8]`), the initial pen width is `inkWidths[1]` (`2` pt), not `inkWidths[0]` (source: pkg:src/components/MPdfViewer.vue:552).
- Annotations live solely in `v-model:annotations` JSON; `download()` and `print()` export the original PDF bytes without baking highlights, notes, or ink strokes into the PDF (source: pkg:src/components/MPdfViewer.vue:84; pkg:src/composables/usePdf.ts:372-415).
- Remote PDF URLs are subject to browser CORS restrictions when fetched by `pdf.js` (inferred from source: pkg:src/composables/usePdf.ts:203-208).
- A note without text is announced by screen readers as the English word "Note": the fallback name of the note marker is hardcoded and does not come from the locale, as of 1.13.0. Give notes text, or accept the English name (source: pkg:src/components/_MPdfPage.vue:449).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/pdf/MPdfViewer.vue and https://m3ui.dev/components/pdf/mpdfviewer
- Used by example apps: `files` (https://m3ui.dev/examples/files).
