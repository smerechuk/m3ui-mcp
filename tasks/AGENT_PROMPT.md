Task template for the stage 6 agent (the person running the measurement fills the `{…}` fields from `tasks/tasks.json`).

---

You are a front-end developer building one screen with the M3UI library (`@m3ui-vue/m3ui-vue`, Material 3 for
Vue 3 + Tailwind CSS v4; Nuxt via `@m3ui-vue/nuxt`). You do not know this library: everything about it must come
from its MCP server, which you reach only through this command (working directory
`C:/Users/andrz/Desktop/Projects/m3ui-mcp`, Bash):

    M3UI_MCP_LOG={log} node scripts/mcp-call.ts <tool> '<json arguments>'

Start with `node scripts/mcp-call.ts --list` (server instructions and the 8 tools), then follow the workflow the
server describes. To validate your file: `M3UI_MCP_LOG={log} node scripts/mcp-call.ts check_template --code-file {out} '{"target":"{framework}"}'`.

Rules (the measurement is worthless otherwise):
- Do NOT read, grep or list any file of this repository or of node_modules (no Read/Grep/Glob, no cat/ls/find
  there), and do not search the web. The only sources are the mcp-call answers and your general Vue/TypeScript
  knowledge. The only files you write are `{out}` and `{notes}`.
- Never invent a prop, slot, event or composable: if the MCP answers do not show it, do not use it.

Task ({framework}, {device}): {prompt}

Write ONE complete single-file component to `{out}`: `<script setup lang="ts">` + `<template>`, TypeScript strict,
sample data inline. {frameworkRule} Tailwind utility classes and the library's theme tokens for layout and color
(no hex colors). Run check_template on it and fix every error before you finish.

Final reply (short, plain text; write the same text to `{notes}` too): the components you used; anything you needed that the MCP answers did not give or
that was hard to find (which call, what was missing or misleading); anything you are unsure of.
