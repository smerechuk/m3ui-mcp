---
name: createSheetEvaluator
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.8.0"
covers: [evaluateFormula, shiftFormula, columnName, columnIndex, cellName, parseCellName, spreadsheetFunctions, FormulaError, formatNumber]
related: [MSpreadsheet]
keywords: [spreadsheet, formula, evaluateformula, cellname, columnname, formatnumber, shiftformula, formulaerror, arkusz, formuła, komórka, obliczenia, tabela]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

Formula engine and cell-reference helpers exported from `MSpreadsheet` for use outside the grid component.

- `createSheetEvaluator(cells)` — creates an evaluator; `.value(row, col)` returns the computed value of a cell.
- `evaluateFormula(formula, cells, ctx?)` — evaluates a single formula string against a cell map.
- `shiftFormula(formula, dr, dc)` — shifts relative references in a formula by row/column delta (for copy-paste).
- `cellName(row, col)` — `(0, 0)` → `'A1'`.
- `parseCellName(name)` — `'B3'` → `{ row: 2, col: 1 }`.
- `columnName(col)` — `0` → `'A'`, `26` → `'AA'`.
- `columnIndex(name)` — `'A'` → `0`, `'AA'` → `26`.
- `spreadsheetFunctions` — record of built-in function implementations (SUM, AVERAGE, IF, etc.); extend to add custom functions.
- `FormulaError` — class thrown when a formula cannot be evaluated; instances have an `error` string (`'#DIV/0!'`, `'#REF!'`, etc.).
- `formatNumber(value, format)` — formats a number using a spreadsheet format string (currency, date, percentage).

## Examples

### Example 1

```ts
import { createSheetEvaluator, cellName, evaluateFormula, FormulaError } from '@m3ui-vue/m3ui-vue'

const cells = { A1: '10', A2: '20', A3: '=SUM(A1:A2)' }
const evaluator = createSheetEvaluator(cells)
console.log(evaluator.value(2, 0)) // 30 (A3)

try {
  evaluateFormula('=1/0', {})
} catch (e) {
  if (e instanceof FormulaError) console.log(e.error) // '#DIV/0!'
}
```

### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
import { createSheetEvaluator } from '@m3ui-vue/m3ui-vue'

const evaluator = createSheetEvaluator()
const data = ref([
  ['A', 'B', 'Sum'],
  [10, 20, '=A2+B2'],
])
const result = computed(() => evaluator.evaluate(data.value))
</script>
<template>
  <pre>{{ result }}</pre>
</template>
```

### Column name utilities

```ts
<script setup lang="ts">
import { columnName, columnIndex, cellName, parseCellName } from '@m3ui-vue/m3ui-vue'

console.log(columnName(1))    // 'A'
console.log(columnName(27))   // 'AA'
console.log(columnIndex('B')) // 2
console.log(cellName(1, 1))   // 'A1'
console.log(parseCellName('C5')) // { col: 3, row: 5 }
</script>
```
