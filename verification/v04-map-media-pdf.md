# Weryfikacja partii v04-map-media-pdf (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-28. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736), `.cache/m3ui-vue-docs` (@51b7fdc) i `.cache/downloads/llms*.txt`.

Karty (13 z 13 obecnych, wszystkie w `content/composables/`): useMap, setMapWorker, useMapLayers, genericAdapter, orvianAdapter,
identifyFeatures, formatFieldValue, fieldLabel, useMapFilter, nominatimProvider, useMediaPlayer, usePdf, setPdfWorker.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| useMap | 52 | 2 | 3,8% |
| setMapWorker | 34 | 0 | 0% |
| useMapLayers | 48 | 0 | 0% |
| genericAdapter | 30 | 0 | 0% |
| orvianAdapter | 40 | 0 | 0% |
| identifyFeatures | 34 | 0 | 0% |
| formatFieldValue | 28 | 1 | 3,6% |
| fieldLabel | 20 | 0 | 0% |
| useMapFilter | 36 | 0 | 0% |
| nominatimProvider | 32 | 0 | 0% |
| useMediaPlayer | 55 | 0 | 0% |
| usePdf | 55 | 2 | 3,6% |
| setPdfWorker | 22 | 0 | 0% |
| **Razem** | **486** | **5** | **1,0%** |

Liczby są zliczeniem ręcznym (jedno twierdzenie = jedno zdanie, wiersz tabeli, grupa pól frontmatteru albo użycie API w przykładzie z
odnośnikiem do źródła), nie automatycznym. W każdej karcie sprawdzono znacznie więcej niż 20% twierdzeń: praktycznie wszystkie odnośniki
`plik:wiersz`, wszystkie pola frontmatteru (`entry`, `nuxt`, `since`), wszystkie pola i metody zwracane, wszystkie propy, zdarzenia i
sloty komponentów użytych w przykładach, wartości domyślne i unie. Wynik partii wynosi 1,0% (< 3%), więc partia nie wymaga przeróbki.
Pojedyncze karty (useMap, formatFieldValue, usePdf) mają wskaźnik powyżej 3% przy małej liczbie twierdzeń, ale wszystkie błędy były
drobne i poprawiono je w miejscu (poprawione fragmenty sprawdzono ponownie).

`needsRework = false`: błędy < 3% w partii, brak brakujących kart.

## Znalezione i poprawione błędy

1. `useMap.md`, Pitfalls: odnośnik `MMap.vue:10-12` do uwagi o wysokości i `setMapWorker`. Prawidłowo `MMap.vue:8-10` (wiersze 11-12 to
   pusta linia JSDoc i `@slot`). Poprawiono.
2. `useMap.md`, Pitfalls: twierdzenie, że dodanie źródła lub warstwy bez `getSource`/`getLayer` „throws in MapLibre”. W MapLibre `addSource`
   rzuca wyjątek („already exists”), ale `addLayer` zgłasza zdarzenie błędu (`ErrorEvent`) i wraca. Przepisano z adnotacją, że to zachowanie
   MapLibre, a nie pakietu (maplibre-gl nie jest zainstalowany w `node_modules` narzędzia, więc sprawdzone z wiedzy o jego kodzie).
3. `formatFieldValue.md`, Usage i Pitfalls: „cyfry po kropce ustalają miejsca dziesiętne”, „reszta maski jest ignorowana”. Kod
   (`mapAdapters.ts:166`) bierze długość całego tekstu po pierwszej kropce, więc `#.00 %` daje 4 miejsca dziesiętne, a przyrostek zapisany w masce
   zwiększa liczbę miejsc. Poprawiono oba miejsca i dodano wskazówkę, by użyć `suffix`. Zaliczone jako jeden błąd (jedna wada, dwa zdania).
4. `usePdf.md`, tabela Returns, `search`: „case and accent insensitive unless `caseSensitive`” (przejęte z JSDoc upstream). Kod `fold()`
   (`usePdf.ts:127-135`) zawsze usuwa znaki diakrytyczne; `caseSensitive` przełącza tylko wielkość liter. Poprawiono i opisano sprzeczność
   JSDoc z kodem (zgodnie z hierarchią wygrywa kod). Warto dopisać wiersz do `content/conflicts.md` (nie jest plikiem tej partii).
5. `usePdf.md`, Pitfalls: „`print` and `download` ... work for password-protected files after unlocking” bez potwierdzenia. `getData()` zwraca
   bajty dokumentu tak, jak trzyma je pdf.js, a dla zaszyfrowanego pliku przeglądarka może znów zapytać o hasło. Przepisano na ostrożne
   sformułowanie z adnotacją „not verified here”.

Drobna poprawa jakości bez wpływu na wskaźnik: w `identifyFeatures.md` (przykład Advanced) `m.on('moveend', …)` wewnątrz `onReady` zamieniono na
`on('moveend', …)` z `useMap()`, bo przykład sam przeczył pułapce z `useMap.md` (nasłuch bezpośrednio na mapie nie jest sprzątany).

## Co sprawdzono ze źródłami (skrót)

- Wszystkie 13 nazw istnieje w `dist/api.json` (`values`) z `import` równym `@m3ui-vue/m3ui-vue/map`, `.../media` lub `.../pdf`; eksporty
  zgodne z `src/map.ts`, `src/media.ts`, `src/pdf.ts`. Nazwy auto-importu Nuxt (`useM3Map`, `useM3MapLayers`, `useM3MapFilter`,
  `useM3MediaPlayer`, `useM3Pdf`) zgodne z regułą `use${prefix}${name.slice(3)}` i warunkiem `OPTIONAL_ENTRIES` (`module.mjs:7-17`, `59-64`);
  `setMapWorker`, `setPdfWorker` i adaptery nie są auto-importowane (nie pasują do `/^use[A-Z]/`): zgodne z kartami.
- Moduł Nuxt: wtyczka mapy tylko przy `mapWorker: true`, `maplibre-gl` >= 6 i obecnym `setMapWorker` w `api.json` (`module.mjs:67-80`), opcja
  `mapWorker` w `module.d.mts:61-66` i `README.md:110`; brak odpowiednika dla PDF: zgodne z kartą `setPdfWorker`.
- `useMap`: kontekst, `MapSource`, `onReady`/`on`/`onLayer`, sprzątanie, `computed` zamiast `readonly()`, błąd poza `MMap`, `activeTool`
  i `MMapIdentify.vue:45-47`, `keepLayers` (domyślnie `true`, `MMap.vue:90`) i `_mapStyle.ts:3-45`, testy `MMap.test.ts:47-59`, `294-307`,
  `406-438`, `MMapLayers.test.ts:230-234`: zgodne (poza punktami 1-2).
- `useMapLayers`, adaptery i `identifyFeatures`: `OPACITY`, `readLayerState`, `layersOf`, `groupState`, `setBaseLayer`, `readModel`
  (`MMap.vue:122-126`, `310`, `360`), tabela mapowania metadanych `orvianAdapter` (`mapAdapters.ts:101-150`), reguła legendy, testy
  `MMapLayers.test.ts:54-103`, `127-159`, `236-251`: zgodne. Propy i zdarzenia `MSwitch`, `MSlider`, `MRadioGroup` (`options` `{ label, value }`),
  `MCheckbox`, `MChip`, `MMapControl` (`position`), `MMapIdentify` (`popup`, `identify`), `MSideSheet`: zgodne z `api.json`.
- `useMapFilter`, `nominatimProvider`: `originals` (`WeakMap`), `['all', original, filter]`, `valuesOf`, parametry zapytania Nominatim,
  konwersja `boundingbox`, `MMapSearch` (`provider`, `position`, `placeholder`, `instant`, `select`, domyślny dostawca `MMapSearch.vue:46`), testy
  `MMapTools.test.ts:185-196`, `198-233`: zgodne.
- `useMediaPlayer`: opcje, pola zwracane, lista 15 zdarzeń elementu (`useMediaPlayer.ts:189-205`), zegar, `attach`, Media Session, sprzątanie
  `onScopeDispose`, wartości `blocked`/`live`, testy `useMediaPlayer.test.ts:36-148`, odczyt `player` raz w `MAudioPlayer.vue:48-49` i
  `MVideoPlayer.vue:103-104`, tworzenie własnego odtwarzacza (`MAudioPlayer.vue:111-120`, `MVideoPlayer.vue:182`): zgodne. `MIconButton`
  (`icon`, `label`, `variant`), `MAudioPlayer` (`variant`, `player`, `title`): zgodne.
- `usePdf`, `setPdfWorker`: opcje, pola, generacje wczytywania, kopia bajtów, ścieżka hasła, `readSizes` (partie po 25), `resolveDest`,
  nazwy pliku w `download`, `print`, `loadPdfjs` (kolejność `workerSrc ?? globalWorkerSrc`, zapas na głównym wątku), `MPdfViewer.vue:86`, `144-145`,
  `179-180` (`loaded` niesie `PDFDocumentProxy`), testy `usePdf.test.ts:33-44`, `78-101`: zgodne. `MTextField` (`error`, `errorLabel`), `MButton`
  (`type`), `MSearchField` (`@search`), `MListItem` (`title`, `subtitle`, `clickable`): zgodne.
- Wersje `since` (`1.0.3` dla rodziny mapy, `1.3.0` dla mediów i PDF, `1.6.0` dla `setMapWorker`) zgodne z `lib@9a05736:CHANGELOG.md`
  (wiersze 8-12, 241-254, 447-455); odnośniki `CHANGELOG.md:12`, `455` oraz `docs@51b7fdc:src/main.ts:5-19`, strony `src/pages/composables/*.vue`,
  `src/examples/orvian/` i `src/examples/files/components/Thumb.vue` istnieją i potwierdzają treść.
- Brak kopiowania z `.cache/m3ui-vue-docs`: automatyczne porównanie linii o długości >= 45 znaków z całym `src/` repozytorium docs i
  `llms-full.txt` dało wyłącznie dosłowne linie `import` (nazwy z API) i jedną generyczną linię `padStart`; przykłady są autorskie.
- `check-coverage.mjs --batch v04-map-media-pdf --no-data` po poprawkach: 13/13 `values`, `0 errors, 0 warnings`.

## Uwagi nieliczone jako błędy

- Typowy przykład `useMap` zakłada `watch(styleVersion, …)` w `onReady`; gdy callback uruchomi się z watchera (mapa powstaje po
  zamontowaniu komponentu), obserwator nie jest powiązany z instancją komponentu i nie zostanie zatrzymany przy odmontowaniu. Efekt
  niewielki (mapa i tak jest niszczona), więc bez zmiany treści.
- Przykłady zawierają kolory HEX w `paint` MapLibre (`#3b82f6`). To przykłady biblioteki, nie kodu Packio; `useMap.md` w Pitfalls
  poprawnie mówi, że zmienne CSS nie działają w `paint`.
- `useMediaPlayer.md`: `hasPrevious`/`hasNext` w opcjach działają tylko razem z `onPrevious`/`onNext` (`useMediaPlayer.ts:394-395`: `!!onPrevious && …`);
  karta mówi „default: whether the handler was given”, co jest prawdziwe, ale pomija ten warunek wstępny. Dopisanie jest opcjonalne.
