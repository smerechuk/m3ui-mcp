# Weryfikacja partii c03-inputs-pickers (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-27. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc).

Karty (11 z 11 obecnych): MDatePicker, MDatePickerModal, MDateRangePicker, MDateRangePickerModal, MTimePicker, MTimePickerModal,
MTimeScroll, MAvailabilityCalendar, MColorPicker, MColorPickerModal, MProductConfigurator.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| MDatePicker | 38 | 1 | 2,6% |
| MDatePickerModal | 34 | 0 | 0% |
| MDateRangePicker | 34 | 0 | 0% |
| MDateRangePickerModal | 30 | 0 | 0% |
| MTimePicker | 32 | 0 | 0% |
| MTimePickerModal | 36 | 0 | 0% |
| MTimeScroll | 30 | 0 | 0% |
| MAvailabilityCalendar | 38 | 0 | 0% |
| MColorPicker | 38 | 1 | 2,6% |
| MColorPickerModal | 30 | 0 | 0% |
| MProductConfigurator | 38 | 0 | 0% |
| **Razem** | **378** | **2** | **0,5%** |

Każda karta miała sprawdzone co najmniej 20% twierdzeń (w praktyce całość frontmatteru, wszystkie propy, zdarzenia, sloty,
exposed, wartości unii i wartości domyślne użyte w tekście i przykładach, zachowanie klawiatury/ARIA/SSR, odnośniki
`plik:wiersz`, nazwy auto-importu oraz wpisy CHANGELOG cytowane w treści). Wynik ogólny partii wynosi 0,5% (< 3%); oba błędy są
drobne i zostały poprawione bezpośrednio w plikach kart, a zmienione fragmenty zweryfikowano ponownie.

Liczby są zliczeniem ręcznym (jedno twierdzenie = jedno zdanie lub punkt z przypisanymi odnośnikami do źródeł), nie
automatycznym.

## Co sprawdzono ze źródłami (skrót)

- Propy, zdarzenia, sloty, exposed, typy (`DateRange`, `Range`, `DayState`, `ProductOption`, `ProductOptionGroup`,
  `ProductSelection`), domyślne wartości i unie z `dist/api.json` oraz `defineProps`/`defineEmits`/`defineExpose` w plikach
  `.vue` wszystkich 11 kart: zgodne (w tym wtórne komponenty użyte w przykładach: `MButton`, `MCard`, `MChip`,
  `MSegmentedButton`, `MSwitch`).
- Wszystkie odnośniki `pkg:src/...:wiersz` do plików `.vue`, wewnętrznych komponentów (`_MMonthYearButton.vue`, `_MYearGrid.vue`,
  `_MColorPanel.vue`, `MScrollField.vue`, `MDialog.vue`), composables (`_useCalendarMonth.ts`, `_popupPosition.ts`,
  `_fieldLayout.ts`, `_colorUtils.ts`, `useFieldBg.ts`, `useLocale.ts`) oraz testów (`calendarMonth.test.ts`,
  `popupPosition.test.ts`, `fieldOverflow.test.ts`, `ssr.test.ts`, `pickerModals.test.ts`, `MTimePickerModal.test.ts`,
  `MTimeScroll.test.ts`, `MAvailabilityCalendar.test.ts`, `MColorPicker.test.ts`, `MProductConfigurator.test.ts`): wszystkie
  zakresy wierszy mieszczą się w granicach plików i odpowiadają opisywanym zachowaniom.
- Wpisy `lib@9a05736:CHANGELOG.md:<wiersz>`: 27, 64, 80, 90, 94, 429–430, 439–443, 525–527, 538, 545, 560–572, 834, 990,
  1152–1153 oraz pola `since` (`0.4.0` dla `MDatePickerModal`, `MTimePickerModal`, `MColorPickerModal`; `0.9.3` dla
  `MTimeScroll`; `1.4.0` dla `MAvailabilityCalendar` i `MProductConfigurator`; `null` dla pozostałych): zgodne.
- Nazwy auto-importu Nuxt (`<M...>`) i brak ograniczeń wpisów w `@m3ui-vue/nuxt/dist/module.mjs`, ścieżka `entry:
  "@m3ui-vue/m3ui-vue"`, kategoria `inputs`, brak pola `nuxtUi` oraz brak odwołań do Nuxt UI: zgodne.
- Strony dem w `.cache/m3ui-vue-docs/src/pages/components/inputs/*.vue` istnieją dla wszystkich 11 komponentów; URL-e na
  `https://m3ui.dev/components/inputs/...` występują w `.cache/downloads/llms.txt`; listy aplikacji przykładowych (`mail`,
  `roadmap`, `shifts`, `dashboard`, `travel`, `photo`) są zgodne ze skanem `.cache/m3ui-vue-docs/src/examples`.
- Brak kopiowania kodu ani opisów z `.cache/m3ui-vue-docs`: wszystkie przykłady są własne (4 na kartę, w tym przykład
  `<!-- nuxt -->` w kontekście Packio).
- `check-coverage.mjs --batch c03-inputs-pickers --no-data`: 0 błędów, 0 ostrzeżeń (sprawdzone ponownie po poprawkach).

## Znalezione błędy (poprawione w plikach)

| # | Karta | Twierdzenie | Prawda | Poprawka |
|---|---|---|---|---|
| 1 | MDatePicker | „Long selected dates and long labels are truncated with `truncate` and `min-w-0`..." | `min-w-0` mają spany wartości/placeholdera (`MDatePicker.vue:183-184`), natomiast `<label>` używa `OUTLINED_FLOATED_LABEL` (`truncate` + `max-w-[calc(100%-1.5rem)]`, `_fieldLayout.ts:79-80`) bez `min-w-0` | Rozdzielono klasy dla daty i etykiety w sekcji Accessibility |
| 2 | MColorPicker | „default presets hold 21 Material 2014 500 tones + grey/black/white" | `defaultColorPresets` liczy łącznie 21 próbek: 18 tonów 500 z Material 2014 oraz 3 neutralne (grey, black, white; `_colorUtils.ts:104-109`), nie 21 + 3 | Doprecyzowano na „21 swatches total: 18 Material 2014 500 tones plus grey/black/white" |

Brak błędów istotnych (żaden nieistniejący prop, zdarzenie, slot, wartość unii, typ ani ścieżka importu).

## Uwagi nieliczone jako błędy

- `MAvailabilityCalendar`: w przykładzie „Advanced" zadeklarowano i podpięto `ref="cal"` (`InstanceType<typeof MAvailabilityCalendar> | null`), ale nie odczytano w szablonie eksponowanych pól przez `cal` (zamiast tego użyto propsów slotu `#footer`); kod jest poprawny składniowo i typowo.
- `MTimeScroll` ma `m3: null` (brak strony na `m3.material.io`, komponent z Compose M3 Expressive), podczas gdy `MTimePickerModal` (który osadza `MTimeScroll` przy `mode="scroll"`) ma `m3.expressive: true` pod wspólną stroną `time-pickers/overview`. Jest to spójne z konwencją `MScrollField.md` i schematem w `PLAN.md`.

## Wniosek

`errorRate` 0,5% (0,0053 ≤ 0,03), wszystkie błędy drobne i naprawione na miejscu, wszystkie 11 kart obecne: `fixedInPlace = true`, `needsRework = false`.
