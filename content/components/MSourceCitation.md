---
name: MSourceCitation
category: ai
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSourceCitation }
related: []
keywords: [source, citation, inline, marker, answer, small, pill, chip, site, name, opens, preview]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MSourceCitation.vue"
  - "docs@e5c48b9:src/pages/components/ai/MSourceCitation.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

An inline citation marker for an AI answer: a small `1` pill (or a chip with the site's name) that opens a preview card of the source (site, title, snippet, address) on hover, keyboard focus or a tap. Not an M3 component (built from M3 pieces: the card is a rich MTooltip). Place it in your own text, or let `MCitedText` turn `[1]` markers into these; `MSourceList` lists the sources under the answer.

## Examples

### On its own

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MSourceCitation } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <p>
    Color roles pair each fill with an on-color
    <MSourceCitation :source="sources[0]" :index="1" />
    and the pairs meet WCAG contrast
    <MSourceCitation :source="sources[3]" :index="4" variant="chip" />.
  </p>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MSourceCitation.vue and https://m3ui.dev/components/ai/msourcecitation
