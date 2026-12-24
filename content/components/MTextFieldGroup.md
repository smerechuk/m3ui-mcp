---
name: MTextFieldGroup
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTextFieldGroup }
related: [MCheckbox, MTextField]
keywords: [text, field, group, undocumented, stacks, fields, connected, block, compose, expressiveconnectedtextfieldssample, draws, there]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MTextFieldGroup.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Stacks text fields into one connected block, as Compose's ExpressiveConnectedTextFieldsSample draws them (not an M3 component of its own: there each field's shape is set by hand). Fields sit 2dp apart; the block's outer corners are 12dp (`roundedShape`) and the corners where two fields meet 4dp. A field showing a message below it (an error, a hint) breaks the block there: its bottom and the next field's top go back to 12dp, as the sample's error state does. Meant for `tonal` fields, like the sample.

## Examples

### Connected Fields

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTextFieldGroup, MTextField, MCheckbox } from '@m3ui-vue/m3ui-vue'

const first = ref('')
const last = ref('')
const firstErr = ref(false)
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-4">
    <MTextFieldGroup>
      <MTextField v-model="first" :label="firstErr ? 'First name*' : 'First name'" :error="firstErr ? 'Text is invalid' : undefined" tonal />
      <MTextField v-model="last" label="Last name" tonal />
    </MTextFieldGroup>
    <MCheckbox v-model="firstErr" label="Show first name error" />
  </div>
</template>
```

## Demo

- No docs page of its own.
