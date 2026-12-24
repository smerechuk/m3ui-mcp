---
name: MLogViewer
category: editors
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.3"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MLogViewer }
related: []
keywords: [log, viewer, editors, dev, tools, admin, panels, thousands, lines, virtualized, ones, screen]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MLogViewer.vue"
  - "docs@e5c48b9:src/pages/components/editors/MLogViewer.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A log viewer for dev tools and admin panels: thousands of lines virtualized (only the ones on screen render), each with its time, level, source and message, an expandable JSON `data` payload, and ANSI colors (the 16 basic colors, bold, dim, italic, underline; every other escape is dropped, and text is never rendered as HTML). The toolbar filters by level, searches (plain or regex) with highlighted matches and previous/next, and toggles wrapping and follow. Following keeps the newest line in view; scrolling up pauses it and a pill counts the lines that arrive meanwhile. Only the last `maxLines` are kept. Lines come from `lines` (appended items are detected, so pushing to the array is cheap) or the exposed `append()`. Keyboard: the list takes focus; ↑/↓, Page Up/Down, Home/End move the active line (End resumes following), Enter or →/← open and close its data, Ctrl/⌘+C copies it when no text is selected. In the search field Enter and Shift+Enter go to the next and previous match. ANSI colors come from `--m3-ansi-0` … `--m3-ansi-15` (and `--m3-ansi-bg-*`), set from the theme's colors on the root: override them for another palette.

## Examples

### A live service log

```vue
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MLogViewer, type LogLevel, type LogLine } from '@m3ui-vue/m3ui-vue'

const lines = ref<LogLine[]>([])
const sources = ['api', 'auth', 'billing', 'worker', 'cache']
const templates: [LogLevel, string, (() => unknown)?][] = [
  ['info', 'GET /v1/orders 200 in 42ms', () => ({ userId: 'u_8812', items: 3 })],
  ['debug', 'cache hit orders:page:1'],
  ['info', 'job sync-invoices finished in 1.8s', () => ({ processed: 128, skipped: 4 })],
  ['warn', 'slow query (812ms) on invoices_by_customer', () => ({ sql: 'SELECT * FROM invoices WHERE customer_id = $1', rows: 5210 })],
  ['error', 'payment provider timeout after 10000ms', () => ({ provider: 'card-gateway', attempt: 2, retryIn: '30s' })],
  ['trace', 'heartbeat ok'],
  ['info', 'user u_1043 signed in', () => ({ ip: '203.0.113.24', mfa: true })],
]
let timer: ReturnType<typeof setInterval> | undefined
function tick() {
  const [level, message, data] = templates[Math.floor(Math.random() * templates.length)]!
  lines.value.push({ time: Date.now(), level, message, source: sources[Math.floor(Math.random() * sources.length)], data: data?.() })
}
onMounted(() => {
  for (let i = 0; i < 300; i++) tick()
  timer = setInterval(tick, 350)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <MLogViewer :lines="lines" :max-lines="2000" class="h-[420px] w-full" />
</template>
```

### Build output with ANSI colors

```vue
<script setup lang="ts">
import { MLogViewer } from '@m3ui-vue/m3ui-vue'

const E = '\x1b['
const build = [
  `${E}1m> vite build${E}0m`,
  `${E}36mvite v7.1.0${E}39m ${E}32mbuilding for production...${E}39m`,
  `${E}32m✓${E}39m 1284 modules transformed.`,
  `${E}2mdist/${E}22m${E}36mindex.html${E}39m                 ${E}1;2m0.46 kB${E}0m`,
  `${E}2mdist/${E}22m${E}35massets/index-4f2a.css${E}39m      ${E}1;2m38.12 kB${E}0m`,
  `${E}2mdist/${E}22m${E}36massets/index-9b1c.js${E}39m       ${E}1;33m612.40 kB${E}0m`,
  `${E}33mWARN${E}39m Some chunks are larger than 500 kB after minification.`,
  `${E}33mWARN${E}39m Consider ${E}4mbuild.rollupOptions.output.manualChunks${E}24m.`,
  `${E}31mERROR${E}39m [vite:css] ${E}1msrc/theme.css${E}22m: Unknown at rule @tailwind`,
  `${E}32m✓ built in 4.81s${E}39m`,
]
</script>

<template>
  <MLogViewer :lines="build" :follow="false" line-numbers class="h-80 w-full" />
</template>
```

### Search, regex and level filters

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MLogViewer, type LogLevel, type LogLine } from '@m3ui-vue/m3ui-vue'

const levels = ref<LogLevel[]>(['info', 'warn', 'error', 'fatal'])
const search = ref('order_\\d+ failed')
const regex = ref(true)
const start = Date.UTC(2026, 11, 11, 9, 0, 0)
const lines: LogLine[] = Array.from({ length: 5000 }, (_, i) => {
  const roll = i % 37
  const level: LogLevel = roll === 0 ? 'error' : roll < 4 ? 'warn' : roll < 20 ? 'info' : roll < 30 ? 'debug' : 'trace'
  return {
    time: start + i * 731,
    level,
    source: ['checkout', 'inventory', 'mailer'][i % 3],
    message: level === 'error' ? `order_${1000 + i} failed: card declined` : `order_${1000 + i} step ${i % 5} ok`,
  }
})
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <p class="text-body-medium text-on-surface-variant">
      {{ levels.length }} levels shown · searching <code>{{ search || '—' }}</code>{{ regex ? ' (regex)' : '' }}
    </p>
    <MLogViewer
      v-model:levels="levels"
      v-model:search="search"
      v-model:regex="regex"
      :lines="lines"
      :follow="false"
      class="h-96 w-full"
    />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/editors/MLogViewer.vue and https://m3ui.dev/components/editors/mlogviewer
