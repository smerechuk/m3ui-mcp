# Weryfikacja partii c05-data-media-states (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-27. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc).

Karty (12 z 12 obecnych): MCarousel, MSimpleCarousel, MLightbox, MBeforeAfter, MEmoji, MEmojiButton, MEmojiSelector,
MEmptyState, MResult, MSkeleton, MChatBubble, MTypewriter.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| MCarousel | 50 | 0 | 0,0% |
| MSimpleCarousel | 41 | 0 | 0,0% |
| MLightbox | 43 | 0 | 0,0% |
| MBeforeAfter | 38 | 0 | 0,0% |
| MEmoji | 26 | 0 | 0,0% |
| MEmojiButton | 30 | 0 | 0,0% |
| MEmojiSelector | 36 | 1 | 2,8% |
| MEmptyState | 28 | 0 | 0,0% |
| MResult | 36 | 0 | 0,0% |
| MSkeleton | 32 | 0 | 0,0% |
| MChatBubble | 35 | 0 | 0,0% |
| MTypewriter | 33 | 0 | 0,0% |
| **Razem** | **428** | **1** | **0,2%** |

Każda karta miała sprawdzone ponad 20% twierdzeń (wszystkie propy, zdarzenia, sloty, exposed, wartości unii, wartości domyślne,
nazwy auto-importu Nuxt, ścieżki `entry`, zachowanie klawiatury, ARIA, SSR, przykłady SFC oraz wszystkie odnośniki
`pkg:`/`lib@9a05736:`/`nuxt:`/`docs@51b7fdc:`). Wynik ogólny partii jest wyraźnie poniżej progu 3%; znaleziono jeden drobny
błąd liczbowy i poprawiono go bezpośrednio w karcie.

Liczby są zliczeniem ręcznym (jedno twierdzenie = jedno zdanie, pozycja frontmatteru lub punkt z odnośnikiem do źródła).

## Co sprawdzono ze źródłami (skrót)

- Propy, zdarzenia, sloty, exposed, wartości domyślne, typy i ścieżki `entry` (`@m3ui-vue/m3ui-vue`) z `dist/api.json`,
  `dist/components/MCarousel.vue.d.ts` i definicji `defineProps` / `defineEmits` / `defineSlots` / `defineExpose` w plikach
  `.vue` wszystkich 12 komponentów (oraz komponentów pomocniczych użytych w przykładach: `MButton`, `MDialog`, `MTextField`,
  `MDataTable`, `MList`, `MListItem`, `MCard`, `MIconButton`): zgodne. Brak pola `nuxtUi` we frontmatterze we wszystkich
  12 kartach.
- Nazwy auto-importu Nuxt (`<MCarousel>`, `<MSimpleCarousel>`, `<MLightbox>`, `<MBeforeAfter>`, `<MEmoji>`, `<MEmojiButton>`,
  `<MEmojiSelector>`, `<MEmptyState>`, `<MResult>`, `<MSkeleton>`, `<MChatBubble>`, `<MTypewriter>`) z `@m3ui-vue/nuxt/dist/module.mjs`:
  zgodne; w przykładzie Nuxt dla `MEmoji` poprawnie zaimportowano jawnie `flagEmoji` (nie zaczyna się od `use[A-Z]`).
- Wszystkie odnośniki `pkg:src/...:wiersz` (`.vue`, `_carouselStrategy.ts`, `_useScrollLock.ts`, `_useEscapeStack.ts`,
  `_storageKeys.ts`, `useLocale.ts`, `emojis.ts`, `vSkeleton.ts`, `theme.css`) oraz testy (`MCarousel.test.ts`,
  `MLightbox.test.ts`, `MBeforeAfter.test.ts`, `MEmojiSelector.test.ts`, `MSkeleton.test.ts`, `MChatBubble.test.ts`,
  `MTypewriter.test.ts`, `ssr.test.ts`): brak brakujących plików i brak zakresów poza plikiem; zakresy wierszy odpowiadają
  opisanym zachowaniom (z jednym uzupełnionym odnośnikiem dla `clearSearch` w `MEmojiSelector`).
- Wpisy `lib@9a05736:CHANGELOG.md:<wiersz>`: 68, 101, 311, 356, 403, 436, 465, 540, 588, 593, 597, 598, 600, 656, 678,
  688–689, 764, 843, 850, 930–935, 1167, 1256, 1278 oraz pola `since` (w tym `null` dla `MEmptyState`, `MResult`, `MSkeleton`):
  zgodne.
- Klucze lokalizacji `M3Locale` (`carousel`, `carouselItem`, `previous`, `next`, `close`, `compareBefore`, `compareAfter`,
  `compareSlider`, `emojiSearch`, `clearSearch`, `emojiNoResults`, `emojiRecent`, `emojiSkinTone`, `emojiSkinTones`,
  `emojiCategory*`, `result*Title`, `result*Desc`, `chatTyping`, `chatRecordingAudio`): istnieją w `src/composables/useLocale.ts`.
- Strony dem w `.cache/m3ui-vue-docs/src/pages/components/data-display/` istnieją dla wszystkich 12 komponentów; listy
  aplikacji przykładowych zgodne z przeszukaniem `.cache/m3ui-vue-docs/src/examples/` (w `store/` występuje tylko wzmianka w
  komentarzach `MCarousel`, sam kod używa `MSimpleCarousel`, co karta `MCarousel` oddaje poprawnie).
- Brak kopiowania kodu ani opisów z `.cache/m3ui-vue-docs`: weryfikacja porównawcza wszystkich 36 bloków przykładów nie
  wykazała skopiowanych fragmentów z dokumentacji dem.
- `check-coverage.mjs --batch c05-data-media-states --no-data`: 0 błędów, 0 ostrzeżeń (przed i po poprawce).

## Znalezione błędy (poprawione w plikach)

| # | Karta | Twierdzenie | Prawda | Poprawka |
|---|---|---|---|---|
| 1 | MEmojiSelector | „uses 16 `M3Locale` keys (`emojiSearch`, `clearSearch`, `emojiRecent`, `emojiNoResults`, `emojiSkinTone`, `emojiSkinTones`, and the 11 `emojiCategory*` keys)” bez źródła dla `clearSearch` | Wymieniona lista obejmuje 17 kluczy (`6 + 11 = 17`; `CHANGELOG.md:588` podaje 16 bez `clearSearch`, ale komponent używa dodatkowo `t.clearSearch` w `MEmojiSelector.vue:406` z `useLocale.ts:800`) | Zmieniono `16` na `17` i dopisano źródła `pkg:src/components/MEmojiSelector.vue:406; pkg:src/composables/useLocale.ts:800` |

Brak błędów istotnych (żaden nieistniejący prop, zdarzenie, slot, wartość unii, nazwa komponentu ani przykład nieprawidłowy wobec P1).

## Uwagi nieliczone jako błędy

- `MCarousel`: w sekcji Styling punkt o `contentPadding` cytuje `MCarousel.vue:75` (komentarz JSDoc propu) i `:598` (`bg-surface-container-highest`); właściwe użycie `props.contentPadding` znajduje się w `MCarousel.vue:143`. Twierdzenie jest prawdziwe i poprawne.
- `MCarousel`: `MCarousel.vue` eksponuje `scrollToItem`, `next`, `prev` i `focus` przez `defineExpose` (`MCarousel.vue:570-576`, obecne też w `dist/components/MCarousel.vue.d.ts`), ale z powodu `generic="T = CarouselItem"` `dist/api.json` ma `"exposed": []`. Karta poprawnie opisuje to w sekcji Pitfalls.

## Wniosek

`errorRate` = `0.0023` (0,2%, poniżej progu 3%), brak brakujących kart, 1 drobny błąd naprawiony na miejscu i zweryfikowany ponownym uruchomieniem `check-coverage.mjs --batch c05-data-media-states --no-data` (0 błędów, 0 ostrzeżeń): `fixedInPlace = true`, `needsRework = false`.
