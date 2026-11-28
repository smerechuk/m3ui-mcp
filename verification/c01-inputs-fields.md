# Weryfikacja partii c01-inputs-fields (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-27. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc).

Karty (12 z 12 obecnych): MTextField, MNumberField, MMaskField, MSearchField, MScrollField, MTagInput, MSelect, MMultiSelect,
MAutocomplete, MMultiAutocomplete, MPhoneInput, MCreditCardInput.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| MTextField | 46 | 2 | 4,3% |
| MNumberField | 36 | 0 | 0% |
| MMaskField | 34 | 0 | 0% |
| MSearchField | 38 | 0 | 0% |
| MScrollField | 44 | 0 | 0% |
| MTagInput | 38 | 2 | 5,3% |
| MSelect | 50 | 2 | 4,0% |
| MMultiSelect | 42 | 0 | 0% |
| MAutocomplete | 42 | 0 | 0% |
| MMultiAutocomplete | 38 | 0 | 0% |
| MPhoneInput | 48 | 1 | 2,1% |
| MCreditCardInput | 42 | 1 | 2,4% |
| **Razem** | **498** | **8** | **1,6%** |

Każda karta miała sprawdzone znacznie ponad 20% twierdzeń: w praktyce wszystkie propy, zdarzenia, sloty i exposed (porównanie z `dist/api.json`),
wszystkie wartości unii i domyślne, każdy odnośnik `plik:wiersz` do `.vue`, `_fieldLayout.ts`, `useDebounce.ts`, `useFieldBg.ts`, `phoneNumber.ts`,
`cardBrand.ts`, `phone-countries.ts` i testów, wszystkie wpisy `lib@9a05736:CHANGELOG.md:<wiersz>` (z wersją w nagłówku), klawiatura, ARIA, klucze
`M3Locale`, nazwy auto-importu Nuxt (`module.mjs`: `addComponent` dla wszystkich komponentów z `api.json`) oraz uwagi SSR. Wynik ogólny jest poniżej
progu 3%, więc partia nie wymaga przepisania; odsetki kart MTextField, MTagInput i MSelect (4 do 5%) wynikają z małej próby (2 błędy) i wszystkie błędy
poprawiono w plikach. Liczby to zliczenie ręczne (jedno twierdzenie = jedno zdanie lub punkt z jednym odnośnikiem), nie automatyczne.

## Co sprawdzono ze źródłami (skrót)

- `dist/api.json` vs karty: propy, typy, wartości domyślne, zdarzenia, sloty i exposed wszystkich 12 komponentów zgodne (m.in. `MSearchField` bez
  `debounce`, `MMultiSelect` z `#no-results`, `MPhoneInput` z `v-model:country`/`update:valid` i exposed `valid`, `MCreditCardInput` z `validate()`/`focus(field)`).
- Skrypt na parserze `@vue/compiler-sfc`: wszystkie 290 użyć propów, `v-model`, slotów i zdarzeń komponentów M* w blokach ```vue``` tych 12 kart istnieje
  w `api.json` (0 nieznanych propów, 0 nieznanych slotów; `@click` na `MIconButton` oraz `@focusout`/`@keydown` na polach to zdarzenia natywne spadające na korzeń). Wszystkie bloki parsują się bez błędów.
- Wiersze: `MTextField.vue`, `MNumberField.vue`, `MMaskField.vue`, `MSearchField.vue`, `MScrollField.vue`, `MTagInput.vue`, `MSelect.vue`, `MMultiSelect.vue`,
  `MAutocomplete.vue`, `MMultiAutocomplete.vue`, `MPhoneInput.vue`, `MCreditCardInput.vue`, `_fieldLayout.ts`, testy `MSearchField`, `MScrollField`, `MPhoneInput`,
  `MCreditCardInput`: zakresy trafne (poza jednym przesunięciem o 1 w MTextField, patrz niżej).
- CHANGELOG: 23, 30, 67, 80, 97, 278, 314, 315, 352, 404, 405, 436, 525, 539, 546, 759, 779, 781, 782, 1059, 1114, 1180 oraz wersje (`since`: 1.2.0 MSearchField,
  0.9.2 MScrollField, 1.4.2 MPhoneInput, 1.4.0 MCreditCardInput, 0.3.0 MMultiAutocomplete): zgodne z treścią.
- Tabela „Used by example apps" w sekcjach Demo wszystkich 12 kart zgodna z `grep` po `.cache/m3ui-vue-docs/src/examples/<aplikacja>/` (MScrollField, MAutocomplete,
  MPhoneInput i MCreditCardInput rzeczywiście nie są nigdzie użyte). Strony dem `src/pages/components/inputs/<Nazwa>.vue` istnieją, a ścieżki `m3ui.dev/components/inputs/<nazwa>` są w `llms.txt`.
- Nic nie skopiowano z `m3ui-vue-docs`: porównanie wierszy kodu z przykładów z odpowiednimi stronami dem dało tylko wiersze `import` i jedną deklarację `ref`.
- Zachowanie dopasowane do kodu m.in.: wygładzanie literałów maski (`12`, potem `12/3`), obcinanie do długości sieci karty, kolejność `click`/zmiany w liście wyboru,
  wartości klawiszy w `MSelect` (zmiana wartości strzałkami przy otwartej liście) i `MAutocomplete` (podświetlenie), `lastEmitted` w `MScrollField`, brak resetu filtra
  po przełączeniu w `MMultiAutocomplete`, przycinanie kodu CVC przy zmianie sieci, `aria-*` pól.
- `check-coverage.mjs --batch c01-inputs-fields --no-data`: 12/12 komponentów, 0 błędów, 0 ostrzeżeń (po poprawkach).

## Znalezione błędy (poprawione w plikach, `fixedInPlace`)

| # | Karta | Twierdzenie | Prawda | Poprawka |
|---|---|---|---|---|
| 1 | MTagInput | Wklejenie listy rozdzielonej przecinkami „dzieli ją na tagi za jednym razem" (Usage, Packio: podpowiedź „listę można wkleić") | `onPaste` wywołuje `addTag` w pętli, a każde wywołanie buduje nową tablicę z `props.modelValue`, który rodzic zmienia dopiero po następnym renderze: w pętli każde wywołanie startuje ze starej tablicy, więc zostaje tylko ostatni element (`MTagInput.vue:76-84`, `:118-127`). Zachowanie odtworzone na minimalnym rodzicu i dziecku z `@vue/runtime-core` z tym samym wzorcem (`a,b,c` daje `["c"]`), nie na samym komponencie | Przepisano punkt w Usage, dodano pułapkę, przykład Packio zmieniony na skaner (Enter), bez wklejania listy |
| 2 | MTagInput | „Przecinki przy pisaniu lub wklejaniu: każda część przed przecinkiem staje się tagiem, reszta zostaje w polu" | Tak jest tylko w ścieżce `onInput`; przecinek z klawiatury łapie `keydown` (`:95-98`), a wklejenie przekazuje do `addTag` także ostatnią część i nic nie zostaje w polu (`:118-127`) | Rozdzielono na punkty: przecinek wpisany, przecinek ze zdarzenia `input`, wklejenie |
| 3 | MSelect | `mode="modal"` to „full-width dialog" | Dialog jest wyśrodkowany, `max-w-sm` (384 px) z marginesem 16 px (`MSelect.vue:365-369`) | Opisano szerokość i margines |
| 4 | MSelect | Pułapka: „nie używaj `0`, `''` ani `false` jako opcji »brak«: tylko `null`, `undefined` i `''` są puste, a `''` jest i tym, i tym" | Sprzeczne z Behavior i kodem: `0` i `false` są wartościami, a `''` to „brak wartości"; opcja z `''` da się wybrać (znacznik w liście), ale pole wygląda na puste (`MSelect.vue:79`, `:97`, `:271`) | Pułapka przepisana |
| 5 | MPhoneInput | Walidacja: „4 do 14 cyfr, gdy kraj nie ma masek" | Kod: co najmniej 4 cyfry i numer kierunkowy plus cyfry najwyżej 15 (`phoneNumber.ts:113`); „4 do 14" z komentarza pliku jest prawdą tylko dla jednocyfrowych kierunkowych. Dodatkowo maska wymusza cyfry początkowe | Zdanie poprawione |
| 6 | MCreditCardInput | SSR: „autouzupełnianie przeglądarki działa dopiero po hydratacji" | W HTML z serwera są już tokeny `autocomplete` (`cc-number`, `cc-exp`, `cc-csc`, `cc-name`, `MCreditCardInput.vue:273-314`); po montażu dochodzą tylko `name`, `inputmode`, `maxlength` | Zdanie przepisane |
| 7 | MTextField | Przykład Packio (`<!-- nuxt -->`): `ref<InstanceType<typeof MTextField> \| null>` bez importu | W Nuxcie komponenty są auto-importowane tylko dla szablonów (`addComponent`), więc `typeof MTextField` w skrypcie się nie skompiluje | `useTemplateRef<{ focus: () => void }>('field')` |
| 8 | MTextField | Odnośnik do `required` na `MTextField.vue:195` | Atrybut jest w wierszach 196 (textarea) i 208 (input); 195 to `disabled`. Do `sources` dopisano też wpis `CHANGELOG.md:779`, który tekst cytuje, a lista go nie miała | Wiersze poprawione, źródło dopisane |

Zgłoszenia dla innych właścicieli / uwagi do autora (bez zmian w plikach, niesprawdzone w działającej przeglądarce):

- MMultiAutocomplete, tryb `modal`: `toggle()` po `nextTick` ustawia fokus na polu za nakładką, a `onInputFocus` w trybie `modal` ponownie wykonuje `openDropdown`, które zeruje
  `modalSearch` bez zerowania `modalFilterQuery` (`MMultiAutocomplete.vue:166`, `:199-205`, `:224-226`). Wniosek z kodu: po wyborze pole wyszukiwania w oknie może się opróżnić, a lista zostać
  przefiltrowana. Warto dopisać do Pitfalls po sprawdzeniu w przeglądarce.
- MNumberField: JSDoc zdarzenia `debounced` w `api.json` mówi, że „stepper clicks/arrow keys still emit instantly", a kod wysyła `debounced` także po kliknięciach i strzałkach z opóźnieniem
  (`MNumberField.vue:94-103`). Karta opisuje kod poprawnie; opis w `api.json` to dokumentacja upstream, która rozjeżdża się z kodem (kandydat do `conflicts.md`).

## Czego nie sprawdzono

- Adresy m3.material.io (brak sieci w tej sesji): nie sprawdzano, czy odpowiadają.
- Przykłady nie były renderowane na serwerze ani przepuszczane przez `check_template` i `vue-tsc` (to zadanie C3); sprawdzono tylko nazwy propów, zdarzeń i slotów oraz parsowanie SFC.
- Zachowanie interakcji (klawiatura, fokus, przewijanie) wnioskowano z kodu i testów pakietu; jedyne odtworzone eksperymentalnie jest wzorzec ze starym `props.modelValue` w pętli (błąd 1).
