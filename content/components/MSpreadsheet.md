---
name: MSpreadsheet
category: tables
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.8.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSpreadsheet }
related: [MDataTable, MJsonEditor]
keywords: [spreadsheet, excel, grid, formula, cells, table editor, sheet, copy paste, undo redo, frozen]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MSpreadsheet.vue:25-106"
  - "pkg:src/components/MSpreadsheet.vue:818-1044"
  - "pkg:src/composables/spreadsheetFormula.ts:286-322"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MSpreadsheet` is an editable spreadsheet grid: type into cells, select ranges (mouse or Shift+arrows), copy and paste to and from Excel and Google Sheets (tab-separated text, quoted cells with tabs and line breaks), drag the fill handle to copy or continue a series, formulas (`=SUM(A1:A10)`, `=IF(B2>0,"yes","no")`, relative and `$`-locked references), Ctrl+Z undo/redo, frozen rows and columns, resizable columns. Only the rows in view (plus `overscan`) are rendered, so thousands of rows stay smooth; all columns are rendered (source: pkg:src/components/MSpreadsheet.vue:255-263; pkg:src/components/MSpreadsheet.vue:963-999). `v-model` is `SpreadsheetCell[][]` (`string | number | boolean | null`), cells as typed; a formula is a string starting with `=`; the computed values are shown, not stored (source: pkg:src/components/MSpreadsheet.vue:48-49; pkg:src/composables/spreadsheetFormula.ts:5). Not an M3 spec component.

## Usage

### When to use

- In-app data entry grids that need formulas, copy-paste with Excel, or bulk editing.
- Budget templates, pricing tables, schedule sheets embedded in an application.

### When not to use

- Read-only tabular data display: use `MDataTable`.
- Simple editable lists without formulas: use `MDataTable` with inline editing.
- Phone-first entry: typing starts from a `keydown` on the grid, so on a touch device a cell is edited through double-tap or the formula bar, and touch drags scroll the grid instead of selecting a range (source: pkg:src/components/MSpreadsheet.vue:423-427; pkg:src/components/MSpreadsheet.vue:591-592; pkg:src/components/MSpreadsheet.vue:944).

## Anatomy and variants

- Root `div.m3-spreadsheet` (`rounded-md border bg-surface`): a flex column with `overflow: hidden` and a default `height: 24rem`, set in `@layer base`, so a `h-96`, `h-full` or `h-[…]` class wins. Give it a height (the example uses `class="h-96"`) when it sits in a flex or grid parent (source: pkg:src/components/MSpreadsheet.vue:819; pkg:src/components/MSpreadsheet.vue:1006-1014).
- Optional formula bar (`formulaBar`, default true): the selection's name (`A1` or `A1:C3`), an `fx` mark and an input with the cell's raw text (source: pkg:src/components/MSpreadsheet.vue:820-861).
- The scroller (`role="grid"`, `tabindex="0"`, `overflow-auto`) holds sticky column headers (`headers`), frozen rows in a sticky block, and the virtual body rows with a spacer above them (source: pkg:src/components/MSpreadsheet.vue:863-1002).
- Each cell is `flex-none` with an inline `width` (`columnWidths[c] ?? defaultColumnWidth`, default 100) and `height` (`rowHeight`, default 32), one line, text truncated with an ellipsis; there is no wrapping (source: pkg:src/components/MSpreadsheet.vue:761-763; pkg:src/components/MSpreadsheet.vue:946).
- `rows` (default 100) and `cols` (default 26) are minimums; the grid is as large as the data when it is bigger (source: pkg:src/components/MSpreadsheet.vue:92-93; pkg:src/components/MSpreadsheet.vue:112-113).

## Behavior

- Controlled: the component never changes your array. Each write emits `update:modelValue` with a new array and `change` with `{ row, col, value, oldValue }[]`. Without `v-model` (or a parent that ignores the update) edits do not stick (source: pkg:src/components/MSpreadsheet.vue:170-190).
- Typed text is parsed by `parseInput`: `''` becomes `null`, text starting with `=` stays a formula string, a plain number string becomes a number, `TRUE` / `FALSE` (any case) a boolean, anything else text. So `007` is stored as `7`; keep codes with leading zeros as text by prefixing something non-numeric or by using your own `format` (source: pkg:src/components/MSpreadsheet.vue:153-162).
- Keyboard on the grid: arrows move (Ctrl/Cmd jumps to the first or last filled cell), Shift extends, Home, End, PageUp, PageDown, Tab, Enter and F2 start editing, Delete and Backspace clear the range, Ctrl+A selects all, Ctrl+Z undo, Ctrl+Shift+Z and Ctrl+Y redo, a printable character starts typing and replaces the cell. While editing, Enter and Tab commit and move, Escape cancels, arrows leave the cell only when editing was started by typing; F2 toggles that mode (source: pkg:src/components/MSpreadsheet.vue:342-428).
- Undo history is kept inside the component (100 steps) as snapshots of `modelValue`; setting `modelValue` from outside does not clear it. `undo` / `redo` emit `change` with the diff (source: pkg:src/components/MSpreadsheet.vue:166-217).
- Clipboard: `copy`, `cut` and `paste` are listened on `document` and used only while the grid itself has focus and is not editing. Copy puts the displayed text (after `format`) on the clipboard; pasting that same text back into the grid moves formula references like Excel. A paste never grows the grid: cells beyond `rows` / `cols` / the data are dropped (source: pkg:src/components/MSpreadsheet.vue:481-544; pkg:src/components/MSpreadsheet.vue:112-113).
- Fill handle (8 px square at the selection's bottom-right corner, hidden when `readonly`): dragging copies the cells; 2 or more numbers continue their step, formulas shift their references, a lone text ending in a number counts on (`Item 1` to `Item 2`) (source: pkg:src/components/MSpreadsheet.vue:666-705; pkg:src/components/MSpreadsheet.vue:790).
- While a formula is being typed and the text ends in an operator or `(`, `,`, `:`, a click on a cell inserts its reference instead of moving the selection (source: pkg:src/components/MSpreadsheet.vue:577-583).
- Column resize: drag the right edge of a header (minimum 32 px); `update:columnWidths` is emitted when the drag ends (source: pkg:src/components/MSpreadsheet.vue:731-749).
- Props: `frozenRows` / `frozenColumns` pin the first rows and columns, `columnLabels` replaces A, B, C, `formulas` false shows `=…` as typed, `functions` adds formula functions by upper-case name, `format(value, { row, col, raw })` renders a worked-out value, `readonly` allows selection and copy only (source: pkg:src/components/MSpreadsheet.vue:46-90).
- Events: `change(changes)`, `selection-change({ start, end })`, `update:modelValue`, `update:columnWidths`. Exposed: `focus()`, `select(start, end?)`, `selection`, `value(row, col)`, `undo()`, `redo()`, `clear()` (source: pkg:src/components/MSpreadsheet.vue:98-103; pkg:src/components/MSpreadsheet.vue:800-815).
- Built-in functions: `SUM`, `AVERAGE`, `MIN`, `MAX`, `PRODUCT`, `COUNT`, `COUNTA`, `COUNTBLANK`, `SUMIF`, `COUNTIF`, `ROUND`, `ABS`, `SQRT`, `POWER`, `MOD`, `INT`, `IF`, `IFERROR`, `AND`, `OR`, `NOT`, `CONCAT`, `CONCATENATE`, `LEN`, `UPPER`, `LOWER`, `TRIM`, `LEFT`, `RIGHT`. Errors show as `#DIV/0!`, `#REF!`, `#NAME?`, `#VALUE!`, `#CIRC!` (circular), `#ERROR!`, `#N/A` in red and centred (source: pkg:src/composables/spreadsheetFormula.ts:8-9; pkg:src/composables/spreadsheetFormula.ts:286-322; pkg:src/components/MSpreadsheet.vue:148-151).

## Styling

- Selection is drawn with inset box-shadows in `--color-primary`, the range tinted by `.m3-spreadsheet-selected` (10% primary over surface); numbers are right-aligned, booleans and errors centred, text left (source: pkg:src/components/MSpreadsheet.vue:148-151; pkg:src/components/MSpreadsheet.vue:769-781; pkg:src/components/MSpreadsheet.vue:1015-1017).
- Headers use `surface-container`, selected headers `secondary-container`; the grid takes focus ring `outline-secondary` with `focus-visible` (`primary` before 1.11.0) (source: pkg:src/components/MSpreadsheet.vue:865; pkg:src/components/MSpreadsheet.vue:898-899).
- The component's `<style>` is not scoped; `.m3-spreadsheet-*` classes are global (source: pkg:src/components/MSpreadsheet.vue:1006-1044).

## Accessibility

- `role="grid"` with `aria-rowcount`, `aria-colcount`, `aria-multiselectable`, `aria-readonly`, `aria-activedescendant` pointing at the active cell; cells are `gridcell` with `aria-selected`, headers `columnheader` / `rowheader`; an `aria-live="polite"` region announces the selection name and value. The accessible name is `label` or the locale key `spreadsheet` (source: pkg:src/components/MSpreadsheet.vue:863-877; pkg:src/components/MSpreadsheet.vue:1000).
- The formula bar input is labelled with `locale.spreadsheetFormula` and the name box with `locale.spreadsheetName` (source: pkg:src/components/MSpreadsheet.vue:842-845; pkg:src/components/MSpreadsheet.vue:854).

## SSR / Nuxt

- Safe on the server: `useId` for cell ids, no `window` / `document` at setup; listeners (`copy`, `cut`, `paste`, `ResizeObserver`) are added in `onMounted` (source: pkg:src/components/MSpreadsheet.vue:105-106; pkg:src/components/MSpreadsheet.vue:268-276; pkg:src/components/MSpreadsheet.vue:545-549).
- The number of rendered rows is computed from an assumed 400 px viewport until the client measures the scroller; the server and the first client render agree, and the real height is read after mount (source: pkg:src/components/MSpreadsheet.vue:253-261; pkg:src/components/MSpreadsheet.vue:269-271).
- Nuxt: auto-imported as `MSpreadsheet`.

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSpreadsheet } from '@m3ui-vue/m3ui-vue'

const cells = ref([
  ['Item', 'Price', 'Qty', 'Total'],
  ['Widget', 9.99, 10, '=B2*C2'],
  ['Gadget', 24.99, 5, '=B3*C3'],
  ['', '', '', '=SUM(D2:D3)'],
])
</script>

<template>
  <MSpreadsheet v-model="cells" :rows="20" :cols="8" :frozen-rows="1" class="h-96" />
</template>
```

### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
const rows = ref([
  ['Product', 'Price', 'Qty'],
  ['Widget A', 9.99, 100],
  ['Widget B', 24.99, 50],
])
</script>
<template>
  <MSpreadsheet v-model="rows" class="h-96" />
</template>
```

### Custom function and currency format

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSpreadsheet, type SpreadsheetCell, type SpreadsheetFunction, type SpreadsheetValue } from '@m3ui-vue/m3ui-vue'

const data = ref<SpreadsheetCell[][]>([
  ['Net', 'VAT 21%'],
  [100, '=TAX(A2)'],
])

// Function names are upper-case; the arguments arrive as an array
const functions: Record<string, SpreadsheetFunction> = {
  TAX: ([amount]) => Number(amount) * 0.21,
}

function format(value: SpreadsheetValue) {
  return typeof value === 'number' ? value.toLocaleString('en-US', { style: 'currency', currency: 'USD' }) : String(value ?? '')
}
</script>

<template>
  <MSpreadsheet v-model="data" :functions="functions" :format="format" :rows="10" :cols="4" class="h-80" />
</template>
```

## Pitfalls

- No height, no virtualization: the default is `24rem` on the root; inside a flex or grid parent set an explicit height or `min-h-0 flex-1`, or the grid collapses or overflows (source: pkg:src/components/MSpreadsheet.vue:1006-1014).
- `v-model` is required in practice: the grid is controlled and edits are only visible through `update:modelValue` (source: pkg:src/components/MSpreadsheet.vue:170-190).
- Leading zeros and numeric-looking text are converted to numbers on input and on paste (`007` becomes `7`, `1e3` becomes 1000) (source: pkg:src/components/MSpreadsheet.vue:153-162).
- Pasting more cells than the grid has drops the rest silently; raise `rows` / `cols` first (source: pkg:src/components/MSpreadsheet.vue:514).
- Copy exports what the cells display (after `format`), not the raw values, when pasted into another app (source: pkg:src/components/MSpreadsheet.vue:481-497).
- Formula names must be upper case in `functions`; a lower-case key is never found and the cell shows `#NAME?` (source: pkg:src/composables/spreadsheetFormula.ts:392).
- Use `createSheetEvaluator(cells).value(row, col)` to compute values outside the grid (also on the server); make a new evaluator when the cells change (source: pkg:src/composables/spreadsheetFormula.ts:424-426). `formatNumber(n)` is the same number formatter the grid uses.
- Every column is rendered for every visible row: 26 columns by 40 visible rows is about 1000 cells; very wide sheets cost more than long ones (source: pkg:src/components/MSpreadsheet.vue:973-998).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/tables/MSpreadsheet.vue and https://m3ui.dev/components/tables/mspreadsheet