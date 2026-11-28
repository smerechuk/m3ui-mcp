# Weryfikacja partii c02-inputs-controls (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-27. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0 z `tools/m3ui-mcp/node_modules`),
pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736), `.cache/m3ui-vue-docs` (@51b7fdc) i `.cache/downloads/llms.txt`.

Karty (11 z 11 obecnych): MCheckbox, MRadio, MRadioGroup, MSwitch, MSlider, MSeekBar, MRating, MPinInput, MPosKeypad, MPasswordMeter, MSignaturePad.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| MCheckbox | 42 | 1 | 2,4% |
| MRadio | 38 | 1 | 2,6% |
| MRadioGroup | 38 | 0 | 0% |
| MSwitch | 39 | 2 | 5,1% |
| MSlider | 52 | 3 | 5,8% |
| MSeekBar | 48 | 3 | 6,3% |
| MRating | 41 | 0 | 0% |
| MPinInput | 45 | 0 | 0% |
| MPosKeypad | 54 | 2 | 3,7% |
| MPasswordMeter | 37 | 0 | 0% |
| MSignaturePad | 42 | 3 | 7,1% |
| **Razem** | **476** | **15** | **3,15%** |

Zliczenie ręczne: jedno twierdzenie = jeden punkt lub zdanie z odnośnikiem (podsumowanie, dwa fakty z frontmattera i około pięciu twierdzeń o propach z przykładów na kartę
doliczone do punktów kuratorowanych sekcji). Zweryfikowano praktycznie wszystkie twierdzenia w każdej karcie, nie tylko 20%: każdy prop, zdarzenie, slot i exposed użyty w tekście
i przykładach, wszystkie wartości unii i domyślne, rozmiary i klasy z tabel, klawiaturę, ARIA, klucze `M3Locale`, nazwy auto-importu (moduł Nuxt rejestruje komponenty pod nazwą z
`api.json`, a composables z prefiksem `useM3*`), wszystkie odnośniki `plik:wiersz` do `.vue`, testów i `useLocale.ts`, wpisy `lib@9a05736:CHANGELOG.md:<wiersz>` (z wersją w nagłówku),
istnienie stron dem i aplikacji przykładowych oraz nazwy z `related`.

Odsetek ogólny 3,15% przekracza próg 3%, więc zgodnie z regułą `needsRework=true`. Wszystkie znalezione błędy są już poprawione w plikach (patrz niżej), a `check-coverage.mjs`
nie zgłasza żadnych błędów dla tych 11 kart. Przy ponownym przejrzeniu autor powinien zwrócić uwagę na trzy wzorce, które dały większość błędów: zachowanie przeglądarki wynikające z
połączenia dwóch fragmentów kodu (pointer capture + `pointerleave`, `v-if` otaczający slot), przepisywanie komentarzy JSDoc bez sprawdzenia kodu (`icon` w MSlider) oraz numery wierszy
cytowane „z pamięci” w sekcjach SSR i Disabled.

## Znalezione i poprawione błędy

| # | Karta | Twierdzenie w karcie | Stan faktyczny (źródło) |
|---|---|---|---|
| 1 | MSwitch | stan „off” zawsze ma obrys `outline`, tło `surface-container-highest` i uchwyt `outline` | uchwyt w stanie off jest `outline` tylko w spoczynku, a po najechaniu, naciśnięciu i focusie z klawiatury `on-surface-variant` (`MSwitch.vue:48-51`; CHANGELOG:799). Poprawiono. |
| 2 | MSwitch | odnośnik `MSwitch.vue:135` do atrybutu `disabled` na inpucie | atrybut jest w wierszu 138. Poprawiono. |
| 3 | MSlider | `icon` „znika, gdy wypełnienie go minie” (powtórzony opis JSDoc) | kod nie ukrywa ikony: zastępuje ona kropkę startową, a w `standard` i `range` zmienia kolor na kolor nieaktywnego toru, gdy wartość jest powyżej `min` (`MSlider.vue:665-678`, linia 671); w `centered` zawsze kolor aktywny. Poprawiono. |
| 4 | MSlider | tooltip jest „nad uchwytem” | w orientacji pionowej jest po lewej stronie uchwytu (`MSlider.vue:528-535`). Poprawiono. |
| 5 | MSlider | „debounce ... (`useDebounce`)” bez nazwy dla Nuxta | w Nuxcie auto-import ma prefiks: `useM3Debounce` (`@m3ui-vue/nuxt` `module.mjs:59-64`). Poprawiono. |
| 6 | MCheckbox | „paleta (`useColorPalette`)” bez nazwy dla Nuxta | w Nuxcie `useM3ColorPalette` (jak wyżej). Poprawiono. |
| 7 | MSeekBar | odnośnik `MSeekBar.vue:437` do pomijania ruchu fali przy reduced motion | warunek jest w wierszu 436 (437 to `drawWave()`). Poprawiono. |
| 8 | MSeekBar | straż SSR cytowana jako `392-395; 434-436` | zabezpieczenia `performance`, `matchMedia` i `requestAnimationFrame` są w wierszach 386, 395 i 447-449. Poprawiono. |
| 9 | MSeekBar | na serwerze „uchwyt nie jest ustawiony” | uchwyt jest renderowany (bez `v-if`), z `left` równym ujemnemu insetowi (`MSeekBar.vue:170-175`), czyli przy krawędzi startu; bez wiadomości o szerokości nie ma tylko odcinków toru. Poprawiono. |
| 10 | MPosKeypad | `hideDisplay` ukrywa wyświetlacz, a slot `#display` go zastępuje | `hideDisplay` usuwa cały blok wyświetlacza razem ze slotem `#display` i wierszem „Remaining/Change” (`MPosKeypad.vue:316-335`, `v-if="!hideDisplay"`). Poprawiono. |
| 11 | MPosKeypad | w Styling: „użyj `hideDisplay` razem ze slotem `#display`” dla własnego odczytu | kombinacja nie renderuje niczego; slot `#display` działa tylko bez `hideDisplay`. Poprawiono (to ten sam błąd źródłowy co 10, ale osobne, szkodliwe zdanie). |
| 12 | MSignaturePad | „zwolnienie lub opuszczenie pada kończy pociągnięcie” (Behavior) | `pointerleave` jest podpięty (`MSignaturePad.vue:150`), ale po `setPointerCapture` (wiersz 86) przeglądarka nie wysyła go podczas przeciągania; pociągnięcie kończy dopiero puszczenie. Brak handlera `pointercancel`. Poprawiono (wniosek z kodu i reguł pointer capture). |
| 13 | MSignaturePad | Pitfalls: „opuszczenie płótna kończy pociągnięcie, szybki ruch kończy się na brzegu” | jak wyżej: pociągnięcie wychodzi poza płótno i trwa do puszczenia. Poprawiono. |
| 14 | MSignaturePad | `isEmpty()` „jest true tylko przed pierwszym naciśnięciem” | po `clear()` lub `undo()` usuwającym wszystkie pociągnięcia znów zwraca true (`MSignaturePad.vue:103-116`). Poprawiono. |
| 15 | MRadio | w Demo: „upstream dokumentuje MRadio na stronie MRadioGroup” | strona `MRadioGroup.vue` w repozytorium dem nie wspomina `MRadio`; tylko generator `llms.txt` publikuje `MRadio` osobno (`https://m3ui.dev/components/inputs/mradio.md`). Poprawiono opis i dodano link. |

## Co sprawdzono bez błędów (skrót)

- Wszystkie 11 kart: propy, zdarzenia, sloty, exposed i wartości domyślne zgodne z `dist/api.json` (m.in. `MPinInput.modelValue` domyślnie `''`, `MPosKeypad` sloty `display` i `action` z propsami,
  `MSignaturePad` exposed `clear/undo/isEmpty/toDataURL`, `MSeekBar` typ `SeekBarChapter` i slot `preview`, `MPasswordMeter` domyślne etykiety angielskie, `MRating.readonly/disabled` bez wartości domyślnej).
- Wartości unii: `color` (cztery role), `variant` (`standard|centered|range`, `slider|line|wavy`, `filled|outlined`), `size` (`xs…xl`, `xs|sm|md`), `mode`, `entry`, `quickMode`, `keyboard`, `type`, `time`, `direction`.
- Tabele rozmiarów MSlider (`sizeMap`: tor 16/28/54/72/96, uchwyt 44/40/62/78/98, hit 46…100) i MSeekBar (`SIZES`: tor 4/8/16, hit 32/40/46) zgodne z kodem.
- Klawiatura i ARIA potwierdzone w kodzie: MSlider (strzałki, Home, End, brak PageUp/PageDown; pojedyncze uchwyty zakresu z `aria-label` z `sliderRangeStart/End`), MSeekBar (strzałki o `keyStep`, PageUp/PageDown 10%),
  MRating (strzałki, Home, End, RTL), MPinInput (Backspace, strzałki, wklejanie, NUL w luce), MPosKeypad (cyfry, `.`/`,`, Backspace, Escape/Delete, Enter, `tabindex="-1"` na przyciskach).
- Klucze `M3Locale`: `sliderRangeStart/End`, `seekBar*` (4), `keypad*` (4); MCheckbox, MRadio, MSwitch, MRating, MPinInput, MPasswordMeter, MSignaturePad nie używają kluczy, a ich napisy angielskie są wbudowane (zgodnie z kartami).
- Testy cytowane w kartach: wszystkie zakresy wierszy trafiają w odpowiednie `it(...)` (MSlider, MSeekBar, MRating, MPinInput, MPosKeypad, MPasswordMeter, MSignaturePad).
- CHANGELOG: wszystkie cytowane wiersze istnieją i leżą w wersjach podanych w tekście (np. 795 i 822 w 0.8.0; 851-855 w 0.7.1; 944-947 w 0.6.0; 423 w 1.1.0; 88 w 1.4.0); wartości `since` zgodne.
- Aplikacje przykładowe z sekcji Demo istnieją i faktycznie używają komponentu (mail, flick, recipes, store dla MCheckbox; roadmap, circuits, flick, desktop, shifts, store dla MSwitch; photo, music, flick, desktop,
  store, roadmap, maxflow dla MSlider; music i flick dla MSeekBar; store dla MRating; travel dla MPinInput; forge i store przez MRadioGroup). MPosKeypad, MPasswordMeter i MSignaturePad: żadna aplikacja ich nie używa (zgodnie z kartami).
- Wszystkie nazwy z `related` i wszystkie nazwy `M*`/`use*` wspomniane w treści istnieją w `api.json` (poza `useId`, który jest z Vue).
- Zgodność z licencją: żadna karta nie kopiuje stron dem ani kodu z `m3ui-vue-docs`; przykłady są własne.
- `check-coverage.mjs` po poprawkach: brak błędów i ostrzeżeń dla tych 11 kart.

## Uwagi do autora (bez korekt, drobne)

- MPinInput: `complete` jest opisane jako „once”, zgodnie z JSDoc, ale kod emituje je przy każdej zmianie, która daje pełną wartość (np. nadpisanie ostatniego znaku). Karta mówi „as soon as the value has exactly the full length”, co jest poprawne; warto dodać zdanie, że zdarzenie może się powtórzyć.
- MRating: klawisz Home czyści ocenę do 0 (jest w opisie klawiatury), więc wzmianka w Pitfalls o „przeciągnięciu w lewo” jako jedynej drodze dla wskaźnika jest poprawna tylko dla myszy i dotyku.
- Odnośniki `m3.url` w frontmatterze i adresy m3ui.dev nie były sprawdzane w sieci (poza obecnością wpisów w `llms.txt`), zgodnie z zasadą „bez sieci”; C1 sprawdza je osobno.

## Poprawki

Przebieg poprawiający (2026-11-27) po wyniku 3,15% (próg 3%).

- Wszystkie 15 błędów z tabeli powyżej są naniesione w kartach i sprawdzone ponownie z kodem P1: MSwitch (uchwyt off: `outline` w spoczynku, `on-surface-variant` przy hover/press/focus, `MSwitch.vue:48-51`; `disabled` w wierszu 138), MSlider (ikona zastępuje kropkę startową i zmienia kolor, `MSlider.vue:665-678`; tooltip po lewej w pionie; `useM3Debounce` w Nuxcie), MCheckbox (`useM3ColorPalette`), MSeekBar (wiersze 386, 395, 436, 447-449; uchwyt renderowany na serwerze przy krawędzi startu), MPosKeypad (`hideDisplay` usuwa też slot `#display`; zalecenie użycia slotu bez `hideDisplay`), MSignaturePad (pointer capture: pociągnięcie trwa do puszczenia; `isEmpty()` znów true po `clear()`/`undo()`), MRadio (opis dem i link do `mradio.md`).
- Powtórne przejrzenie całej partii pod kątem tych samych wzorców: odnośniki `pkg:...vue:wiersz` we wszystkich 11 kartach mieszczą się w długości plików, a wyrywkowo sprawdzone wiersze (MSwitch 48-51 i 138, MSlider 671, MSeekBar 436, MPosKeypad 316, MSignaturePad 86) wskazują dokładnie opisywany kod; nazwy auto-importu w Nuxcie (`useM3*`) podane tam, gdzie karty wspominają composables (MRadio i MRadioGroup używają tylko `useId` z Vue); brak innych twierdzeń o ukrywaniu przez `v-if` lub zdarzeniach sprzecznych z kodem.
- Karty brakujące: brak; obecne są wszystkie 11 kart partii.
- `check-coverage.mjs`: brak błędów i ostrzeżeń dla kart partii c02 (globalne błędy dotyczą cudzych plików: recipes, data/ do przebudowy przez lidera).
- Uwagi drobne z końca raportu (powtarzalne `complete` w MPinInput, Home w MRating) pozostają opcjonalne.

## Weryfikacja po poprawkach (2026-11-28)

Niezależna weryfikacja po rundzie poprawek względem P1 (`node_modules/@m3ui-vue/m3ui-vue/dist/api.json`, `src/`, `src/__tests__/`, `@m3ui-vue/nuxt/dist/module.mjs`, `.cache/m3ui-vue/CHANGELOG.md`, `.cache/m3ui-vue-docs`, `.cache/downloads/llms.txt`).

Wszystkie 15 błędów z poprzedniego audytu zostało poprawnie usuniętych w kartach (m.in. stany uchwytu `MSwitch` i wiersz `138`, rekolorowanie `icon` i tooltip pionowy w `MSlider`, `useM3ColorPalette`/`useM3Debounce` w Nuxcie, straże SSR i wiersze w `MSeekBar`, współdziałanie `hideDisplay` i `#display` w `MPosKeypad`, reguła pointer capture i `isEmpty()` w `MSignaturePad`, opis dem `MRadio`).

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| MCheckbox | 50 | 0 | 0% |
| MRadio | 43 | 0 | 0% |
| MRadioGroup | 45 | 0 | 0% |
| MSwitch | 45 | 0 | 0% |
| MSlider | 70 | 0 | 0% |
| MSeekBar | 73 | 2 | 2,74% |
| MRating | 50 | 0 | 0% |
| MPinInput | 60 | 0 | 0% |
| MPosKeypad | 76 | 0 | 0% |
| MPasswordMeter | 41 | 0 | 0% |
| MSignaturePad | 56 | 0 | 0% |
| **Razem** | **609** | **2** | **0,33%** |

Podsumowanie: `claimsChecked = 609`, `errors = 2`, `errorRate = 0.0033` (0,33%, próg 3% spełniony), `fixedInPlace = true`.

### Znalezione i poprawione drobiazgi

- `MSeekBar.md`: w sekcji *Styling* odnośnik `pkg:src/components/MSeekBar.vue:491` (zamknięcie `onBeforeUnmount`) dla klasy `min-w-0` na elemencie głównym poprawiono na `pkg:src/components/MSeekBar.vue:495`.
- `MSeekBar.md`: w sekcji *Accessibility* odnośnik `pkg:src/components/MSeekBar.vue:506` (`:aria-valuetext`) dla `:aria-disabled` poprawiono na `pkg:src/components/MSeekBar.vue:507`.
- `MSlider.md` (uzupełnienie cytowania, bez liczenia jako błąd merytoryczny): w sekcji *Anatomy and variants* dla opisu tooltipa dodano brakujący odnośnik `pkg:src/components/MSlider.vue:528-535` (funkcja `tooltipPos` pozycjonująca dymek po lewej w orientacji pionowej) oraz rozszerzono `766` na `766-768` (styl `bg-inverse-surface`).
- `node scripts/check-coverage.mjs --batch c02-inputs-controls --no-data` po poprawkach: `11/11` komponentów, `0 errors, 0 warnings`.
