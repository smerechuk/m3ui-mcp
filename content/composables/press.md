---
name: press
kind: function
entry: "@m3ui-vue/m3ui-vue/testing"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "0.6.2"
related: []
keywords: [press, testing, dispatches, key, element, default, focused, keydown, keyup]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/testing.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Dispatches a key on the element (default: the focused one), `keydown` then `keyup`. `key` like `'Enter'`, `'ArrowDown'`.

## Examples

### Search Event

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSearchBar } from '@m3ui-vue/m3ui-vue'

const query = ref('')
const submitted = ref('')
</script>

<template>
  <div class="w-full max-w-md space-y-2">
    <MSearchBar v-model="query" @search="submitted = $event" />
    <p class="text-body-small text-on-surface-variant">Last submitted: {{ submitted || '(none yet — press Enter in the field)' }}</p>
  </div>
</template>
```

### Interactive Scrollbar

```vue
<script setup lang="ts">
import { MScrollable, MCard, MText } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MCard variant="outlined" class="w-full max-w-md overflow-hidden">
    <MScrollable max-height="220px" scrollbar="interactive">
      <div class="space-y-3 p-3 pe-5">
        <MText v-for="i in 30" :key="i" variant="body-small" color="on-surface-variant">Paragraph {{ i }}: drag the scrollbar's thumb, or press anywhere on its track.</MText>
      </div>
    </MScrollable>
  </MCard>
</template>
```
