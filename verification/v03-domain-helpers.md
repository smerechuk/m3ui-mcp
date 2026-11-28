# Weryfikacja partii v03-domain-helpers (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-28. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc).

Partia obejmuje 19 kart w `content/composables/`: `useFloorPlan`, `floorDecorName`, `detectCardBrand`, `luhnCheck`, `formatCardNumber`,
`isValidCardNumber`, `isValidExpiry`, `formatPhone`, `isValidPhone`, `parsePhone`, `phoneCountries`, `flagEmoji`, `amortize`,
`emojiCategories`, `allEmojis`, `randomEmoji`, `withSkinTone`, `toneableEmojis`, `skinTones`. Brakujących kart: 0.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| useFloorPlan | 46 | 1 | 2,2% |
| floorDecorName | 32 | 0 | 0% |
| detectCardBrand | 40 | 0 | 0% |
| luhnCheck | 22 | 0 | 0% |
| formatCardNumber | 26 | 0 | 0% |
| isValidCardNumber | 24 | 0 | 0% |
| isValidExpiry | 26 | 0 | 0% |
| formatPhone | 28 | 0 | 0% |
| isValidPhone | 26 | 0 | 0% |
| parsePhone | 32 | 0 | 0% |
| phoneCountries | 24 | 1 | 4,2% |
| flagEmoji | 16 | 1 | 6,3% |
| amortize | 36 | 0 | 0% |
| emojiCategories | 34 | 0 | 0% |
| allEmojis | 18 | 0 | 0% |
| randomEmoji | 16 | 0 | 0% |
| withSkinTone | 26 | 1 | 3,8% |
| toneableEmojis | 20 | 1 | 5,0% |
| skinTones | 16 | 0 | 0% |
| **Razem** | **508** | **5** | **1,0%** |

Każda karta miała sprawdzone znacznie więcej niż 20% twierdzeń: wszystkie propy, zdarzenia, sloty i wartości unii użyte w przykładach
(MButton, MIconButton, MTextField, MPhoneInput, MChip, MEmoji, MList/MListItem, MFloorPlan*, MCreditCardInput, MMortgageCalculator),
nazwy auto-importu Nuxt (`use[A-Z]` -> `useM3FloorPlan`; reszta bez auto-importu), eksporty w `src/index.ts`, odnośniki `plik:wiersz`,
testy, wpisy CHANGELOG i wersje `since`, istnienie plików dema w `.cache/m3ui-vue-docs`. Wynik partii jest poniżej progu 3%; odsetki
pojedynczych kart powyżej 3% wynikają z małej próby (1 błąd na 16 do 26 twierdzeń) i nie wymagają przepisania kart. Liczby to zliczenie
ręczne: jedno twierdzenie = jedno zdanie, punkt lub wiersz tabeli z odnośnikiem do źródła; przykłady SFC liczone jako jedno twierdzenie na
użyty prop/zdarzenie/slot/import.

## Co sprawdzono ze źródłami (skrót)

- Sygnatury i `entry` z `dist/api.json` oraz eksporty `src/index.ts` (wiersze 136-142, 196-200, 219-222, 302): zgodne.
- `cardBrand.ts` w całości: tabela 10 sieci (prefiksy, długości, `gaps`, CVC, Luhn), kolejność dopasowania, `UNKNOWN` (12-16, Luhn), algorytm
  Luhna, `formatCardNumber`, `isValidCardNumber`, `isValidExpiry` (regex `MM/YY`, `trim`, limit +20 lat, rok 2000+). Przypadki z testów
  (`MCreditCardInput.test.ts` 9-39, 47-92) zgodne z kodem; `autoAdvance` (domyślnie `true`) i `onNumber`/`onExpiry` w `MCreditCardInput.vue` zgodne.
- `phoneNumber.ts` i `data/phone-countries.ts`: `parsePhone` (00 -> +, szukanie kodu od 4 do 1 cyfr, `prefer`, kolejność krajów, `KEEPS_ZERO`
  IT/VA/SM), maski, `formatNational` (wybór maski, grupy po 3 + ostatnie 4, samotna cyfra), `isValidNational` (4-14 cyfr bez masek), `flagEmoji`
  (0x1F1E6). Liczby: 243 kraje, 53 z maskami (zgodnie z kartą). Wyniki testów 10-32 zgodne.
- `mortgage.ts`: uruchomiono funkcję na kopii. 12 000 / 6 % / 1 rok daje 12 rat, pierwsza 1032,80, ostatnia 1032,78, odsetki 393,58;
  200 000 / 6 % / 30 lat daje 360 rat po 1199,10 (ostatnia 1200,14); niemiecki 120 000 / 12 % / 10 lat: 2200 = 1000 + 1200; `years: 0.04` -> 0 rat;
  zerowa stopa -> 83,33 dla 1000 / 12. Wszystko zgodne z kartą. `MMortgageCalculator` składa raty po 12 (`Math.ceil(p.n / 12)`).
- `data/emojis.ts`: uruchomiono dane na kopii. Kategorie 166/61/302/124/75/133/85/171/261/223/269 = 1870 (wszystkie unikalne), brak wariantów
  z odcieniem w danych, `toneableEmojis` = 280 (gestures 49, people 231), `withSkinTone` (`☝️` 3 -> `☝🏽`, `🕵️‍♀️` 1 -> `🕵🏻‍♀️`, `🍕` bez zmian,
  tone 0 i 6 bez zmian), `skinTones` U+1F3FB do U+1F3FF. `MEmojiSelector` (domyślnie `recent` i `skinTones` włączone, `localStorage`
  `m3-emoji-recent`/`m3-emoji-tone` przez `storageKey`), `MEmojiButton` (`randomOnHover`, `category`) zgodne.
- `useFloorPlan.ts` i `MFloorPlan.vue`: wszyscy członkowie `FloorPlanContext` (dane, interakcja, computed, akcje), komunikat błędu poza planem,
  okno cofania 1000 ms na ten sam zestaw kluczy, `addTable` (numeracja, osie osobno, jednostki użytkownika), `addDecor` (podpis dla `shape: 'text'`),
  `kinds` scalane po polach z 9 wbudowanymi, `canUndo` także podczas rysowania, `merge` zwracające `null`, `defineExpose({ context })`,
  `floorDecorName` (`BUILTIN_NAMES`, `BUILTIN_LABELS`), klucze `floorDecor*` w `useLocale.ts` (`floorDecorLabel` = `Text`). Zgodne.
- Pliki dema istnieją w `.cache/m3ui-vue-docs` pod ścieżkami podanymi w kartach; wpisy CHANGELOG (wiersze 67, 97, 102, 219, 588, 1278) odpowiadają
  wersjom `since` (1.3.1, 1.4.0, 1.4.2, 0.9.0, 0.1.10).
- Nic nie jest skopiowane z `m3ui-vue-docs`: przykłady są własne (dema tylko wskazane jako odnośniki).

## Znalezione błędy (wszystkie drobne, poprawione na miejscu)

1. `useFloorPlan.md`, przykład „Advanced”: `const tables = ref([])` ma typ `Ref<never[]>`, więc `v-model:tables` nie przeszedłby `vue-tsc`.
   Poprawka: `ref<FloorTable[]>([])` z `type FloorTable` w imporcie (typ jest eksportowany, `src/index.ts:142`).
2. `flagEmoji.md`, Pitfalls: „England, Scotland, the pirate flag are tag sequences”. Flaga pirata to sekwencja ZWJ (`🏴‍☠️`), nie sekwencja
   znaczników; tylko Anglia i Szkocja to sekwencje znaczników. Poprawiono zdanie.
3. `withSkinTone.md`, Behavior: „couples, ZWJ families ... are not in the toneable set”. Dane zaprzeczają: `👫` i `🤝` są w `toneableEmojis`
   (mają pięć wariantów jednego odcienia). Poza zbiorem są para z sercem `👩‍❤️‍👨`, rodziny `👨‍👩‍👧`, wersje z włosami `👨‍🦰` i `🧑‍🤝‍🧑`.
   Poprawiono zdanie; dodano uwagę, że klucz `m3-emoji-tone` dostaje przedrostek `storagePrefix` z `createM3UI` (`_storageKeys.ts:17-19`).
4. `toneableEmojis.md`, Behavior: ta sama nieścisłość („Couples, families ... are not members”). Poprawiono analogicznie.
5. `phoneCountries.md`, Behavior: zakres wierszy `phone-countries.ts:11-40` nie obejmował całej tabeli (kończy się w wierszu 62).
   Poprawiono na `10-62`; same liczby (243 / 53) były poprawne.

## Uwagi bez zmian (nie błędy)

- Zdanie w `detectCardBrand.md` o „zakresach lokalnych sieci wewnątrz szerszych” powtarza komentarz z kodu (`cardBrand.ts:30`); sama kolejność
  dopasowania jest zgodna.
- `MPhoneInput.vue:101` w `isValidPhone.md` wskazuje `valid`; flagę błędu daje `showInvalid` w wierszu 190 (zgodnie z `validate` i `touched`).
  Odnośnik jest trafny co do reguły, wiersz mógłby być dokładniejszy.
- Przykłady z `@focusout` na `MTextField` opierają się na bąbelkowaniu zdarzenia do elementu głównego; to zachowanie przeglądarki, nie API
  biblioteki (tak robi też `MCreditCardInput`).

## Werdykt

`claimsChecked` 508, `errors` 5, `errorRate` 1,0%: poniżej progu 3%, brak brakujących kart. Partia nie wymaga przepisania (`needsRework: false`).
