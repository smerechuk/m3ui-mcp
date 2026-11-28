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
  - "pkg:src/components/MFileUpload.vue:1-273"
  - "pkg:src/__tests__/MFileUpload.test.ts:21-78"
  - "pkg:src/composables/useLocale.ts:38-41"
  - "pkg:src/composables/useLocale.ts:652-655"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:657-659"
  - "lib@9a05736:CHANGELOG.md:691-693"
  - "docs@51b7fdc:src/pages/components/utility/MFileUpload.vue"
verified: { by: "B5", at: "2026-11-28", method: "source-read" }
---

## Summary

`MFileUpload` provides a click-and-drop file selection zone with image thumbnails, formatted file sizes, per-file upload progress bars, and status indicators (`pending`, `uploading`, `done`, `error`) (source: pkg:src/components/MFileUpload.vue:3-12; pkg:src/components/MFileUpload.vue:21-27). It handles client-side file selection and preview lifecycle only; your code drives actual HTTP uploads and updates each `UploadFile`'s `status` and `progress` (source: pkg:src/components/MFileUpload.vue:4; pkg:src/components/MFileUpload.vue:122-133).

## Usage

### When to use

- Uploading packing photos, damaged-parcel evidence, CSV/XML imports, or user avatars (optionally feeding the selected `File` into `MImageCropper`) (source: pkg:src/components/MFileUpload.vue:3-4; lib@9a05736:CHANGELOG.md:277).
- Tracking per-file upload progress or errors in place by mutating `entry.status` and `entry.progress` on the reactive objects emitted by `@select` or bound via `v-model` (source: pkg:src/components/MFileUpload.vue:122-133; pkg:src/__tests__/MFileUpload.test.ts:22-33).

### When not to use

- Cropping or rotating a selected image before upload: pair `MFileUpload` with `MImageCropper`.
- Simple inline trigger without a drop zone or file list: trigger a hidden `<input type="file">` from an `MButton`.

## Anatomy and variants

- Drop zone (`min-h-[160px]`, dashed `outline-variant` border, `surface-container-lowest` background, highlighted with `primary` while dragging): displays a `cloud_upload` / `downloading` `MIcon`, `#dropzone` (defaulting to `dropText` + `selectText`, plus `accept` and `maxSize` hint), and triggers a hidden `<input type="file">` on click (source: pkg:src/components/MFileUpload.vue:171-213).
- File list (`TransitionGroup`): each `UploadFile` row renders a `40x40` thumbnail (`<img>` when `entry.preview` exists, otherwise a `description` `MIcon`), filename, formatted size (`B`, `KB`, `MB`), an inline primary progress bar when `status === 'uploading'`, a status indicator (`MSpinner`, `check_circle`, or `error`), and a remove `MIconButton` (source: pkg:src/components/MFileUpload.vue:216-255).
- `#actions` slot: right-aligned row rendered below the list only while `files.length > 0`, receiving `{ files, clear }` (source: pkg:src/components/MFileUpload.vue:257-259; pkg:src/__tests__/MFileUpload.test.ts:57-69).
- Controlled vs uncontrolled: bind `v-model` (`modelValue` / `update:modelValue`) to own the `UploadFile[]` array from the parent; omit it and the component manages its internal list while still exposing `files` and `clear()` via template ref (source: pkg:src/components/MFileUpload.vue:68-76; pkg:src/components/MFileUpload.vue:161).

## Behavior

- Validation: the internal file handler filters dropped or picked files by `accept` (extension like `.png`, wildcard MIME like `image/*`, or exact MIME type) and `maxSize` (bytes); rejected files are silently omitted (source: pkg:src/components/MFileUpload.vue:95-120).
- Single vs multiple: with `multiple` = `false` (default), accepting new files replaces the list with the first valid file; if all dropped/picked files are rejected, the existing file is kept intact (source: pkg:src/components/MFileUpload.vue:134-137; lib@9a05736:CHANGELOG.md:692).
- Reactive entries: each accepted file is wrapped with `reactive()` (`{ file, id: crypto.randomUUID(), progress: 0, status: 'pending', preview }`), so mutating `entry.status` or `entry.progress` inside a `@select` handler immediately updates the rendered row (source: pkg:src/components/MFileUpload.vue:122-133; pkg:src/__tests__/MFileUpload.test.ts:22-33).
- Preview URL cleanup: image files (`file.type.startsWith('image/')`) get a `URL.createObjectURL(file)` preview; preview URLs are automatically revoked via `URL.revokeObjectURL` whenever an entry leaves `files` (via remove button, `clear()`, or parent `v-model` update), and on unmount when uncontrolled (source: pkg:src/components/MFileUpload.vue:78-91; pkg:src/__tests__/MFileUpload.test.ts:47-55).
- Events: `@select` always fires with the newly accepted `UploadFile[]` (which may be `[]` if all files were rejected); `@remove` fires with the removed `UploadFile` when the row's remove button is clicked (source: pkg:src/components/MFileUpload.vue:135-155).

## Styling

- Drop zone and file rows use M3 surface and outline tokens (`border-outline-variant`, `bg-surface-container-lowest`, `bg-surface-container`, `bg-primary-container/20`, `text-success`, `text-error`) (source: pkg:src/components/MFileUpload.vue:175-179; pkg:src/components/MFileUpload.vue:224-251).
- Root wrapper is a single `flex flex-col gap-3` `<div>`; fallthrough classes apply to the outer wrapper (inferred from source: pkg:src/components/MFileUpload.vue:169).
- Override `#dropzone` to customize the icon/text prompt inside the drop box while preserving click and drag-and-drop handlers (source: pkg:src/components/MFileUpload.vue:191-202).

## Accessibility

- Uses `MIconButton` for removing files, named via `removeLabel` or `locale.remove` (source: pkg:src/components/MFileUpload.vue:253).
- Locale keys used: `dropText`, `selectText`, `maxSizePrefix`, `remove` (source: pkg:src/composables/useLocale.ts:38-41; pkg:src/composables/useLocale.ts:652-655).
- The drop zone is a `<div>` with `@click` and no `role="button"` or `tabindex="0"`, and the hidden `<input type="file">` uses `class="hidden"` (`display: none`), so keyboard-only users cannot open the file dialog from the drop zone without a custom focusable button in `#dropzone` or `#actions` (inferred from source: pkg:src/components/MFileUpload.vue:171-213).

## SSR / Nuxt

- Safe under SSR: `URL.createObjectURL`, `URL.revokeObjectURL`, and `crypto.randomUUID` are only called inside client event handlers and cleanup watchers (source: pkg:src/components/MFileUpload.vue:80-91; pkg:src/components/MFileUpload.vue:125-133).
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

### Advanced: Packio parcel damage photos with ref clear()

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

- Oversized or wrong-type files are silently dropped with no built-in error toast or message; compare `input` vs `accepted.length` in `@select` if you need to notify the user (source: pkg:src/components/MFileUpload.vue:35; pkg:src/components/MFileUpload.vue:116-137).
- `accept` matching checks `.ext` suffixes, `type/*`, or exact `file.type`; browsers sometimes leave `file.type` empty on drag-and-drop for uncommon extensions, so prefer explicit extensions (e.g. `.csv,.xlsx`) when matching non-media files (inferred from source: pkg:src/components/MFileUpload.vue:99-106).
- With `v-model` bound, unmounting `MFileUpload` intentionally does **not** revoke `entry.preview` URLs because the parent still owns the array; if you discard the bound array elsewhere without clearing `MFileUpload` first, revoke `entry.preview` yourself (source: pkg:src/components/MFileUpload.vue:87-91).
- The drop zone itself is not keyboard-focusable (`<div @click>` with a `display: none` file input), so include a focusable button in `#dropzone` or alongside the component if keyboard upload access is required (inferred from source: pkg:src/components/MFileUpload.vue:171-213).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/utility/MFileUpload.vue; site: https://m3ui.dev/components/utility/mfileupload.
- Used by example apps: `photo` (https://m3ui.dev/examples).
