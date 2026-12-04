---
name: MExportButton
category: buttons
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.6.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MExportButton }
related: [MButton, MDataTable, MTable]
keywords: [export button, download button, csv export, json export, save as file, download data, export table, eksport, eksportuj, pobierz, plik csv, plik json, zapisz do pliku, pobieranie danych]
sources:
  - "pkg:src/components/MExportButton.vue:11-39"
  - "pkg:src/components/MExportButton.vue:41-81"
  - "pkg:src/components/MExportButton.vue:84-88"
  - "pkg:src/components/MButton.vue:189-209"
  - "pkg:src/components/MButton.vue:138-144"
  - "pkg:src/components/MIcon.vue:31-38"
  - "pkg:src/__tests__/MExportButton.test.ts:10-63"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:1099"
  - "docs@a6d865f:src/pages/components/buttons/MExportButton.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MExportButton` is an `MButton` that serializes the `data` array (objects) to CSV or JSON on click and triggers a real browser file download, with no extra dependencies; it emits `exported` or `error` (source: pkg:src/components/MExportButton.vue:1-8; pkg:src/components/MExportButton.vue:68-81).

## Usage

### When to use

- Offering a table, list or report as a downloadable file when the rows are already in memory as flat objects.
- Quick, dependency-free JSON dumps for developer-facing screens.

### When not to use

- Spreadsheets for Excel users that need a specific separator, encoding, number or date formatting: generate the file yourself (see Pitfalls).
- Large or server-side datasets: build the file on the server and link to it with `MButton`.
- Importing data: `MFileUpload`.

## Anatomy and variants

- A single `MButton`: leading icon `download` (prop `icon`), label text `Export` (prop `label`, or the default slot) (source: pkg:src/components/MExportButton.vue:84-88; pkg:src/components/MExportButton.vue:30-38).
- Forwarded to `MButton`: `variant` (default `outlined`, here with all five variants), `size`, `icon`, `disabled`. Not forwarded: `color`, `loading`, `shape`, `to`, `type` (source: pkg:src/components/MExportButton.vue:85).
- `format` is `csv` (default) or `json`; `filename` is without extension and the extension is added from `format` (source: pkg:src/components/MExportButton.vue:15-18; pkg:src/components/MExportButton.vue:71).

## Behavior

- Click (when not `disabled`): builds `<filename>.<format>`, creates a `Blob`, an object URL and a temporary `<a download>`, clicks it, then revokes the URL, and emits `exported` with `{ format, filename }` where `filename` **includes** the extension (for example `users.csv`). Any exception emits `error` (source: pkg:src/components/MExportButton.vue:58-81; pkg:src/__tests__/MExportButton.test.ts:45-49).
- JSON: `JSON.stringify(data, null, 2)` with MIME `application/json` (source: pkg:src/components/MExportButton.vue:72-73; pkg:src/__tests__/MExportButton.test.ts:38-43).
- CSV: header from the **keys of the first row**, comma separator, `\n` line ends, no byte order mark, MIME `text/csv`. A field containing a comma, a double quote or a newline is wrapped in quotes with inner quotes doubled; `null` and `undefined` become empty; every other value goes through `String()` (source: pkg:src/components/MExportButton.vue:43-56; pkg:src/__tests__/MExportButton.test.ts:30-36).
- An empty `data` array gives an empty CSV file (and `[]` for JSON); the button is not disabled automatically (source: pkg:src/components/MExportButton.vue:48-50).
- The default slot replaces the `label` text (source: pkg:src/components/MExportButton.vue:85-87; pkg:src/__tests__/MExportButton.test.ts:57-62).

## Styling

- Same as `MButton`: `variant` and `size` props; the default variant is `outlined`, not `filled` (source: pkg:src/components/MExportButton.vue:35).
- `class` falls through to the underlying button (inferred from source: pkg:src/components/MExportButton.vue:84-88).

## Accessibility

- The accessible name is the label or slot text; the icon is decorative (source: pkg:src/components/MExportButton.vue:85-87; pkg:src/components/MIcon.vue:31-38).
- The download gives no in-page feedback: show your own status from `exported` and `error`, for people who cannot see the browser's download UI (source: pkg:src/components/MExportButton.vue:41).
- Size `sm` (40px) is below the 48dp touch target, see `MButton` (inferred from source: pkg:src/components/MButton.vue:138-144).

## SSR / Nuxt

- Auto-imported as `<MExportButton>`. Nothing browser-specific runs at render; `Blob`, `URL.createObjectURL` and `document` are used only in the click handler (source: pkg:src/components/MExportButton.vue:58-66).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MExportButton } from '@m3ui-vue/m3ui-vue'

const rows = [
  { sku: 'A-100', qty: 4 },
  { sku: 'B-200', qty: 12 },
]
</script>

<template>
  <MExportButton :data="rows" filename="stock" />
</template>
```

### Typical: JSON, custom label and feedback

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MExportButton } from '@m3ui-vue/m3ui-vue'

const rows = [{ id: 1, name: 'First' }, { id: 2, name: 'Second' }]
const message = ref('')
</script>

<template>
  <div class="flex items-center gap-3">
    <MExportButton
      :data="rows"
      format="json"
      filename="items"
      variant="tonal"
      icon="data_object"
      @exported="(e) => (message = `Saved ${e.filename}`)"
      @error="message = 'Export failed'"
    >
      Download JSON
    </MExportButton>
    <span class="text-body-small text-on-surface-variant" aria-live="polite">{{ message }}</span>
  </div>
</template>
```

### Advanced: flatten domain objects first, disable when empty

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MExportButton } from '@m3ui-vue/m3ui-vue'

interface Line {
  sku: string
  name: string
  qty: number
  tags: string[]
  updatedAt: Date
}

const props = defineProps<{ lines: Line[] }>()

// The button calls String() on every value and takes columns from the first row:
// flatten arrays and dates, and keep the same keys on every row
const records = computed(() =>
  props.lines.map((l) => ({
    sku: l.sku,
    name: l.name,
    qty: l.qty,
    tags: l.tags.join(' | '),
    updated: l.updatedAt.toISOString(),
  })),
)
</script>

<template>
  <MExportButton :data="records" :disabled="!records.length" filename="lines" size="md" label="Export lines" />
</template>
```

## Pitfalls

- Only the first row's keys become columns: rows with extra keys lose them, rows missing a key get an empty cell (source: pkg:src/components/MExportButton.vue:48-56).
- Values go through `String()`: arrays become `a,b` (and are then quoted), objects become `[object Object]`, dates the local `Date` string. Flatten before passing (source: pkg:src/components/MExportButton.vue:43-45).
- The CSV uses a comma and has no byte order mark. Excel in locales that use a semicolon list separator (Polish, German) may show everything in one column and may mis-decode accents; there is no prop for a separator or BOM, so build such files yourself (inferred from source: pkg:src/components/MExportButton.vue:48-75).
- `exported` carries the filename **with** its extension although the `filename` prop is given without one (source: pkg:src/components/MExportButton.vue:71; pkg:src/components/MExportButton.vue:77; pkg:src/__tests__/MExportButton.test.ts:45-49).
- Clicking with empty `data` still downloads an empty file: disable the button yourself (source: pkg:src/components/MExportButton.vue:48-50; pkg:src/components/MExportButton.vue:68-81).
- `click` is not a declared emit: a parent `@click` falls through to the `MButton` root and also runs on every click, even with empty `data`; listen to `@exported` / `@error` instead. Because `MButton` renders a plain button type it never submits a surrounding form (source: pkg:src/components/MExportButton.vue:41; pkg:src/components/MExportButton.vue:85-87).
- CSV is not protected against spreadsheet formula injection: a cell whose text starts with `=`, `+`, `-` or `@` is written unchanged, and Excel will evaluate it. Sanitise user-entered values before exporting (source: pkg:src/components/MExportButton.vue:43-46).
- The default `label` is the English "Export" and is not read from `M3Locale`; pass the slot or `label` in Polish (source: pkg:src/components/MExportButton.vue:33; pkg:src/components/MExportButton.vue:86).
- Layout is that of `MButton` (`inline-flex whitespace-nowrap overflow-hidden`, fixed tier height, not full-width) (source: pkg:src/components/MButton.vue:99-101).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/buttons/MExportButton.vue and https://m3ui.dev/components/buttons/mexportbutton
- Used by the example app dashboard (orders table toolbar): https://m3ui.dev/examples
