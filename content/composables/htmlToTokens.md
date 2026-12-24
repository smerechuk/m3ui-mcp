---
name: htmlToTokens
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.18.0"
related: []
keywords: [html, tokens, highlighted, span, class, hljs-keyword, token, string, style, color, nested, spanning]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/syntaxTokens.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Highlighted HTML (`<span class="hljs-keyword">`, `<span class="token string">`, `<span style="color:#...">`, nested or spanning lines) as one array of tokens per line. Nested spans add up their classes and styles; other tags are dropped, their text kept. No DOM needed, so it works on the server too.

## Examples

### Import

```ts
import { htmlToTokens } from '@m3ui-vue/m3ui-vue'

export const fn = htmlToTokens
```
