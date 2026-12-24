---
name: MListItem
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Lists"
  url: "https://m3.material.io/components/lists"
  expressive: true
since: null
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MListItem }
related: [MList, MListGroup, MListSubheader, MAvatar, MIcon, MSwitch, MCheckbox, MChip, MBadge, MIconButton]
keywords: [list item, row, headline, supporting text, overline, leading icon, trailing switch, avatar, expandable row, clickable row]
sources:
  - "pkg:src/components/MListItem.vue"
  - "pkg:src/components/MList.vue"
  - "pkg:src/__tests__/MListKeyboard.test.ts"
  - "pkg:src/__tests__/MListItemExpandable.test.ts"
  - "pkg:src/__tests__/MListItemNestedControl.test.ts"
  - "pkg:src/__tests__/MListItemShape.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@cdd6293:CHANGELOG.md:924-927"
  - "lib@cdd6293:CHANGELOG.md:1231"
  - "lib@cdd6293:CHANGELOG.md:1417"
  - "docs@e5c48b9:src/pages/components/data-display/MList.vue"
  - "https://m3.material.io/components/lists"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "source-read" }
---

## Summary

`MListItem` is one row of an `MList`: a headline with optional overline, supporting text and description, a leading icon, avatar, image or checkbox, and trailing text, icon, switch or checkbox. Depending on its props it is a plain list item, a button, a link, a listbox option or an expandable header (source: pkg:src/components/MListItem.vue:158-171; pkg:src/components/MListItem.vue:470-482). Use it only inside an `MList` or `MListGroup`; without a list it falls back to default settings (source: pkg:src/components/MListItem.vue:125-143).

## Usage

### When to use

- Every row of an order, basket, task or settings list: one headline plus at most two supporting lines.
- A row that opens something: `@click`, `href`, or `to`.
- A settings row with a switch or checkbox on the right: `trailing="switch"` with `v-model:trailingValue`.
- A group of sub-rows: `expandable` + the `children` slot.

### When not to use

- Rows with several columns of data or sorting: `MDataTable`.
- Rows whose content is mostly custom (a thumbnail, three buttons, a progress bar): use `MCard` per row, or the default slot of `MListItem` (source: pkg:src/components/MListItem.vue:635-643).
- A menu item inside `MMenu`: `MMenuItem`.
- Rows with a trailing action that must stay a separate tap target on a phone: keep one primary action per row; extra controls go in `trailing`, where pressing them does not darken or morph the row. A click on such a control still bubbles to the row's `@click` (and selects it in a selectable list) unless you stop it (`@click.stop` on the control); only an expandable header ignores clicks that start on a nested control (source: pkg:src/components/MListItem.vue:365-378; pkg:src/components/MListItem.vue:429-454).

## Anatomy and variants

Parts left to right: state layer, optional divider line, leading, text column (overline, headline, supporting text, description), trailing (source: pkg:src/components/MListItem.vue:565-666).

| Part | Props that fill it | Notes |
|---|---|---|
| Headline | `title` | `text-body-large`, truncated (one line) (source: pkg:src/components/MListItem.vue:636) |
| Overline | `overline` or `#overline` | `text-label-small`, above the headline (source: pkg:src/components/MListItem.vue:632-634) |
| Supporting text | `subtitle` | shown from 2 lines up; truncated in two-line rows, wraps in three-line rows (source: pkg:src/components/MListItem.vue:637-639) |
| Description | `description` | shown only in three-line rows, clamped to 2 lines (source: pkg:src/components/MListItem.vue:640-642) |
| Leading | `leading` (`icon`, `avatar`, `checkbox`, `radio`, `image`, `icon-container`) or `icon` / `avatarName` / `avatarSrc` / `image` | resolved automatically from the props that are set (source: pkg:src/components/MListItem.vue:205-211) |
| Trailing | `trailing` (`icon`, `text`, `switch`, `checkbox`) or `trailingIcon` / `trailingText` | resolved automatically (source: pkg:src/components/MListItem.vue:213-219) |

- **Lines** (`lines`, else the list's `lines`, else detected): a `description`, or `overline` together with `subtitle`, makes 3 lines; a `subtitle` or `overline` alone makes 2; otherwise 1 (source: pkg:src/components/MListItem.vue:150-156). Minimum heights are 56, 72 and 88 dp (source: pkg:src/components/MListItem.vue:257-260).
- **Leading kinds**: `icon` is 24 px in `on-surface-variant`; `icon-container` is a 40 px circle in the chosen role colour (`iconContainerColor`: primary, secondary, tertiary, error, success, and `warning` since 1.11.0); `avatar` is a 40 px `MAvatar`: the photo from `avatarSrc` (since 1.11.0), or the initials of `avatarName` when there is none or it fails to load; `image` is a 56 px square with `rounded-md` and an empty alternative text; `checkbox` shows the row's selected state (source: pkg:src/components/MListItem.vue:580-628; pkg:src/components/MListItem.vue:221-229).
- **Row kinds**: option (selectable list and a `value`, not a link or expandable), button (clickable or has a click listener), link (`href` renders `a`, `to` renders `router-link`), plain list item, expandable header (source: pkg:src/components/MListItem.vue:158-171; pkg:src/components/MListItem.vue:395-400).
- **States**: `active` forces the selected look (`bg-secondary-container`), `disabled` sets 38% opacity and blocks pointer events (source: pkg:src/components/MListItem.vue:279-285).
- **Expressive shape morph**: corners spring from 4 px at rest to 8 px on hover, 16 px on press, keyboard focus or selection; segmented lists round the outer corners of each run to 16 px (source: pkg:src/components/MListItem.vue:290-338; pkg:src/__tests__/MListItemShape.test.ts:21-44).

## Behavior

- **Click.** `click` fires for clickable rows, option rows and expandable headers; on an expandable header it comes after `update:expanded` (the component's JSDoc says "right before it toggles", but the code toggles and emits `update:expanded` first); a disabled row emits nothing (source: pkg:src/components/MListItem.vue:422-454).
- **Keyboard.** A clickable non-link row is a `div role="button"` with `tabindex="0"` inside an `li`; Enter and Space activate it. Links stay `a` elements inside an `li` and keep their link role (source: pkg:src/__tests__/MListKeyboard.test.ts:56-75; pkg:src/components/MListItem.vue:182-194). Keys only act when the row itself has focus, not a control inside it (source: pkg:src/components/MListItem.vue:185).
- **Selection.** In a `selectable` `MList` a row with `value` calls the list's `select`; `active` is true when `value` equals the list's `selected` (source: pkg:src/components/MListItem.vue:196-203; pkg:src/components/MListItem.vue:450-452).
- **Expandable.** `expandable` renders an `li` with a header `role="button"` (`aria-expanded`, `aria-controls`) and the `children` slot in a collapse transition (300 ms open, 250 ms close, grid-rows animation). Enter/Space toggle it. `expanded` is a v-model; without it the row keeps its own state, and a change of the prop is followed (source: pkg:src/components/MListItem.vue:121-123; pkg:src/components/MListItem.vue:414-427; pkg:src/components/MListItem.vue:530-536; pkg:src/__tests__/MListItemExpandable.test.ts:19-48).
- **Controls inside the row.** A button, link or input in `#trailing` or `#leading` has its own hover and press: pressing it neither darkens nor morphs the row, and on an expandable header a switch in `#trailing` does not toggle the row (source: pkg:src/components/MListItem.vue:365-378; pkg:src/__tests__/MListItemNestedControl.test.ts:22-76; lib@cdd6293:CHANGELOG.md:927).
- **Trailing switch or checkbox** (`trailing="switch"` / `"checkbox"`): emits `update:trailingValue` with the inverted value; the row keeps no state, so bind `trailingValue` (source: pkg:src/components/MListItem.vue:464-466; pkg:src/components/MListItem.vue:659-664).
- **Indent.** `indent` sets the left padding of the expanded children (number = px, or a CSS length); the default is 2rem (source: pkg:src/__tests__/MListItemNestedControl.test.ts:78-87; pkg:src/components/MListItem.vue:682-686).

## Styling

- Text colours: headline `on-surface`; overline, supporting text and icons `on-surface-variant`; all become `on-secondary-container` while active (source: pkg:src/components/MListItem.vue:236-238).
- The `class` and any other attribute you pass go to the row element (the one that looks like the item), not to the `li` wrapper around a button or link row (source: pkg:src/components/MListItem.vue:115; pkg:src/__tests__/MListKeyboard.test.ts:85-89). `inheritAttrs` is off. Exception: on an `expandable` item the attrs (`class`, `style`, `id`, listeners) go to the outer `li` that holds the header row and the children, so a `bg-*` or padding class there also covers the children and does not style the header row (source: pkg:src/components/MListItem.vue:115; pkg:src/components/MListItem.vue:470).
- The row is `flex w-full items-center gap-4 px-4` with a `min-w-0 flex-1` text column: long titles truncate, and `#leading` / `#trailing` content shrinks unless it has `shrink-0` (source: pkg:src/components/MListItem.vue:269-276; pkg:src/components/MListItem.vue:565-633).
- Corner radius is written inline by the spring, so `rounded-*` classes on a row do not apply; shape is not configurable per row except through list kind (`nav` keeps the pill) (inferred from source: pkg:src/components/MListItem.vue:334-338).
- Replace parts with slots when the props are not enough: `#leading`, `#overline`, the default slot (replaces headline, supporting text and description together), `#trailing` (source: pkg:src/components/MListItem.vue:580-665).
- Dividers come from the list (`dividers`), not from the row (source: pkg:src/components/MListItem.vue:572-578).

## Accessibility

- Role per kind: `option` with `aria-selected` and `tabindex` 0 for the active one, -1 for others; `button` with `tabindex` 0 (-1 when disabled); `listitem` for plain rows; links keep the native `a` role (source: pkg:src/components/MListItem.vue:165-181; pkg:src/components/MListItem.vue:546-552).
- Disabled option and button rows get `aria-disabled="true"` (source: pkg:src/components/MListItem.vue:552). A disabled plain row only dims.
- The expandable header announces `aria-expanded` and points to the children with `aria-controls`; the chevron icon is decorative (source: pkg:src/components/MListItem.vue:472-478; pkg:src/__tests__/MListItemExpandable.test.ts:20-28).
- The leading `image` has an empty alternative text (decorative). If the picture carries information, put it in the text or use `#leading` with your own `img` and `alt` (source: pkg:src/components/MListItem.vue:618).
- The avatar shows initials only; screen readers read the letters. Keep the person's name in `title` (source: pkg:src/components/MListItem.vue:615).
- Active, `nav` and selected rows differ only visually unless the list is a listbox. Add `aria-current="page"` yourself for the current destination (inferred from source: pkg:src/components/MListItem.vue:546-552).

## SSR / Nuxt

- Renders on the server. Row corner radii, the segmented run position and the state layer opacity depend on client state and pointer events, so the first server paint has square corners and is corrected after hydration (inferred from source: pkg:src/components/MListItem.vue:315-338).
- `to` renders the global `router-link` component: needs Vue Router (always present in Nuxt); in a plain Vue app without a router, use `href` (source: pkg:src/components/MListItem.vue:395-400).
- Auto-imported as `<MListItem>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MList, MListItem } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MList aria-label="Pick lists">
    <MListItem title="Pick list 2041" subtitle="12 items" icon="shopping_basket" />
  </MList>
</template>
```

### Typical: leading kinds, trailing text and a link row

```vue
<script setup lang="ts">
import { MList, MListItem } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MList aria-label="Team">
    <MListItem title="Anna Smith" subtitle="Packing" leading="avatar" avatar-name="Anna Smith" trailing-text="active" />
    <MListItem
      title="Permissions"
      subtitle="Company roles"
      icon="admin_panel_settings"
      leading="icon-container"
      icon-container-color="tertiary"
      trailing-icon="chevron_right"
      href="/admin/team"
    />
    <MListItem overline="URGENT" title="Order 1043" subtitle="Out of stock on the shelf" description="The manager has been notified." icon="error" />
  </MList>
</template>
```

### Advanced: expandable rows with a controlled state and a nested switch

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MList, MListItem } from '@m3ui-vue/m3ui-vue'

const open = ref(true)
const emailOn = ref(true)
const pushOn = ref(false)
</script>

<template>
  <MList aria-label="Notifications">
    <MListItem v-model:expanded="open" title="Notifications" icon="notifications" expandable :indent="12">
      <template #children>
        <MListItem
          title="E-mail"
          trailing="switch"
          :trailing-value="emailOn"
          @update:trailing-value="emailOn = $event"
        />
        <MListItem
          title="Phone notifications"
          trailing="switch"
          :trailing-value="pushOn"
          @update:trailing-value="pushOn = $event"
        />
      </template>
    </MListItem>
  </MList>
</template>
```

### Scenario: basket row with a status chip in `#trailing` (phone)

```vue
<!-- nuxt -->
<script setup lang="ts">
type BasketRow = { id: string; name: string; orders: number; statusName: string }

defineProps<{ baskets: BasketRow[] }>()
const emit = defineEmits<{ open: [id: string] }>()
</script>

<template>
  <MList :lines="2" :dividers="true" aria-label="Baskets to pack">
    <MListItem
      v-for="basket in baskets"
      :key="basket.id"
      icon="shopping_basket"
      :title="basket.name"
      :subtitle="`${basket.orders} orders`"
      @click="emit('open', basket.id)"
    >
      <template #trailing>
        <MChip class="max-w-32" :title="basket.statusName">
          <span class="truncate">{{ basket.statusName }}</span>
        </MChip>
      </template>
    </MListItem>
  </MList>
</template>
```

When space is short, truncate long labels with an ellipsis (`truncate`) while keeping the full string available in a tooltip (`title`).

## Pitfalls

- `leading="radio"` is in the type but has no template branch: nothing is drawn. Use the `#leading` slot with `MRadio`, or a selectable list (source: pkg:src/components/MListItem.vue:580-628; pkg:dist/api.json).
- `lines="1"` (also from the list) hides `subtitle`; `description` appears only with 3 lines. A `description` raises the detected line count to 3 by itself, so it shows unless `lines` (or the list's `lines`) is 1 or 2, which hides it (source: pkg:src/components/MListItem.vue:150-156; pkg:src/components/MListItem.vue:637-640).
- On an `expandable` row only `icon`, the `#leading` slot, the `#trailing` slot and the chevron are drawn: `avatarName`, `avatarSrc`, `image`, `trailingIcon`, `trailingText` and `trailing` kinds are ignored (inferred from source: pkg:src/components/MListItem.vue:501-527).
- Children of an expandable row are not a nested `ul`: nested `MListItem`s render as list items inside a `div`, so assistive technology does not announce a sub-list (inferred from source: pkg:src/components/MListItem.vue:530-536).
- Without `v-model:trailingValue` a trailing switch never changes: it shows `trailingValue` and only emits (source: pkg:src/components/MListItem.vue:659-664).
- `to` with no router logs "Failed to resolve component: router-link" (inferred from source: pkg:src/components/MListItem.vue:398).
- Before 1.1.4 keyboard users could not reach clickable rows; do not copy old workarounds with extra `tabindex` (source: lib@cdd6293:CHANGELOG.md:1240).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/data-display/MList.vue (the page that documents `MList`, `MListItem`, `MListSubheader` and `MListGroup`); site: https://m3ui.dev/components/data-display/mlist.
- Example applications using `MListItem`: flick, music, org, photo, recipes, travel.
