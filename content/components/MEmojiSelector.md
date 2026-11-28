---
name: MEmojiSelector
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.1.10"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MEmojiSelector }
related: [MEmoji, MEmojiButton, MChatBubble, MSearchField, emojiCategories, withSkinTone]
keywords: [emoji picker, emoji selector, skin tone, recent emojis, cldr, unicode, search emoji, wybór emoji, emotikony, odcień skóry, ostatnio używane]
sources:
  - "pkg:src/components/MEmojiSelector.vue"
  - "pkg:src/data/emojis.ts"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/composables/_storageKeys.ts"
  - "pkg:src/__tests__/MEmojiSelector.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md:540"
  - "lib@9a05736:CHANGELOG.md:588"
  - "lib@9a05736:CHANGELOG.md:597"
  - "docs@51b7fdc:src/pages/components/data-display/MEmojiSelector.vue"
verified: { by: "B2", at: "2026-11-27", method: "source-read" }
---

## Summary

`MEmojiSelector` is an Android/Gboard-style Unicode Emoji 15.0 picker with a sticky category bar, localStorage-backed recently used emojis, lazy-loaded CLDR localized + English search, Fitzpatrick skin-tone variants, hovered/focused preview footer, and roving keyboard navigation (source: pkg:src/components/MEmojiSelector.vue:2-17; lib@9a05736:CHANGELOG.md:597).

## Usage

### When to use

- Letting users insert emoji into chat messages, comments, notes, or sticker overlays inside a menu, dialog, or composer panel (source: pkg:src/components/MEmojiSelector.vue:2-8).
- Scoped pickers showing only relevant categories (e.g. `['smileys', 'gestures', 'objects']`) or fixed grid column counts (`columns`) (source: pkg:src/components/MEmojiSelector.vue:26-31).

### When not to use

- Single quick reaction button without a picker panel: use `MEmojiButton`.
- Displaying an already chosen emoji: use `MEmoji`.

## Anatomy and variants

- **Root panel**: `div` (`w-full flex-col overflow-hidden rounded-xl bg-surface-container-high`) (source: pkg:src/components/MEmojiSelector.vue:386).
- **Search bar** (when `search` is `true`, default): pill-shaped input (`bg-surface-container-highest`) with leading `search` icon and a clear button when non-empty (source: pkg:src/components/MEmojiSelector.vue:390-412).
- **Category tab strip** (hidden while searching): scrollable `role="tablist"` of Material Symbol icon tabs, highlighting the active category with `bg-secondary-container text-on-secondary-container` (source: pkg:src/components/MEmojiSelector.vue:415-430).
- **Scrolling grid**: scrollable container (`height`, default `"320px"`) with sticky category headings (`<h3>`) and CSS grid (`columns` or `auto-fill` at `emojiSize + 12` px) (source: pkg:src/components/MEmojiSelector.vue:208-212; pkg:src/components/MEmojiSelector.vue:433-483). Toneable emojis display a small bottom-right corner triangle when `skinTones` is enabled (source: pkg:src/components/MEmojiSelector.vue:471-475).
- **Footer & skin-tone popover**: when `preview` or `skinTones` is enabled, a bottom bar displays the hovered/focused emoji + localized name and a default skin-tone button (`✋`) that opens a floating `role="radiogroup"` tone selector (source: pkg:src/components/MEmojiSelector.vue:486-533).

## Behavior

- **Lazy CLDR names & bilingual search**: emoji names and search keywords are dynamically imported for the active locale (`en`, `es`, `fr`, `pt`, `de`, `ja`, `zh`, `ko`; falling back to `en` for others such as Polish `pl`) and English is also loaded when typing a search query. Matching ignores diacritics (`NFD` normalization) and ranks prefix name matches first (source: pkg:src/components/MEmojiSelector.vue:57-88; pkg:src/components/MEmojiSelector.vue:138-168; pkg:src/__tests__/MEmojiSelector.test.ts:47-67).
- **Recent emojis (`recent`, `recentLimit`)**: clicking an emoji emits `select` and prepends it to localStorage under `storageKey('m3-emoji-recent')` (respecting `storagePrefix`), capped at `recentLimit` (default `24`) and shown in a `"Recently used"` section at the top (source: pkg:src/components/MEmojiSelector.vue:92-120; pkg:src/components/MEmojiSelector.vue:173; pkg:src/__tests__/MEmojiSelector.test.ts:76-91).
- **Skin tones (`skinTones`)**: right-click (`contextmenu`), touch long-press (`450` ms), `Shift+Enter`, or `ContextMenu` on a toneable emoji opens the 6-option tone bar; choosing a tone saves it to `storageKey('m3-emoji-tone')`, updates all toneable emojis in the grid, and emits `select` with the toned emoji (source: pkg:src/components/MEmojiSelector.vue:275-278; pkg:src/components/MEmojiSelector.vue:302-370; pkg:src/__tests__/MEmojiSelector.test.ts:93-115).
- **Keyboard & exposed `focus()`**: `ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`/`Home`/`End` navigate the grid with roving `tabindex`; `ArrowUp` from the top row returns focus to the search input; `ArrowDown` in search jumps to the first emoji; `Enter` in search selects the first result; `Escape` clears search or closes the tone picker without bubbling. Exposed `focus()` focuses the search input or first emoji (source: pkg:src/components/MEmojiSelector.vue:220-294; pkg:src/components/MEmojiSelector.vue:382; pkg:src/__tests__/MEmojiSelector.test.ts:117-132).

## Styling

- **M3 surface tokens**: uses `bg-surface-container-high` for the panel, `bg-surface-container-highest` for the search pill and tone popover, `bg-secondary-container` for active tabs and tone selection, and `outline-variant` for the footer divider (source: pkg:src/components/MEmojiSelector.vue:386; pkg:src/components/MEmojiSelector.vue:391; pkg:src/components/MEmojiSelector.vue:425; pkg:src/components/MEmojiSelector.vue:486; pkg:src/components/MEmojiSelector.vue:510).
- **Sizing**: pass `height` for the scrollable grid area (`"320px"` default), `emojiSize` (`28` default), `columns` (auto-fill by default), and width classes like `w-80` or `max-w-sm` via `class` on the single root element (source: pkg:src/components/MEmojiSelector.vue:31-45; pkg:src/components/MEmojiSelector.vue:386).

## Accessibility

- **Roles & labels**: category strip has `role="tablist"` with `role="tab"` + `aria-selected` + `aria-label`; each category section has `role="group"` + `aria-label`; each emoji button gets its localized CLDR name as `aria-label` (falling back to the emoji character before names load); the tone popover is `role="radiogroup"` with `role="radio"` + `aria-checked` (source: pkg:src/components/MEmojiSelector.vue:415-456; pkg:src/components/MEmojiSelector.vue:508-525; pkg:src/__tests__/MEmojiSelector.test.ts:35-45).
- **Locale keys**: uses 17 `M3Locale` keys (`emojiSearch`, `clearSearch`, `emojiRecent`, `emojiNoResults`, `emojiSkinTone`, `emojiSkinTones`, and the 11 `emojiCategory*` keys) (source: pkg:src/components/MEmojiSelector.vue:124-130; pkg:src/components/MEmojiSelector.vue:171-173; pkg:src/components/MEmojiSelector.vue:300; pkg:src/components/MEmojiSelector.vue:406; pkg:src/composables/useLocale.ts:704-719; pkg:src/composables/useLocale.ts:800).

## SSR / Nuxt

- **Caveats**: renders safely on the server (localStorage access in setup is wrapped in `try/catch`, returning empty recents and tone `0` during SSR), while CLDR names load asynchronously and category scroll tracking runs after mount on the client (source: pkg:src/components/MEmojiSelector.vue:77-106; pkg:src/components/MEmojiSelector.vue:372-375; pkg:src/__tests__/ssr.test.ts:65-77).
- **Nuxt**: auto-imported as `<MEmojiSelector>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MEmojiSelector } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MEmojiSelector @select="(emoji) => console.log(emoji)" />
</template>
```

### Typical: compact picker inside a card with selected output

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MEmojiSelector } from '@m3ui-vue/m3ui-vue'

const reaction = ref('📦')
</script>

<template>
  <div class="w-80 space-y-2">
    <MEmojiSelector :columns="8" :emoji-size="24" height="240px" @select="reaction = $event" />
    <p class="text-body-small text-on-surface-variant">Wybrano: {{ reaction }}</p>
  </div>
</template>
```

### Advanced: category-filtered picker inside a dialog without recent storage

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = ref(false)
const chosen = ref('')
const selector = ref<{ focus: () => void } | null>(null)

function onPick(emoji: string) {
  chosen.value = emoji
  open.value = false
}
</script>

<template>
  <div class="space-y-2">
    <MButton variant="tonal" @click="open = true">Wybierz ikonę paczki ({{ chosen || 'brak' }})</MButton>

    <MDialog v-model="open" title="Wybierz symbol">
      <MEmojiSelector
        ref="selector"
        :categories="['objects', 'symbols', 'gestures']"
        :recent="false"
        :skin-tones="false"
        height="260px"
        @select="onPick"
      />
    </MDialog>
  </div>
</template>
```

## Pitfalls

- **Non-bundled locales fall back to English CLDR names**: the lazy `loaders` map only includes `en`, `es`, `fr`, `pt`, `de`, `ja`, `zh`, and `ko`; if `useLocale().lang` is `'pl'` (as in a custom Polish locale), UI chrome uses your Polish `M3Locale` keys while emoji names/search load from English (`en`) (source: pkg:src/components/MEmojiSelector.vue:57-70).
- **Invalid `categories` IDs yield an empty grid**: valid category IDs are `'smileys'`, `'gestures'`, `'people'`, `'animals'`, `'nature'`, `'food'`, `'activities'`, `'travel'`, `'objects'`, `'symbols'`, and `'flags'` (source: pkg:src/components/MEmojiSelector.vue:132-134; pkg:src/data/emojis.ts:12-24).
- **Hydration difference if localStorage has recents**: SSR renders without `Recently used` (the recent list is `[]` on server), whereas on the client localStorage is read during setup; mount inside a client-only dialog/popover or disable `recent` if used directly in SSR-rendered page bodies (inferred from source: pkg:src/components/MEmojiSelector.vue:94-105; pkg:src/components/MEmojiSelector.vue:173).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/data-display/MEmojiSelector.vue and https://m3ui.dev/components/data-display/memojiselector
- Used by example apps: `chat`, `photo` (https://m3ui.dev/examples).
