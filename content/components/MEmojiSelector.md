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
keywords: [emoji picker, emoji selector, skin tone, recent emojis, cldr, unicode, search emoji]
sources:
  - "pkg:src/components/MEmojiSelector.vue"
  - "pkg:src/data/emojis.ts"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/composables/_storageKeys.ts"
  - "pkg:src/__tests__/MEmojiSelector.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@cdd6293:CHANGELOG.md:1395"
  - "lib@cdd6293:CHANGELOG.md:1443"
  - "lib@cdd6293:CHANGELOG.md:1452"
  - "docs@e5c48b9:src/pages/components/data-display/MEmojiSelector.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MEmojiSelector` is an Android/Gboard-style Unicode Emoji 15.0 picker with a sticky category bar, localStorage-backed recently used emojis, lazy-loaded CLDR localized + English search, Fitzpatrick skin-tone variants, hovered/focused preview footer, and roving keyboard navigation (source: pkg:src/components/MEmojiSelector.vue:2-17; lib@cdd6293:CHANGELOG.md:1452).

## Usage

### When to use

- Letting users insert emoji into chat messages, comments, notes, or sticker overlays inside a menu, dialog, or composer panel (source: pkg:src/components/MEmojiSelector.vue:2-8).
- Scoped pickers showing only relevant categories (e.g. `['smileys', 'gestures', 'objects']`) or fixed grid column counts (`columns`) (source: pkg:src/components/MEmojiSelector.vue:30-35).

### When not to use

- Single quick reaction button without a picker panel: use `MEmojiButton`.
- Displaying an already chosen emoji: use `MEmoji`.

## Anatomy and variants

- **Root panel**: `div` (`w-full flex-col overflow-hidden rounded-xl bg-surface-container-high`) (source: pkg:src/components/MEmojiSelector.vue:430).
- **Search bar** (when `search` is `true`, default): pill-shaped input (`bg-surface-container-highest`) with leading `search` icon and a clear button when non-empty (source: pkg:src/components/MEmojiSelector.vue:434-456).
- **Category tab strip** (hidden while searching): scrollable `role="tablist"` of Material Symbol icon tabs, highlighting the active category with `bg-secondary-container text-on-secondary-container` (source: pkg:src/components/MEmojiSelector.vue:459-474).
- **Scrolling grid**: scrollable container (`height`, default `"320px"`) with sticky category headings (`<h3>`) and CSS grid (`columns` or `auto-fill` at `emojiSize + 12` px) (source: pkg:src/components/MEmojiSelector.vue:244-248; pkg:src/components/MEmojiSelector.vue:477-527). Toneable emojis display a small bottom-right corner triangle when `skinTones` is enabled (source: pkg:src/components/MEmojiSelector.vue:515-519).
- **Footer & skin-tone popover**: when `preview` or `skinTones` is enabled, a bottom bar displays the hovered/focused emoji + localized name and a default skin-tone button (`✋`) that opens a floating `role="radiogroup"` tone selector (source: pkg:src/components/MEmojiSelector.vue:530-577).

## Behavior

- **Lazy CLDR names & bilingual search**: emoji names and search keywords are dynamically imported for the active locale (`en`, `es`, `fr`, `pt`, `de`, `ja`, `zh`, `ko`; falling back to `en` for others such as Arabic `ar`) and English is also loaded when typing a search query. Matching ignores diacritics (`NFD` normalization) and ranks prefix name matches first (source: pkg:src/components/MEmojiSelector.vue:61-92; pkg:src/components/MEmojiSelector.vue:142-172; pkg:src/__tests__/MEmojiSelector.test.ts:58-78).
- **Recent emojis (`recent`, `recentLimit`)**: clicking an emoji emits `select` and prepends it to localStorage under `storageKey('m3-emoji-recent')` (respecting `storagePrefix`), capped at `recentLimit` (default `24`) and shown in a `"Recently used"` section at the top (source: pkg:src/components/MEmojiSelector.vue:96-124; pkg:src/components/MEmojiSelector.vue:177; pkg:src/__tests__/MEmojiSelector.test.ts:87-104).
- **Skin tones (`skinTones`)**: right-click (`contextmenu`), touch long-press (`450` ms), `Shift+Enter`, or `ContextMenu` on a toneable emoji opens the 6-option tone bar; choosing a tone saves it to `storageKey('m3-emoji-tone')`, updates all toneable emojis in the grid, and emits `select` with the toned emoji (source: pkg:src/components/MEmojiSelector.vue:312-315; pkg:src/components/MEmojiSelector.vue:339-411; pkg:src/__tests__/MEmojiSelector.test.ts:106-129).
- **Keyboard & exposed `focus()`**: `ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`/`Home`/`End` navigate the grid with roving `tabindex`; `ArrowUp` from the top row returns focus to the search input; `ArrowDown` in search jumps to the first emoji; `Enter` in search selects the first result; `Escape` clears search or closes the tone picker without bubbling. Exposed `focus()` focuses the search input or first emoji (source: pkg:src/components/MEmojiSelector.vue:256-331; pkg:src/components/MEmojiSelector.vue:426; pkg:src/__tests__/MEmojiSelector.test.ts:131-146).

## Styling

- **M3 surface tokens**: uses `bg-surface-container-high` for the panel, `bg-surface-container-highest` for the search pill and tone popover, `bg-secondary-container` for active tabs and tone selection, and `outline-variant` for the footer divider (source: pkg:src/components/MEmojiSelector.vue:430; pkg:src/components/MEmojiSelector.vue:435; pkg:src/components/MEmojiSelector.vue:469; pkg:src/components/MEmojiSelector.vue:530; pkg:src/components/MEmojiSelector.vue:554).
- **Sizing**: pass `height` for the scrollable grid area (`"320px"` default), `emojiSize` (`28` default), `columns` (auto-fill by default), and width classes like `w-80` or `max-w-sm` via `class` on the single root element (source: pkg:src/components/MEmojiSelector.vue:35-49; pkg:src/components/MEmojiSelector.vue:430).

## Accessibility

- **Roles & labels**: category strip has `role="tablist"` with `role="tab"` + `aria-selected` + `aria-label`; each category section has `role="group"` + `aria-label`; each emoji button gets its localized CLDR name as `aria-label` (falling back to the emoji character before names load); the tone popover is `role="radiogroup"` with `role="radio"` + `aria-checked` (source: pkg:src/components/MEmojiSelector.vue:459-500; pkg:src/components/MEmojiSelector.vue:552-569; pkg:src/__tests__/MEmojiSelector.test.ts:46-56).
- **Locale keys**: uses 17 `M3Locale` keys (`emojiSearch`, `clearSearch`, `emojiRecent`, `emojiNoResults`, `emojiSkinTone`, `emojiSkinTones`, and the 11 `emojiCategory*` keys) (source: pkg:src/components/MEmojiSelector.vue:128-134; pkg:src/components/MEmojiSelector.vue:175-177; pkg:src/components/MEmojiSelector.vue:337; pkg:src/components/MEmojiSelector.vue:450; pkg:src/composables/useLocale.ts:957-991; pkg:src/composables/useLocale.ts:1122).

## SSR / Nuxt

- **Caveats**: renders safely on the server (localStorage access in setup is wrapped in `try/catch`, returning empty recents and tone `0` during SSR), while CLDR names load asynchronously and category scroll tracking runs after mount on the client (source: pkg:src/components/MEmojiSelector.vue:81-110; pkg:src/components/MEmojiSelector.vue:413-418; pkg:src/__tests__/ssr.test.ts:111-124). "Safely" means no exception: the stored recents and skin tone still cause a hydration mismatch for returning users (see Pitfalls).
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
    <p class="text-body-small text-on-surface-variant">Selected: {{ reaction }}</p>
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
    <MButton variant="tonal" @click="open = true">Pick a parcel icon ({{ chosen || 'none' }})</MButton>

    <MDialog v-model="open" title="Pick a symbol">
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

- **Non-bundled locales fall back to English CLDR names**: the lazy `loaders` map only includes `en`, `es`, `fr`, `pt`, `de`, `ja`, `zh`, and `ko`; if `useLocale().lang` is `'ar'` (as with `arLocale`), UI chrome uses the Arabic `M3Locale` keys while emoji names/search load from English (`en`) (source: pkg:src/components/MEmojiSelector.vue:61-74).
- **Invalid `categories` IDs yield an empty grid**: valid category IDs are `'smileys'`, `'gestures'`, `'people'`, `'animals'`, `'nature'`, `'food'`, `'activities'`, `'travel'`, `'objects'`, `'symbols'`, and `'flags'` (source: pkg:src/components/MEmojiSelector.vue:136-138; pkg:src/data/emojis.ts:12-24).
- **Hydration difference if localStorage has recents or a saved skin tone**: both `recents` and `tone` are read from localStorage during setup (`ref(read(...))`), so the server renders no `Recently used` section, the default tone on every toneable emoji and `✋` on the footer button, while the first client render uses the stored values. A returning user therefore gets a `Hydration node mismatch` or `text content mismatch` when the picker is part of the server-rendered page. Render it only on the client (`<ClientOnly>`, or `v-if` on a flag set in `onMounted`, or inside a dialog or menu that mounts closed), or set `:recent="false"` and `:skin-tones="false"` (source: pkg:src/components/MEmojiSelector.vue:96-112; pkg:src/components/MEmojiSelector.vue:174-178; pkg:src/components/MEmojiSelector.vue:503; pkg:src/components/MEmojiSelector.vue:540-544).
- **`height` is the grid only**: the root is search (about 66 px) + category bar + grid (`height`, default `320px`) + a 56 px footer, so the whole panel is roughly 490 px tall by default. The grid has an explicit height, so the panel does not shrink inside a short flex parent; lower `height` instead (source: pkg:src/components/MEmojiSelector.vue:434-460; pkg:src/components/MEmojiSelector.vue:477-481; pkg:src/components/MEmojiSelector.vue:529-532).
- **`categories` does not filter the `Recently used` section**: recents are stored as plain emoji and shown whatever `categories` allows, so a restricted picker can offer an emoji from an excluded category (source: pkg:src/components/MEmojiSelector.vue:136-138; pkg:src/components/MEmojiSelector.vue:174-178).
- **Instances do not sync**: each instance reads `recents` and `tone` once at setup and writes them back on change, so two pickers on one page show different recents until reloaded (source: pkg:src/components/MEmojiSelector.vue:96-124; pkg:src/components/MEmojiSelector.vue:350-356).
- **Emoji size is inline**: each emoji button and tone button gets `font-size` and `height` from `emojiSize` as inline style, so classes such as `h-12` on the component cannot resize cells; the touch target is `emojiSize + 12` px high (40 px at the default) (source: pkg:src/components/MEmojiSelector.vue:502; pkg:src/components/MEmojiSelector.vue:572).
- **Not a popover**: it renders inline in the flow, with no model binding, no open state and no Escape-to-close of its own (Escape only clears the search or closes the tone row); wrap it in `MMenu`, `MDialog` or your own panel (source: pkg:src/components/MEmojiSelector.vue:320-330; pkg:src/components/MEmojiSelector.vue:429-430).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/data-display/MEmojiSelector.vue and https://m3ui.dev/components/data-display/memojiselector
- Used by example apps: `chat`, `photo` (https://m3ui.dev/examples).
