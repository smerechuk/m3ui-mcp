---
id: tauri-desktop-app
title: "Tauri desktop app: M3 title bar, menus and window state (@m3ui-vue/tauri)"
devices: [desktop]
components: [MMenuBar, MIconButton]
composables: [useTheme]
guidelines: [layout-adaptive, dark-mode-and-contrast]
keywords: [tauri, tauri 2, desktop app, title bar, titlebar, window controls, decorations, frameless window, menu bar, native menu, mtitlebar, usetauriwindow, m3ui-vue/tauri, tauri-plugin-m3ui, capabilities, permissions, taskbar progress, badge, aplikacja desktopowa, pasek tytułu]
sources:
  - "docs@e5c48b9:src/pages/integrations/TauriPage.vue:15-124"
  - "docs@e5c48b9:src/pages/integrations/TauriPage.vue:131-193"
  - "docs@e5c48b9:src/pages/integrations/tauri/MTitleBar.vue:127-151"
  - "docs@e5c48b9:src/pages/integrations/tauri/MTitleBar.vue:158-166"
  - "docs@e5c48b9:src/pages/integrations/tauri/MTitleBar.vue:213-223"
  - "docs@e5c48b9:src/pages/integrations/tauri/useTauriWindow.vue:49-106"
  - "pkg:src/components/MMenuBar.vue:17-25"
verified:
  by: "update-1.13.1"
  at: "2026-12-05"
  method: demo-read
---

## When

Use it for a desktop app built with Tauri 2 that should look at home on each system: an M3 title bar with the app icon, menus (File, Edit, View…) and the window's buttons laid out like the desktop's, or the system's own title bar with native menus, plus the theme in the native frame, taskbar progress and badges. The title bar and the window composable are not in `@m3ui-vue/m3ui-vue`: they come from the separate package `@m3ui-vue/tauri` (repository m3ui-vue/m3ui-vue-tauri, which also holds the optional `tauri-plugin-m3ui` crate and a playground app), which needs Tauri 2 and `@m3ui-vue/m3ui-vue` 1.13.0 or later (source: docs@e5c48b9:src/pages/integrations/TauriPage.vue:131-135). This knowledge base does not hold that package's API: `get_api` and `check_template` know only the library, so the props below come from its documentation pages.

Everything runs in the Vue app through `@tauri-apps/api`. Outside Tauri the title bar renders as a plain bar without window buttons and the composable is inert (`isTauri: false`), so the same app also runs in a browser (source: docs@e5c48b9:src/pages/integrations/tauri/MTitleBar.vue:164-166; docs@e5c48b9:src/pages/integrations/tauri/useTauriWindow.vue:101-106). For Electron, see the `electron-desktop-app` recipe.

## Components

- Install `@m3ui-vue/tauri` with `@tauri-apps/api`, and optionally the Rust crate `tauri-plugin-m3ui` (`cargo add` in `src-tauri`, then `.plugin(tauri_plugin_m3ui::init())` on the builder). The plugin matters on Linux only: it reads which window buttons the desktop shows (GNOME shows close alone), turns the system title bar back on in a running window under Wayland and can take a native menu away. Without it the custom buttons are always minimize, maximize and close at the end; on Windows and macOS it does nothing (source: docs@e5c48b9:src/pages/integrations/TauriPage.vue:15-24; docs@e5c48b9:src/pages/integrations/TauriPage.vue:142-146).
- Title bar props (documentation of the package): `controls` (`'auto'` default: native on macOS, custom elsewhere; `'custom'`: no decorations, the bar draws the buttons and the menus as an `MMenuBar`; `'native'`: the system's title bar and menus, and on Windows and Linux the bar itself is not shown), `height` (default 40), `title`, `icon` (an image or a Material Symbol), `menus` (`MenuBarMenu[]`), `menusPosition` (`'inline'` or `'below'`), `menusVisibility` (`'visible'`, `'compact'`, `'toggle'` on Alt, `'hidden'`), `color` (an M3 role or CSS color, default `'surface'`), `titleAlign`, `syncNativeTheme` (default `true`), and for custom controls `buttons`, `side`, `look` (`'m3'` or `'traffic-lights'`). Event `menu-select(item, menuIndex)`; slots `default`, `icon`, `start`, `end` and `controls` (`{ minimize, toggleMaximize, close, maximized, focused }`) (source: docs@e5c48b9:src/pages/integrations/tauri/MTitleBar.vue:127-151).
- `useTauriWindow()`: `isTauri`, and the refs `ready`, `controls`, `platform`, `isMac`, `maximized`, `fullscreen`, `focused`, `buttonLayout` (the desktop's buttons per side, Linux with the plugin, else `null`); actions `minimize()`, `toggleMaximize()`, `close()`, `startDragging()`, `setControls(mode)`, `setProgress(0–1 | 'indeterminate' | null)`, `setBadge(count)`, `requestAttention()`, `setTheme()`. Every caller shares one state (source: docs@e5c48b9:src/pages/integrations/tauri/useTauriWindow.vue:78-95; docs@e5c48b9:src/pages/integrations/tauri/useTauriWindow.vue:101-106).
- `MMenuBar` (in the library since 1.13.0) is what the bar renders for `menus` with custom controls (source: pkg:src/components/MMenuBar.vue:17-25).

## M3 guideline

M3 has no desktop title bar or menu bar. The bar takes a surface or container role and, with `syncNativeTheme`, keeps the native frame, dialogs and menus on the app's `useTheme()` choice, so the window follows the same dark-mode rules as the rest of the app (source: docs@e5c48b9:src/pages/integrations/tauri/MTitleBar.vue:135-137).

## Code

The blocks below use Tauri and `@m3ui-vue/tauri`, which this knowledge base does not contain, so they are marked pseudo: neither type-checked nor validated by `check_template`.

### Window and permissions (src-tauri)

Open the window the way the bar will set it, so the system title bar does not flash first: without decorations for Windows and Linux in `tauri.conf.json`, and native controls on macOS in `tauri.macos.conf.json`, which is merged over it (source: docs@e5c48b9:src/pages/integrations/TauriPage.vue:26-46; docs@e5c48b9:src/pages/integrations/TauriPage.vue:152-159).

```json
{
  "app": {
    "windows": [
      { "label": "main", "title": "Notes", "width": 1100, "height": 720, "decorations": false }
    ]
  }
}
```

```json
{
  "app": {
    "windows": [
      {
        "label": "main", "title": "Notes", "width": 1100, "height": 720,
        "decorations": true,
        "titleBarStyle": "Overlay",
        "hiddenTitle": true,
        "trafficLightPosition": { "x": 16, "y": 20 }
      }
    ]
  }
}
```

`src-tauri/capabilities/default.json` allows what the bar and the composable call; keep only the lines you use (progress, badge and attention are for `useTauriWindow()`) (source: docs@e5c48b9:src/pages/integrations/TauriPage.vue:48-65; docs@e5c48b9:src/pages/integrations/TauriPage.vue:103-109):

```json
{
  "identifier": "default",
  "windows": ["main"],
  "permissions": [
    "core:default",
    "m3ui:default",
    "core:window:allow-minimize",
    "core:window:allow-toggle-maximize",
    "core:window:allow-close",
    "core:window:allow-start-dragging",
    "core:window:allow-set-decorations",
    "core:window:allow-set-title-bar-style",
    "core:window:allow-set-theme",
    "core:window:allow-set-progress-bar",
    "core:window:allow-set-badge-count",
    "core:window:allow-request-user-attention"
  ]
}
```

### Renderer: the app's root component

```vue
<!-- pseudo: needs @m3ui-vue/tauri -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MIconButton, useTheme, type MenuBarMenu } from '@m3ui-vue/m3ui-vue'
import { MTitleBar, useTauriWindow } from '@m3ui-vue/tauri'
import icon from './assets/icon.png'

const { isDark, cycle } = useTheme()
const win = useTauriWindow()
const wrap = ref(true)

const menus = computed<MenuBarMenu[]>(() => [
  { label: 'File', items: [{ label: 'New', icon: 'add', shortcut: 'Ctrl+N', id: 'new' }, { divider: true }, { label: 'Quit', icon: 'logout', danger: true, onSelect: () => win.close() }] },
  { label: 'View', items: [{ label: 'Word wrap', checked: wrap.value, onSelect: () => (wrap.value = !wrap.value) }] },
])
</script>

<template>
  <div class="flex h-full flex-col bg-surface text-on-surface">
    <MTitleBar title="Notes" :icon="icon" color="surface-container" :menus="menus">
      <template #end>
        <MIconButton :icon="isDark ? 'light_mode' : 'dark_mode'" label="Theme" @click="cycle()" />
      </template>
    </MTitleBar>
    <main class="min-h-0 flex-1 overflow-auto">…</main>
  </div>
</template>
```

Import `@m3ui-vue/tauri/styles` next to the library's styles in `main.ts`, and add `html, body, #app { height: 100%; margin: 0; overflow: hidden; }` so the bar stays on top (source: docs@e5c48b9:src/pages/integrations/TauriPage.vue:67-78).

## Phone

Not applicable: this targets Tauri's desktop builds (Windows, macOS, Linux). If the same Vue app is also served on the web, `isTauri` is `false` there and the bar has no window buttons; render the title bar only in Tauri and use the usual adaptive navigation otherwise.

## Wide window

- Custom controls are the default on Windows and Linux; on Windows they lose the Windows 11 snap layouts on the maximize button (Tauri cannot draw the system's buttons over the page). Use `controls="native"` there if you need them (source: docs@e5c48b9:src/pages/integrations/TauriPage.vue:97-101; docs@e5c48b9:src/pages/integrations/TauriPage.vue:161-164).
- Many menus in a narrow window: `menus-visibility="compact"` puts them behind one ☰ button; `menus-position="below"` gives the classic row under the bar (source: docs@e5c48b9:src/pages/integrations/tauri/MTitleBar.vue:133-134).
- Long jobs: `setProgress()` on the taskbar button or dock icon (`'indeterminate'` animates only on Windows), `requestAttention()` when it ends while the user is elsewhere (source: docs@e5c48b9:src/pages/integrations/tauri/useTauriWindow.vue:91-93; docs@e5c48b9:src/pages/integrations/TauriPage.vue:121-123).
- Remembered window size and links in the system browser are not in the package: use Tauri's official `window-state` and `opener` plugins (source: docs@e5c48b9:src/pages/integrations/TauriPage.vue:92-95; docs@e5c48b9:src/pages/integrations/TauriPage.vue:187-193).

## Pitfalls

- A call without its permission in the window's capabilities is logged in the console and does nothing: a missing `allow-start-dragging` means a bar that does not move the window, a missing `allow-set-decorations` a `controls` mode that is never applied (source: docs@e5c48b9:src/pages/integrations/TauriPage.vue:168-169; docs@e5c48b9:src/pages/integrations/TauriPage.vue:103-109).
- Set the window's decorations in `tauri.conf.json` to match `controls`; otherwise the system title bar shows first and disappears when the bar applies its mode (source: docs@e5c48b9:src/pages/integrations/TauriPage.vue:152-154).
- With custom controls the shortcut texts in the menus are only hints: bind the keys yourself. With native controls the native menu binds them, so do not bind them again; native menus show no icons and show `selected` as a check (source: docs@e5c48b9:src/pages/integrations/tauri/MTitleBar.vue:213-223).
- The bar drags the window from empty space; buttons, links and inputs stay clickable, and anything else that should be clickable needs `data-no-drag` (source: docs@e5c48b9:src/pages/integrations/tauri/MTitleBar.vue:164-166).
- The badge works on macOS and some Linux launchers, not on Windows (source: docs@e5c48b9:src/pages/integrations/TauriPage.vue:122).
- `check_template` does not validate the package's components: it skips names imported from `@m3ui-vue/tauri`, so typos in its props are not caught.
