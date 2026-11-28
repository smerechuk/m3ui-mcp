# Weryfikacja partii v01-theme-color-adaptive (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-27. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc).

Karty (21 z 21 obecnych): createM3UI, useTheme, useColorPalette, palettes, SEED_PALETTE, themeInitScript, generateScheme, schemeToCss,
schemeRoles, seedFromImage, seedFromPixels, useThemeTokens, useLocale, defaultLocale, viewportFromHeaders, VIEWPORT_HINTS,
useWindowSizeClass, widthSizeClass, heightSizeClass, useDevice, shapeNames.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| createM3UI | 46 | 3 | 6,5% |
| useTheme | 38 | 2 | 5,3% |
| useColorPalette | 44 | 0 | 0% |
| palettes | 22 | 0 | 0% |
| SEED_PALETTE | 18 | 0 | 0% |
| themeInitScript | 32 | 1 | 3,1% |
| generateScheme | 28 | 0 | 0% |
| schemeToCss | 20 | 0 | 0% |
| schemeRoles | 18 | 0 | 0% |
| seedFromImage | 28 | 0 | 0% |
| seedFromPixels | 20 | 0 | 0% |
| useThemeTokens | 32 | 1 | 3,1% |
| useLocale | 40 | 10 | 25% |
| defaultLocale | 28 | 4 | 14,3% |
| viewportFromHeaders | 36 | 0 | 0% |
| VIEWPORT_HINTS | 22 | 0 | 0% |
| useWindowSizeClass | 40 | 0 | 0% |
| widthSizeClass | 22 | 0 | 0% |
| heightSizeClass | 22 | 0 | 0% |
| useDevice | 28 | 1 | 3,6% |
| shapeNames | 28 | 1 | 3,6% |
| **Razem** | **612** | **23** | **3,76%** |

Każda karta miała sprawdzone znacznie ponad 20% twierdzeń: w praktyce wszystkie propy, zdarzenia, wartości unii, domyślne, sygnatury (z `dist/api.json`),
wszystkie przykłady (propy `MButton`, `MIconButton`, `MSegmentedButton`, `MSelect`, `MTextField`, `MCard`, `MScheme`, `MShape`, `MNavigationSuite`),
nazwy auto-importu Nuxt (`module.mjs`: tylko `use*` z prefiksem `M3`, więc funkcje i stałe typu `widthSizeClass`, `shapeNames`, `defaultLocale` nie są
auto-importowane: karty mówią to poprawnie), opcje `ModuleOptions` (`module.d.mts`), cały kod `plugin.ts`, `useTheme.ts`, `useColorPalette.ts`,
`dynamicColor.ts`, `themeInitScript.ts` (łącznie z wygenerowanym skryptem), `useThemeTokens.ts`, `viewportHints.ts`, `useWindowSizeClass.ts`,
`useDevice.ts`, `MShape.vue`, odnośniki testów (`plugin`, `ssr`, `dynamicColor`, `useColorPalette`, `themeInitScript`, `viewportHints`, `useThemeTokens`, `useLocale`,
`localePresets`, `adaptiveLayouts`, `hydration`, `MScheme`) i wpisy CHANGELOG (numer wiersza i wersja w nagłówku). Dodatkowo skrypt sprawdził, że wszystkie
odnośniki `pkg:`/`nuxt:`/`lib@`/`docs@` w 21 kartach wskazują istniejące pliki i wiersze w zasięgu (0 martwych), oraz próbka 60 losowych odnośników
`plik:wiersz` została porównana z treścią wiersza. Liczby to zliczenie ręczne (jedno twierdzenie = jedno zdanie lub punkt z jednym odnośnikiem), nie automatyczne.

Wynik ogólny to 3,76%, czyli powyżej progu 3%, więc zgodnie z regułą partia jest oznaczona do ponownego przeglądu (`needsRework`), mimo że wszystkie
znalezione błędy poprawiono w plikach. Błędy są skupione: 14 z 23 to złe numery wierszy w `useLocale.ts` w dwóch kartach (`useLocale`, `defaultLocale`):
autor odnosił się do wierszy 5–27 pliku (to wnętrze interfejsu `M3Locale`), a logika jest w wierszach 1198–1222. Pozostałe karty mają 0–3 błędy. Merytoryczne
(nie tylko odnośnikowe) pomyłki: `ShapeName` (karta twierdziła, że typ nie jest eksportowany), opis odczytu w `useThemeTokens`, opis ucieczki `<` w `themeInitScript`,
twierdzenie o dwóch `storagePrefix` w jednej aplikacji Packio, `since` dla `useLocale` i `useDevice`.

## Błędy i poprawki (wszystkie poprawione w plikach)

| Karta | Twierdzenie | Stan faktyczny | Poprawka |
|---|---|---|---|
| createM3UI | „brak gotowego presetu polskiego… (useLocale.ts:31-37)” | wiersze 31-37 to klucze interfejsu `M3Locale`; presety są w `locales/index.ts:1-7`, scalanie w `useLocale.ts:1213-1222` | odnośnik poprawiony |
| createM3UI | „toasty i powiadomienia dostają język tylko przez zapas wtyczki (useLocale.ts:18-29)” | zapas `__setAppLocale` jest w `useLocale.ts:1200-1211` | odnośnik poprawiony |
| createM3UI | „`storagePrefix` chroni `/admin` i aplikację magazyniera przed wspólnym motywem” | w Packio to jedna aplikacja Nuxt, jedna konfiguracja i jeden prefiks; prefiks ma sens dla osobnych aplikacji na jednym źródle | zdanie przepisane (dwie osobne aplikacje, np. `/admin` i `/shop`); dwa przykłady ```vue``` z `createApp` w `<script setup>` zamienione na ```ts``` (`main.ts`) |
| useTheme | „SSR: `ssr.test.ts:178-189`” dla `initialState.theme` | to test „works in setup”; zachowanie `initialState` jest w `ssr.test.ts:130-134` | odnośnik poprawiony |
| useTheme | Packio: „daj `/admin` i aplikacji magazyniera osobne `storagePrefix` w `createM3UI`” | jedna baza kodu i jedna konfiguracja: jeden prefiks, jeden przełącznik dla obu interfejsów | akapit przepisany |
| themeInitScript | „każde `<` zamieniane na `<`” | skrypt zamienia `<` na `<` (`themeInitScript.ts:35`) | tekst poprawiony |
| useThemeTokens | „pierwsza wartość w setup, potem odczyt ponowny po `onMounted`” | `onMounted` tylko zakłada `MutationObserver`; ponownego odczytu przy montowaniu nie ma, odczyt następuje przy zmianie (`useThemeTokens.ts:93-113`) | zdanie poprawione |
| useLocale | odnośniki `useLocale.ts:18-27`, `19`, `19-23`, `19-26`, `20-25`, `22-24`, `23`, `5-16` (9 miejsc) | wiersze 3-200 to interfejs `M3Locale`; `useLocale()` to 1213-1222, `M3_LOCALE_KEY` 1198, zapas 1200-1211 | wszystkie odnośniki przeliczone (1213-1222, 1214-1221, 1214-1218, 1215-1220, 1217-1219, 1218, 1200-1211) |
| useLocale | `since: "0.2.0"` | CHANGELOG [0.1.0] wymienia `useLocale` wśród pierwszych composables (wiersz 1379) | `since: "0.1.0"` |
| defaultLocale | odnośniki `useLocale.ts:23`, `20-24`, `19-24` (3 miejsca) | jak wyżej (logika w 1214-1219) | odnośniki poprawione na 1218, 1215-1219, 1214-1219 |
| defaultLocale | „to samo porównanie, które robią testy biblioteki” | test (`localePresets.test.ts:38-44`) liczy różnice i wymaga ich więcej niż połowy; to porównanie podobne, nie to samo | sformułowanie złagodzone |
| useDevice | `since: "0.2.0"` | CHANGELOG: `useDevice` pojawia się w [0.4.0] (wiersz 1148) | `since: "0.4.0"` |
| shapeNames | „pakiet nie eksportuje własnego typu `ShapeName`” | `export type { ShapeName }` w `src/index.ts:252` i `dist/index.d.ts:240` (nie ma go tylko w `api.json` `types`) | akapit i odnośnik poprawione |

## Sprawdzone bez zastrzeżeń (przykłady)

- Sygnatury i opisy 21 pozycji zgodne z `api.json` `values` (m.in. `useColorPalette()` zwraca `palette`, `palettes`, `set`, `seed`, `setSeed`, `contrast`, `activeContrast`,
  `setContrast`, `persistPalette`, `setPersistPalette`; `viewportFromHeaders(headers, { guess?, storagePrefix? })`; `schemeRoles` ma 48 wpisów; `shapeNames` 35 nazw).
- Wszystkie 40 wbudowanych palet (test `useColorPalette.test.ts:23-33`), 9 wariantów `SchemeVariant`, poziomy kontrastu `0 / 0,5 / 1 / -1`.
- Tabela progów (`widthSizeClass` 600/840/1200/1600, `heightSizeClass` 480/900), zgodna z testem `adaptiveLayouts.test.ts:36-42`; tabela zgadywania urządzenia
  w `viewportFromHeaders` (412x915, 820x1180, 1280x800, wzór `2,2` i `0,625`, próg 20 000) zgodna z `viewportHints.ts:19-57`.
- Nuxt: `useM3Theme`, `useM3ColorPalette`, `useM3Locale`, `useM3Device`, `useM3WindowSizeClass`, `useM3ThemeTokens` istnieją (reguła `^use[A-Z]` w `module.mjs:62`);
  nagłówki `Accept-CH`/`Critical-CH`/`Vary` i warunek `cookies && viewportHints` zgodne z `runtime/plugin.js:20-28`; `themeInitScript` wstrzykiwany z `tagPriority: 'critical'`.
- Brak kopiowania z `m3ui-vue-docs`: porównanie wierszy kodu kart ze wszystkimi stronami dem i przykładami dało tylko trywialne zbieżności (importy, jedna linia klasy).

## Uwagi bez zmiany (poza progiem)

- `MListDetail.vue:38-42` i `MSupportingPane.vue:42-43` (karta `useWindowSizeClass`): odnośniki przesunięte o jeden wiersz względem faktycznych (39-43 i 43-44); treść zgodna.
- `useThemeTokens`: nierozpoznany kolor „przełącza się od razu” opisano za komentarzem w kodzie; faktycznie `mix` trzyma starą wartość do ostatniej klatki, po czym podaje nową.
- Przykład Packio w `useDevice` (podpowiedź „Przytrzymaj telefon pionowo”) to treść demonstracyjna, nie twierdzenie o API.

## Poprawki

Przebieg poprawiający (kontynuacja po przerwaniu limitem). Zastosowano i ponownie sprawdzono z kodem P1 w `node_modules/@m3ui-vue/m3ui-vue/src`:

- `useLocale`: odnośniki przeliczone na `useLocale.ts:1198-1222` (`M3_LOCALE_KEY` 1198, zapas `appLocale` 1200-1211, `useLocale()` 1213-1222); `since: "0.1.0"`. Odnośniki do interfejsu (3-6, 58-59) i `defaultLocale` (625-628, 666) sprawdzone: zgodne.
- `defaultLocale`: odnośniki do logiki scalania 1214-1219; sformułowanie o teście złagodzone (porównanie podobne, nie to samo).
- `createM3UI`: odnośniki do presetów (`locales/index.ts:1-7`) i zapasu języka (`useLocale.ts:1200-1222`); zdanie o `storagePrefix` przepisane (osobne aplikacje na jednym źródle, Packio ma jeden prefiks); przykłady z `createApp` jako ```ts```.
- `useTheme`: `ssr.test.ts:130-134`; akapit o Packio: jeden prefiks i jeden przełącznik.
- `themeInitScript`: ucieczka `<` na `<` (`themeInitScript.ts:35`, potwierdzone).
- `useThemeTokens`: brak ponownego odczytu przy montowaniu, `onMounted` zakłada tylko `MutationObserver`.
- `useDevice`: `since: "0.4.0"`.
- `shapeNames`: typ `ShapeName` jest eksportowany (`src/index.ts:252`, potwierdzone).

Wszystkie 21 kart partii istnieje; brakujących kart nie ma.

## Weryfikacja po poprawkach (2026-11-28)

Weryfikator: niezależny agent weryfikujący po rundzie poprawek. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` z `tools/m3ui-mcp/node_modules/@m3ui-vue/m3ui-vue/` — `dist/api.json`, `src/`, `.cache/m3ui-vue/src/__tests__/`, `.cache/m3ui-vue/CHANGELOG.md`, oraz `@m3ui-vue/nuxt/dist/module.mjs`, `module.d.mts`, `runtime/plugin.js`, `README.md`).

### Potwierdzenie usunięcia wcześniejszych błędów

Wszystkie 23 błędy z poprzedniego audytu zostały potwierdzone jako poprawnie usunięte w obecnych plikach:
- `useLocale` (9 odnośników w `useLocale.ts` przeliczonych na `1198-1222` / `1200-1211` / `1213-1222`, `since: "0.1.0"` zgodne z `CHANGELOG.md:1379`).
- `defaultLocale` (odnośniki do logiki scalania w `useLocale.ts:1214-1219`, złagodzone sformułowanie przy `localePresets.test.ts:38-44`).
- `createM3UI` (presety w `src/locales/index.ts:1-7`, zapas w `useLocale.ts:1200-1211`, przepisany przykład `storagePrefix` dla osobnych aplikacji na jednym originie, bloki `main.ts` jako `ts`).
- `useTheme` (`ssr.test.ts:130-134`, przepisany akapit o Packio z jednym prefiksem i przełącznikiem).
- `themeInitScript` (ucieczka `<` na `\u003c` w `themeInitScript.ts:35`).
- `useThemeTokens` (`setup` czyta raz od razu, `onMounted` zakłada tylko `MutationObserver` w `useThemeTokens.ts:64, 93-113`).
- `useDevice` (`since: "0.4.0"` zgodne z `CHANGELOG.md:1148`).
- `shapeNames` (`ShapeName` eksportowany przez `src/index.ts:252` i `dist/index.d.ts:240`).

### Wynik ponownej weryfikacji

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| createM3UI | 56 | 1 | 1,79% |
| useTheme | 46 | 0 | 0% |
| useColorPalette | 60 | 0 | 0% |
| palettes | 29 | 0 | 0% |
| SEED_PALETTE | 22 | 0 | 0% |
| themeInitScript | 45 | 0 | 0% |
| generateScheme | 36 | 0 | 0% |
| schemeToCss | 25 | 0 | 0% |
| schemeRoles | 25 | 0 | 0% |
| seedFromImage | 31 | 0 | 0% |
| seedFromPixels | 27 | 0 | 0% |
| useThemeTokens | 42 | 0 | 0% |
| useLocale | 47 | 0 | 0% |
| defaultLocale | 33 | 0 | 0% |
| viewportFromHeaders | 54 | 0 | 0% |
| VIEWPORT_HINTS | 32 | 0 | 0% |
| useWindowSizeClass | 56 | 2 | 3,57% |
| widthSizeClass | 38 | 0 | 0% |
| heightSizeClass | 37 | 0 | 0% |
| useDevice | 37 | 0 | 0% |
| shapeNames | 41 | 0 | 0% |
| **Razem** | **819** | **3** | **0,37%** |

Jednostka zliczenia: 5 pól metadanych (`kind`, `entry`, `nuxt`, `ssr`, `since`), zdania sekcji opisowych, punkty list, wiersze danych tabel oraz bloki przykładów zweryfikowane względem `api.json`, źródeł `src/`, testów i `module.mjs` (pełne pokrycie >20% dla każdej z 21 kart; w `composables/` żadna inna karta nie używa `covers` dla pozycji z tej partii).

### Znalezione i poprawione drobiazgi (w miejscu)

| Karta | Twierdzenie przed poprawką | Stan faktyczny w P1 | Poprawka |
|---|---|---|---|
| `createM3UI` (w. 56) | „invalid theme, palette or contrast values … are dropped” (`src/plugin.ts:104-122; ssr.test.ts:150-153`) | `resolveInitialState` waliduje `theme` (`THEMES`), `contrast` (`CONTRASTS`) oraz `viewport` (`> 0 && < 100_000`), natomiast `palette` nie jest walidowana (`state.palette \|\| fallbackPalette`, w. 119), bo własne palety mają dowolne `id`; test `ssr.test.ts:145-152` sprawdza `persistPalette: false` i niepoprawne `theme`/`contrast` | Doprecyzowano opis (brak walidacji `palette`) i skorygowano odnośnik na `pkg:src/__tests__/ssr.test.ts:145-152` |
| `useWindowSizeClass` (w. 36) | Odnośniki `MListDetail.vue:38-39` i `MSupportingPane.vue:42-43` dla przejścia na dwa panele od `expanded` | Logika `twoPane` znajduje się w `MListDetail.vue:40` i `MSupportingPane.vue:44` (drobiazg z sekcji „Uwagi bez zmiany”) | Rozszerzono zakresy na `MListDetail.vue:38-40` i `MSupportingPane.vue:42-44` |
| `useWindowSizeClass` (w. 68) | Odnośnik `MListDetail.vue:38-42` dla szerokości `360`/`412 px` i obu komponentów | Obliczenie `width` w `MListDetail.vue` kończy się w w. 43, a `MSupportingPane.vue` ma ten sam mechanizm w w. `42-47` | Uzupełniono odnośniki do `MListDetail.vue:38-43; MSupportingPane.vue:42-47` |

### Walidacja automatyczna po poprawkach

- `node scripts/check-coverage.mjs --batch v01-theme-color-adaptive --no-data`: `values 21/21`, **0 errors, 0 warnings**.
- `node scripts/check-examples.mjs --batch v01-theme-color-adaptive` (przed kosmetycznymi zmianami w prozie kart `createM3UI` i `useWindowSizeClass`, bloki kodu bez zmian): **PASS** (1418 bloków w bazie, 0 błędów szablonów i typowania, 46/46 SSR OK).
