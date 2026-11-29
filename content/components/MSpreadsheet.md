---
name: MSpreadsheet
category: undocumented
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.8.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSpreadsheet }
related: [MDataTable, MJsonEditor]
keywords: [spreadsheet, excel, grid, formula, cells, table editor, sheet, copy paste, undo redo, frozen, arkusz kalkulacyjny, formuła, komórki, tabela edytowalna, kopiowanie wklejanie, cofnij, zamrożone kolumny]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

`MSpreadsheet` is an editable spreadsheet grid: type, select ranges (mouse or Shift+arrows), copy/paste to and from Excel and Google Sheets (tab-separated, quoted cells with tabs and newlines), drag the fill handle to copy or continue a series, formulas (`=SUM(A1:A10)`, `=IF(B2>0,"yes","no")`, relative and `$`-locked references), Ctrl+Z undo/redo, frozen rows and columns, and resizable columns. Only visible rows are rendered, so thousands of rows stay smooth. `v-model` is `SpreadsheetCell[][]` — cells as typed; a formula is a string starting with `=`. Computed values are shown but not stored. Formula engine helpers are exported: `createSheetEvaluator`, `evaluateFormula`, `shiftFormula`, `cellName`, `parseCellName`, `columnName`, `columnIndex`, `formatNumber`, `spreadsheetFunctions`, and `FormulaError`. Not an M3 spec component.

## Usage

### When to use

- In-app data entry grids that need formulas, copy-paste with Excel, or bulk editing.
- Budget templates, pricing tables, schedule sheets embedded in an application.

### When not to use

- Read-only tabular data display: use `MDataTable`.
- Simple editable lists without formulas: use `MDataTable` with inline editing.

## Behavior
`modelValue`: `SpreadsheetCell[][]` (rows × cols). `rows` / `cols` set the minimum grid size. `frozenRows` / `frozenColumns` pin headers. `columnWidths`: `number[]` (v-model:columnWidths, updated when user resizes). `columnLabels` replaces A/B/C headers with custom text. `format(value, cell)`: callback for rendering currencies, dates, etc. `readonly` allows selection/copy but no edits. `formulaBar` (default true) shows the cell name and formula. `functions`: record of custom formula functions.

Events: `change(changes)` — `{ row, col, value, oldValue }[]` per edit batch; `selection-change(range)`.

Exposed: `select(start, end?)`, `value(r, c)`, `undo()`, `redo()`, `clear()`, `selection`, `focus()`.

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
  <MSpreadsheet v-model="rows" />
</template>
```


### With formulas

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSpreadsheet } from '@m3ui-vue/m3ui-vue'

const data = ref([
  ['Item', 'Price', 'Qty', 'Total'],
  ['A', 10, 5, '=B2*C2'],
  ['B', 25, 2, '=B3*C3'],
])
</script>
<template>
  <MSpreadsheet v-model="data" />
</template>
```

## Pitfalls
- Formulas use standard cell references: `A1`, `$B$2` (absolute), ranges `A1:C3`. Available functions: `SUM`, `AVERAGE`, `MIN`, `MAX`, `COUNT`, `COUNTA`, `COUNTBLANK`, `SUMIF`, `COUNTIF`, `ROUND`, `ABS`, `SQRT`, `POWER`, `MOD`, `INT`, `IF`, `IFERROR`, `AND`, `OR`, `NOT`, `CONCAT`, `CONCATENATE`, `LEN`, `UPPER`, `LOWER`, `TRIM`, `LEFT`, `RIGHT`, plus your own via `functions`.
- Use `createSheetEvaluator(cells).value(row, col)` to work out cell values without rendering the grid (e.g. server-side formula evaluation).
- `formatNumber(value, format)` formats numbers as currencies or dates using the same rules as the `format` prop callback.

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
