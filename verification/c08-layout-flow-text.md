# Weryfikacja partii c08-layout-flow-text (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-27. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc).

Karty (10 z 10 obecnych): MFlex, MGrid, MStack, MMasonry, MScrollable, MSection, MText, MTitle, MSubtitle, MKbd.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| MFlex | 31 | 0 | 0% |
| MGrid | 33 | 0 | 0% |
| MStack | 32 | 0 | 0% |
| MMasonry | 33 | 0 | 0% |
| MScrollable | 37 | 1 | 2,7% |
| MSection | 31 | 0 | 0% |
| MText | 38 | 0 | 0% |
| MTitle | 30 | 0 | 0% |
| MSubtitle | 29 | 0 | 0% |
| MKbd | 28 | 1 | 3,6% |
| **Razem** | **322** | **2** | **0,6%** |

Każda karta miała sprawdzone co najmniej 20% twierdzeń (wszystkie propy, sloty, wartości unii, wartości domyślne, odnośniki `plik:wiersz`,
nazwy auto-importu Nuxt, testy jednostkowe/SSR i wpisy CHANGELOG cytowane w treści). Wynik ogólny partii wynosi 0,6% (< 3%), oba
wykryte błędy były drobne i zostały poprawione bezpośrednio w plikach kart; poprawione fragmenty sprawdzono ponownie.

Liczby są zliczeniem ręcznym (jedno twierdzenie = jedno pole metadanych, zdanie, punkt lub blok przykładu), nie automatycznym.

## Co sprawdzono ze źródłami (skrót)

- Propy, zdarzenia, sloty, exposed, wartości domyślne, wymagane i unie (`1 | 2 | 3 | 4 | 5 | 6 | 12`, `TextVariant`, `direction`,
  `align`, `justify`, `gap`, `scrollbar`, `size`) z `dist/api.json` oraz `defineProps`/`withDefaults` w `.vue` wszystkich 10 kart: zgodne.
- Brak pola `nuxtUi` oraz brak odwołań do Nuxt UI we wszystkich 10 kartach: zgodne.
- Wszystkie odnośniki `pkg:src/...:wiersz` do komponentów `.vue`, `src/composables/_useSpring.ts:81`, `src/styles/theme.css` (`127-162`,
  `135-148`, `149-153`, `326-333`, `452-457`) oraz testów (`src/__tests__/MKbd.test.ts`, `src/__tests__/MScrollable.test.ts`,
  `src/__tests__/ssr.test.ts`): zakresy istnieją i wskazują opisywaną implementację (po doprecyzowaniu 1 zakresu w `MScrollable.md`).
- Wpisy `lib@9a05736:CHANGELOG.md:<wiersz>`: `512`, `556` (`MScrollable`), `958` (`MKbd`, `since: "0.6.0"`), `1293` (`MSection`, `MText`,
  `MTitle`, `MSubtitle`, `since: "0.1.9"`) oraz brak wpisów dla `MFlex`, `MGrid`, `MStack`, `MMasonry` (`since: null`): zgodne.
- Nazwy auto-importu Nuxt (`<MFlex>`, `<MGrid>`, `<MStack>`, `<MMasonry>`, `<MScrollable>`, `<MSection>`, `<MText>`, `<MTitle>`,
  `<MSubtitle>`, `<MKbd>`) i ścieżki `entry` (`@m3ui-vue/m3ui-vue`) z `@m3ui-vue/nuxt/dist/module.mjs` i `dist/api.json`: zgodne.
- Klawiatura, ARIA i SSR: poprawne opisy (`MMasonry` jako `ssr: caveats`, pozostałe `ssr: ok`; `role="separator"` w `MStack`,
  `aria-hidden="true"` i `<kbd>` w `MKbd`, brak `tabindex` w `MScrollable`, `<p>` zamiast nagłówków przy `title` w `MSection`,
  automatyczne tagi `h1`–`h3`/`p`/`span` w `MText`/`MTitle`/`MSubtitle`).
- Strony dem w `.cache/m3ui-vue-docs/src/pages/components/layout/` oraz `llms.txt` istnieją dla wszystkich 10 komponentów; użycia w
  aplikacjach przykładowych (`MMasonry` w `feed`, `MKbd` w `dashboard`, `mail`, `photo`) są zgodne ze skanem `.cache/m3ui-vue-docs/src/examples`.
- Przykłady kodu są własne (domena Packio WMS, brak kopiowania z `.cache/m3ui-vue-docs`); wszystkie użyte komponenty towarzyszące
  (`MButton`, `MChip`, `MSpacer`, `MBox`, `MCard`, `MTextField`, `MAspectRatio`, `MHotkeys`) oraz ich propy istnieją w `dist/api.json`.
- `check-coverage.mjs --batch c08-layout-flow-text --no-data` po poprawkach: `0 errors, 0 warnings`.

## Znalezione błędy (poprawione w plikach)

| # | Karta | Twierdzenie | Prawda | Poprawka |
|---|---|---|---|---|
| 1 | MKbd | Przykład „Advanced” przekazuje do `<MHotkeys :bindings="bindings" />` obiekty z polem `key` (`{ key: 'ctrl+k', ... }` oraz `b.key`) | Interfejs `HotkeyBinding` w `pkg:src/components/MHotkeys.vue:8-14` wymaga pola `keys: string`, a nie `key` | Zmieniono `key` na `keys` w tablicy `bindings` i szablonie przykładu |
| 2 | MScrollable | Wiersz o `scrollbar="indicator"` i klasie `m3-scrollable-hidden` podaje wyłącznie źródła `pkg:src/components/MScrollable.vue:58-59; pkg:src/components/MScrollable.vue:154-165` | Klasa `m3-scrollable-hidden` jest nadawana w wierszu `39` (`props.scrollbar !== 'native' && 'm3-scrollable-hidden relative'`) | Dodano `pkg:src/components/MScrollable.vue:39` do odnośnika |

Brak błędów istotnych (żaden nieistniejący prop, zdarzenie, slot, wartość unii ani błędna ścieżka `entry`/auto-import Nuxt).

## Uwagi nieliczone jako błędy

- `MMasonry`: w sekcji `Pitfalls` uwaga o `cols <= 0` stwierdza, że `Math.max()` na pustej tablicy zwraca `-Infinity` — to zachowanie
  występuje dokładnie dla `cols === 0`, natomiast ujemne `cols < 0` rzuca `RangeError` przy `new Array(cols)`. Karta opisuje przypadek
  `cols === 0` poprawnie; przy kolejnej kuracji można doprecyzować przypadek ujemny.

## Wniosek

`errorRate` 0,6% (< 3%), oba wykryte błędy drobne i naprawione w plikach, brak brakujących kart, `check-coverage.mjs --batch c08-layout-flow-text --no-data` zwraca 0 błędów i 0 ostrzeżeń: `fixedInPlace = true`, `needsRework = false`.
