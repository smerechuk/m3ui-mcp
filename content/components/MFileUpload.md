---
name: MFileUpload
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFileUpload }
related: [MImageCropper, MIconButton, MSpinner, MProgressBar, MButton]
keywords: [file upload, dropzone, drag and drop, file picker, preview, upload progress, przesyłanie plików, wgrywanie pliku, strefa upuszczania, podgląd zdjęcia, załącznik]
sources:
  - "pkg:src/components/MFileUpload.vue:1-336"
  - "pkg:src/__tests__/MFileUpload.test.ts:21-78"
  - "pkg:src/composables/useLocale.ts:38-41"
  - "pkg:src/composables/useLocale.ts:678-681"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:800-802"
  - "lib@63e26b0:CHANGELOG.md:834-836"
  - "docs@a6d865f:src/pages/components/utility/MFileUpload.vue"
  - "pkg:src/styles/theme.css:55"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MFileUpload` provides a click-and-drop file selection zone with image thumbnails, formatted file sizes, per-file upload progress bars, and status indicators (`pending`, `uploading`, `done`, `error`) (source: pkg:src/components/MFileUpload.vue:24-30; pkg:src/components/MFileUpload.vue:284-318). It handles client-side file selection and preview lifecycle only; your code drives actual HTTP uploads and updates each `UploadFile`'s `status` and `progress` (source: pkg:src/components/MFileUpload.vue:155-179).

## Usage

### When to use

- Uploading packing photos, damaged-parcel evidence, CSV/XML imports, or user avatars (optionally feeding the selected `File` into `MImageCropper`) (source: pkg:src/components/MFileUpload.vue:155-179; lib@63e26b0:CHANGELOG.md:420).
- Tracking per-file upload progress or errors in place by mutating `entry.status` and `entry.progress` on the reactive objects emitted by `@select` or bound via `v-model` (source: pkg:src/components/MFileUpload.vue:166-174; pkg:src/__tests__/MFileUpload.test.ts:22-33).

### When not to use

- Cropping or rotating a selected image before upload: pair `MFileUpload` with `MImageCropper`.
- Simple inline trigger without a drop zone or file list: trigger a hidden `<input type="file">` from an `MButton`.

## Anatomy and variants

- Drop zone (`div role="button"`, `min-h-[160px]`, dashed `outline-variant` border, `surface-container-lowest` background, highlighted with `primary` while dragging, `error` border when invalid): displays a `cloud_upload` / `downloading` `MIcon`, `#dropzone` (defaulting to `dropText` + `selectText`, plus `accept` and `maxSize` hints), and opens a hidden `<input type="file">` on click, Enter or Space (source: pkg:src/components/MFileUpload.vue:220-263; pkg:src/components/MFileUpload.vue:265-274).
- File list (`TransitionGroup`): each `UploadFile` row renders a `40x40` thumbnail (`<img>` when `entry.preview` exists, otherwise a `description` `MIcon`), the truncated filename, formatted size (`B`, `KB`, `MB`), an inline primary progress bar when `status === 'uploading'`, a status indicator (`MSpinner`, `check_circle`, or `error`), and a remove `MIconButton` (source: pkg:src/components/MFileUpload.vue:279-318).
- `#actions` slot: right-aligned row rendered below the list only while `files.length > 0`, receiving `{ files, clear }` (source: pkg:src/components/MFileUpload.vue:320-322; pkg:src/__tests__/MFileUpload.test.ts:57-69).
- Controlled vs uncontrolled: bind `v-model` (`modelValue` / `update:modelValue`) to own the `UploadFile[]` array from the parent; omit it and the component manages its internal list while still exposing `files` and `clear()` via template ref. Controlled means `modelValue !== undefined` (source: pkg:src/components/MFileUpload.vue:87-94; pkg:src/components/MFileUpload.vue:206-213).
- Form validation props: `required`, `rules`, `validateOn`, `validateDebounce`, `error` (boolean or message), `errorLabel` and `name` (the `name` goes on the hidden input). An error message is shown under the zone with `role="alert"` (source: pkg:src/components/MFileUpload.vue:53-65; pkg:src/components/MFileUpload.vue:114-134; pkg:src/components/MFileUpload.vue:276).

## Behavior

- Filtering: dropped or picked files are filtered by `accept` (extension like `.png`, wildcard MIME like `image/*`, or exact MIME type) and `maxSize` (bytes); rejected files are silently omitted (source: pkg:src/components/MFileUpload.vue:136-147; pkg:src/components/MFileUpload.vue:155-161).
- Single vs multiple: with `multiple` = `false` (default), accepting new files replaces the list with the first valid file; if all dropped/picked files are rejected, the existing file is kept intact. With `multiple`, new files are appended (source: pkg:src/components/MFileUpload.vue:177; lib@63e26b0:CHANGELOG.md:835).
- Reactive entries: each accepted file is wrapped with `reactive()` (`{ file, id: crypto.randomUUID(), progress: 0, status: 'pending', preview }`), so mutating `entry.status` or `entry.progress` inside a `@select` handler immediately updates the rendered row (source: pkg:src/components/MFileUpload.vue:166-174; pkg:src/__tests__/MFileUpload.test.ts:22-33).
- Preview URL cleanup: image files (`file.type.startsWith('image/')`) get a `URL.createObjectURL(file)` preview; preview URLs are revoked via `URL.revokeObjectURL` whenever an entry leaves `files` (remove button, `clear()`, or a parent `v-model` update), and on unmount when uncontrolled (source: pkg:src/components/MFileUpload.vue:98-109; pkg:src/__tests__/MFileUpload.test.ts:47-55).
- Events: `@select` fires with the newly accepted `UploadFile[]` (which may be `[]` if all files were rejected); `@remove` fires with the removed `UploadFile` when a row's remove button is clicked; `@blur` fires when focus leaves the zone (source: pkg:src/components/MFileUpload.vue:73-78; pkg:src/components/MFileUpload.vue:131-134; pkg:src/components/MFileUpload.vue:177-196).
- After a pick, the native input's value is reset, so choosing the same file again fires a new `change` (source: pkg:src/components/MFileUpload.vue:187-191).

## Styling

- Drop zone and file rows use M3 surface and outline tokens (`border-outline-variant`, `bg-surface-container-lowest`, `bg-surface-container`, `bg-primary-container/20`, `text-success`, `text-error`) (source: pkg:src/components/MFileUpload.vue:227-236; pkg:src/components/MFileUpload.vue:287-314).
- Root wrapper is a single `flex flex-col gap-3` `<div>`; fallthrough classes apply to the outer wrapper (source: pkg:src/components/MFileUpload.vue:217).
- `text-success` for a finished row uses the library's `success` colour role; the palette has `--color-success` but no `warning` role (source: pkg:src/components/MFileUpload.vue:313; pkg:src/styles/theme.css:55).
- Override `#dropzone` to customize the icon/text prompt inside the drop box while preserving click and drag-and-drop handlers (source: pkg:src/components/MFileUpload.vue:251-262).

## Accessibility

- The zone is `role="button"` with `tabindex="0"` (`-1` when disabled), `aria-disabled`, `aria-invalid` and `aria-describedby` for the error; Enter and Space open the file dialog, so keyboard users can reach it without extra controls (source: pkg:src/components/MFileUpload.vue:220-245).
- The zone has no accessible name beyond its text content (`dropText` + `selectText`); keep those texts meaningful when you override them or the `#dropzone` slot (source: pkg:src/components/MFileUpload.vue:251-262).
- Uses `MIconButton` for removing files, named via `removeLabel` or `locale.remove` (source: pkg:src/components/MFileUpload.vue:316).
- Locale keys used: `dropText`, `selectText`, `maxSizePrefix`, `remove` (source: pkg:src/composables/useLocale.ts:38-41; pkg:src/composables/useLocale.ts:678-681).

## SSR / Nuxt

- Safe under SSR: `URL.createObjectURL`, `URL.revokeObjectURL` and `crypto.randomUUID` are only called inside client event handlers and cleanup watchers, never at setup or render (source: pkg:src/components/MFileUpload.vue:98-109; pkg:src/components/MFileUpload.vue:155-179).
- `crypto.randomUUID` exists only in secure contexts (HTTPS or localhost): on a plain-HTTP intranet address a selected file throws in `processFiles` and nothing is added (inferred from source: pkg:src/components/MFileUpload.vue:169).
- Auto-imported in Nuxt as `<MFileUpload>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MFileUpload } from '@m3ui-vue/m3ui-vue'

type SelectedFiles = Parameters<NonNullable<InstanceType<typeof MFileUpload>['$props']['onSelect']>>[0]

function onSelect(files: SelectedFiles) {
  console.log('Selected:', files.map((f) => f.file.name))
}
</script>

<template>
  <MFileUpload accept="image/*" @select="onSelect" />
</template>
```

### Typical: progress tracking and actions slot

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFileUpload, MButton } from '@m3ui-vue/m3ui-vue'

type UploadEntry = InstanceType<typeof MFileUpload>['files'][number]

const queue = ref<UploadEntry[]>([])

async function uploadAll() {
  for (const entry of queue.value) {
    if (entry.status === 'done') continue
    entry.status = 'uploading'
    entry.progress = 50
    await new Promise((r) => setTimeout(r, 300))
    entry.progress = 100
    entry.status = 'done'
  }
}
</script>

<template>
  <MFileUpload
    v-model="queue"
    multiple
    accept=".pdf,.png,.jpg"
    :max-size="5 * 1024 * 1024"
  >
    <template #actions="{ clear }">
      <MButton variant="text" @click="clear">Clear all</MButton>
      <MButton icon="cloud_upload" @click="uploadAll">Upload</MButton>
    </template>
  </MFileUpload>
</template>
```

### Advanced: parcel damage photos with ref clear()

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFileUpload, MButton } from '@m3ui-vue/m3ui-vue'

type UploadEntry = InstanceType<typeof MFileUpload>['files'][number]

const uploader = ref<{ clear: () => void; files: UploadEntry[] } | null>(null)

async function handleSelect(accepted: UploadEntry[]) {
  for (const entry of accepted) {
    entry.status = 'uploading'
    entry.progress = 65
    await new Promise((r) => setTimeout(r, 400))
    entry.progress = 100
    entry.status = 'done'
  }
}
</script>

<template>
  <MFileUpload
    ref="uploader"
    multiple
    accept="image/*"
    :max-size="10 * 1024 * 1024"
    drop-text="Upuść zdjęcia szkody lub"
    select-text="wybierz z urządzenia"
    max-size-prefix="Maks."
    remove-label="Usuń zdjęcie"
    @select="handleSelect"
  >
    <template #actions="{ files }">
      <MButton variant="outlined" @click="uploader?.clear()">
        Wyczyść ({{ files.length }})
      </MButton>
    </template>
  </MFileUpload>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const files = ref([])
</script>

<template>
  <MFileUpload
    v-model="files"
    accept=".csv"
    drop-text="Przeciągnij plik CSV lub"
    select-text="przeglądaj"
  />
</template>
```

## Pitfalls

- Oversized or wrong-type files are silently dropped with no built-in message; compare the files you offered with `@select`'s array (it can be `[]`), or use `rules` / `error` to show your own text (source: pkg:src/components/MFileUpload.vue:155-179; pkg:src/components/MFileUpload.vue:53-59).
- `accept` matching checks `.ext` suffixes, `type/*`, or exact `file.type`; browsers sometimes leave `file.type` empty on drag-and-drop for uncommon extensions, so prefer explicit extensions (e.g. `.csv,.xlsx`) when matching non-media files (inferred from source: pkg:src/components/MFileUpload.vue:140-147).
- `maxSize` applies per file; there is no total-size or file-count limit with `multiple` (source: pkg:src/components/MFileUpload.vue:159; pkg:src/components/MFileUpload.vue:177).
- With `v-model` bound, unmounting `MFileUpload` intentionally does **not** revoke `entry.preview` URLs because the parent still owns the array; if you discard the bound array elsewhere without clearing `MFileUpload` first, revoke `entry.preview` yourself (source: pkg:src/components/MFileUpload.vue:105-109).
- The drag highlight listens to `dragenter`, `dragover` and `dragleave` on the zone itself, and `dragleave` also fires when the pointer moves onto the icon or text inside it, so the highlight can flicker while dragging over those children (inferred from source: pkg:src/components/MFileUpload.vue:241-244).
- A file dropped on the page outside the zone is handled by the browser (it opens the file) unless your app prevents the default `drop` on `window`; the component only prevents it inside the zone (source: pkg:src/components/MFileUpload.vue:241-244).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/utility/MFileUpload.vue; site: https://m3ui.dev/components/utility/mfileupload.
- Used by example apps: `photo` (https://m3ui.dev/examples).
