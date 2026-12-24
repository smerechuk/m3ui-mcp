---
name: gitGraphLayout
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [git, graph, layout, exported, m3ui-vue, see, signature, types]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/gitGraphLayout.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Exported by @m3ui-vue/m3ui-vue: see its signature and types.

## Examples

### Just the layout

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { gitGraphLayout } from '@m3ui-vue/m3ui-vue'

const layout = gitGraphLayout(commits, { colors: 3 })
const colors = ['var(--color-primary)', 'var(--color-tertiary)', 'var(--color-error)']
</script>

<template>
  <svg :width="layout.lanes * 14" :height="layout.rows.length * 14">
    <template v-for="(row, i) in layout.rows" :key="i">
      <line
        v-for="(s, k) in row.segments" :key="k"
        :x1="s.from * 14 + 7" :y1="i * 14 + (s.part === 'bottom' ? 7 : 0)"
        :x2="s.to * 14 + 7" :y2="i * 14 + (s.part === 'top' ? 7 : 14)"
        :stroke="colors[s.color % colors.length]"
      />
    </template>
    <circle v-for="(row, i) in layout.rows" :key="i" :cx="row.lane * 14 + 7" :cy="i * 14 + 7" r="4" :fill="colors[row.color % colors.length]" />
  </svg>
</template>
```
