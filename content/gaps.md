# Luki M3UI przy budowie Packio od zera

Czego biblioteka `@m3ui-vue/m3ui-vue` 1.6.0 nie ma, a przebudowywany od zera Packio WMS będzie potrzebował (m.in. według dotychczasowych funkcji aplikacji), i czym to zastąpić. Dotyczy tylko rzeczy potrzebnych w aplikacji; ogólne luki M3UI względem specyfikacji M3 są w `foundations/` i `expressive/`.

Kolejność: najpierw luki, które blokują ekrany magazyniera (skaner, formularze), potem panel kierownika. Każdy wpis: co brakuje, skutek w Packio, zamiennik, źródło. Wszystko poniżej wynika z kodu pakietu, nie z dokumentacji (stan na wersję 1.6.0 i moduł Nuxt 0.5.0).

## Najważniejsze dla Packio

1. [Atrybuty pola tekstowego](#input-attributes): `inputmode`, `enterkeyhint`, `maxlength`, `pattern`, `aria-label` nie trafiają do `<input>`. Blokuje ekrany ze skanerem i polami liczbowymi.
2. [Brak koloru ostrzeżenia](#warning-color): w motywie nie ma roli `warning`, a Packio używa jej w plakietkach, alertach i przyciskach.
3. [Walidacja formularzy](#form-validation): brak `UForm`, `UFormField` i `UAuthForm` (16 formularzy i 5 ekranów logowania).
4. [Tabela ze sterowanym stanem](#table-controlled-state): `AdminDataTable` (sortowanie, widoczność kolumn, zaznaczanie, rozwijanie) wymaga przepisania.
5. [Cele dotyku i rozmiary](#touch-targets): przyciski mają stopnie 32, 40, 56 px, a Packio pracuje na 44 i 52 px.
6. [Czcionka ikon](#icon-font): ikony to czcionka Material Symbols, a CSP Packio zezwala tylko na czcionki własne.

<a id="input-attributes"></a>
## Atrybuty pola tekstowego nie trafiają do inputu

`MTextField` składa się z zewnętrznego `div` i wewnętrznego `<input>` (albo `<textarea>`). Atrybuty przekazane przy użyciu (`inputmode`, `enterkeyhint`, `autocapitalize`, `autocorrect`, `spellcheck`, `pattern`, `min`, `max`, `step`, `maxlength`, `aria-label`) lądują na zewnętrznym `div`, bo komponent nie wyłącza `inheritAttrs` i nie rozdziela ich. Do `<input>` trafiają tylko `type`, `autocomplete`, `disabled`, `required` i wartość. Nie ma też propu `placeholder`: wewnątrz stoi pojedyncza spacja potrzebna pływającej etykiecie, a `label` jest wymagany. `MNumberField` ma ten sam układ (`min`, `max` i `step` są propami, reszta atrybutów nie przechodzi). (source: pkg:src/components/MTextField.vue:165-205)

Skutek: pola skanu, ilości i kodu w `UInput` (9 użyć `inputmode`, 13 `maxlength`, 32 `aria-label`, 3 `enterkeyhint`) nie dostaną klawiatury numerycznej, limitu długości ani nazwy dla czytnika ekranu.

Zamiennik: pole udostępnia `inputEl` (element `<input>` lub `<textarea>`), więc atrybuty można nadać po zamontowaniu (`onMounted` i obserwator na `inputEl`), najlepiej w jednym własnym wrapperze `PackioField`, który mapuje `inputmode`, `enterkeyhint`, `maxlength` i `aria-label` na `inputEl`. Limity długości trzeba też egzekwować w walidacji, nie tylko atrybutem. Warto zgłosić to upstream: w pobranych zgłoszeniach repozytorium `m3ui-vue` nie ma takiego wpisu. (inferred from source: pkg:src/components/MTextField.vue:150-165)

<a id="warning-color"></a>
<a id="warning-color-role"></a>
## Brak koloru ostrzeżenia

Motyw ma role `primary`, `secondary`, `tertiary`, `error`, `success` i powierzchnie; roli `warning` brak. `MAlert` typu `warning` używa kontenera `tertiary`, więc na większości palet nie jest bursztynowy. `MSnackbar` ma ostrzeżenie zapisane kolorami szesnastkowymi w kodzie. `MChip` przyjmuje tony `neutral`, `primary`, `success`, `error`, `tertiary` i `secondary`; własny kolor dostaje po doklejeniu kanału alfa do napisu (`tone` plus `22`), więc musi być literalnym kolorem CSS, a `var(--x)` psuje tło. `MButton` pozwala na dowolny kolor CSS, ale nadpisuje nim tylko `--color-primary` tego przycisku. (source: pkg:src/components/MAlert.vue:45-50; pkg:src/components/MSnackbar.vue:70-77; pkg:src/components/MChip.vue:69-75; pkg:src/components/MButton.vue:79-87)

Skutek: statusy Base z kolorem ostrzeżenia (pilne, zablokowane, brak) i `notify.warning` tracą ten sam wygląd; Packio zabrania zapisów HEX (`tests/app/theme-contract.test.ts`).

Zamiennik: własne tokeny `--color-warning`, `--color-on-warning`, `--color-warning-container`, `--color-on-warning-container` w `main.css` (w `@theme`, ze zmiennymi dla trybu ciemnego), dzięki czemu działają klasy `bg-warning-container` i `text-on-warning-container`. Dla plakietki statusu własny komponent oparty o te klasy zamiast `MChip` z tonem; `MAlert` typu `warning` zastąpić `MAlert` z klasą nadpisującą albo własnym blokiem. Alternatywa: poprosić upstream o rolę `warning` (zgodną z M3 Expressive, które jej nie definiuje).

<a id="form-validation"></a>
## Walidacja formularzy

Brak komponentów formularza: nie ma odpowiedników `UForm` (schemat Zod, `validate-on`, `@error`, `loading-auto`), `UFormField` (`name`, `description`, `hint`, `help`, `error`, `eager-validation`) ani `UAuthForm` (pola ze schematu, tytuł, ikona, przycisk wysyłania). Każde pole M3UI ma własne `label`, `hint`, `error` (znacznik) i `errorLabel` (tekst); pola `MCheckbox`, `MSwitch`, `MRadioGroup` nie mają ani błędu, ani podpowiedzi. (inferred from source: pkg:src/components/MTextField.vue:165-168)

Skutek: 16 miejsc z `UForm` i 79 z `UFormField`, w tym wszystkie ekrany logowania, rejestracji, potwierdzenia i firmy.

Zamiennik: jeden composable Packio (np. `useFormErrors`), który uruchamia schemat Zod przez `safeParse`, zbiera pierwszy komunikat każdego pola i oddaje `{ error, errorLabel }` do przypięcia; wysyłanie przez natywny `<form>` i `MButton type="submit"` (atrybut `form` na przycisku działa, bo przechodzi na element `button`). Schematy zostają w `shared/**/…State.ts`. Ekran logowania buduje się z pól, przycisku i `MAlert` na błąd. Opis przepisu: `recipes/form-validation`.

<a id="table-controlled-state"></a>
## Tabela bez sterowanego stanu i bez renderowania komórek

`MTable` i `MDataTable` przyjmują kolumny `{ key, label, sortable, width, align }` i dane jako obiekty. Brakuje: `v-model:sorting` (sortowanie jest wewnętrzne albo po stronie serwera przez zdarzenie `fetch`), `v-model:column-visibility` (menu kolumn jest wbudowane, `columnToggle`, i nie da się go odczytać ani zapisać do ciasteczka), `v-model:expanded` (rozwijanie jest wewnętrzne), klas wiersza (`meta`), funkcji renderujących komórki (`h(UButton)`), identyfikatora wiersza jako funkcji (jest nazwa pola `rowKey`) oraz podpisu tabeli (`caption`). Zaznaczanie działa jako `v-model` tablicy wierszy. Wbudowane są wyszukiwanie (`searchable`, domyślnie włączone) i paginacja (`perPage`, domyślnie 10) z własnym paskiem. Treść komórki przez slot `cell-<klucz>` z `row`, `value` i `col`. (source: pkg:src/components/MDataTable.vue:549; pkg:src/components/MTable.vue:420)

Typ `TableColumn` (z `MTable`) nie jest eksportowany z punktu wejścia, eksportowany jest tylko `DataTableColumn`. (source: pkg:src/index.ts:306)

Skutek: `AdminDataTable` i cztery tabele (kolejka pakowania, kolekcje, szczegóły zamówienia, wyniki) trzeba przepisać; zapisywane w ciasteczku kolumny i liczba wierszy (wyjątek z `CLAUDE.md`) wymagają własnej warstwy.

Zamiennik: własny komponent `AdminDataTable` zbudowany na `MDataTable` z `searchable` wyłączonym, `serverSide` i `fetch` dla stanu po stronie Packio, kolumnami `hidden` ustawianymi z ciasteczka, własnym paskiem zakresu i wyboru liczby wierszy; klik w wiersz przez `rowClick`. Gdy potrzeba pełnej kontroli (wirtualizacja, grupowanie) rozważyć `MVirtualTable`.

<a id="touch-targets"></a>
## Cele dotyku i rozmiary kontrolek

Stopnie przycisku to `xs` 32 px, `sm` 40 px, `md` 56 px, `lg` 96 px i `xl` 136 px (to samo dla `MIconButton`); domyślny `sm` ma 40 px, mniej niż 44 px, które Packio uznaje za minimum dla rękawic. Pola tekstowe mają stałe 56 px (`h-14`), bez rozmiaru zwartego 44 px używanego w paskach filtrów. `MSelect`, `MCheckbox`, `MSwitch` i `MRadioGroup` nie mają propu `size`. (source: pkg:src/components/MButton.vue:39-45; pkg:src/components/MIconButton.vue:108-111; pkg:src/components/MTextField.vue:96)

Skutek: Packio używa `size="xl"` (52 px, 43 miejsca) i `size="sm"` (44 px, 61 miejsc); pierwszy odpowiada `md`, drugi nie ma odpowiednika.

Zamiennik: `size="md"` dla głównych działań magazyniera; dla przycisków zwartych klasa `min-h-11` (44 px) razem z `size="sm"`, albo token w `main.css`. Zwarte selecty filtrów: klasa wysokości na kontenerze. Rozważyć wspólne opakowania (`PackioButton`) zamiast powtarzania klas, zgodnie z regułą z `CLAUDE.md` o stylu w jednym miejscu.

<a id="icon-font"></a>
## Czcionka ikon i polityka CSP

Ikony Material Symbols to czcionka: biblioteka dostarcza regułę CSS, ale nie plik czcionki. Domyślnie ładuje się ją z Google Fonts; wariant offline wymaga pakietu `material-symbols` i `@import 'material-symbols/outlined.css'`. Packio ma CSP z `font-src 'self' data:`, więc czcionka z CDN zostanie zablokowana (lucide było dołączane do bundla). Nieznana nazwa ikony pokazuje się jako zwykły tekst. (source: pkg:README.md:36-60; packio@f05b3c5:nuxt.config.ts:14)

Zamiennik: samodzielnie hostowana czcionka (`material-symbols` albo Nuxt Fonts), z ograniczeniem osi (`wght`, `FILL`) dla rozmiaru, i test, że `fonts.gstatic.com` nie jest potrzebne. Kontrola nazw ikon: tabela Lucide do Material Symbols w `migration/nuxt-ui.md`.

<a id="avatar-image"></a>
## Avatar ze zdjęciem

`MAvatar` renderuje wyłącznie inicjały (z `name`) albo `fallback`; nie ma `src`, `alt` ani ikony. Packio ma awatary z ikoną (paczka, znacznik) i z zespołem osób (`UUser`, `UAvatarGroup`). Zamiennik: okrągły kontener z `MIcon` dla awatarów z ikoną, `MAvatar` dla osób, a grupę awatarów zbudować z nakładających się elementów. Brak zdjęć paczek w Packio jest decyzją produktową, więc luka dotyczy tylko osób. (source: pkg:src/components/MAvatar.vue:2-8)

<a id="avatar-group"></a>
## Grupa awatarów

Brak odpowiednika `UAvatarGroup` (nakładanie, limit `max`, licznik „+N”). Zamiennik: `MStack` w rzędzie z ujemnym marginesem i własny licznik; używane raz (zespół na ekranie ustawień).

<a id="collapsible"></a>
## Zwijany blok bez nagłówka

`MExpansionPanel` ma własny, wymagany nagłówek (`title`). `UCollapsible` (3 użycia) pozwalał na własny wyzwalacz i sam wiersz treści. Zamiennik: `v-if` z przejściem Vue na wysokość (lub `MTransition` dla przejść widoków) i własnym przyciskiem z `aria-expanded`; w trzech miejscach można też przyjąć nagłówek panelu. (source: pkg:src/components/MExpansionPanel.vue:2-20)

<a id="pagination-pages"></a>
## Paginacja z numerami stron

`MPagination` pokazuje tylko „wstecz” i „dalej” z zakresem („1–10 z 25”, po polsku po ustawieniu lokalizacji). Brak numerów stron, `sibling-count` i `show-edges`. Packio i tak ukrywało „pierwsza” i „ostatnia”, ale używało numerów. Zamiennik: `MPagination`; gdy potrzebne numery, własny rząd `MButtonGroup` lub `MSegmentedButton`. (source: pkg:src/components/MPagination.vue:13-20)

<a id="polish-locale"></a>
## Brak polskiej lokalizacji

Gotowe lokalizacje: `es`, `fr`, `pt`, `de`, `ja`, `zh`, `ko` (angielski jest domyślny). Polskiej nie ma; moduł Nuxt przyjmuje własne napisy jako `Partial<M3Locale>` w opcji `m3ui.locale`, a typ ma 545 kluczy (`useM3Locale`). Zamiennik: własny obiekt z tłumaczeniem kluczy używanych przez wybrane komponenty (anuluj, potwierdź, wyczyść, zakresy paginacji, tabele, wybór daty, kontrola dostępności). Nuxt UI miał `pl` z `@nuxt/ui/locale`. Klucze: `get_locale_keys`; przepis `recipes/polish-locale`. (source: nuxt:dist/module.d.mts:3-17)

<a id="toast-details"></a>
## Powiadomienia: tytuł i opis, limit, stos

`useToast` przyjmuje jeden tekst (`message`), nie parę `title` i `description`, a `color` odpowiada wariantowi (`success`, `error`, `warning`, `info`). Nie ma limitu jednocześnie pokazywanych powiadomień (Packio: `max: 2`), a pozycja jest jedna wspólna (`position`, domyślnie dolny środek, Packio używało górnego). Zamiennik: scalać tytuł i opis w jedno zdanie w `useNotify`; limit utrzymać przez `dismiss` najstarszego. (source: pkg:src/composables/useToast.ts:4-20)

<a id="overlay-programmatic"></a>
## Okna otwierane z kodu (`useOverlay`)

Brak menedżera nakładek: `useConfirm` Packio otwiera `ConfirmSheet` przez `useOverlay().create(...).open(...)` i dostaje wynik jako obietnicę. `MConfirmDialog` jest komponentem sterowanym `v-model` i zdarzeniem `confirm`. Zamiennik: jeden host (`ConfirmHost`) w układzie aplikacji z `MConfirmDialog` i singletonowy composable `useConfirm` trzymający obietnicę, stan i opcje (`title`, `message`, `confirmLabel`, `cancelLabel`, `danger`). (source: pkg:src/components/MConfirmDialog.vue:1-60)

<a id="shortcuts-sequences"></a>
## Skróty z sekwencjami

`defineShortcuts` miał sekwencje („g” potem „n”) i skrót bez modyfikatora z ignorowaniem pól tekstowych. `MHotkeys` rejestruje kombinacje (`mod+k`, `shift+/`) globalnie; skróty bez modyfikatora pomija w polach tekstowych, ale sekwencji dwuklawiszowych nie ma. Zamiennik: pojedyncze skróty kombinacjami albo własna obsługa sekwencji w layoucie panelu (`G` potem litera). (source: pkg:src/components/MHotkeys.vue:47-84)

<a id="scoped-theme"></a>
## Motyw ograniczony do fragmentu aplikacji

Brak `UTheme` (domyślne propy i klasy komponentów dla poddrzewa), na którym stoi `adminThemeUi` i `adminThemeProps` panelu kierownika (kontrolki 32 px, zaokrąglenia 6–8 px, gęste tabele). M3UI ma jeden motyw globalny (tokeny, paleta, kontrast, tryb jasny/ciemny). Zamiennik: klasa `admin-theme` na `html` (jak dziś) z nadpisaniem tokenów rozmiaru i zaokrągleń w `main.css`; odmienne propy komponentów przez własne opakowania (`AdminButton`), nie przez globalny kontekst.

<a id="choice-cards"></a>
## Karty wyboru, opisy i grupy zaznaczeń

`URadioGroup` i `UCheckboxGroup` w wariancie `card` (połączone karty z opisem) nie mają odpowiednika. `MRadioGroup` przyjmuje opcje `{ label, value, disabled }` bez opisu, `MCheckbox` i `MSwitch` nie mają `description`. Zamiennik: pojedyncze `MRadio` i `MCheckbox` wewnątrz własnej karty (`MCard` `outlined`, `clickable`) z opisem w drugim wierszu; dla wielu zaznaczeń `MList` z `selectable` i polem wyboru w `MListItem`. (source: pkg:src/components/MRadioGroup.vue:9-20)

<a id="resizable-sidebar"></a>
## Panel kierownika: zmienna szerokość i zapamiętany układ

`UDashboardGroup` zapamiętywał szerokość paska (`storage="cookie"`), `UDashboardSidebar` miał `resizable`, `collapsible` i progi rozmiaru, a `UDashboardPanel` kolejne panele. `MAppLayout` ma sloty (`drawer`, `header`, `default`, `footer`, `fab`), `MNavigationDrawer` ma `collapsed` i `width`, a zmiana szerokości przeciąganiem jest w `MSplitter` (dzieli dwa panele, nie ma paska bocznego). Zamiennik: `MAppLayout` z `MNavigationDrawer modal=false` i stanem zwinięcia w `usePersistentState` (wyjątek na ciasteczko jak w `AdminDataTable`), bez zmiany szerokości przez użytkownika albo z `MSplitter`. (source: pkg:src/components/MAppLayout.vue:1-30)

<a id="link-component"></a>
## Komponent linku

Brak odpowiednika `ULink` (13 użyć, w tym `resolveComponent('ULink')`). Zamiennik: `NuxtLink` z własnymi klasami aktywności, a przy przyciskach, wierszach listy i menu prop `to`. (source: pkg:src/components/MButton.vue:73)

<a id="color-mode-resolved"></a>
## Wynikowy tryb kolorów

`useColorMode()` dawało `preference` (system, light, dark) i `value` (wynikowy tryb). `useM3Theme()` ma `theme` (`light`, `dark`, `system`, zapisywany w pamięci przeglądarki i ciasteczku) oraz `cycle`; wynikowy tryb to klasa `dark` na `<html>`. Gdy potrzebny w logice, odczyt klasy po montażu lub `matchMedia`. Packio ma w tym miejscu `ClientOnly` w ustawieniach. (source: pkg:src/composables/useTheme.ts:21-30)

<a id="app-config-icons"></a>
## Konfiguracja aplikacji (`useAppConfig`, kolory i ikony)

M3UI nie ma `app.config.ts`: nie ma `ui.colors`, `ui.icons.loading` ani `tv`. Kolory to tokeny CSS i paleta (`useM3ColorPalette`), a wskaźnik ładowania to `MSpinner` lub `MLoadingIndicator`. Packio odczytuje `appConfig.ui.icons.loading` w `AppLoader` i na stronie potwierdzenia: zamienić na `MLoadingIndicator`. (inferred from source: pkg:src/plugin.ts:124-140)

## Mniejsze różnice

- `UInput` z `type=number`, `datetime-local` i `time`: `MTextField` emituje zawsze tekst; do liczb `MNumberField`, do daty i godziny `MDatePicker` i `MTimePicker`.
- `UTabs` w wariancie `pill` (zakładki jako segmenty): w M3 odpowiada `MSegmentedButton` lub chipy filtrów; `MTabs` ma podkreślenie.
- `UTooltip` z `kbds`: opis rozszerzony (`rich`) z `MKbd`; komponent nie obsługuje dotyku (otwiera się przy najechaniu i fokusie).
- `UNavigationMenu` oznacza aktywną pozycję według trasy; w M3UI wartość aktywna jest parametrem, który ustawia strona.
- `UCard` z wariantami Packio (`panel`, `dense`, `list`, `hero*`): warianty M3 to tylko `elevated`, `filled`, `outlined`; reszta jako klasy i tokeny.
- `UChart` oparty na `@tanstack/charts`, `MChart` na Chart.js (inny kształt danych, inna zależność opcjonalna).

# Luki względem zasad M3 i M3 Expressive

Poniższe wpisy są wskazywane przez karty zasad w `foundations/` i `expressive/` (pole `gap`). Dotyczą mechanizmów, których biblioteka nie realizuje albo realizuje częściowo; wszystkie wynikają z kodu pakietu 1.6.0.

<a id="app-motion-scheme"></a>
## Schemat ruchu dla całej aplikacji

M3 Expressive proponuje wybór jednego schematu ruchu (ekspresyjny ze sprężyną lub standardowy, spokojniejszy) dla całego produktu. M3UI eksportuje gotowe parametry sprężyn (`motionSprings.standard` i `motionSprings.expressive`, szybkie, domyślne i wolne, osobno dla ruchu przestrzennego i efektów), ale każdy komponent wybiera własny zestaw; nie ma opcji w `createM3UI` ani w module Nuxt, która przełączałaby schemat globalnie. Zamiennik: używać `useSpring` i `motionSprings` we własnych komponentach Packio z jednej stałej (np. `PACKIO_MOTION`), a dla komponentów biblioteki zaakceptować ich ustawienia. W aplikacji magazynu wybór „standardowy, spokojny” jest zgodny z zasadą, że praca ma być przewidywalna. (source: pkg:src/composables/motion.ts:14-20)

<a id="reduced-motion-springs"></a>
## Ograniczony ruch (prefers-reduced-motion)

Obsługa ustawienia „zredukuj ruch” jest częściowa: pomocnik `prefersReducedMotion` w animacjach sprężynowych i reguły w `theme.css` istnieją, a część komponentów (m.in. `MTabs`, `MProgressBar`, `MSpinner`, `MLoadingIndicator`, `MListDetail`) ma własne zasady. Nie ma jednej gwarancji, że każdy komponent z ruchem go respektuje, i nie ma opcji aplikacyjnej wymuszającej mniej ruchu niezależnie od systemu. Zamiennik: test z włączonym ustawieniem systemowym na ekranach Packio z animacją, własne wyłączenie dekoracji (konfetti, morfing) przy `prefers-reduced-motion`. (source: pkg:src/composables/_springAnimation.ts:73-74; pkg:src/styles/theme.css:432)

<a id="brand-typeface-token"></a>
## Osobna czcionka marki dla nagłówków

M3 pozwala użyć czcionki marki dla stylów display i headline, a prostej czcionki dla title, body i label. M3UI ma jeden token tekstu (`--font-sans`, domyślnie Roboto) dla wszystkich komponentów i drugi dla kodu (`--font-mono`). Zamiennik: nadpisać `--font-sans` albo nadać klasę z własną czcionką nagłówkową na `MText` i `MTopAppBar` w jednym miejscu (Packio ma czcionkę nagłówkową `font-heading`). (source: pkg:README.md:62-75)

<a id="mtext-emphasized-variant"></a>
## Warianty emphasized w MText

Tokeny `*-emphasized` istnieją jako klasy (`text-title-large-emphasized` i pozostałe, razem 15), ale `MText` przyjmuje tylko 15 podstawowych wariantów (`display-large` do `label-small`) i prop `weight`. Zamiennik: klasa tokenu na elemencie albo `MText` z `weight="bold"` lub `medium`, gdy wystarcza sama grubość. (source: pkg:src/components/MText.vue:9-14)

<a id="dialog-focus-management"></a>
## Fokus w oknach modalnych

`MDialog` ustawia `role="dialog"`, `aria-modal`, zamyka się klawiszem Escape (tylko najwyższe okno), blokuje przewijanie i ma tło przyciemniające, ale z kodu nie wynika przeniesienie fokusu do okna, jego uwięzienie ani przywrócenie na wyzwalacz (inferred from source: pkg:src/components/MDialog.vue:156-157). Zamiennik: po otwarciu przenieść fokus na pierwszy element lub tytuł (`nextTick` i `focus`), po zamknięciu wrócić na przycisk, który otworzył okno; na ekranach ze skanerem sprawdzić, czy skan nie trafia do pola pod oknem.

<a id="focus-ring-variants"></a>
## Wskaźnik fokusa

Dyrektywa `v-focus-ring` rysuje obrys 3 px w kolorze `secondary` tylko przy fokusie z klawiatury, z opcjami `inset`, `within`, `color` i `disabled`; komponenty biblioteki nie używają jej w szablonach (59 plików komponentów ma własne reguły `focus-visible`), więc wygląd fokusa różni się między komponentami i nie da się go zmienić jednym ustawieniem. Zamiennik: własne elementy interaktywne oznaczać `v-focus-ring`; wspólny kolor fokusa dla biblioteki ustawić zmienną `--m3-focus-ring-color`. (source: pkg:src/styles/theme.css:392-400)

<a id="icon-button-width"></a>
## Szerokość przycisku ikonowego

M3 Expressive definiuje wąski, domyślny i szeroki przycisk ikonowy. `MIconButton` ma pięć rozmiarów (32, 40, 56, 96 i 136 px) i kształt, ale zawsze jest kwadratem lub kołem tej samej wysokości i szerokości. Zamiennik: `MButton` z samą ikoną (`icon`) i klasami szerokości, gdy potrzebny wydłużony cel dotyku. (source: pkg:src/components/MIconButton.vue:108-111)

<a id="touch-target-48"></a>
## Cel dotyku 48 px

M3 wymaga celu dotyku co najmniej 48 px. Przyciski `xs` (32 px) i `sm` (40 px) są mniejsze i nie mają niewidocznego dopełnienia, więc w kontrolkach głównych używa się `md` (56 px); w Packio minimum to 44 px. To samo dotyczy małych pól wyboru i przełączników. Zamiennik: `size="md"` dla głównych działań albo klasa `min-h-11` (44 px) i `min-w-11` na małych przyciskach; zob. też [Cele dotyku i rozmiary](#touch-targets). (source: pkg:src/components/MButton.vue:39-45)

<a id="locale-pl-and-plurals"></a>
## Polska lokalizacja i liczba mnoga

Poza brakiem polskiego zestawu (zob. [Brak polskiej lokalizacji](#polish-locale)) szablony tekstów używają zmiennych `{count}`, `{from}`, `{to}`, `{total}`, `{page}`, `{pages}` podstawianych zwykłą zamianą napisu: nie ma form liczby mnogiej, a polski ma trzy („1 zamówienie”, „2 zamówienia”, „5 zamówień”). Zamiennik: w polskiej lokalizacji używać sformułowań bez odmiany („Zamówienia: 5”, „Strona 2 z 4”) i własnej funkcji odmiany (Packio ma `countLabel`) we własnych tekstach. (inferred from source: pkg:src/composables/useLocale.ts:213-215)

<a id="rtl-coverage"></a>
## Pisanie od prawej do lewej

Lustrzane odbicie układu jest obsłużone tylko w części komponentów (np. `MListDetail`, `MRating`, `MCarousel`, `MGantt`, `MScrollable`, `MSwipeToDismiss`); nie ma globalnego mechanizmu kierunku w `createM3UI` i nie ma gwarancji dla całej biblioteki. Dla Packio (tylko polski) nie ma skutku; ma znaczenie, gdy pojawi się język arabski lub hebrajski. (inferred from source: pkg:src/components/MListDetail.vue:1-40)

<a id="micon-axes"></a>
## Osie czcionki ikon

Czcionka Material Symbols ma osie wagi, wypełnienia, stopnia i rozmiaru optycznego. `MIcon` udostępnia tylko `size` i `filled` (oś wypełnienia); waga, stopień i rozmiar optyczny nie są propami. Zamiennik: `font-variation-settings` na własnej klasie wokół ikony lub rozszerzenie reguły `.material-symbols-outlined`. (source: pkg:src/components/MIcon.vue:1-20)

<a id="state-layer-opacity-drift"></a>
## Spójność warstw stanu

M3 podaje stałe przezroczystości warstw stanu (najechanie 8%, fokus i naciśnięcie 10%, przeciąganie 16%). Dyrektywa `v-state-layer` je stosuje, ale komponenty biblioteki mają własne klasy: najczęściej `hover:bg-on-surface/8`, ale też `/4`, `/12` i `/20`, więc przezroczystości różnią się między komponentami. Zamiennik: własne elementy oznaczać `v-state-layer`, a rozbieżności komponentów biblioteki zaakceptować lub zgłosić upstream. (source: pkg:src/styles/theme.css:375-390)

<a id="static-color-harmonization"></a>
## Kolory stałe nie są dopasowywane do palety

W M3 kolory stałe (statusy) pozostają niezmienne przy zmianie schematu, ale mogą być harmonizowane w stronę koloru głównego. W M3UI `success` jest rozszerzeniem biblioteki, nie jest generowany z ziarna (`generateScheme`) i nie jest harmonizowany; `warning` nie istnieje (zob. [Brak koloru ostrzeżenia](#warning-color)). Zamiennik: własne tokeny statusów w `main.css`, dobrane raz do palety Packio i sprawdzone pod kątem kontrastu w trybie jasnym i ciemnym. (source: pkg:src/styles/theme.css:49-52)
