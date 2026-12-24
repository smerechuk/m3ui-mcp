---
name: MTransactionList
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTransactionList }
related: [MCard]
keywords: [transaction, list, data, display, bank, wallet, app, movements, grouped, day, sticky, headers]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MTransactionList.vue"
  - "docs@e5c48b9:src/pages/components/data-display/MTransactionList.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A bank or wallet app's movements, grouped by day under sticky day headers ("Today", "Yesterday", then the date) that carry the day's total. Each row shows the category's icon on a tonal circle, the counterpart, the category and the signed amount formatted with Intl for the list's currency, income in the success color. Rows can reveal swipe actions (MSwipeActions) and be clickable; with `virtual` only the rows on screen are rendered, for long histories (give the list a height: it scrolls itself). Not an M3 component: built from MListItem rows, M3 color roles and type scale.

## Examples

### Account activity

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTransactionList, MCard } from '@m3ui-vue/m3ui-vue'
import type { Transaction, TransactionCategory } from '@m3ui-vue/m3ui-vue'

function daysAgo(n: number, h: number, m = 0) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(h, m, 0, 0)
  return d
}

const categories: Record<string, TransactionCategory> = {
  food: { label: 'Food & drink', icon: 'restaurant', color: 'tertiary' },
  groceries: { label: 'Groceries', icon: 'local_grocery_store', color: 'secondary' },
  transport: { label: 'Transport', icon: 'directions_bus', color: 'primary' },
  salary: { label: 'Salary', icon: 'payments', color: 'success' },
  subscriptions: { label: 'Subscriptions', icon: 'autorenew', color: 'secondary' },
  transfer: { label: 'Transfer', icon: 'swap_horiz', color: 'primary' },
}

const account: Transaction[] = [
  { id: 1, date: daysAgo(0, 9, 12), amount: -4.6, title: 'Blue Bottle Coffee', category: 'food' },
  { id: 2, date: daysAgo(0, 8, 30), amount: -2.9, title: 'City Metro', category: 'transport', pending: true },
  { id: 3, date: daysAgo(1, 19, 40), amount: -64.18, title: 'Green Market', category: 'groceries' },
  { id: 4, date: daysAgo(1, 13, 5), amount: 120, title: 'Maya Chen', subtitle: 'Dinner split', category: 'transfer' },
  { id: 5, date: daysAgo(1, 7, 0), amount: -11.99, title: 'Streamly', category: 'subscriptions' },
  { id: 6, date: daysAgo(3, 9, 0), amount: 3250, title: 'Acme Corp', category: 'salary' },
  { id: 7, date: daysAgo(3, 12, 20), amount: -18.5, title: 'Noodle Bar', category: 'food' },
  { id: 8, date: daysAgo(4, 18, 10), amount: -42, title: 'Hotel Arts', subtitle: 'Deposit', currency: 'EUR', icon: 'hotel', color: 'tertiary' },
]
const picked = ref<Transaction | null>(null)
</script>

<template>
  <MCard variant="outlined" class="h-96 w-full max-w-md overflow-y-auto!">
    <MTransactionList :transactions="account" :categories="categories" clickable @select="picked = $event" />
  </MCard>
  <p>{{ picked ? `${picked.title}: ${picked.amount}` : 'Click a row' }}</p>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/data-display/MTransactionList.vue and https://m3ui.dev/components/data-display/mtransactionlist
