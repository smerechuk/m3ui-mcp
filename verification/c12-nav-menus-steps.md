# Weryfikacja partii c12-nav-menus-steps (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii (B4). Data: 2026-11-27. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0 i `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736), `.cache/m3ui-vue-docs` (@51b7fdc) i dokumentacja Nuxt.

Karty (9 z 9 obecnych): MNavigationDrawer, MTabs, MBreadcrumbs, MPagination, MStepper, MMenu, MMenuItem, MMenuDivider, MContextMenu.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| MNavigationDrawer | 58 | 9 | 15,5% |
| MTabs | 38 | 1 | 2,6% |
| MBreadcrumbs | 28 | 0 | 0% |
| MPagination | 30 | 1 | 3,3% |
| MStepper | 40 | 0 | 0% |
| MMenu | 50 | 2 | 4,0% |
| MMenuItem | 42 | 2 | 4,8% |
| MMenuDivider | 24 | 1 | 4,2% |
| MContextMenu | 40 | 0 | 0% |
| **Razem** | **350** | **16** | **4,6%** |

Sprawdzono praktycznie wszystkie propy, zdarzenia, sloty, wartości unii, domyślne, role ARIA, klawiaturę, nazwy auto-importu, odnośniki `plik:wiersz`,
testy, wpisy CHANGELOG i adresy dem w każdej karcie (znacznie ponad 20%). Liczby są zliczeniem ręcznym (jedno twierdzenie = jedno zdanie lub punkt
z jednym odnośnikiem). Brak nieistniejących propów, zdarzeń, slotów, wartości unii i nazw composables; nic nie skopiowano z `m3ui-vue-docs`.

Ogólny odsetek 4,6% przekracza próg 3%, więc `needsRework = true`. Zdecydowana większość błędów dotyczy jednej karty (MNavigationDrawer: błędne numery wierszy
w `_MDrawerItemList.vue` i błędne wymiary). Wszystkie znalezione błędy poprawiono w plikach, a poprawione fragmenty sprawdzono ponownie
(`check-coverage.mjs --batch c12-nav-menus-steps --no-data`: 0 błędów, 3 ostrzeżenia: nazwa `labelClass` oraz dynamiczne sloty `#step-0`, `#step-1`, oba znane i poprawne).
Autor partii powinien przejrzeć kartę MNavigationDrawer pod kątem kolejnych numerów wierszy, zanim partia trafi do scalenia.

## Znalezione błędy (poprawione w plikach)

| # | Karta | Twierdzenie | Prawda | Poprawka |
|---|---|---|---|---|
| 1 | MNavigationDrawer | slot `toggle` to „72px-high bar" | `.nd-toggle-inner`: szerokość 72px, wysokość 64px (`MNavigationDrawer.vue:859-866`) | Wymiary i odnośnik |
| 2 | MNavigationDrawer | wiersze mają 40px+ (`py-1.5`, ikona 24px), modalny „poniżej 48px" | Wiersze najwyższego poziomu mają `py-4` w obu wariantach (~56px, `:573`, `:723`); `py-1.5` i ikona 20px dotyczą tylko zagnieżdżonych (`_MDrawerItemList.vue:45-50,82`) | Przepisane zdanie o dotyku |
| 3 | MNavigationDrawer | `py` (i `iconSize`, `labelClass`) opisane jako ogólne, z odnośnikiem `list:50-57` | `py` czyta tylko lista zagnieżdżonych (`list:82`); na najwyższym poziomie klasa `py-4` jest stała; domyślny `iconSize` 24 vs 20 | Opisane różnice i poprawione wiersze |
| 4 | MNavigationDrawer | kolory ról: `_MDrawerItemList.vue:56-62` | Wiersze 80-88 (i `MNavigationDrawer.vue:573-581`); 56-62 to animacje | Numery wierszy |
| 5 | MNavigationDrawer | atrybut `title` w trybie zwiniętym: `_MDrawerItemList.vue:49` | `MNavigationDrawer.vue:718` i `_MDrawerItemList.vue:79` | Numery wierszy |
| 6 | MNavigationDrawer | `selected` nie wynika z trasy: `_MDrawerItemList.vue:58-61` | `MNavigationDrawer.vue:578`, `_MDrawerItemList.vue:85` | Numery wierszy |
| 7 | MNavigationDrawer | `RouterLink` z `to`: `_MDrawerItemList.vue:27-29` | `:24-26` (27-30 to `onClick`) oraz `MNavigationDrawer.vue:203-205` | Numery wierszy |
| 8 | MNavigationDrawer | plakietka przy elemencie najwyższego poziomu; przykład „Advanced" z `badge: 3` na zagnieżdżonym elemencie | Plakietki zagnieżdżonych nie są rysowane; element z `children` pokazuje strzałkę zamiast plakietki (poza ikoną w trybie zwiniętym) | Przykład bez plakietki; opis uzupełniony |
| 9 | MNavigationDrawer | (SSR) modal do `body` bez zastrzeżenia | Nuxt wspiera SSR teleportu tylko do własnego kontenera „teleports" | Dopisane zastrzeżenie (policzone jako błąd: brak istotnego zastrzeżenia) |
| 10 | MTabs | zmiana jednej karty w `tabs` „re-measures all of them" | Obserwator `deep` uruchamia pomiar tylko aktywnej karty (`MTabs.vue:125-157,242`) | Zdanie przepisane |
| 11 | MPagination | `perPage` 0: „dzielenie przez zero w etykiecie zakresu" | Nieskończona (lub `NaN`) liczba stron w etykiecie strony i zakres „1–0 of N"; dzielenie jest w `totalPages` | Zdanie przepisane |
| 12 | MMenu | wiersz menu „40px" (przy `MBottomSheet`) | `py-2.5` + `body-large` ≈ 44px (karta sama tak pisze w sekcji Accessibility) | „44px" |
| 13 | MMenu | role: `menuitemradio`/`menuitemcheckbox`, `aria-checked` tylko dla checked | `aria-checked` mają oba rodzaje (`MMenuItem.vue:224`) | Zdanie |
| 14 | MMenuItem | adres strony dema `.../mmenuitem` | Nie ma takiej strony (komponent opisany na stronie `mmenu`; router oparty na plikach) | Adres strony `mmenu` |
| 15 | MMenuItem | „`selected="false"` jest nadal wyborem" | Gołe `selected="false"` to ciąg znaków (prawdziwy); chodziło o `:selected="false"` | Doprecyzowane |
| 16 | MMenuDivider | adres strony dema `.../mmenudivider` | Brak takiej strony (hostowana w `mmenu`) | Adres strony `mmenu` |

Liczba błędów w tabeli (16) = MNavigationDrawer 9 (#1-#9), MTabs 1, MPagination 1, MMenu 2, MMenuItem 2, MMenuDivider 1.

## Co sprawdzono ze źródłami (skrót)

- `dist/api.json` i `defineProps`/`defineEmits`/sloty w `.vue` dla wszystkich 9 kart: propy, zdarzenia, sloty, exposed, domyślne i unie zgodne. Dynamiczny slot
  `step-{i}` w `MStepper` poprawnie opisany jako nieobecny w `api.json`.
- Odnośniki `pkg:src/...:wiersz` do `MNavigationDrawer.vue`, `MTabs.vue`, `MBreadcrumbs.vue`, `MPagination.vue`, `MStepper.vue`, `MMenu.vue`, `MMenuItem.vue`,
  `MMenuDivider.vue`, `MContextMenu.vue` oraz testów (`MTabs`, `MNavigationDrawer`, `MPagination`, `MMenu`, `MMenuItem`): trafne poza poprawionymi powyżej.
- Wpisy `lib@9a05736:CHANGELOG.md`: 54, 308, 309, 321, 348, 355, 436, 442, 445, 608, 619 (wersja 0.8.8), 709, 733, 744, 785, 786, 788, 816, 817, 1043, 1052 (`since` 0.5.1): zgodne.
- Klawiatura i ARIA: brak ról i `aria-current` w MTabs, MBreadcrumbs, MStepper, MNavigationDrawer; strzałki góra/dół w MMenu i MContextMenu bez Home/End i type-ahead;
  brak obsługi Escape w szufladzie, Escape przez stos w menu: zgodne z kodem.
- Nuxt: wszystkie komponenty rejestrowane pod własną nazwą (`module.mjs`); presety lokalizacji bez polskiego (es fr pt de ja zh ko), opcja `locale` przyjmuje
  `Partial<M3Locale>`: zgodne.
- Aplikacje przykładowe z `grep` w `.cache/m3ui-vue-docs/src/examples`: zgodne dla wszystkich kart. Strony dem istnieją dla MNavigationDrawer, MTabs,
  MBreadcrumbs, MPagination, MStepper, MMenu i MContextMenu; MMenuItem i MMenuDivider hostuje strona MMenu.

## Uwagi nieliczone jako błędy

- MStepper: tekst `optional` to na stałe „Opcional" (hiszpański/portugalski); karta opisuje to poprawnie, a strona dema mówi „Optional" (rozbieżność już zapisana w karcie).
- MNavigationDrawer: pole `iconSize` ma różne wartości domyślne (24 na najwyższym poziomie, 20 w zagnieżdżonych); dopisane w karcie.
- Przykłady w kartach nie zostały tu zrenderowane (to zadanie C3).

## Wniosek

`claimsChecked` 350, `errors` 16, `errorRate` 4,6% (> 3%) przy jednej karcie z dużym odsetkiem (MNavigationDrawer). Wszystkie błędy poprawione w plikach,
nie ma brakujących kart: `needsRework = true` (przekroczony próg), z zaleceniem szybkiej kontroli numerów wierszy w MNavigationDrawer przez autora.

## Poprawki

Przebieg poprawiający (kontynuacja po przerwaniu limitem). Wszystkie 16 błędów z listy weryfikatora było już naniesionych w kartach; każdą poprawkę sprawdzono
ponownie z kodem P1 (`@m3ui-vue/m3ui-vue` 1.6.0), a CAŁĄ partię przejrzano drugi raz pod kątem tych samych klas błędów (numery wierszy, wymiary, atrybuty ARIA,
adresy dem, zastrzeżenia SSR).

- MNavigationDrawer (9): potwierdzone z kodem: slot `toggle` 72 x 64 px (`MNavigationDrawer.vue:859-866`); wiersze najwyższego poziomu `py-4` (~56px, `:573`, `:723`),
  zagnieżdżone `py-1.5` i ikona 20px (`_MDrawerItemList.vue:45-50,82`); `py` tylko dla zagnieżdżonych, `iconSize` 24 vs 20; kolory ról `:573-581` i `list:80-88`;
  `title` przy zwinięciu `:718` i `list:79`; `selected` bez trasy `:578` i `list:85`; `RouterLink` `list:24-26` i `:203-205`; plakietki zagnieżdżonych nierysowane,
  element z `children` pokazuje strzałkę; zastrzeżenie o SSR teleportu (Nuxt wspiera tylko własny kontener „teleports") obecne w sekcji SSR / Nuxt.
- MTabs: opis obserwatora `deep` (tylko wskaźnik aktywnej karty, `MTabs.vue:125-157,242`), karta pisze to w Pitfalls.
- MPagination: `perPage` 0 opisane jako `Infinity`/`NaN` stron i zakres „1-0 of N" (`MPagination.vue:24-32`).
- MMenu: wiersz „about 44px" w obu miejscach; `aria-checked` dla `menuitemradio` i `menuitemcheckbox` (`MMenuItem.vue:223-224`).
- MMenuItem: adres dema wskazuje stronę `mmenu`; `:selected="false"` (powiązane) vs gołe `selected="false"` (ciąg znaków) rozróżnione w dwóch miejscach.
- MMenuDivider: adres dema wskazuje stronę `mmenu`.

Powtórny przegląd partii (te same klasy błędów) w MBreadcrumbs, MStepper, MContextMenu, MTabs, MPagination: wymiary zgodne z klasami (przyciski ścieżki ~28px
= `py-1` + wiersz `text-label-large`, `MBreadcrumbs.vue:41`; kółko kroku 36px, `MStepper.vue:63`; panel menu kontekstowego `min-w-48` i `z-[500]`,
`MContextMenu.vue:330`; karty zakładek 48/64px, `MTabs.vue:265`), `aria-label="Breadcrumb"` (`MBreadcrumbs.vue:27`), adresy dem istnieją; nie znaleziono nowych błędów.
Brakujących kart nie ma (9 z 9). `check-coverage.mjs --batch c12-nav-menus-steps --no-data`: 0 błędów, 3 znane ostrzeżenia (`labelClass`, `#step-0`, `#step-1`).

## Weryfikacja po poprawkach (2026-11-28)

Niezależna weryfikacja adwersarialna po rundzie poprawek względem P1 (`@m3ui-vue/m3ui-vue` 1.6.0 `dist/api.json`, `dist/index.d.ts`, `src/`, `src/__tests__/`, `@m3ui-vue/nuxt/dist/module.mjs`, `.cache/m3ui-vue/CHANGELOG.md` oraz `.cache/m3ui-vue-docs`). Wszystkie 16 błędów z poprzedniego audytu potwierdzono jako trwale usunięte. Podczas pełnej re-kontroli (>20% twierdzeń — sprawdzono wszystkie propy, zdarzenia, sloty, exposed, unie, domyślne, odnośniki `pkg:...:wiersz`, Nuxt auto-import, ARIA/klawiaturę/SSR i dema) wykryto jeszcze 8 drobnych nieścisłości (1 błędny `since` w frontmatterze, 1 nieprecyzyjne twierdzenie o `api.json` `types`, 6 niedokładnych zakresów wierszy), które poprawiono od razu w kartach (`fixedInPlace = true`).

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek | Poprawki na miejscu |
|---|---|---|---|---|
| MNavigationDrawer | 60 | 3 | 5,0% | Zakresy wierszy: `:52` (`646-655` → `647-663`), `:53` (`596-600` → `597-602`, dopisane `739-745`, `763-768`), `:64` (`208-256` → `218-288`, `322-341` dla `animateTo` / `prefersReducedMotion`) |
| MTabs | 40 | 0 | 0% | — |
| MBreadcrumbs | 30 | 1 | 3,3% | `:162` doprecyzowano, że `BreadcrumbItem` widnieje w tablicy `types` samego komponentu w `api.json` (nieobecny jedynie w top-level `types`) |
| MPagination | 32 | 0 | 0% | — |
| MStepper | 42 | 0 | 0% | — |
| MMenu | 52 | 1 | 1,9% | `:83` zakres `379` → `379-380` (warunek `v-if="open"` w wierszu 380) |
| MMenuItem | 44 | 0 | 0% | — |
| MMenuDivider | 26 | 2 | 7,7% | `:9` `since: "0.5.1"` → `"0.5.0"` (`CHANGELOG.md:1049-1052`); `:50` `MContextMenu.vue:47-77` → `46-77` |
| MContextMenu | 42 | 1 | 2,4% | `:71` zakres `303-306` → `305-309` i `328` (`onMounted` i `v-if="visible"`) |
| **Razem** | **368** | **8** | **2,17%** | Wszystkie 8 błędów poprawiono (`fixedInPlace = true`) |

Po ostatnich poprawkach: `node scripts/check-coverage.mjs --batch c12-nav-menus-steps --no-data` zakończyło się kodem `0` (`components 9/9`, `0 errors, 3 warnings`: znane `labelClass` w `MNavigationDrawer.md:70` oraz `#step-0` / `#step-1` w `MStepper.md:142,146`).
