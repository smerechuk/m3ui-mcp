---
id: polish-locale
title: "Polish locale for M3UI (M3Locale) with plural helpers"
devices: [phone, tablet, desktop]
components: [MDataTable, MPagination, MBottomSheet, MDatePicker, MSnackbar, MConfirmDialog]
composables: [useLocale, defaultLocale]
guidelines: [i18n, accessibility]
keywords: [polish, locale, i18n, translation, m3locale, pl, plural, language, lang, aria labels]
sources:
  - "lib@63e26b0:CHANGELOG.md:33-37"
  - "https://m3.material.io/foundations/layout/bidirectionality-rtl"
  - "https://m3ui.dev/getting-started/i18n.md"
  - "pkg:src/composables/useLocale.ts:3-10"
  - "pkg:src/composables/useLocale.ts:938-942"
  - "pkg:src/composables/useLocale.ts:1211-1228"
  - "pkg:src/composables/useLocale.ts:1734-1758"
  - "pkg:src/locales/index.ts:1-9"
  - "pkg:src/components/MPagination.vue:26-33"
  - "pkg:src/components/MDataTable.vue:431-434"
  - "pkg:src/components/MDataTable.vue:586-590"
  - "pkg:src/components/MTimeline.vue:126"
  - "pkg:src/plugin.ts:59"
  - "pkg:src/plugin.ts:190-192"
  - "pkg:src/composables/useLocale.ts:1734"
  - "pkg:dist/index.d.ts:26-27"
  - "nuxt:dist/module.d.mts:16-21"
  - "nuxt:dist/runtime/plugin.js:36-40"
verified:
  by: "audit-1.10.1"
  at: "2026-12-02"
  method: source-read
---

## When

Configure it once at app startup: all built-in texts of M3UI (button labels of pickers, table footers, aria labels, announcements for drag and drop) are English until you pass a locale. The library has presets for es, fr, pt, de, ja, zh, ko and ar (Arabic) but none for Polish, so a Polish app needs its own object (see gaps.md, section "No Polish locale").

Translate only the keys of the components your app actually renders; the `M3Locale` interface has 768 keys (including specialized components like maps, Gantt, odontogram, quiz, and certificate). Anything you omit stays English.

## Components

- `createM3UI({ locale })` or, in Nuxt, `m3ui: { locale }` takes a `Partial<M3Locale>` (a plain object or a ref). `M3Locale` and `defaultLocale` are exported from the main entry point (source: pkg:src/plugin.ts:59; pkg:dist/index.d.ts:26-27).
- `useLocale()` (Nuxt: `useM3Locale()`) returns the merged texts (English defaults overridden by yours); read it in your own components that must say the same word as a library component (source: pkg:src/composables/useLocale.ts:1749-1758).
- `lang` is a key of the same object (a BCP 47 tag). Calendars, pickers and relative time format dates and numbers with it, so set `lang: 'pl'` or they stay English even when the buttons are Polish (source: pkg:src/composables/useLocale.ts:939).
- `useToast` and `useNotification` mount in an app of their own; the plugin hands them the same locale (source: pkg:src/composables/useLocale.ts:1736-1747).
- The Nuxt option also accepts a preset code or `'auto'` (follows `@nuxtjs/i18n`); `'auto'` maps only to the eight presets, English otherwise, so it never gives Polish (source: nuxt:dist/module.d.mts:16-21; nuxt:dist/runtime/plugin.js:36-40).

## M3 guideline

Material expects text in the user's language and layouts that tolerate its length; Polish labels are often longer than English ones. The M3 guidance on bidirectionality and localization is about layout and direction rather than wording, so the rule that applies here is practical: every string a component shows or announces must be in the user's language, including the ones read by a screen reader (source: https://m3ui.dev/getting-started/i18n.md; https://m3.material.io/foundations/layout/bidirectionality-rtl). M3UI keeps all of them in one flat object; it does not implement plural rules.

## Code

### The locale object, typed against the library (Nuxt)

```ts
// app/locales/pl.ts
import type { M3Locale } from '@m3ui-vue/m3ui-vue'

/**
 * Polish texts of the M3UI components. Only the keys the app uses; the rest stays English.
 * Texts with numbers are not inflected (see the MDataTable and MTimeline notes in Pitfalls).
 */
export const plLocale = {
  lang: 'pl',

  // Common
  search: 'Szukaj...',
  noResults: 'Brak wyników',
  close: 'Zamknij',
  menu: 'Menu',
  cancel: 'Anuluj',
  confirm: 'Potwierdź',
  loading: 'Wczytywanie',
  previous: 'Wstecz',
  next: 'Dalej',
  today: 'Dziś',
  more: 'więcej',
  clear: 'Wyczyść',
  remove: 'Usuń',
  finish: 'Zakończ',
  ok: 'OK',
  expand: 'Rozwiń',
  collapse: 'Zwiń',
  undo: 'Cofnij',
  redo: 'Ponów',

  // Table (number strings: see pitfalls)
  selectedCount: 'zaznaczone',
  recordCount: 'pozycja',
  columns: 'Kolumny',
  exportCsv: 'Eksportuj CSV',
  noGroup: 'Bez grupy',

  // Pagination
  paginationRange: '{from}–{to} z {total}',
  paginationPage: 'Strona {page} z {pages}',
  previousPage: 'Poprzednia strona',
  nextPage: 'Następna strona',

  // Dates and times
  selectDate: 'Wybierz datę',
  dateInputLabel: 'Data',
  dateToggleInput: 'Przełącz na wpisywanie',
  dateToggleCalendar: 'Przełącz na kalendarz',
  dateSwitchToYear: 'Przełącz na wybór roku',
  dateSwitchToDay: 'Przełącz na wybór dnia',
  previousMonth: 'Poprzedni miesiąc',
  nextMonth: 'Następny miesiąc',
  selectRange: 'Wybierz zakres',
  pickStart: 'Wybierz początek',
  pickEnd: 'Wybierz koniec',
  selectTime: 'Wybierz godzinę',
  timeHourSelection: 'Wybierz godzinę',
  timeMinuteSelection: 'Wybierz minuty',
  timeToggleKeyboard: 'Przełącz na wpisywanie',
  timeToggleDial: 'Przełącz na tarczę zegara',
  timeToggleScroll: 'Przełącz na przewijanie',

  // Sheets, lists, loading
  sheetExpand: 'Rozwiń arkusz',
  sheetCollapse: 'Zwiń arkusz',
  sheetDismiss: 'Zamknij arkusz',
  selectAll: 'Zaznacz wszystko',
  clearSearch: 'Wyczyść wyszukiwanie',
  noItems: 'Brak pozycji',
  loadingMore: 'Wczytywanie...',
  noMoreItems: 'To już wszystko',
  timelineShowMore: 'Pokaż więcej: {count}',
  timelineShowLess: 'Pokaż mniej',

  // Search and commands
  searchCommand: 'Szukaj polecenia...',
  navigateHint: 'wybór',
  selectHint: 'zatwierdź',
  openHint: 'otwórz',
  closeHint: 'zamknij',

  // Code blocks and resizable panes (since 1.10.0)
  codeCopy: 'Kopiuj kod',
  codeCopied: 'Skopiowano',
  paneResize: 'Zmień rozmiar paneli',

  // Comment threads (since 1.10.0)
  commentPlaceholder: 'Dodaj komentarz…',
  commentReplyTo: 'Odpowiedz użytkownikowi {name}…',
  commentReply: 'Odpowiedz',
  commentEdit: 'Edytuj',
  commentDelete: 'Usuń',
  commentSave: 'Zapisz',
  commentSend: 'Wyślij',
  commentEdited: 'edytowano',
  commentActions: 'Akcje komentarza',
  commentShowReply: 'Pokaż 1 odpowiedź',
  commentShowReplies: 'Pokaż odpowiedzi: {count}',
  commentHideReplies: 'Ukryj odpowiedzi',

  // Reactions and avatar groups (since 1.10.0)
  reactionAdd: 'Dodaj reakcję',
  reactionCount: '{emoji}: {count}',
  avatarGroupMore: 'jeszcze {count}',

  // Drag and drop (screen readers)
  reorderHandle: 'Zmień kolejność',
  reorderGrabbed: 'Pozycja wybrana, miejsce {pos} z {total}. Strzałkami ją przesuniesz, spacją upuścisz, Escape anuluje.',
  reorderMoved: 'Przeniesiono na miejsce {pos} z {total}.',
  reorderDropped: 'Upuszczono na miejscu {pos} z {total}.',
  reorderCancelled: 'Zmiana kolejności anulowana.',
  kanbanMoved: 'Przeniesiono do: {column}, miejsce {pos} z {total}.',

  // Phone, result, chart
  phoneCountry: 'Kraj',
  phoneSearchCountry: 'Szukaj kraju',
  phoneInvalid: 'Niepełny numer telefonu',
  resultSuccessTitle: 'Gotowe',
  resultErrorTitle: 'Coś poszło nie tak',
  resultErrorDesc: 'Wystąpił nieoczekiwany błąd. Spróbuj ponownie.',
  result404Title: 'Nie znaleziono strony',
  result403Title: 'Brak dostępu',
  sparklineSummary: 'Od {first} do {last}, najmniej {min}, najwięcej {max}',

  // Notifications (MNotificationCenter)
  notifTitle: 'Powiadomienia',
  notifMarkAllRead: 'Oznacz wszystkie jako przeczytane',
  notifAll: 'Wszystkie',
  notifUnread: 'Nieprzeczytane',
  notifEmpty: 'Wszystko przeczytane',
  notifToday: 'Dziś',
  notifYesterday: 'Wczoraj',
  notifDismiss: 'Odrzuć',
  notifMarkRead: 'Oznacz jako przeczytane',
  notifMarkUnread: 'Oznacz jako nieprzeczytane',

  // Point of sale (MPosKeypad, MReceipt)
  keypadDelete: 'Usuń',
  keypadClear: 'Wyczyść',
  keypadChange: 'Reszta',
  keypadRemaining: 'Do zapłaty',
  receiptSubtotal: 'Suma częściowa',
  receiptTotal: 'Razem',
  receiptPaid: 'Zapłacono',
  receiptChange: 'Reszta'
} satisfies Partial<M3Locale>
```

```ts
// nuxt.config.ts (fragment)
import { plLocale } from './app/locales/pl'

export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt'],
  // The object goes into the module options: strings only, no functions.
  m3ui: { locale: plLocale }
})
```

### A test that keeps the object honest (vitest)

```ts
// tests/app/pl-locale.test.ts
import { defaultLocale } from '@m3ui-vue/m3ui-vue'
import { describe, expect, it } from 'vitest'
import { plLocale } from '../../app/locales/pl'

const placeholders = (text: string) => (text.match(/\{[a-zA-Z]+\}/g) ?? []).sort()

describe('polska lokalizacja M3UI', () => {
  const entries = Object.entries(plLocale) as [keyof typeof defaultLocale, string][]

  it('używa tylko kluczy, które istnieją w bibliotece', () => {
    for (const [key] of entries) expect(Object.keys(defaultLocale)).toContain(key)
  })

  it('zachowuje zmienne w nawiasach klamrowych', () => {
    for (const [key, value] of entries) {
      expect(placeholders(value), key).toEqual(placeholders(String(defaultLocale[key])))
    }
  })

  it('nie powtarza zmiennej (biblioteka podstawia tylko pierwsze wystąpienie)', () => {
    for (const [key, value] of entries) {
      const found = value.match(/\{[a-zA-Z]+\}/g) ?? []
      expect(new Set(found).size, key).toBe(found.length)
    }
  })

  it('tłumaczy wszystko poza krótkimi słowami wspólnymi z angielskim', () => {
    const same = entries.filter(([key, value]) => value === defaultLocale[key]).map(([key]) => key)
    expect(same.sort()).toEqual(['menu', 'ok', 'reactionCount'])
  })
})
```

### Your own wording that matches the library, and plural forms (Nuxt)

```ts
// app/utils/plural.ts
const rules = new Intl.PluralRules('pl')

/** Picks the noun form: plural(5, ['zamówienie', 'zamówienia', 'zamówień']) returns "zamówień". */
export function plural(count: number, forms: readonly [one: string, few: string, many: string]): string {
  const category = rules.select(count)
  if (category === 'one') return forms[0]
  if (category === 'few') return forms[1]
  return forms[2]
}

export const countLabel = (count: number, forms: readonly [string, string, string]) => `${count} ${plural(count, forms)}`
```

```vue
<!-- nuxt -->
<script setup lang="ts">
// A custom button with the same meaning as in library dialogs: reuse the same locale key.
const locale = useM3Locale()
const props = defineProps<{ count: number }>()
const emit = defineEmits<{ clear: [], confirm: [] }>()
</script>

<template>
  <div class="flex items-center gap-2">
    <span class="text-body-medium text-on-surface-variant">{{ countLabel(props.count, ['zamówienie', 'zamówienia', 'zamówień']) }}</span>
    <MButton variant="text" @click="emit('clear')">{{ locale.clear }}</MButton>
    <MButton @click="emit('confirm')">{{ locale.confirm }}</MButton>
  </div>
</template>
```

### Plain Vue

```ts
// main.ts
import { createApp } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import { plLocale } from './locales/pl'
import App from './App.vue'

createApp(App).use(createM3UI({ locale: plLocale })).mount('#app')
```

### Switching the language while the app runs (plain Vue)

`createM3UI` accepts a ref: the components read it through `toValue` in a `watchEffect`, so changing the ref re-renders every library text, toasts included (source: pkg:src/plugin.ts:190-192; pkg:src/composables/useLocale.ts:1749-1758).

```ts
// locales/active.ts
import { ref } from 'vue'
import type { M3Locale } from '@m3ui-vue/m3ui-vue'
import { plLocale } from './pl'

/** Pass it as `locale` to the M3UI plugin in main.ts. */
export const m3Locale = ref<Partial<M3Locale>>(plLocale)

/** English needs only `lang`: missing keys fall back to the English defaults. */
export function setLanguage(lang: 'pl' | 'en') {
  m3Locale.value = lang === 'pl' ? plLocale : { lang: 'en' }
  document.documentElement.lang = lang
}
```

### Switching the language in Nuxt

The `@m3ui-vue/nuxt` module (0.7.0) has no public way to switch to Polish while the app runs:

- `m3ui.locale` with an object is fixed at build time (module options are serialized, so a ref does not survive).
- `m3ui.locale: 'auto'` follows `@nuxtjs/i18n` at runtime, but only between English and the eight presets (es, fr, pt, de, ja, zh, ko, ar); Polish falls back to English (source: nuxt:dist/runtime/plugin.js:36-40).
- `M3_LOCALE_KEY`, the injection key the components read, is not exported from the package, so your own `provide` cannot override it; `useM3Locale()` only reads (source: pkg:src/composables/useLocale.ts:1734).

What works: one language per deployment (the object above), or `'auto'` when the second language is one of the presets. On one screen you can switch the parts that take texts as props (`MDatePicker` `locale` for month and day names, its `prev-month-label` / `next-month-label`; `MDataTable` `selected-text`, `records-text`), but components without such props (`MPagination`, `MReceipt`, `MPosKeypad`) stay in the app language. Do not install `createM3UI` a second time from your own plugin as a workaround: it is not documented and registers everything again.

## Phone

Check the translated labels at 360 px: Polish words are longer, so a navigation bar label, a chip or a tab can be cut off. The aria texts do not take room but matter on a phone with TalkBack: a screen that looks Polish and is read in English is a common miss, which is why the sheet, reorder and picker keys are in the list above. Keep texts that appear in live feedback or status announcements short.

## Wide window

The table footer and the pagination are the most visible library texts. `paginationRange` and `paginationPage` have placeholders only, so "1–10 z 240" and "Strona 1 z 24" read correctly in Polish with no plural logic. For your own counts use `countLabel` above; for the library's, use the wording without inflection (see Pitfalls).

## Pitfalls

- `MDataTable` and `MTable` append a literal English `s` to `selectedCount` and `recordCount` when the count is not 1 (`{{ selected.length }} {{ selectedText ?? locale.selectedCount }}{{ selected.length !== 1 ? 's' : '' }}`), so "zaznaczone" becomes "zaznaczones" (source: pkg:src/components/MDataTable.vue:431-434; pkg:src/components/MDataTable.vue:586-590). The `selected-text` and `records-text` props only replace the word, not the suffix. There is no setting for it; either hide the built-in count and show your own in the `toolbar` slot, or accept it. This is a library limit, not a locale mistake.
- Templates are filled with `String.replace` of a string pattern, which replaces only the first occurrence of each placeholder (source: pkg:src/components/MPagination.vue:26-33; pkg:src/components/MTimeline.vue:126). Never repeat `{pos}` or `{total}` in one Polish sentence; the third test above checks it.
- A message with a count in the middle of a sentence cannot be inflected ("{count} więcej wpisów" is wrong for 2 and 5). Put the count after a colon ("Pokaż więcej: {count}").
- Missing keys fall back to English silently (`Object.assign(locale, defaultLocale, provided)`), so a new library version that adds keys leaves them English until you translate them (1.10.0 added 18: the `comment*` keys, `reactionAdd`, `reactionCount`, `avatarGroupMore`, `paneResize`, `codeCopy` and `codeCopied`); run the `defaultLocale` comparison when you update the library (source: pkg:src/composables/useLocale.ts:1749-1758; lib@63e26b0:CHANGELOG.md:33-37).
- In Nuxt the object passes through module options, so keep values plain strings; a function or a ref there will not survive the build.
- Forgetting `lang: 'pl'` leaves dates and relative times in English even though the buttons are Polish.
- `'auto'` with `@nuxtjs/i18n` never selects Polish (there is no preset), and a preset code `'pl'` is not accepted by the type (source: nuxt:dist/module.d.mts:4-21).
- Set `lang="pl"` on `<html>` yourself (`useHead({ htmlAttrs: { lang: 'pl' } })`): the library's `lang` key does not touch the document.
- Keep `plLocale` in the UI/app presentation layer rather than domain or shared data modules, since it is purely interface text.
