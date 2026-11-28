# Weryfikacja partii v07-draw (C2, adwersarialnie)

Weryfikator: niezależny agent (nie pisał partii). Data: 2026-11-28.
Karty (`content/composables/`): useDrawing, strokePath, shapePath, smoothPoints, simulatePressure, constrain, itemBox, unionBox, textBox, hitItem, eraseAt, inLasso, transformItem, sortByLayer, itemSvg, toDrawSvg, svgToPng, drawId (18/18 obecnych).
Źródło prawdy: `node_modules/@m3ui-vue/m3ui-vue` 1.6.0 (`src/composables/drawGeometry.ts`, `useDrawing.ts`, `src/draw.ts`, `src/components/MDrawCanvas.vue`, `MDrawToolbar.vue`, `MDrawLayers.vue`, `src/__tests__/drawGeometry.test.ts`, `dist/api.json`, `dist/draw.d.ts`), `.cache/m3ui-vue/CHANGELOG.md`, `.cache/m3ui-vue-docs` (SHA 51b7fdc), `@m3ui-vue/nuxt` `dist/module.mjs` i `README.md`, `.cache/downloads/llms.txt`.

## Wynik

| Wskaźnik | Wartość |
|---|---|
| Sprawdzone twierdzenia | ok. 560 (useDrawing ok. 50, pozostałe karty 28-35 każda, w każdej karcie znacznie powyżej progu 20%) |
| Błędy | 9 |
| Odsetek błędów | 1,6% (partia), poniżej progu 3% |
| Poprawione na miejscu | tak, wszystkie 9 |
| Wymaga ponownej pracy | nie (18/18 kart; błędy poniżej progu i poprawione) |

Odsetki na kartę przed poprawkami: useDrawing 4,0% (2/50), itemSvg 3,2% (1/31), itemBox 3,3% (1/30), toDrawSvg 3,0% (1/33), inLasso 3,2% (1/31), strokePath 3,2% (1/31), shapePath 3,2% (1/31), drawId 3,3% (1/30); pozostałe karty 0%. Żaden błąd nie dotyczy nieistniejącego propu, zdarzenia, sygnatury, wartości unii, klucza lokalizacji ani nazwy auto-importu. Trzy błędy to nieprawdziwe lub niepełne twierdzenie o bezpieczeństwie `v-html` (liczby nie są escapowane), jeden to zbyt bliska kopia dema z m3ui-vue-docs, pięć to nieścisłości opisu. Po poprawkach każda karta ma 0 znanych błędów, `check-coverage.mjs --batch v07-draw` kończy się: 0 errors, 0 warnings.

## Co sprawdzono w każdej karcie

- Sygnatury, domyślne wartości i typy wszystkich 18 pozycji z `api.json` `values` (`signature`, `import` = `@m3ui-vue/m3ui-vue/draw`) oraz typów `Draw*` z `types`; eksporty `src/draw.ts` i `dist/draw.d.ts` (w tym brak `DRAW_KEY`, `PENS`, `LINE_HEIGHT` w publicznym punkcie wejścia, co karty podają poprawnie).
- Auto-import Nuxt: `module.mjs:58-65` dodaje wyłącznie nazwy `/^use[A-Z]/`, więc tylko `useDrawing` -> `useM3Drawing`; funkcje geometrii (`autoImport: false`) są poprawnie opisane jako importowane ręcznie. `OPTIONAL_ENTRIES` (`module.mjs:7-17`) nie zawiera `/draw`.
- Każda liczba i wzór: współczynniki `smoothPoints` (`t = 1 - min(0,9; smoothing * 0,85)`, próg `max(0,5; size * 0,1)`, sufit `t = 0,1` od ok. 1,06), `simulatePressure` (krok 0,3, zakres 0,2-1, szybkość `2 * size`), tabela `PENS`, promień `strokePath` (min 0,25, zwężenie min 15%, `min(total/3, size*3*taper)`), grot strzałki (`min(0,6*len, max(10, 4*size))`, szerokość 0,55), `textBox` (0,56 i `LINE_HEIGHT` 1,25), `eraseAt` (`reach = r + size/2`, pojedynczy punkt odrzucany, id z `drawId`), `inLasso` (33 punkty elipsy, 5 punktów prostokąta, próg 50%), `transformItem` (`sqrt(|sx*sy|)`), `toDrawSvg` (`padding` 16, baza 0 0 1 1 -> obraz 33 x 33, zaokrąglanie `viewBox` do 2 miejsc), `svgToPng` (`ceil(width*scale)`, domyślnie 2), kroki powiększenia x1,25/x0,8, `historySize` 100, `eraserSize / zoom`, krok gumki `eraserSize / zoom / 2`, tolerancja wyboru `6 / zoom`, minimalny współczynnik skali przeciągania 0,05.
- Wartości z komentarzy przykładów uruchomione na zainstalowanym `dist/draw.js`: `itemBox` (`{ x: 8, y: 8, width: 104, height: 54 }`), `textBox` (62,72 x 40), `constrain('rect', [0,0], [120,40])` = `[120, 120]`, `unionBox` (30 x 15), `eraseAt` (2 części), `inLasso` (true), `strokePath` dla kropki (`a2 2 0 1 0 4 0`), `toDrawSvg([])` (`viewBox="-16 -16 33 33"`), `sortByLayer` (nieznana warstwa = ranga 0), brak `NaN` przy powielonych punktach, ucieczka `A &amp; B`.
- Odnośniki `plik:wiersz` (458 odnośników `pkg:` i `lib@...:CHANGELOG.md`, skryptem: pliki istnieją, zakresy mieszczą się w pliku) oraz wyrywkowo treść pod wskazanymi wierszami (`MDrawCanvas.vue` 88-89, 96-102, 130-150, 192-205, 229-236, 300-306, 352-363, 369, 376-392, 412-436, 439-473, 515-520, 540-589, 593-600, 620-634, 654-681; `drawGeometry.test.ts` 10-57; `CHANGELOG.md` 272-274 w sekcji 1.3.0; `module.mjs` 58-65; `nuxt/README.md` 91; `SketchbookExample.vue` 7 + `DocList.vue` 5-11). Adresy m3ui.dev zgodne z `llms.txt` (a `/examples/sketchbook` z `router.ts:172`), strony dem istnieją w `.cache/m3ui-vue-docs`.
- Przykłady: wszystkie 74 bloki `vue` wyekstrahowane do plików tymczasowych w `.cache/` i sprawdzone `vue-tsc` (strict, bloki Nuxt z doklejonymi importami; na celowo błędnym pliku potwierdzono, że `vue-tsc` zgłasza błąd): 0 błędów, przed i po poprawkach. Skrypt `check-coverage` (komponenty, propy, zdarzenia, sloty, unie): 0 nieznanych. Wszystkie nazwy `M*`, `use*`, `Draw*` w tekście istnieją w `api.json`; `related` wszystkich kart istnieją. Nazwy ikon (`ink_pen`, `ink_eraser`, `pan_tool`, `ink_highlighter`, `horizontal_rule`, `highlight_alt`, `ios_share`, `content_copy`, `download`, `undo`, `redo`, `edit`, `title`, `check`) obecne w metadanych Material Symbols z `.cache`.
- Kopiowanie z m3ui-vue-docs: porównanie 8-gramów tokenów każdego bloku z każdym plikiem repozytorium dem. Wspólne są wyłącznie importy, pojedyncze tagi z propami i powszechny idiom pobierania pliku (`createObjectURL` + `a.download`). Jeden wyjątek, poniżej.

## Znalezione błędy i poprawki

Wszystkie poprawione w plikach kart.

### useDrawing (2)

1. Examples/Typical: blok `DrawRail.vue` powtarzał układ dema `components/demos/DrawSideRail.vue` z m3ui-vue-docs (ta sama tablica `tools: { tool; icon; label }[]` z ikonami `ink_pen`/`ink_eraser`/`pan_tool`, ten sam `v-for` po `MIconButton`, ten sam warunek wariantu `'filled' : 'standard'`, te same klasy `absolute top-4 left-4 flex flex-col gap-1`; ok. 73% wspólnych 8-gramów). Repozytorium dem nie ma licencji, a zasada partii zabrania kopiowania. Przepisane własnym układem (`DrawStrip.vue`: pozioma lista krotek `[tool, icon, label]`, `role="toolbar"`, inne narzędzia i ikony, wariant `tonal`); wspólne 8-gramy spadły do ok. 20% (same importy i atrybuty `MIconButton`). Dodatkowo, ostrożnie, przepisany blok Packio (dolny pasek: cofnij + jeden duży przycisk „Gotowe” z `exportPng`), bo dzielił z demem 32% 8-gramów.
2. Lifecycle and SSR: „auto-imported as `useM3Drawing` when the module can resolve the `draw` entry point”. Punkt wejścia `/draw` nie ma opcjonalnej zależności (`OPTIONAL_ENTRIES`, `module.mjs:7-17`), więc warunek jest nieprawdziwy; auto-import zależy tylko od opcji modułu `composables` (domyślnie włączona, prefiks `M3`). Doprecyzowane.

### inLasso (1)

3. Behavior: „a lasso around the left part of a 50-unit line takes it, the same lasso does not take a 200-unit line”. Test (`drawGeometry.test.ts:34-38`) używa wielokąta x od -10 do 60, który obejmuje CAŁĄ linię 50-jednostkową; dla linii 200-jednostkowej obejmuje tylko jej lewą część. Opis poprawiony.

### strokePath (1)

4. Pitfalls: „Duplicate consecutive points produce zero-length segments; the length falls back to 1 (...)”. Kierunek w punkcie liczony jest z jego sąsiadów (poprzedni i następny, a na końcach sam punkt), więc długość 0 i zerowa normalna występują tylko gdy ci sąsiedzi się pokrywają. Opis doprecyzowany (`drawGeometry.ts:130-136`).

### shapePath (1)

5. Pitfalls: „the canvas drops shapes dragged shorter than 2 units”. Kod (`MDrawCanvas.vue:418`) zatwierdza kształt tylko gdy długość jest WIĘKSZA niż 2, więc kształt o długości dokładnie 2 też jest odrzucany. Poprawione na „keeps a dragged shape only when its length is more than 2 units”.

### drawId (1)

6. Usage i Pitfalls: „the selection and the history of the canvas refer to items by id (`MDrawCanvas.vue:145-150`)” oraz „two items with the same id break selection and history”. Historia przechowuje całe migawki tablicy `items`, nie identyfikatory; po id działają zaznaczenie, przesuwanie, skalowanie i usuwanie zaznaczenia, a `undo` odfiltrowuje z zaznaczenia id, których już nie ma. Oba zdania poprawione.

### itemSvg, itemBox, toDrawSvg (3, ta sama przyczyna)

7-9. Karty twierdziły, że `v-html` z `itemSvg` jest bezpieczne, bo funkcja escapuje „every string it inserts” (itemSvg, Pitfalls), „colors, text and font” (itemBox, Pitfalls) i „colours and text” (toDrawSvg, Pitfalls). Escapowane są kolor, wypełnienie, rodzina czcionek i tekst, ale `size` kształtu i tekstu oraz `at` tekstu trafiają do znaczników bez escapowania i bez sprawdzenia typu (`drawGeometry.ts:347-356`; punkty i narożniki przechodzą przez `Math.round`, więc dają `NaN`). Zweryfikowane na 1.6.0: `itemSvg({ type: 'shape', ..., size: '1" onmouseover="alert(1)' })` zwraca `<path ... stroke-width="1" onmouseover="alert(1)" ...>`, a to samo dla `at` tekstu. JSON z bazy lub od użytkownika nie jest sprawdzany w czasie działania, więc przykład „Server: render saved JSON” w karcie toDrawSvg i wszystkie przykłady `v-html` z `itemSvg` są podatne przy niezaufanych danych. W trzech kartach poprawiono twierdzenia (które pola nie są escapowane, co zrobić przed `v-html`), w karcie itemSvg także punkt „Escaping” w Behavior, a w przykładzie „Server” dodano komentarz o walidacji.

## Uzupełnienie (nie błąd, brak w kartach)

- useDrawing, Behavior: dodany punkt o niespójności widoku i eksportu. Element bez `layer` należy na ekranie do pierwszej warstwy (`MDrawCanvas.vue:130-131`), ale `exportSvg()` pomija tylko elementy, których `layer` jest na liście ukrytych (`drawGeometry.ts:382`), więc przy ukrytej pierwszej warstwie takie elementy trafiają do eksportu. Karta toDrawSvg opisywała to już poprawnie.

## Uwagi bez wpływu na wynik (niepoprawiane)

- Przykładowy identyfikator `dm3x9k2a0` w karcie drawId ma 7 znaków części czasowej, a `Date.now().toString(36)` daje obecnie 8 (np. `dmx0nae3q1`); to ilustracja formatu, nie twierdzenie o długości.
- `MDrawToolbar` i `MDrawLayers` korzystają z `inject(DRAW_KEY, null)` wprost, a nie z `useDrawing()`; zdanie „are built the same way” w karcie useDrawing jest zgodne co do kontekstu (ten sam klucz), różni je tylko brak rzucania wyjątku poza kanwą.
- Wywołanie „sketchbook używa `toDrawSvg` do miniatur” cytuje komentarz w `SketchbookExample.vue:7`; faktyczne użycie jest w `components/DocList.vue:5-11` (obie lokalizacje potwierdzone).

## Pliki zmienione przez weryfikatora

- `tools/m3ui-mcp/content/composables/useDrawing.md`
- `tools/m3ui-mcp/content/composables/inLasso.md`
- `tools/m3ui-mcp/content/composables/strokePath.md`
- `tools/m3ui-mcp/content/composables/shapePath.md`
- `tools/m3ui-mcp/content/composables/drawId.md`
- `tools/m3ui-mcp/content/composables/itemSvg.md`
- `tools/m3ui-mcp/content/composables/itemBox.md`
- `tools/m3ui-mcp/content/composables/toDrawSvg.md`
- `tools/m3ui-mcp/verification/v07-draw.md` (ten raport)
