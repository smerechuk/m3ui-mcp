---
name: usePdf
kind: composable
entry: "@m3ui-vue/m3ui-vue/pdf"
nuxt: { autoImport: true, name: useM3Pdf }
ssr: caveats
since: "1.3.0"
related: [MPdfViewer, setPdfWorker, MDialog, MProgressBar, MTextField]
keywords: [pdf, pdfjs, pdf.js, pdf viewer, pdf thumbnail, pdf search, pdf outline, pdf password, pdf download, pdf print, pdf pages, document preview, podgląd pdf, miniatura pdf, wyszukiwanie w pdf, spis treści, hasło do pdf, pobieranie pdf, drukowanie pdf, strony dokumentu]
sources:
  - "pkg:src/composables/usePdf.ts"
  - "pkg:src/components/MPdfViewer.vue"
  - "pkg:src/__tests__/usePdf.test.ts"
  - "pkg:src/pdf.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/composables/usePdf.vue"
  - "docs@b784151:src/examples/files/components/Thumb.vue"
  - "https://m3ui.dev/composables/usepdf.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

Loads a PDF with pdf.js (from a URL, bytes or a `File` / `Blob`) and exposes loading state, password flow, pages and their sizes, outline, metadata, text search, thumbnails, download and print; it reloads when `src` changes (source: pkg:src/composables/usePdf.ts:141-152; pkg:src/composables/usePdf.ts:425).

## Usage

- Use it for a viewer of your own, a thumbnail grid or a search over documents; `MPdfViewer` is built on it (source: pkg:src/composables/usePdf.ts:141-145; pkg:src/components/MPdfViewer.vue:182).
- Signature: `usePdf(src, options?)`; `src` is a value, ref or getter of `PdfSource` (`string | URL | Uint8Array | ArrayBuffer | Blob`), or `null` / `undefined` for nothing (source: pkg:src/composables/usePdf.ts:9-10; pkg:src/composables/usePdf.ts:152).
- Options: `password` (a value, ref or getter, tried first), `withCredentials` (cookies for a cross-origin URL), `workerSrc` (the worker URL; otherwise `setPdfWorker`) (source: pkg:src/composables/usePdf.ts:52-63).
- Needs `pdfjs-dist` installed (optional peer) and, for non-blocking parsing, a worker: see `setPdfWorker` (source: pkg:src/components/MPdfViewer.vue:86).

## Returns

| Field | Meaning |
|---|---|
| `doc`, `pdfjs` | The pdf.js document proxy (shallow ref) and the `pdfjs-dist` module, once loaded (source: pkg:src/composables/usePdf.ts:65-69) |
| `loading`, `progress`, `error` | Loading flag; download progress 0 to 1 (0 while the size is unknown); the `Error` if loading failed (source: pkg:src/composables/usePdf.ts:70-73) |
| `needsPassword`, `wrongPassword`, `submitPassword(pw)` | Encrypted file flow: show a prompt, call `submitPassword`; `wrongPassword` is true after a wrong try (source: pkg:src/composables/usePdf.ts:74-78) |
| `numPages`, `pageSizes`, `outline`, `metadata` | Page count; each page's `{ width, height }` in PDF points at zoom 1; outline tree resolved to pages; title, author and dates (source: pkg:src/composables/usePdf.ts:79-86) |
| `getPage(n)`, `pageText(n)`, `resolveDest(dest)` | pdf.js page proxy; the page's indexed text with item offsets; a link destination to `{ page, top? }` (source: pkg:src/composables/usePdf.ts:87-95) |
| `search(query, opts?)` | Matches `{ page, index, start, end, context }` over all pages; accents are always ignored and case too, unless `caseSensitive` (the JSDoc says both are switched by it, the code folds accents either way: pkg:src/composables/usePdf.ts:127-135); `signal` aborts (source: pkg:src/composables/usePdf.ts:23-33; pkg:src/composables/usePdf.ts:90-91; pkg:src/composables/usePdf.ts:333-340) |
| `thumbnail(page, width?)` | Object URL of a PNG, `width` CSS px (default 160), cached per page and width (source: pkg:src/composables/usePdf.ts:92-93; pkg:src/composables/usePdf.ts:351-370) |
| `getData()`, `download(name?)`, `print()` | The file's bytes; saves the file; opens the print dialog (source: pkg:src/composables/usePdf.ts:96-101) |

## Lifecycle and SSR

- Nothing loads on the server: `load` returns early when `window` is undefined, and pdf.js is imported dynamically in the browser. `doc` stays `null` there (source: pkg:src/composables/usePdf.ts:192-195; pkg:src/composables/usePdf.ts:114-124).
- It watches `src` immediately; a new source cancels the old load (a generation counter), destroys the old loading task, revokes thumbnail URLs and clears pages, outline and metadata; `null` clears everything (source: pkg:src/composables/usePdf.ts:171-189; pkg:src/composables/usePdf.ts:425; pkg:src/__tests__/usePdf.test.ts:78-93).
- Cleanup via `onScopeDispose` when there is a current effect scope (component setup or `effectScope`): it bumps the generation and resets (source: pkg:src/composables/usePdf.ts:427-432).
- Hydration: the `src` watcher is immediate, so on the client `load()` already sets `loading = true` during `setup` (before the first `await`), while on the server it stays `false` and `doc` is `null`. A template that renders a spinner or skeleton from `loading` therefore differs between the server HTML and the first client render: show it only after mount (a `mounted` flag) or inside `<ClientOnly>` (source: pkg:src/composables/usePdf.ts:187-196; pkg:src/composables/usePdf.ts:425).
- Nuxt: auto-imported as `useM3Pdf`, only when `pdfjs-dist` can be resolved (source: nuxt:dist/module.mjs:7-18; nuxt:dist/module.mjs:64-69).

## Behavior

- Loading order: pdf.js and its worker, then the document; `pageSizes` starts as the first page's size for every page and each page's own size is read in the background (published in batches), so a mixed-size document lays out correctly after a moment; outline and metadata are read after `doc` is set (source: pkg:src/composables/usePdf.ts:196-239; pkg:src/composables/usePdf.ts:241-258; pkg:src/__tests__/usePdf.test.ts:33-44).
- Bytes (`Uint8Array`, `ArrayBuffer`) are copied before pdf.js gets them, because it transfers the buffer to its worker; your original stays usable (source: pkg:src/composables/usePdf.ts:205-206).
- Password: pdf.js asks; `needsPassword` turns true, `submitPassword(pw)` answers; a wrong one sets `wrongPassword` and asks again (source: pkg:src/composables/usePdf.ts:212-217; pkg:src/composables/usePdf.ts:417-423; pkg:src/__tests__/usePdf.test.ts:62-76).
- Search: each page's text is its text items joined, with a space after items that end a line, so a phrase broken across lines is still found; folding keeps one character per character so `start`/`end` index the page text; `context` is up to 40 characters each side with an ellipsis (source: pkg:src/composables/usePdf.ts:126-135; pkg:src/composables/usePdf.ts:312-349; pkg:src/__tests__/usePdf.test.ts:46-60).
- `pageText` is cached per page (a `Map` of promises) until the document changes (source: pkg:src/composables/usePdf.ts:312-331).
- `thumbnail` renders the page to a canvas at the device pixel ratio (max 2) and caches the object URL for `page@width`; URLs are revoked when the document changes (source: pkg:src/composables/usePdf.ts:171-173; pkg:src/composables/usePdf.ts:351-370).
- `resolveDest` takes a destination name or an explicit array and returns `{ page, top? }` (1-based page), or `null` when it cannot be resolved (source: pkg:src/composables/usePdf.ts:260-275; pkg:src/__tests__/usePdf.test.ts:95-101).
- `download` names the file from `fileName`, a `File`'s name, a `.pdf` file name in the URL, or the title (default `document.pdf`); `print` opens the blob in a hidden iframe and prints it, falling back to a new tab (source: pkg:src/composables/usePdf.ts:383-415).
- `getPage` and `getData` throw `No document loaded` before `doc` is set (source: pkg:src/composables/usePdf.ts:306-310; pkg:src/composables/usePdf.ts:372-376).

## Examples

### Minimal: page count and title

```vue
<script setup lang="ts">
import { usePdf } from '@m3ui-vue/m3ui-vue/pdf'

const props = defineProps<{ src: string }>()
const pdf = usePdf(() => props.src)
</script>

<template>
  <p v-if="pdf.loading.value">Ładowanie… {{ Math.round(pdf.progress.value * 100) }}%</p>
  <p v-else-if="pdf.error.value" role="alert">Nie udało się wczytać pliku.</p>
  <p v-else-if="pdf.doc.value">{{ pdf.metadata.value.title ?? 'Dokument' }}: {{ pdf.numPages.value }} str.</p>
</template>
```

### Typical: a password prompt, thumbnail of page 1 and a download button

```vue
<script setup lang="ts">
import { ref, watch } from 'vue'
import { MButton, MTextField } from '@m3ui-vue/m3ui-vue'
import { usePdf } from '@m3ui-vue/m3ui-vue/pdf'

const props = defineProps<{ src: string | File }>()
const pdf = usePdf(() => props.src)
const password = ref('')
const cover = ref<string | null>(null)

// Render the first page once the document is there (the URL is revoked by usePdf when the document changes)
watch(pdf.doc, async (doc) => {
  cover.value = doc ? await pdf.thumbnail(1, 160) : null
})
</script>

<template>
  <form v-if="pdf.needsPassword.value" class="flex flex-col gap-2" @submit.prevent="pdf.submitPassword(password)">
    <MTextField v-model="password" type="password" label="Hasło do pliku" :error="pdf.wrongPassword.value" error-label="Nieprawidłowe hasło" />
    <MButton type="submit">Otwórz</MButton>
  </form>
  <div v-else-if="pdf.doc.value" class="flex items-center gap-3">
    <img v-if="cover" :src="cover" alt="Pierwsza strona" class="h-32 rounded" />
    <MButton variant="tonal" @click="pdf.download()">Pobierz</MButton>
    <MButton variant="text" @click="pdf.print()">Drukuj</MButton>
  </div>
</template>
```

### Advanced: search across the document with page jumps

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSearchField, MList, MListItem } from '@m3ui-vue/m3ui-vue'
import { usePdf, type PdfSearchMatch } from '@m3ui-vue/m3ui-vue/pdf'

const props = defineProps<{ src: string }>()
const emit = defineEmits<{ goto: [page: number] }>()
const pdf = usePdf(() => props.src)

const hits = ref<PdfSearchMatch[]>([])
let controller: AbortController | null = null

async function run(query: string) {
  controller?.abort()
  controller = new AbortController()
  hits.value = await pdf.search(query, { signal: controller.signal })
}
</script>

<template>
  <MSearchField placeholder="Szukaj w dokumencie" @search="run" />
  <MList>
    <MListItem
      v-for="m in hits"
      :key="`${m.page}-${m.index}`"
      :title="m.context"
      :subtitle="`Strona ${m.page}`"
      clickable
      @click="emit('goto', m.page)"
    />
  </MList>
</template>
```

### Scenario: preview of a document PDF in the admin panel

A manager previews a PDF that your own API serves. The viewer is the ready component, which uses `usePdf` inside; its `loaded` event carries the pdf.js document, so the heading gets the page count without loading the file a second time.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPdfViewer } from '@m3ui-vue/m3ui-vue/pdf'

// `url` is supplied by the caller; no document address is built here
defineProps<{ url: string }>()
const pages = ref(0)
</script>

<template>
  <section class="flex flex-col gap-2">
    <h2 class="text-title-medium">Podgląd dokumentu <span v-if="pages">({{ pages }} str.)</span></h2>
    <MPdfViewer :src="url" class="h-[70vh]" @loaded="(doc) => (pages = doc.numPages)" />
  </section>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{ src: string }>()
const pdf = useM3Pdf(() => props.src)
</script>

<template>
  <p v-if="pdf.doc.value">{{ pdf.numPages.value }} str.</p>
</template>
```

## Pitfalls

- Set a worker (`setPdfWorker` or the `workerSrc` option), or pdf.js parses on the main thread and a big file blocks the page (source: pkg:src/composables/usePdf.ts:57-61).
- On the server `doc` is always `null`, so render PDF-dependent markup behind `v-if="pdf.doc.value"` or inside `ClientOnly` to avoid hydration mismatches (source: pkg:src/composables/usePdf.ts:192-195).
- `pageSizes` is approximate at first (every page equals page 1) and settles in the background; a viewer that must not jump should read it reactively (source: pkg:src/composables/usePdf.ts:80-84; pkg:src/composables/usePdf.ts:227-231).
- Thumbnails are object URLs owned by the composable: do not revoke them, and do not keep them after `src` changes (they are revoked on reset) (source: pkg:src/composables/usePdf.ts:171-173).
- `search` reads text layers only: a scanned PDF without text returns no matches (inferred from source: pkg:src/composables/usePdf.ts:316-326).
- `print` and `download` build a blob from `getData()`, the document's bytes as pdf.js holds them; for an encrypted file the copy may still be encrypted and the browser's own viewer may ask for the password again (not verified here), and some browsers need a user gesture (inferred from source: pkg:src/composables/usePdf.ts:372-415).
- `pageText(n)`, `thumbnail(n)` and `search()` need `doc`: before it is set they reject with `No document loaded`, and the rejected promise stays in the per-document cache (`texts` / `thumbs`) until the next reset, so a later call for the same page keeps failing. Call them only after `doc.value` is set (for example in a `watch` on `doc`) (source: pkg:src/composables/usePdf.ts:306-310; pkg:src/composables/usePdf.ts:312-331; pkg:src/composables/usePdf.ts:351-369).
- The pdf.js module and its worker setting are loaded once per page: `loadPdfjs` keeps the first promise, so a `workerSrc` option passed by a later `usePdf` call is ignored. Set the worker once with `setPdfWorker()` before the first load (source: pkg:src/composables/usePdf.ts:104-124).
- Creating the composable inside a function, not setup, leaves it without scope cleanup (source: pkg:src/composables/usePdf.ts:427-432).
- Passing a plain `string` loads one document; pass a ref or getter if the source changes (source: pkg:src/composables/usePdf.ts:425).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/composables/usePdf.vue ; site: https://m3ui.dev/composables/usepdf.
- Example app `files` renders a PDF's first page as a thumbnail with this composable: https://m3ui.dev/examples/files.
