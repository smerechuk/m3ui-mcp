---
name: MTerminal
category: editors
entry: "@m3ui-vue/m3ui-vue/terminal"
m3: null
since: null
ssr: ok
peerDependencies:
  - "@xterm/xterm"
  - "@xterm/addon-fit"
nuxt: { autoImport: true, name: MTerminal }
related: [MCodeEditor, MJsonViewer, MScrollable]
keywords: [terminal, xterm, console, cli, shell, log viewer, stdout, command prompt]
sources:
  - "pkg:src/components/MTerminal.vue:1-206"
  - "pkg:src/terminal.ts:1"
  - "pkg:src/__tests__/MTerminal.test.ts:1-89"
  - "pkg:src/__tests__/ssr.test.ts:156"
  - "lib@cdd6293:CHANGELOG.md:1458"
  - "lib@cdd6293:CHANGELOG.md:1758"
  - "nuxt:dist/module.mjs:8-18"
  - "nuxt:dist/module.mjs:71-76"
  - "docs@e5c48b9:src/pages/components/editors/MTerminal.vue"
  - "docs@e5c48b9:src/examples/forge/components/JobLog.vue:27"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MTerminal` is a terminal emulator built on `@xterm/xterm` and `@xterm/addon-fit`, supporting read-only log output via `lines` or imperative `write`/`writeln`/`clear` methods, interactive keyboard input with `line` and `input` events, automatic container resizing, and live M3 theme/palette synchronization (source: pkg:src/components/MTerminal.vue:1-206).

## Usage

### When to use

- Streaming CI, import, or printer job logs with ANSI color codes in read-only mode (`readonly`) (source: docs@e5c48b9:src/examples/forge/components/JobLog.vue:42).
- Interactive command consoles or diagnostic shells where typed commands trigger `@line` and responses are written back via template ref methods (`write`, `writeln`, `clear`, `focus`) (source: pkg:src/components/MTerminal.vue:121-139; pkg:src/components/MTerminal.vue:166-171).

### When not to use

- Displaying or editing source code or configuration files: use `MCodeEditor`.
- Inspecting structured JSON objects: use `MJsonViewer`.
- Rendering static formatted text or Markdown logs: use `MMarkdown`.

## Anatomy and variants

- Root wrapper: `overflow-hidden rounded-lg border border-outline-variant` containing a decorative macOS-style title bar (`terminal` `MIcon`, `title` text, three colored dots) and the xterm mount container (source: pkg:src/components/MTerminal.vue:175-205).
- Terminal container: `bg-surface-container-lowest px-2 py-1` with inline `minHeight` (`300px` default) (source: pkg:src/components/MTerminal.vue:36; pkg:src/components/MTerminal.vue:200-204).
- Modes: `readonly: true` disables cursor blink and stdin (`disableStdin: true`); `readonly: false` (default) enables keyboard input and line buffering (source: pkg:src/components/MTerminal.vue:106-107; pkg:src/components/MTerminal.vue:121-139).

## Behavior

- On mount, `MTerminal` dynamically imports `@xterm/xterm`, `@xterm/addon-fit`, and `@xterm/xterm/css/xterm.css` (CSS failure is caught silently for custom setups); if unmounted before loading completes, it aborts without creating a terminal instance (source: pkg:src/components/MTerminal.vue:90-101; pkg:src/__tests__/MTerminal.test.ts:57-62).
- Initial `lines` are written via `writeLines()`, which writes every line except the last with `writeln()` and the final line with `write()` (keeping an interactive prompt on the current line without an extra trailing newline); shallow updates to `props.lines` clear the terminal and re-write all lines (source: pkg:src/components/MTerminal.vue:58-66; pkg:src/components/MTerminal.vue:153-157; lib@cdd6293:CHANGELOG.md:1758).
- When `!readonly`, `terminal.onData` emits raw `input` for every data chunk, handles `\r` (writes `\r\n`, emits `line` with the buffered string, clears buffer) and `\x7f` backspace (removes one character from buffer and writes `\b \b`), and echoes other data directly (source: pkg:src/components/MTerminal.vue:121-139).
- A `ResizeObserver` on the container calls `fitAddon.fit()` whenever dimensions change (source: pkg:src/components/MTerminal.vue:141-144).
- Exposed imperative methods (`write`, `writeln`, `clear`, `focus`) forward to `terminal?.method()`, so calls made before xterm finishes loading are no-ops (source: pkg:src/components/MTerminal.vue:166-171).
- On unmount, `ResizeObserver`, `MutationObserver`, and the xterm instance are disposed (source: pkg:src/components/MTerminal.vue:159-164).

## Styling

- Because xterm.js draws on a canvas, `getThemeColors()` reads `--color-surface-container-lowest`, `--color-on-surface`, `--color-primary`, `--color-on-primary`, and `--color-primary-container` via `getComputedStyle(containerRef)` (falling back to dark defaults if unset) (source: pkg:src/components/MTerminal.vue:68-79).
- A `MutationObserver` watches `document.documentElement` (`class`, `style`, `data-theme`, `data-palette`) and reapplies `terminal.options.theme` whenever theme or palette changes (source: pkg:src/components/MTerminal.vue:81-87; pkg:src/components/MTerminal.vue:146-150; pkg:src/__tests__/MTerminal.test.ts:35-55).
- Terminal typography is fixed to `'JetBrains Mono', 'Fira Code', 'Consolas', monospace` at `fontSize: 14`, `lineHeight: 1.4`, with `scrollback: 1000` and `convertEol: true` (source: pkg:src/components/MTerminal.vue:102-111).
- **Height contract**: the root is a plain `<div dir="ltr" class="overflow-hidden rounded-lg border ...">` (not a flex column) and the xterm container is a block with inline `minHeight` (default `300px`) and no flex grow, so a `h-*` class on `<MTerminal>` does not enlarge the terminal; set the `minHeight` prop instead. `FitAddon` sizes xterm's columns and rows to that container and refits on every container resize. `class`/`style` fall through to the root (no `inheritAttrs: false`) (source: pkg:src/components/MTerminal.vue:18-35; pkg:src/components/MTerminal.vue:141-144; pkg:src/components/MTerminal.vue:164-205).

## Accessibility

- Keyboard focus is delegated to xterm.js's built-in hidden textarea, and `focus()` can be invoked programmatically via template ref (source: pkg:src/components/MTerminal.vue:170).
- Title bar text is visual only (`<span>`), without an ARIA landmark or `aria-label` tying the title to the terminal region (inferred from source: pkg:src/components/MTerminal.vue:175-205).

## SSR / Nuxt

- SSR-safe: renders the outer card, title bar, and empty container `<div>` on the server; `@xterm/xterm` and DOM observers initialize only on client mount (source: pkg:src/components/MTerminal.vue:90-151; pkg:src/__tests__/ssr.test.ts:156).
- Nuxt: `@m3ui-vue/nuxt` auto-imports `<MTerminal>` from `@m3ui-vue/m3ui-vue/terminal` when `@xterm/xterm` is installed (source: nuxt:dist/module.mjs:8-18; nuxt:dist/module.mjs:71-76).
- Everything browser-specific (the dynamic `import()` of `@xterm/xterm`, `@xterm/addon-fit` and `@xterm/xterm/css/xterm.css`, `ResizeObserver`, `MutationObserver`) sits inside `onMounted`, so no `<ClientOnly>` is needed; the xterm stylesheet is also loaded lazily on mount, so the terminal can flash unstyled until it arrives (source: pkg:src/components/MTerminal.vue:90-99; pkg:src/components/MTerminal.vue:141-151).
- `@xterm/addon-fit` is not part of the Nuxt gate (only `@xterm/xterm` is checked), so a missing addon fails at runtime on mount, not at registration (source: nuxt:dist/module.mjs:13; nuxt:dist/module.mjs:66-71; pkg:src/components/MTerminal.vue:93-96).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MTerminal } from '@m3ui-vue/m3ui-vue/terminal'

const lines = ['$ app-cli sync --check', 'Connected to node BER-1', 'All stations online']
</script>

<template>
  <MTerminal :lines="lines" readonly />
</template>
```

### Typical: interactive command prompt with exposed methods

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTerminal } from '@m3ui-vue/m3ui-vue/terminal'

const termRef = ref<InstanceType<typeof MTerminal>>()
const prompt = 'cli> '
const initialLines = ['Diagnostics shell (type "status" or "clear")', prompt]

function handleLine(cmd: string) {
  const term = termRef.value
  if (!term) return
  const clean = cmd.trim()
  if (clean === 'clear') {
    term.clear()
  } else if (clean === 'status') {
    term.writeln('Printers: 4/4 online · Queue: 0 jobs')
  } else if (clean) {
    term.writeln(`Unknown command: ${clean}`)
  }
  term.write(prompt)
}
</script>

<template>
  <MTerminal
    ref="termRef"
    title="Station Diagnostics"
    :lines="initialLines"
    min-height="260px"
    @line="handleLine"
  />
</template>
```

### Advanced: streaming ANSI log output with delayed write

```vue
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MTerminal } from '@m3ui-vue/m3ui-vue/terminal'

const termRef = ref<InstanceType<typeof MTerminal>>()
let timer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  let step = 0
  timer = setInterval(() => {
    step++
    if (step === 1) termRef.value?.writeln('\x1b[36m[INFO]\x1b[0m Fetching manifests...')
    else if (step === 2) termRef.value?.writeln('\x1b[32m[OK]\x1b[0m 128 labels verified')
    else {
      clearInterval(timer)
      timer = undefined
    }
  }, 400)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div class="flex flex-col gap-2">
    <div class="flex justify-end">
      <MButton variant="tonal" size="sm" @click="termRef?.clear()">Clear logs</MButton>
    </div>
    <MTerminal ref="termRef" title="Sync Worker Log" readonly min-height="220px" />
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const output = ['[boot] scanner daemon started', '[ready] listening on ttyUSB0']
</script>

<template>
  <MTerminal :lines="output" readonly title="Scanner Daemon" />
</template>
```

## Pitfalls

- `write()`, `writeln()`, `clear()`, and `focus()` silently do nothing if called synchronously on client mount before the async `import('@xterm/xterm')` resolves; wait for streamed events or delay initial writes after mount (source: pkg:src/components/MTerminal.vue:93-100; pkg:src/components/MTerminal.vue:166-171; docs@e5c48b9:src/examples/forge/components/JobLog.vue:27).
- `watch(() => props.lines, ...)` is shallow: pushing onto the array (`lines.push(...)`) does not trigger an update; replace the array (`lines = [...lines, next]`) or call `writeln()` via the template ref (source: pkg:src/components/MTerminal.vue:153-157).
- Interactive line editing only handles `\r` and `\x7f` backspace; arrow keys, Ctrl+C, or Tab emit raw escape sequences into the internal line buffer and `input` unless you handle them separately (inferred from source: pkg:src/components/MTerminal.vue:122-138).
- Changing `readonly` dynamically after mount does not update `terminal.options.disableStdin` or attach terminal data listeners (source: pkg:src/components/MTerminal.vue:106-139).
- `MTerminal` uses a hardcoded monospace font stack rather than `--font-mono` (source: pkg:src/components/MTerminal.vue:103).
- **`input` fires for every data chunk, `line` only on Enter (`\r`)**: pasted text containing newlines is appended to the line buffer as one chunk and does not emit `line` per row; with `readonly` neither listener is attached (source: pkg:src/components/MTerminal.vue:123-139).
- **Echo is local**: the component echoes typed characters itself and never prints a prompt or command output; write responses with the exposed `write`/`writeln` (source: pkg:src/components/MTerminal.vue:123-137; pkg:src/components/MTerminal.vue:191-196).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/editors/MTerminal.vue and https://m3ui.dev/components/editors/mterminal
- Used by example apps: `forge` (https://m3ui.dev/examples/forge).
