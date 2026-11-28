# Weryfikacja partii c19-map (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii (B6). Data: 2026-11-28. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc).
`maplibre-gl` nie jest zainstalowany w `node_modules` narzędzia, więc zachowań samego MapLibre nie dało się sprawdzić w kodzie.

Karty (13 z 13 obecnych): MMap, MMapBaseLayers, MMapControl, MMapFeatureInfo, MMapFilter, MMapGeoJson, MMapHover, MMapIdentify,
MMapLayers, MMapMarker, MMapMeasure, MMapPopup, MMapSearch.

## Wynik

Twierdzenia liczone ręcznie (jedno zdanie lub punkt z odnośnikiem do źródła, w tym frontmatter), osobno 576 automatycznych kontroli
szablonów i importów z bloków `vue` (parser `@vue/compiler-sfc`: każdy atrybut, `v-model`, zdarzenie, slot i import względem `api.json`).

| Karta | Twierdzenia (ręcznie) | Błędy | Odsetek |
|---|---|---|---|
| MMap | 38 | 0 | 0% |
| MMapBaseLayers | 28 | 1 | 3,6% |
| MMapControl | 34 | 0 | 0% |
| MMapFeatureInfo | 24 | 0 | 0% |
| MMapFilter | 30 | 2 | 6,7% |
| MMapGeoJson | 33 | 1 | 3,0% |
| MMapHover | 30 | 0 | 0% |
| MMapIdentify | 30 | 0 | 0% |
| MMapLayers | 36 | 0 | 0% |
| MMapMarker | 30 | 1 | 3,3% |
| MMapMeasure | 38 | 1 | 2,6% |
| MMapPopup | 28 | 1 | 3,6% |
| MMapSearch | 32 | 1 | 3,1% |
| **Ręcznie razem** | **411** | **8** | **1,9%** |
| Z kontrolami automatycznymi (+576) | **987** | **8** | **0,8%** |

W każdej karcie sprawdzono wszystkie propy, zdarzenia, sloty i elementy `defineExpose` z `api.json` i z `defineProps`/`defineEmits`/`defineExpose`
w plikach `.vue` (czyli znacznie więcej niż 20% twierdzeń), wszystkie wartości unii i domyślne, nazwy auto-importu Nuxt, wpisy `entry`,
klawiaturę/ARIA/SSR oraz odnośniki. Odsetek na poziomie partii (0,8%, a nawet 1,9% licząc tylko kontrole ręczne) jest poniżej progu 3%; wszystkie
błędy były drobne (sformułowania, jeden przykład) i zostały poprawione w plikach. Pojedyncze karty (BaseLayers, Filter, Marker, Popup, Search) mają
odsetek ponad 3% przy małej próbie ręcznej, ale partia jako całość nie wymaga przeróbki.

## Co sprawdzono ze źródłami (skrót)

- Propy, zdarzenia, sloty, exposed, wartości domyślne i unie 13 komponentów (`dist/api.json` oraz `.vue`) oraz komponentów użytych w przykładach
  (`MButton`, `MIconButton`, `MIcon`, `MCard`, `MChip`, `MSwitch`, `MEmptyState`, `MWindow`, `MFab`, `MList`, `MListItem`, `MSearchBar`, `MSpinner`):
  zgodne. Wszystkie `MMap*` w blokach kodu przechodzą kontrolę szablonów bez nieznanych atrybutów, zdarzeń i slotów (jedyne "nieznane" `click` na `MButton`
  i `MIconButton` to natywne zdarzenie przechodzące przez fallthrough).
- Importy w przykładach (`@m3ui-vue/m3ui-vue/map` dla `MMap*`, `useMap`, `setMapWorker`, `genericAdapter`, `orvianAdapter`, `nominatimProvider`,
  typy `MapIdentifyResult`, `MapSearchResult`, `MapSearchProvider`, `MapAdapter`; `@m3ui-vue/m3ui-vue` dla pozostałych): zgodne z `api.json`.
- Auto-import Nuxt: `OPTIONAL_ENTRIES[".../map"] = "maplibre-gl"` (`module.mjs:15`), pętla komponentów (`46-57`), tylko `use[A-Z]*` jako composables (`58-65`,
  więc `nominatimProvider`, `genericAdapter` i `orvianAdapter` trzeba importować jawnie), wtyczka `mapWorker` dla `maplibre-gl` >= 6 (`67-82`): zgodne.
- Odnośniki `plik:wiersz`: automatyczna kontrola istnienia pliku i zakresu dla 633 odwołań (pkg, nuxt, lib@9a05736, docs@51b7fdc), 0 brakujących plików i 0
  wierszy poza zakresem; ręcznie sprawdzona zawartość zakresów dla CSS `MMap.vue` (`424-475`, `562-611`), `useMap.ts`, `useMapLayers.ts`,
  `mapAdapters.ts`, `MMapIdentify.vue`, `OrvianExample.vue:79-103`, `registry.ts:120-128`, testów (`MMap.test.ts`, `MMapLayers.test.ts`,
  `MMapTools.test.ts`) i wpisów CHANGELOG (12, 332, 333, 343, 424, 431, 440, 441, 450-455, 463): zgodne.
- `since: "1.0.3"` wszystkich 13 kart: zgodne z sekcją `[1.0.3]` (linie 447-463; transformStyle, `map` prop i `MMapControl#panel` doszły później, karty
  opisują je poprawnie jako część bieżącego API).
- Klawiatura, ARIA, SSR: zgodne z kodem (`MMapControl` Escape i `pointerdown`, `MMapMeasure` Enter/Escape/Keyboard Lock, `role="radiogroup"` w
  `MMapBaseLayers`, `role="search"` w `MMapSearch`, `aria-pressed` w `MMapHover` i `MMapMeasure`, bramkowanie slotu `v-if="map"` w `MMap`, `ssr.test.ts:94-99`).
- Brak kopiowania z `m3ui-vue-docs`: porównanie linii kodu i zdań z odpowiednimi stronami dem. Identyczne są wyłącznie wiersze `import` (`maplibre-gl.css`
  i nazwy komponentów), przykłady i opisy są autorskie (domena magazynowa, polskie etykiety).
- `check-coverage.mjs --batch c19-map --no-data` po poprawkach: 13/13 kart, 0 errors, 20 warnings (tylko `unknown-identifier` dla nazw wewnętrznych funkcji
  i API MapLibre cytowanych w tekście, np. `closingFromProp`, `doubleClickZoom`, `hoverLayers`).

## Znalezione błędy (poprawione w plikach)

| # | Karta | Twierdzenie | Prawda | Poprawka |
|---|---|---|---|---|
| 1 | MMapBaseLayers | "`genericAdapter` sets `base: undefined` on every layer" | `genericAdapter` w ogóle nie ustawia klucza `base` (`mapAdapters.ts:69-82`); skutek ten sam, ale sformułowanie błędne | Zdanie w Pitfalls: "never sets `base` on any layer (its layer objects have no `base` key)" |
| 2 | MMapFilter | "when `layer` or `property` changes, clears the filter on the previous layer and applies it to the new one" | `MMapFilter.vue:63-66`: poprzednia warstwa jest czyszczona tylko przy zmianie `layer` (nie `property`); zmiana `property` nie odświeża też automatycznych chipów | Doprecyzowano opis w Behavior |
| 3 | MMapFilter | Pitfall "Clearing `selected` emits `update:modelValue`, not `local` when controlled ..." | Zdanie błędne i niejasne: wybór to `props.modelValue ?? local`, a przełączenie działa dopiero, gdy rodzic zapisze wyemitowaną tablicę | Przepisano Pitfall: v-model musi być aktualizowany przez rodzica |
| 4 | MMapMeasure | "`dragend` emits `change` and clears `activeTool`" przy edycji wierzchołków | Nie ma zdarzenia `dragend`: `onDragEnd` jest wiązany na `mouseup`/`touchend` (`MMapMeasure.vue:340-341`, `355-365`) | Poprawiono na "when the press ends (`mouseup` or `touchend`)" |
| 5 | MMapSearch | Ikony wyników: "`city`, `road`, `park`, `restaurant`, etc." | To klucze `type` wyniku, a ikony to `location_city`, `road`, `park`, `restaurant` (domyślnie `location_on`) (`MMapSearch.vue:112-119`) | Przepisano z mapowaniem `type` na nazwę ikony |
| 6 | MMapMarker | "Default pins inherit ... keyboard/pointer handling from MapLibre" przy źródłach `MMap.vue:197`, `300` | Cytowane linie potwierdzają tylko ciąg `Marker.Title` w opcji `locale`; zachowania klawiatury pinezki nie ma w kodzie M3UI ani w testach (maplibre-gl niezainstalowany, nie do sprawdzenia) | Zdanie zawężone do tego, co jest w P1, z uwagą, że reszta pochodzi z `maplibre-gl` |
| 7 | MMapGeoJson | Przykład Advanced: `customLayers` jako goła tablica z `filter: ['has', 'point_count']` i `type: 'circle' as const` przekazana do `:layers` | Literały tablicowe są wnioskowane jako `string[]`, nie jako `ExpressionSpecification`/`FilterSpecification`; przy `vue-tsc` prawdopodobny błąd typów (nie uruchomione: brak `maplibre-gl` w `node_modules`) | Dodano adnotację `CustomLayers = NonNullable<InstanceType<typeof MMapGeoJson>['$props']['layers']>` (bez importu `MapGeoJsonLayer`, którego `api.json` nie wymienia, choć `dist/map.d.ts:6` go eksportuje) |
| 8 | MMapPopup | Pitfall: otwarcie popupu z `@click` mapy kończy się zamknięciem przez MapLibre "w tym samym cyklu kliknięcia" | Twierdzenie niepotwierdzone w P1 (to zachowanie `maplibre-gl`, którego M3UI nie opakowuje ani nie testuje) i sprzeczne z własnym przykładem Typical tej karty | Przepisano na to, co potwierdza `MMapPopup.vue:59,67-69` (zamknięcie klikiem emituje `update:open(false)`), z zastrzeżeniem o zachowaniu MapLibre |

Brak błędów istotnych: żaden nieistniejący prop, zdarzenie, slot, wartość unii, nazwa composable ani import.

## Uwagi nieliczone jako błędy

- `MapGeoJsonLayer`, `MapControlPosition` i `OrvianAdapterOptions` są eksportowane z `src/map.ts` / `dist/map.d.ts`, ale `dist/api.json` ich nie wymienia (luka generatora
  upstream); `check-coverage.mjs` zgłasza taki import jako `unknown-export`, dlatego przykład z punktu 7 używa typu z propsa. Warto dopisać do `conflicts.md`
  (P1: `.d.ts` wygrywa nad `api.json`).
- Przykład "Typical" w `MMapGeoJson` trzyma dane w `ref()` (głęboko reaktywny proxy), a `MMapGeoJson` przekazuje je do `setData`. Czy proxy przechodzi przez serializację
  MapLibre do workera, nie dało się sprawdzić bez `maplibre-gl`; bezpieczniejsza byłaby `shallowRef`. Nie zmieniono, bo to nie jest twierdzenie o API.
- Przykłady używają szesnastkowych kolorów w warstwach MapLibre (`#006a6a`...). To świadome: canvas MapLibre nie czyta zmiennych CSS (karta to mówi w Styling), a reguła "bez HEX" w Packio
  dotyczy kodu aplikacji.
- Adresy `m3ui.dev/...` w sekcjach Demo nie były sprawdzane (brak sieci w tym przebiegu); ścieżki `src/pages/components/map/<Karta>.vue` i `registry.ts:124-126` istnieją pod SHA 51b7fdc.

## Wniosek

`errorRate` 0,8% (1,9% licząc tylko kontrole ręczne), czyli poniżej 3%; wszystkie 8 drobnych błędów naprawiono w plikach, brak brakujących kart,
`check-coverage.mjs --batch c19-map` kończy się wynikiem 0 errors: `needsRework = false`, `fixedInPlace = true`.
