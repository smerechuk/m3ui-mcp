---
name: mode
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "0.8.0"
related: []
keywords: [mode, math, frequent, values, ascending, empty, every, value, appears, once]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/stats.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The most frequent values, ascending; empty when every value appears once.

## Examples

### Auto mode

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MColorPicker } from '@m3ui-vue/m3ui-vue'

const color = ref('#6750a4')
</script>

<template>
  <div class="w-full sm:w-80">
    <MColorPicker v-model="color" label="Accent" mode="auto" />
  </div>
</template>
```

### Modal mode

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MColorPicker } from '@m3ui-vue/m3ui-vue'

const color = ref('#6750a4')
</script>

<template>
  <div class="w-full sm:w-80">
    <MColorPicker v-model="color" label="Accent" mode="modal" />
  </div>
</template>
```
